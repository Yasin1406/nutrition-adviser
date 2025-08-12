from sqlalchemy import Column, Integer, String, Float, DateTime, Date, Text, ForeignKey, JSON
from sqlalchemy.orm import relationship
from datetime import datetime
from database import Base

class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    name = Column(String, nullable=False)
    age = Column(Integer, nullable=False)
    height = Column(Float, nullable=False)  # in cm
    weight = Column(Float, nullable=False)  # in kg
    gender = Column(String, nullable=False)  # male/female
    activity_level = Column(String, nullable=False)  # sedentary/light/moderate/active/very_active
    hashed_password = Column(String, nullable=False)
    created_at = Column(DateTime, default=datetime.now)
    updated_at = Column(DateTime, default=datetime.now, onupdate=datetime.now)
    
    # Relationships
    food_logs = relationship("FoodLog", back_populates="user", cascade="all, delete-orphan")
    analyses = relationship("NutrientAnalysis", back_populates="user", cascade="all, delete-orphan")

class FoodLog(Base):
    __tablename__ = "food_logs"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    food_name = Column(String, nullable=False)
    category = Column(String, nullable=False)  # Shakshabaji, Dal, Fal, etc.
    quantity = Column(Float, nullable=False)
    unit = Column(String, nullable=False)  # grams, pieces, cups, etc.
    meal_type = Column(String, nullable=False)  # breakfast, lunch, dinner, snack
    date = Column(Date, nullable=False)
    created_at = Column(DateTime, default=datetime.now)
    
    # Relationships
    user = relationship("User", back_populates="food_logs")

class NutrientAnalysis(Base):
    __tablename__ = "nutrient_analyses"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    analysis_data = Column(JSON, nullable=False)  # Complete analysis results
    recommendations = Column(JSON, nullable=False)  # AI recommendations
    deficiencies = Column(JSON, nullable=False)  # Detected deficiencies
    score = Column(Float, nullable=False)  # Overall nutrition score (0-100)
    created_at = Column(DateTime, default=datetime.now)
    
    # Relationships
    user = relationship("User", back_populates="analyses")

# Bangladeshi Food Database (hardcoded for training)
BANGLADESHI_FOODS = {
    "Shakshabaji": {
        "Palong Shak": {"calories": 23, "protein": 2.9, "carbs": 3.6, "fat": 0.4, "iron": 2.7, "vitamin_a": 469, "vitamin_c": 28},
        "Aloo": {"calories": 77, "protein": 2.0, "carbs": 17.5, "fat": 0.1, "iron": 0.8, "vitamin_c": 19.7, "potassium": 421},
        "Tomato": {"calories": 18, "protein": 0.9, "carbs": 3.9, "fat": 0.2, "vitamin_c": 13.7, "vitamin_a": 42, "lycopene": 2.6},
        "Gajor": {"calories": 41, "protein": 0.9, "carbs": 9.6, "fat": 0.2, "vitamin_a": 835, "vitamin_c": 5.9, "fiber": 2.8},
        "Begun": {"calories": 25, "protein": 1.0, "carbs": 6.0, "fat": 0.2, "fiber": 3.0, "potassium": 229, "vitamin_c": 2.2}
    },
    "Dal": {
        "Mashur Dal": {"calories": 116, "protein": 9.0, "carbs": 20.1, "fat": 0.4, "iron": 3.3, "folate": 181, "fiber": 7.9},
        "Chola": {"calories": 164, "protein": 8.9, "carbs": 27.4, "fat": 2.6, "iron": 2.9, "folate": 172, "fiber": 7.6}
    },
    "Fal": {
        "Kala": {"calories": 89, "protein": 1.1, "carbs": 22.8, "fat": 0.3, "potassium": 358, "vitamin_c": 8.7, "vitamin_b6": 0.4},
        "Aam": {"calories": 60, "protein": 0.8, "carbs": 15.0, "fat": 0.4, "vitamin_a": 54, "vitamin_c": 36.4, "fiber": 1.6},
        "Komola": {"calories": 47, "protein": 0.9, "carbs": 11.8, "fat": 0.1, "vitamin_c": 53.2, "folate": 40, "fiber": 2.4}
    },
    "Dugdhojato": {
        "Dudh": {"calories": 61, "protein": 3.2, "carbs": 4.8, "fat": 3.3, "calcium": 113, "vitamin_b12": 0.4, "riboflavin": 0.2}
    },
    "Mach o Mangsho": {
        "Murgi": {"calories": 165, "protein": 31.0, "carbs": 0, "fat": 3.6, "iron": 0.9, "vitamin_b12": 0.3, "niacin": 8.5},
        "Mach": {"calories": 206, "protein": 22.0, "carbs": 0, "fat": 12.4, "omega_3": 1.8, "vitamin_d": 645, "selenium": 36.5}
    },
    "Tel o Chorbi": {
        "Shorisha Tel": {"calories": 884, "protein": 0, "carbs": 0, "fat": 100, "vitamin_e": 17.2, "omega_3": 5.9, "omega_6": 15.3}
    }
}
