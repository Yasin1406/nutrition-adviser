import google.generativeai as genai
import json
import re
from typing import Dict, List, Any
import os
from datetime import datetime

class GeminiService:
    def __init__(self):
        api_key = os.getenv("GOOGLE_API_KEY")
        print(f"GOOGLE_API_KEY found: {'Yes' if api_key else 'No'}")
        print(f"API key starts with: {api_key[:10] if api_key else 'None'}...")
        
        if not api_key:
            raise ValueError("GOOGLE_API_KEY environment variable is not set")
        
        genai.configure(api_key=api_key)
        self.model = genai.GenerativeModel('gemini-2.0-flash-exp')
        self.food_categories = {
            "Shakshabaji": ["Palong Shak", "Aloo", "Tomato", "Gajor", "Begun"],
            "Dal": ["Mashur Dal", "Chola"],
            "Fal": ["Kala", "Aam", "Komola"],
            "Dugdhojato": ["Dudh"],
            "Mach o Mangsho": ["Murgi", "Mach"],
            "Tel o Chorbi": ["Shorisha Tel"]
        }
    
    async def parse_food_input(self, food_input: str) -> Dict[str, Any]:
        """Parse user food input using Gemini"""
        try:
            # Create prompt for food parsing
            categories_str = "\n".join([f"- {cat}: {', '.join(foods)}" for cat, foods in self.food_categories.items()])
            
            prompt = f"""
            Parse the following food input and extract information:
            Input: "{food_input}"
            
            Available food categories and items:
            {categories_str}
            
            Please respond with a JSON object containing:
            - food_name: standardized food name (prefer Bangla names from the list)
            - category: one of the categories above, or "Other" if not found
            - quantity: numeric value in grams (default 100 if not specified)
            - unit: "grams", "pieces", "cups", etc.
            
            Handle spelling variations (e.g., "aloo"/"alu" -> "Aloo", "rice"/"bhat" -> "Bhat")
            
            Example response:
            {{"food_name": "Aloo", "category": "Shakshabaji", "quantity": 150, "unit": "grams"}}
            
            Respond only with the JSON object, no additional text.
            """
            
            response = self.model.generate_content(prompt)
            
            # Parse JSON response
            content = response.text.strip()
            
            # Handle markdown code blocks
            code_block_match = re.search(r'```(?:json)?\s*([\s\S]*?)\s*```', content)
            if code_block_match:
                content = code_block_match.group(1).strip()
            
            # Extract JSON from response
            json_match = re.search(r'\{.*\}', content, re.DOTALL)
            if json_match:
                parsed_data = json.loads(json_match.group())
                
                # Validate and set defaults
                return {
                    "food_name": parsed_data.get("food_name", food_input),
                    "category": parsed_data.get("category", "Other"),
                    "quantity": float(parsed_data.get("quantity", 100)),
                    "unit": parsed_data.get("unit", "grams")
                }
            else:
                raise ValueError("No valid JSON found in response")
                
        except Exception as e:
            print(f"Gemini parsing error: {e}")
            # Fallback parsing
            return self.fallback_parse(food_input)
    
    def fallback_parse(self, food_input: str) -> Dict[str, Any]:
        """Fallback parsing when OpenAI fails"""
        # Simple keyword matching
        food_input_lower = food_input.lower()
        
        # Extract quantity if present
        quantity_match = re.search(r'(\d+(?:\.\d+)?)\s*(g|grams?|kg|pieces?|cups?)?', food_input_lower)
        quantity = float(quantity_match.group(1)) if quantity_match else 100
        unit = quantity_match.group(2) if quantity_match else "grams"
        
        # Convert kg to grams
        if unit and "kg" in unit:
            quantity *= 1000
            unit = "grams"
        
        # Find matching food
        for category, foods in self.food_categories.items():
            for food in foods:
                if any(keyword in food_input_lower for keyword in [food.lower(), food.lower().replace(" ", "")]):
                    return {
                        "food_name": food,
                        "category": category,
                        "quantity": quantity,
                        "unit": unit
                    }
        
        # Common variations
        food_variations = {
            "aloo": "Aloo", "alu": "Aloo", "potato": "Aloo",
            "rice": "Bhat", "bhat": "Bhat",
            "chicken": "Murgi", "murgi": "Murgi",
            "fish": "Mach", "mach": "Mach",
            "milk": "Dudh", "dudh": "Dudh",
            "banana": "Kala", "kola": "Kala",
            "mango": "Aam", "aam": "Aam",
            "orange": "Komola", "komola": "Komola"
        }
        
        for variation, standard in food_variations.items():
            if variation in food_input_lower:
                # Find category for this food
                for category, foods in self.food_categories.items():
                    if standard in foods:
                        return {
                            "food_name": standard,
                            "category": category,
                            "quantity": quantity,
                            "unit": unit
                        }
        
        # Default fallback
        return {
            "food_name": food_input.title(),
            "category": "Other",
            "quantity": quantity,
            "unit": unit
        }
    
    async def get_market_price(self, food_name: str) -> float:
        """Get current market price for food item in BDT"""
        try:
            current_date = datetime.now().strftime("%Y-%m-%d")
            
            prompt = f"""
            What is the current average market price per kg of {food_name} in Bangladesh as of {current_date}?
            
            Please provide only the price in BDT (Bangladeshi Taka) as a number.
            If you don't have current data, provide a reasonable estimate based on typical prices.
            
            Example response: 45.50
            
            Respond with only the numeric value, no additional text.
            """
            
            response = self.model.generate_content(prompt)
            
            price_text = response.text.strip()
            
            # Extract numeric value
            price_match = re.search(r'(\d+(?:\.\d+)?)', price_text)
            if price_match:
                return float(price_match.group(1))
            else:
                raise ValueError("No price found in response")
                
        except Exception as e:
            print(f"Price fetching error: {e}")
            # Fallback prices (approximate BDT per kg)
            fallback_prices = {
                "Aloo": 30, "Tomato": 60, "Gajor": 80, "Begun": 40,
                "Palong Shak": 25, "Mashur Dal": 120, "Chola": 100,
                "Kala": 50, "Aam": 80, "Komola": 70, "Dudh": 60,
                "Murgi": 180, "Mach": 300, "Shorisha Tel": 150
            }
            return fallback_prices.get(food_name, 50)
    
    async def generate_shopping_list(self, deficiencies: List[str], budget: float, preferences: List[str] = None) -> Dict[str, Any]:
        """Generate budget-based shopping list"""
        if not deficiencies:
            return {
                "items": [],
                "total_cost": 0,
                "budget_remaining": budget,
                "nutritional_coverage": {}
            }
        
        # Map deficiencies to foods
        deficiency_foods = {
            "iron": ["Palong Shak", "Mashur Dal"],
            "protein": ["Mashur Dal", "Chola", "Murgi"],
            "vitamin_a": ["Gajor", "Palong Shak"],
            "vitamin_c": ["Komola", "Tomato"],
            "calcium": ["Dudh", "Palong Shak"],
            "calories": ["Aloo", "Chola"],
            "fiber": ["Chola", "Begun"]
        }
        
        # Collect recommended foods
        recommended_foods = set()
        for deficiency in deficiencies:
            if deficiency in deficiency_foods:
                recommended_foods.update(deficiency_foods[deficiency])
        
        # Get prices and create shopping list
        shopping_items = []
        total_cost = 0
        
        for food in recommended_foods:
            if total_cost >= budget * 0.9:  # Leave 10% buffer
                break
                
            try:
                price_per_kg = await self.get_market_price(food)
                
                # Determine quantity (0.5kg for most items)
                quantity_kg = 0.5
                if food in ["Dudh"]:  # Liquid items
                    quantity_kg = 1.0
                elif food in ["Shorisha Tel"]:  # Oil
                    quantity_kg = 0.25
                
                item_cost = price_per_kg * quantity_kg
                
                if total_cost + item_cost <= budget:
                    # Find nutrients this food provides
                    nutrients_provided = []
                    for deficiency, foods in deficiency_foods.items():
                        if food in foods:
                            nutrients_provided.append(deficiency)
                    
                    shopping_items.append({
                        "food_name": food,
                        "category": self.get_food_category(food),
                        "quantity": f"{quantity_kg} kg",
                        "price_per_unit": price_per_kg,
                        "total_price": item_cost,
                        "nutrients_provided": nutrients_provided
                    })
                    
                    total_cost += item_cost
                    
            except Exception as e:
                print(f"Error processing {food}: {e}")
                continue
        
        # Calculate nutritional coverage
        covered_nutrients = set()
        for item in shopping_items:
            covered_nutrients.update(item["nutrients_provided"])
        
        nutritional_coverage = {
            deficiency: deficiency in covered_nutrients 
            for deficiency in deficiencies
        }
        
        return {
            "items": shopping_items,
            "total_cost": round(total_cost, 2),
            "budget_remaining": round(budget - total_cost, 2),
            "nutritional_coverage": nutritional_coverage
        }
    
    def get_food_category(self, food_name: str) -> str:
        """Get category for a food item"""
        for category, foods in self.food_categories.items():
            if food_name in foods:
                return category
        return "Other"
