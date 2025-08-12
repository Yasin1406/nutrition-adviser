"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Separator } from "@/components/ui/separator"
import { apiService } from "@/lib/api"
import { Loader2, ShoppingCart, DollarSign, CheckCircle, AlertTriangle } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface ShoppingListItem {
  food_name: string
  category: string
  quantity: string
  price_per_unit: number
  total_price: number
  nutrients_provided: string[]
}

interface ShoppingListResponse {
  items: ShoppingListItem[]
  total_cost: number
  budget_remaining: number
  nutritional_coverage: Record<string, boolean>
}

const CATEGORY_LABELS = {
  Shakshabaji: "শাকসবজি | Vegetables",
  Dal: "ডাল | Pulses",
  Fal: "ফল | Fruits",
  Dugdhojato: "দুগ্ধজাত | Dairy",
  "Mach o Mangsho": "মাছ ও মাংস | Fish & Meat",
  "Tel o Chorbi": "তেল ও চর্বি | Oils & Fats",
  Other: "অন্যান্য | Other",
}

const NUTRIENT_LABELS = {
  iron: "আয়রন | Iron",
  protein: "প্রোটিন | Protein",
  vitamin_a: "ভিটামিন এ | Vitamin A",
  vitamin_c: "ভিটামিন সি | Vitamin C",
  vitamin_d: "ভিটামিন ডি | Vitamin D",
  calcium: "ক্যালসিয়াম | Calcium",
  calories: "ক্যালোরি | Calories",
  fiber: "ফাইবার | Fiber",
}

