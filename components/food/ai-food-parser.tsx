"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Loader2, Sparkles, Check } from "lucide-react"
import { useLanguage } from "@/contexts/language-context"

interface ParsedFood {
  name: string
  category: string
  quantity: string
  confidence: number
  nutritionalInfo?: {
    calories: number
    protein: number
    carbs: number
    fat: number
  }
}

interface AIFoodParserProps {
  onFoodsParsed: (foods: ParsedFood[]) => void
}

export function AIFoodParser({ onFoodsParsed }: AIFoodParserProps) {
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [parsedFoods, setParsedFoods] = useState<ParsedFood[]>([])
  const { t, language } = useLanguage()

  const parseFood = async () => {
    if (!input.trim()) return

    setIsLoading(true)
    try {
      const response = await fetch("/api/parse-food", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text: input,
          language: language,
        }),
      })

      if (!response.ok) throw new Error("Failed to parse food")

      const data = await response.json()
      setParsedFoods(data.foods)
    } catch (error) {
      console.error("Error parsing food:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const addParsedFoods = () => {
    onFoodsParsed(parsedFoods)
    setInput("")
    setParsedFoods([])
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-blue-500" />
          {language === "bn" ? "এআই খাদ্য পার্সার" : "AI Food Parser"}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Textarea
            placeholder={
              language === "bn"
                ? "আপনার খাবারের বর্ণনা লিখুন... যেমন: 'সকালে ২টি রুটি, ১ কাপ চা, ১টি কলা খেয়েছি'"
                : "Describe your food... e.g., 'Had 2 rotis, 1 cup tea, 1 banana for breakfast'"
            }
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={3}
          />
        </div>

        <Button onClick={parseFood} disabled={isLoading || !input.trim()} className="w-full">
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              {language === "bn" ? "বিশ্লেষণ করা হচ্ছে..." : "Analyzing..."}
            </>
          ) : (
            <>
              <Sparkles className="mr-2 h-4 w-4" />
              {language === "bn" ? "খাবার বিশ্লেষণ করুন" : "Parse Food"}
            </>
          )}
        </Button>

        {parsedFoods.length > 0 && (
          <div className="space-y-3">
            <h4 className="font-medium">{language === "bn" ? "চিহ্নিত খাবার:" : "Identified Foods:"}</h4>
            <div className="space-y-2">
              {parsedFoods.map((food, index) => (
                <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{food.name}</span>
                      <Badge variant="secondary">{food.category}</Badge>
                      <Badge variant="outline" className="text-xs">
                        {Math.round(food.confidence * 100)}%
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{food.quantity}</p>
                    {food.nutritionalInfo && (
                      <p className="text-xs text-muted-foreground">
                        {food.nutritionalInfo.calories} cal, {food.nutritionalInfo.protein}g protein
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <Button onClick={addParsedFoods} className="w-full">
              <Check className="mr-2 h-4 w-4" />
              {language === "bn" ? "খাবার যোগ করুন" : "Add Foods"}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
