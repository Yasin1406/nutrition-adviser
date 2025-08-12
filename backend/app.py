from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
import uvicorn
import os
from typing import List, Optional
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

from database import get_db, init_db
from models import User, FoodLog, NutrientAnalysis
from schemas import (
    UserCreate, UserLogin, UserResponse, 
    FoodLogCreate, FoodLogResponse,
    NutrientAnalysisResponse, ShoppingListRequest
)
from auth import create_access_token, verify_token, get_password_hash, verify_password
from ai_engine import NutritionAI
from openai_service import GeminiService
from scheduler import start_scheduler  # Added scheduler import

app = FastAPI(title="AI Nutrition Advisor API", version="1.0.0")

# CORS middleware for frontend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # Next.js dev server
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Security
security = HTTPBearer()

# Initialize services
nutrition_ai = NutritionAI()
gemini_service = GeminiService()

@app.on_event("startup")
async def startup_event():
    """Initialize database and start scheduler on startup"""
    init_db()
    start_scheduler()  # Added scheduler for 7-day TTL cleanup

def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security), db: Session = Depends(get_db)):
    """Get current authenticated user"""
    token = credentials.credentials
    user_id = verify_token(token)
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    return user

@app.post("/auth/register", response_model=UserResponse)
async def register(user_data: UserCreate, db: Session = Depends(get_db)):
    """Register new user"""
    # Check if user exists
    existing_user = db.query(User).filter(User.email == user_data.email).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Create new user
    hashed_password = get_password_hash(user_data.password)
    user = User(
        email=user_data.email,
        name=user_data.name,
        age=user_data.age,
        height=user_data.height,
        weight=user_data.weight,
        gender=user_data.gender,
        activity_level=user_data.activity_level,
        hashed_password=hashed_password
    )
    
    db.add(user)
    db.commit()
    db.refresh(user)
    
    # Generate access token
    access_token = create_access_token(data={"sub": str(user.id)})
    
    return UserResponse(
        id=user.id,
        email=user.email,
        name=user.name,
        age=user.age,
        height=user.height,
        weight=user.weight,
        gender=user.gender,
        activity_level=user.activity_level,
        access_token=access_token
    )

@app.post("/auth/login", response_model=UserResponse)
async def login(user_data: UserLogin, db: Session = Depends(get_db)):
    """Login user"""
    user = db.query(User).filter(User.email == user_data.email).first()
    if not user or not verify_password(user_data.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    access_token = create_access_token(data={"sub": str(user.id)})
    
    return UserResponse(
        id=user.id,
        email=user.email,
        name=user.name,
        age=user.age,
        height=user.height,
        weight=user.weight,
        gender=user.gender,
        activity_level=user.activity_level,
        access_token=access_token
    )

@app.post("/food/log", response_model=FoodLogResponse)
async def log_food(
    food_data: FoodLogCreate, 
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Log food intake with AI parsing"""
    # Parse food input using Gemini
    parsed_food = await gemini_service.parse_food_input(food_data.food_input)
    
    # Create food log entry
    food_log = FoodLog(
        user_id=current_user.id,
        food_name=parsed_food["food_name"],
        category=parsed_food["category"],
        quantity=parsed_food["quantity"],
        unit=parsed_food["unit"],
        meal_type=food_data.meal_type,
        date=food_data.date or datetime.now().date()
    )
    
    db.add(food_log)
    db.commit()
    db.refresh(food_log)
    
    return FoodLogResponse(
        id=food_log.id,
        food_name=food_log.food_name,
        category=food_log.category,
        quantity=food_log.quantity,
        unit=food_log.unit,
        meal_type=food_log.meal_type,
        date=food_log.date,
        created_at=food_log.created_at
    )

@app.get("/food/logs", response_model=List[FoodLogResponse])
async def get_food_logs(
    days: int = 7,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get user's food logs for specified days"""
    start_date = datetime.now().date() - timedelta(days=days)
    
    logs = db.query(FoodLog).filter(
        FoodLog.user_id == current_user.id,
        FoodLog.date >= start_date
    ).order_by(FoodLog.date.desc()).all()
    
    return [FoodLogResponse(
        id=log.id,
        food_name=log.food_name,
        category=log.category,
        quantity=log.quantity,
        unit=log.unit,
        meal_type=log.meal_type,
        date=log.date,
        created_at=log.created_at
    ) for log in logs]

@app.get("/analysis/nutrients", response_model=NutrientAnalysisResponse)
async def analyze_nutrients(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Analyze user's nutrient intake and provide recommendations"""
    # Get recent food logs
    recent_logs = db.query(FoodLog).filter(
        FoodLog.user_id == current_user.id,
        FoodLog.date >= datetime.now().date() - timedelta(days=7)
    ).all()
    
    # Run AI analysis
    analysis = nutrition_ai.analyze_nutrition(current_user, recent_logs)
    
    # Save analysis to database
    nutrient_analysis = NutrientAnalysis(
        user_id=current_user.id,
        analysis_data=analysis,
        recommendations=analysis["recommendations"],
        deficiencies=analysis["deficiencies"],
        score=analysis["score"]
    )
    
    db.add(nutrient_analysis)
    db.commit()
    
    return NutrientAnalysisResponse(
        calories=analysis["calories"],
        protein=analysis["protein"],
        carbs=analysis["carbs"],
        fat=analysis["fat"],
        vitamins=analysis["vitamins"],
        minerals=analysis["minerals"],
        deficiencies=analysis["deficiencies"],
        recommendations=analysis["recommendations"],
        score=analysis["score"]
    )

@app.post("/shopping/list")
async def generate_shopping_list(
    request: ShoppingListRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Generate budget-based shopping list"""
    # Get latest nutrient analysis
    latest_analysis = db.query(NutrientAnalysis).filter(
        NutrientAnalysis.user_id == current_user.id
    ).order_by(NutrientAnalysis.created_at.desc()).first()
    
    if not latest_analysis:
        raise HTTPException(status_code=400, detail="No nutrient analysis found. Please log food first.")
    
    # Generate shopping list with market prices
    shopping_list = await gemini_service.generate_shopping_list(
        deficiencies=latest_analysis.deficiencies,
        budget=request.budget,
        preferences=request.preferences
    )
    
    return shopping_list

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy", "timestamp": datetime.now()}

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