export function ShoppingListGenerator() {
  const [budget, setBudget] = useState("")
  const [preferences, setPreferences] = useState<string[]>([])
  const [shoppingList, setShoppingList] = useState<ShoppingListResponse | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { toast } = useToast()

  const handleGenerateList = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!budget || Number.parseFloat(budget) <= 0) {
      setError("দয়া করে একটি বৈধ বাজেট প্রবেশ করান | Please enter a valid budget")
      return
    }

    try {
      setIsLoading(true)
      setError(null)
      const result = await apiService.generateShoppingList(Number.parseFloat(budget), preferences)
      setShoppingList(result)
      toast({
        title: "সফল! | Success!",
        description: "কেনাকাটার তালিকা তৈরি হয়েছে | Shopping list generated successfully",
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate shopping list")
      toast({
        title: "ত্রুটি | Error",
        description: "কেনাকাটার তালিকা তৈরি করতে সমস্যা হয়েছে | Failed to generate shopping list",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Budget Input Form */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShoppingCart className="h-5 w-5" />
            কেনাকাটার তালিকা তৈরি করুন | Generate Shopping List
          </CardTitle>
          <CardDescription>
            আপনার বাজেট এবং পুষ্টির ঘাটতির ভিত্তিতে কেনাকাটার তালিকা তৈরি করুন
            <br />
            Generate a shopping list based on your budget and nutritional deficiencies
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleGenerateList} className="space-y-4">
            {error && (
              <Alert variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              <Label htmlFor="budget">সাপ্তাহিক বাজেট (টাকা) | Weekly Budget (BDT)</Label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="budget"
                  type="number"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  placeholder="যেমন: 1500 | e.g: 1500"
                  className="pl-10"
                  min="100"
                  max="10000"
                  step="50"
                  required
                />
              </div>
              <p className="text-xs text-muted-foreground">সাধারণত ১০০০-৩০০০ টাকা | Typically 1000-3000 BDT per week</p>
            </div>

            <Button type="submit" disabled={isLoading} className="w-full">
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  তালিকা তৈরি করা হচ্ছে... | Generating list...
                </>
              ) : (
                <>
                  <ShoppingCart className="mr-2 h-4 w-4" />
                  কেনাকাটার তালিকা তৈরি করুন | Generate Shopping List
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Shopping List Results */}
      {shoppingList && (
        <>
          {/* Budget Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="h-5 w-5 text-green-600" />
                বাজেট সারসংক্ষেপ | Budget Summary
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4 text-center">
                <div className="p-4 bg-blue-50 rounded-lg">
                  <p className="text-2xl font-bold text-blue-600">৳{shoppingList.total_cost}</p>
                  <p className="text-sm text-muted-foreground">মোট খরচ | Total Cost</p>
                </div>
                <div className="p-4 bg-green-50 rounded-lg">
                  <p className="text-2xl font-bold text-green-600">৳{shoppingList.budget_remaining}</p>
                  <p className="text-sm text-muted-foreground">অবশিষ্ট | Remaining</p>
                </div>
                <div className="p-4 bg-purple-50 rounded-lg">
                  <p className="text-2xl font-bold text-purple-600">
                    {Math.round(
                      (shoppingList.total_cost / (shoppingList.total_cost + shoppingList.budget_remaining)) * 100,
                    )}
                    %
                  </p>
                  <p className="text-sm text-muted-foreground">ব্যবহৃত | Used</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Nutritional Coverage */}
          <Card>
            <CardHeader>
              <CardTitle>পুষ্টি কভারেজ | Nutritional Coverage</CardTitle>
              <CardDescription>
                এই কেনাকাটা আপনার কোন পুষ্টির ঘাটতি পূরণ করবে | Which deficiencies this shopping will address
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {Object.entries(shoppingList.nutritional_coverage).map(([nutrient, covered]) => (
                  <Badge key={nutrient} variant={covered ? "default" : "secondary"} className="flex items-center gap-1">
                    {covered ? <CheckCircle className="h-3 w-3" /> : <AlertTriangle className="h-3 w-3" />}
                    {NUTRIENT_LABELS[nutrient as keyof typeof NUTRIENT_LABELS] || nutrient}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Shopping Items */}
          <Card>
            <CardHeader>
              <CardTitle>কেনাকাটার তালিকা | Shopping Items</CardTitle>
              <CardDescription>
                {shoppingList.items.length} টি পণ্য | {shoppingList.items.length} items
              </CardDescription>
            </CardHeader>
            <CardContent>
              {shoppingList.items.length === 0 ? (
                <div className="text-center py-8">
                  <ShoppingCart className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">
                    এই বাজেটে কোনো পণ্য পাওয়া যায়নি
                    <br />
                    No items found within this budget
                  </p>
                  <p className="text-sm text-muted-foreground mt-2">বাজেট বাড়ানোর চেষ্টা করুন | Try increasing your budget</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {shoppingList.items.map((item, index) => (
                    <div key={index} className="p-4 border rounded-lg">
                      <div className="flex justify-between items-start mb-2">
                        <div className="flex-1">
                          <h4 className="font-semibold text-lg">{item.food_name}</h4>
                          <p className="text-sm text-muted-foreground">
                            {CATEGORY_LABELS[item.category as keyof typeof CATEGORY_LABELS] || item.category}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-xl font-bold text-green-600">৳{item.total_price}</p>
                          <p className="text-sm text-muted-foreground">৳{item.price_per_unit}/kg</p>
                        </div>
                      </div>

                      <div className="flex justify-between items-center">
                        <div>
                          <p className="text-sm font-medium">পরিমাণ | Quantity: {item.quantity}</p>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {item.nutrients_provided.map((nutrient) => (
                            <Badge key={nutrient} variant="outline" className="text-xs">
                              {NUTRIENT_LABELS[nutrient as keyof typeof NUTRIENT_LABELS] || nutrient}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}

                  <Separator />

                  <div className="flex justify-between items-center font-semibold text-lg">
                    <span>মোট | Total:</span>
                    <span className="text-green-600">৳{shoppingList.total_cost}</span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}

      {/* No Analysis Warning */}
      {!shoppingList && !isLoading && (
        <Card>
          <CardContent className="text-center py-8">
            <AlertTriangle className="h-12 w-12 text-yellow-500 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">পুষ্টি বিশ্লেষণ প্রয়োজন | Nutrition Analysis Required</h3>
            <p className="text-muted-foreground mb-4">
              কেনাকাটার তালিকা তৈরি করতে প্রথমে আপনার পুষ্টি বিশ্লেষণ করুন
              <br />
              Please complete your nutrition analysis first to generate a shopping list
            </p>
            <p className="text-sm text-muted-foreground">
              "বিশ্লেষণ" ট্যাবে গিয়ে আপনার পুষ্টি বিশ্লেষণ করুন
              <br />
              Go to the "Analysis" tab to analyze your nutrition
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
