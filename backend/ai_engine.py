import numpy as np
import pandas as pd
from sklearn.tree import DecisionTreeClassifier
from sklearn.preprocessing import LabelEncoder
from typing import Dict, List, Any
import pickle
import os
from models import User, FoodLog, BANGLADESHI_FOODS

class NutritionAI:
    def __init__(self):
        self.model = None
        self.label_encoders = {}
        self.nutrient_requirements = {}
        self.food_database = BANGLADESHI_FOODS
        self.initialize_model()
    
    def initialize_model(self):
        """Initialize and train the decision tree model"""
        # Load or train the model
        model_path = "nutrition_model.pkl"
        if os.path.exists(model_path):
            self.load_model(model_path)
        else:
            self.train_model()
            self.save_model(model_path)
    
    def get_nutrient_requirements(self, user: User) -> Dict[str, float]:
        """Get daily nutrient requirements based on WHO guidelines"""
        # Base requirements (adult male, moderate activity)
        base_requirements = {
            "calories": 2500,
            "protein": 56,  # grams
            "carbs": 300,   # grams
            "fat": 70,      # grams
            "iron": 8,      # mg
            "calcium": 1000, # mg
            "vitamin_a": 900, # mcg
            "vitamin_c": 90,  # mg
            "vitamin_d": 15,  # mcg
            "vitamin_b12": 2.4, # mcg
            "folate": 400,   # mcg
            "fiber": 25      # grams
        }
        
        # Adjust based on user characteristics
        multiplier = 1.0
        
        # Gender adjustment
        if user.gender.lower() == "female":
            multiplier *= 0.8
            base_requirements["iron"] = 18  # Higher iron requirement for women
        
        # Age adjustment
        if user.age > 50:
            multiplier *= 0.9
        elif user.age < 25:
            multiplier *= 1.1
        
        # Activity level adjustment
        activity_multipliers = {
            "sedentary": 0.9,
            "light": 1.0,
            "moderate": 1.1,
            "active": 1.2,
            "very_active": 1.3
        }
        multiplier *= activity_multipliers.get(user.activity_level, 1.0)
        
        # BMI-based adjustment
        bmi = user.weight / ((user.height / 100) ** 2)
        if bmi < 18.5:  # Underweight
            multiplier *= 1.1
        elif bmi > 25:  # Overweight
            multiplier *= 0.95
        
        # Apply multiplier to caloric needs
        adjusted_requirements = base_requirements.copy()
        adjusted_requirements["calories"] *= multiplier
        
        return adjusted_requirements
    
    def calculate_nutrient_intake(self, food_logs: List[FoodLog]) -> Dict[str, float]:
        """Calculate total nutrient intake from food logs"""
        total_nutrients = {
            "calories": 0, "protein": 0, "carbs": 0, "fat": 0,
            "iron": 0, "calcium": 0, "vitamin_a": 0, "vitamin_c": 0,
            "vitamin_d": 0, "vitamin_b12": 0, "folate": 0, "fiber": 0
        }
        
        for log in food_logs:
            # Find food in database
            food_data = None
            for category, foods in self.food_database.items():
                if log.food_name in foods:
                    food_data = foods[log.food_name]
                    break
            
            if food_data:
                # Calculate nutrients based on quantity (assuming 100g base)
                quantity_factor = log.quantity / 100.0
                
                for nutrient in total_nutrients.keys():
                    if nutrient in food_data:
                        total_nutrients[nutrient] += food_data[nutrient] * quantity_factor
        
        return total_nutrients
    
    def train_model(self):
        """Train decision tree model on synthetic data"""
        # Create training data based on WHO guidelines and common deficiency patterns
        training_data = []
        
        # Generate synthetic user profiles and their deficiency patterns
        for age in range(18, 70, 5):
            for gender in ["male", "female"]:
                for activity in ["sedentary", "light", "moderate", "active"]:
                    for weight in range(45, 85, 10):
                        height = np.random.randint(150, 180)
                        
                        # Simulate different dietary patterns
                        for diet_pattern in range(5):
                            # Create feature vector
                            features = [age, height, weight, 
                                      1 if gender == "male" else 0,
                                      ["sedentary", "light", "moderate", "active"].index(activity)]
                            
                            # Simulate deficiencies based on common patterns in Bangladesh
                            deficiencies = []
                            
                            # Iron deficiency (common in women and vegetarians)
                            if gender == "female" or diet_pattern < 2:
                                deficiencies.append("iron")
                            
                            # Vitamin D deficiency (common in urban areas)
                            if diet_pattern < 3:
                                deficiencies.append("vitamin_d")
                            
                            # Protein deficiency (common in low-income groups)
                            if diet_pattern < 2:
                                deficiencies.append("protein")
                            
                            # Vitamin A deficiency (common in children and pregnant women)
                            if age < 25 or (gender == "female" and age < 45):
                                deficiencies.append("vitamin_a")
                            
                            # Create target (deficiency score)
                            deficiency_score = len(deficiencies)
                            
                            training_data.append(features + [deficiency_score])
        
        # Convert to DataFrame
        df = pd.DataFrame(training_data, columns=[
            "age", "height", "weight", "gender_male", "activity_level", "deficiency_score"
        ])
        
        # Prepare features and target
        X = df[["age", "height", "weight", "gender_male", "activity_level"]]
        y = df["deficiency_score"]
        
        # Train decision tree
        self.model = DecisionTreeClassifier(
            max_depth=10,
            min_samples_split=5,
            min_samples_leaf=3,
            random_state=42
        )
        self.model.fit(X, y)
    
    def analyze_nutrition(self, user: User, food_logs: List[FoodLog]) -> Dict[str, Any]:
        """Analyze user's nutrition and provide recommendations"""
        # Calculate current intake
        current_intake = self.calculate_nutrient_intake(food_logs)
        
        # Get requirements
        requirements = self.get_nutrient_requirements(user)
        
        # Calculate deficiencies
        deficiencies = []
        nutrient_ratios = {}
        
        for nutrient, required in requirements.items():
            current = current_intake.get(nutrient, 0)
            ratio = current / required if required > 0 else 0
            nutrient_ratios[nutrient] = ratio
            
            if ratio < 0.7:  # Less than 70% of requirement
                deficiencies.append(nutrient)
        
        # Use ML model to predict overall deficiency risk
        user_features = [[
            user.age, user.height, user.weight,
            1 if user.gender.lower() == "male" else 0,
            ["sedentary", "light", "moderate", "active", "very_active"].index(user.activity_level)
        ]]
        
        predicted_risk = self.model.predict(user_features)[0] if self.model else len(deficiencies)
        
        # Generate recommendations
        recommendations = self.generate_recommendations(deficiencies, user)
        
        # Calculate overall nutrition score
        score = self.calculate_nutrition_score(nutrient_ratios)
        
        return {
            "calories": current_intake["calories"],
            "protein": current_intake["protein"],
            "carbs": current_intake["carbs"],
            "fat": current_intake["fat"],
            "vitamins": {
                "vitamin_a": current_intake["vitamin_a"],
                "vitamin_c": current_intake["vitamin_c"],
                "vitamin_d": current_intake["vitamin_d"],
                "vitamin_b12": current_intake["vitamin_b12"],
                "folate": current_intake["folate"]
            },
            "minerals": {
                "iron": current_intake["iron"],
                "calcium": current_intake["calcium"]
            },
            "deficiencies": deficiencies,
            "recommendations": recommendations,
            "score": score,
            "risk_level": "high" if predicted_risk > 3 else "medium" if predicted_risk > 1 else "low"
        }
    
    def generate_recommendations(self, deficiencies: List[str], user: User) -> List[str]:
        """Generate personalized recommendations based on deficiencies"""
        recommendations = []
        
        # Food recommendations for specific deficiencies
        deficiency_foods = {
            "iron": ["Palong Shak", "Mashur Dal", "Murgi"],
            "protein": ["Mashur Dal", "Chola", "Murgi", "Mach", "Dudh"],
            "vitamin_a": ["Gajor", "Palong Shak", "Aam"],
            "vitamin_c": ["Komola", "Tomato", "Palong Shak"],
            "calcium": ["Dudh", "Palong Shak"],
            "fiber": ["Chola", "Mashur Dal", "Begun"]
        }
        
        for deficiency in deficiencies:
            if deficiency in deficiency_foods:
                foods = deficiency_foods[deficiency]
                recommendations.append(
                    f"Increase {deficiency} intake by eating more {', '.join(foods[:2])}"
                )
        
        # General recommendations
        if len(deficiencies) > 3:
            recommendations.append("Consider consulting a nutritionist for a comprehensive diet plan")
        
        if user.age > 50:
            recommendations.append("Focus on calcium and vitamin D rich foods for bone health")
        
        if user.gender.lower() == "female":
            recommendations.append("Ensure adequate iron intake through green leafy vegetables and pulses")
        
        return recommendations
    
    def calculate_nutrition_score(self, nutrient_ratios: Dict[str, float]) -> float:
        """Calculate overall nutrition score (0-100)"""
        # Weight different nutrients based on importance
        weights = {
            "calories": 0.2, "protein": 0.15, "iron": 0.15,
            "vitamin_a": 0.1, "vitamin_c": 0.1, "calcium": 0.1,
            "carbs": 0.1, "fat": 0.05, "fiber": 0.05
        }
        
        weighted_score = 0
        total_weight = 0
        
        for nutrient, ratio in nutrient_ratios.items():
            if nutrient in weights:
                # Score based on how close to requirement (optimal at 100%)
                nutrient_score = min(100, ratio * 100)
                if ratio > 1.5:  # Penalty for excessive intake
                    nutrient_score *= 0.8
                
                weighted_score += nutrient_score * weights[nutrient]
                total_weight += weights[nutrient]
        
        return weighted_score / total_weight if total_weight > 0 else 0
    
    def save_model(self, filepath: str):
        """Save trained model to file"""
        with open(filepath, 'wb') as f:
            pickle.dump({
                'model': self.model,
                'label_encoders': self.label_encoders
            }, f)
    
    def load_model(self, filepath: str):
        """Load trained model from file"""
        with open(filepath, 'rb') as f:
            data = pickle.load(f)
            self.model = data['model']
            self.label_encoders = data['label_encoders']
