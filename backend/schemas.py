from pydantic import BaseModel, EmailStr
from datetime import date, datetime
from typing import List, Optional, Dict, Any

# User schemas
class UserCreate(BaseModel):
    email: EmailStr
    name: str
    age: int
    height: float
    weight: float
    gender: str
    activity_level: str
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: int
    email: str
    name: str
    age: int
    height: float
    weight: float
    gender: str
    activity_level: str
    access_token: str

    class Config:
        from_attributes = True

# Food logging schemas
class FoodLogCreate(BaseModel):
    food_input: str  # Raw input from user (can be Bangla/English)
    meal_type: str
    date: Optional[date] = None

class FoodLogResponse(BaseModel):
    id: int
    food_name: str
    category: str
    quantity: float
    unit: str
    meal_type: str
    date: date
    created_at: datetime

    class Config:
        from_attributes = True

# Nutrient analysis schemas
class NutrientAnalysisResponse(BaseModel):
    calories: float
    protein: float
    carbs: float
    fat: float
    vitamins: Dict[str, float]
    minerals: Dict[str, float]
    deficiencies: List[str]
    recommendations: List[str]
    score: float

# Shopping list schemas
class ShoppingListRequest(BaseModel):
    budget: float  # in BDT
    preferences: Optional[List[str]] = []

class ShoppingListItem(BaseModel):
    food_name: str
    category: str
    quantity: str
    price_per_unit: float
    total_price: float
    nutrients_provided: List[str]

class ShoppingListResponse(BaseModel):
    items: List[ShoppingListItem]
    total_cost: float
    budget_remaining: float
    nutritional_coverage: Dict[str, float]
