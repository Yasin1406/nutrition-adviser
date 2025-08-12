import { type NextRequest, NextResponse } from "next/server"
import { GoogleGenerativeAI } from "@google/generative-ai"

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY!)

const BANGLADESHI_FOODS = {
  ভাত: { category: "Grains", calories: 130, protein: 2.7, carbs: 28, fat: 0.3 },
  রুটি: { category: "Grains", calories: 71, protein: 2.5, carbs: 15, fat: 0.4 },
  ডাল: { category: "Pulses", calories: 116, protein: 9, carbs: 20, fat: 0.4 },
  মাছ: { category: "Fish & Meat", calories: 206, protein: 22, carbs: 0, fat: 12 },
  মুরগি: { category: "Fish & Meat", calories: 239, protein: 27, carbs: 0, fat: 14 },
  আলু: { category: "Vegetables", calories: 77, protein: 2, carbs: 17, fat: 0.1 },
  কলা: { category: "Fruits", calories: 89, protein: 1.1, carbs: 23, fat: 0.3 },
  দুধ: { category: "Dairy", calories: 42, protein: 3.4, carbs: 5, fat: 1 },
}

export async function POST(request: NextRequest) {
  try {
    const { text, language } = await request.json()

    if (!process.env.GOOGLE_API_KEY) {
      return NextResponse.json({ error: "Google API key not configured" }, { status: 500 })
    }

    const prompt = `
Parse the following food description and extract individual food items with their quantities. 
Text: "${text}"
Language: ${language === "bn" ? "Bengali/Bangla" : "English"}

Return a JSON array of foods with this structure:
{
  "foods": [
    {
      "name": "food name in original language",
      "category": "one of: Vegetables, Fruits, Grains, Pulses, Fish & Meat, Dairy, Oils & Fats, Other",
      "quantity": "estimated quantity with unit",
      "confidence": 0.95
    }
  ]
}

Focus on Bangladeshi foods. Be specific about quantities (cups, pieces, grams, etc.).

Respond only with the JSON object, no additional text.
`

    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-exp" })
    const result = await model.generateContent(prompt)
    const response = await result.response

    const responseText = response.text()
    if (!responseText) {
      throw new Error("No response from Gemini")
    }

    // Extract JSON from markdown response (handles ```json blocks)
    let jsonText = responseText.trim()
    
    // Remove markdown code blocks if present
    const jsonMatch = jsonText.match(/```(?:json)?\s*([\s\S]*?)\s*```/)
    if (jsonMatch) {
      jsonText = jsonMatch[1].trim()
    }
    
    // If still not valid JSON, try to find JSON object within the text
    if (!jsonText.startsWith('{')) {
      const objectMatch = jsonText.match(/\{[\s\S]*\}/)
      if (objectMatch) {
        jsonText = objectMatch[0]
      }
    }

    const parsedData = JSON.parse(jsonText)

    // Enhance with nutritional info from our database
    const enhancedFoods = parsedData.foods.map((food: any) => {
      const nutritionalInfo = BANGLADESHI_FOODS[food.name as keyof typeof BANGLADESHI_FOODS]
      return {
        ...food,
        nutritionalInfo: nutritionalInfo || null,
      }
    })

    return NextResponse.json({ foods: enhancedFoods })
  } catch (error) {
    console.error("Error parsing food:", error)
    return NextResponse.json({ error: "Failed to parse food" }, { status: 500 })
  }
}
