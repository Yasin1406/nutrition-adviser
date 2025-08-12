"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { apiService } from "@/lib/api"
import { Loader2, Plus, X } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { useLanguage } from "@/contexts/language-context"

const FOOD_CATEGORIES = {
  Shakshabaji: {
    labelKey: "food.vegetables",
    foods: ["Palong Shak", "Aloo", "Tomato", "Gajor", "Begun"],
  },
  Dal: {
    labelKey: "food.pulses",
    foods: ["Mashur Dal", "Chola"],
  },
  Fal: {
    labelKey: "food.fruits",
    foods: ["Kala", "Aam", "Komola"],
  },
  Dugdhojato: {
    labelKey: "food.dairy",
    foods: ["Dudh"],
  },
  "Mach o Mangsho": {
    labelKey: "food.meat",
    foods: ["Murgi", "Mach"],
  },
  "Tel o Chorbi": {
    labelKey: "food.oils",
    foods: ["Shorisha Tel"],
  },
  Shorkora: {
    labelKey: "food.carbohydrates",
    foods: ["Bhat", "Ruti", "Chini", "Gur", "Atta"],
  },
}

const MEAL_TYPES = [
  { value: "breakfast", labelKey: "meal.breakfast" },
  { value: "lunch", labelKey: "meal.lunch" },
  { value: "dinner", labelKey: "meal.dinner" },
  { value: "snack", labelKey: "meal.snack" },
]

interface FoodItem {
  id: string
  input: string
  category?: string
  mealType: string
}

export function FoodLoggingForm({ onFoodLogged }: { onFoodLogged?: () => void }) {
  const [foodItems, setFoodItems] = useState<FoodItem[]>([{ id: "1", input: "", mealType: "breakfast" }])
  const [selectedCategory, setSelectedCategory] = useState<string>("")
  const [customInput, setCustomInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { toast } = useToast()
  const { t } = useLanguage()

  const addFoodItem = () => {
    const newItem: FoodItem = {
      id: Date.now().toString(),
      input: "",
      mealType: "breakfast",
    }
    setFoodItems([...foodItems, newItem])
  }

  const removeFoodItem = (id: string) => {
    if (foodItems.length > 1) {
      setFoodItems(foodItems.filter((item) => item.id !== id))
    }
  }

  const updateFoodItem = (id: string, field: keyof FoodItem, value: string) => {
    setFoodItems(foodItems.map((item) => (item.id === id ? { ...item, [field]: value } : item)))
  }

  const addFromCategory = (food: string, category: string) => {
    const newItem: FoodItem = {
      id: Date.now().toString(),
      input: food,
      category: category,
      mealType: "breakfast",
    }
    setFoodItems([...foodItems, newItem])
  }

  const addCustomFood = () => {
    if (customInput.trim()) {
      const newItem: FoodItem = {
        id: Date.now().toString(),
        input: customInput.trim(),
        category: "Other",
        mealType: "breakfast",
      }
      setFoodItems([...foodItems, newItem])
      setCustomInput("")
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setIsLoading(true)

    try {
      // Log each food item
      const promises = foodItems
        .filter((item) => item.input.trim())
        .map((item) => apiService.logFood(item.input, item.mealType))

      await Promise.all(promises)

      toast({
        title: t("common.success"),
        description: t("toast.food_logged"),
      })

      // Reset form
      setFoodItems([{ id: "1", input: "", mealType: "breakfast" }])
      onFoodLogged?.()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to log food")
      toast({
        title: t("common.error"),
        description: t("toast.food_log_error"),
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Quick Add from Categories */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{t("food.quick_add")}</CardTitle>
          <CardDescription>{t("food.quick_add_desc")}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>{t("food.category")}</Label>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger>
                <SelectValue placeholder={t("food.select_category")} />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(FOOD_CATEGORIES).map(([key, category]) => (
                  <SelectItem key={key} value={key}>
                    {t(category.labelKey)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {selectedCategory && (
            <div className="space-y-2">
              <Label>{t("food.foods")}</Label>
              <div className="flex flex-wrap gap-2">
                {FOOD_CATEGORIES[selectedCategory as keyof typeof FOOD_CATEGORIES].foods.map((food) => (
                  <Badge
                    key={food}
                    variant="outline"
                    className="cursor-pointer hover:bg-primary hover:text-primary-foreground"
                    onClick={() => addFromCategory(food, selectedCategory)}
                  >
                    <Plus className="h-3 w-3 mr-1" />
                    {food}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Custom Food Input */}
          <div className="space-y-2">
            <Label htmlFor="custom-food">{t("food.other_foods")}</Label>
            <div className="flex gap-2">
              <Input
                id="custom-food"
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
                placeholder={t("food.other_placeholder")}
                onKeyPress={(e) => e.key === "Enter" && addCustomFood()}
              />
              <Button type="button" onClick={addCustomFood} disabled={!customInput.trim()}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Food Items Form */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{t("food.list_title")}</CardTitle>
          <CardDescription>{t("food.list_desc")}</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {foodItems.map((item, index) => (
              <div key={item.id} className="p-4 border rounded-lg space-y-4">
                <div className="flex justify-between items-center">
                  <h4 className="font-medium">
                    {t("food.item")} {index + 1}
                  </h4>
                  {foodItems.length > 1 && (
                    <Button type="button" variant="ghost" size="sm" onClick={() => removeFoodItem(item.id)}>
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>{t("food.name_quantity")}</Label>
                    <Textarea
                      value={item.input}
                      onChange={(e) => updateFoodItem(item.id, "input", e.target.value)}
                      placeholder={t("food.name_placeholder")}
                      rows={2}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>{t("food.meal_type")}</Label>
                    <Select value={item.mealType} onValueChange={(value) => updateFoodItem(item.id, "mealType", value)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {MEAL_TYPES.map((meal) => (
                          <SelectItem key={meal.value} value={meal.value}>
                            {t(meal.labelKey)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {item.category && (
                  <Badge variant="secondary">
                    {FOOD_CATEGORIES[item.category as keyof typeof FOOD_CATEGORIES]?.labelKey
                      ? t(FOOD_CATEGORIES[item.category as keyof typeof FOOD_CATEGORIES].labelKey)
                      : item.category}
                  </Badge>
                )}
              </div>
            ))}

            <div className="flex gap-2">
              <Button type="button" variant="outline" onClick={addFoodItem}>
                <Plus className="h-4 w-4 mr-2" />
                {t("food.add_more")}
              </Button>
            </div>

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {t("food.logging")}
                </>
              ) : (
                t("food.log_food")
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
