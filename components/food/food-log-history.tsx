"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { apiService } from "@/lib/api"
import { Loader2, Calendar, Clock, Utensils } from "lucide-react"
import { format } from "date-fns"

interface FoodLog {
  id: number
  food_name: string
  category: string
  quantity: number
  unit: string
  meal_type: string
  date: string
  created_at: string
}

const MEAL_TYPE_LABELS = {
  breakfast: "সকালের নাস্তা | Breakfast",
  lunch: "দুপুরের খাবার | Lunch",
  dinner: "রাতের খাবার | Dinner",
  snack: "নাস্তা | Snack",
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

export function FoodLogHistory({ refreshTrigger }: { refreshTrigger?: number }) {
  const [foodLogs, setFoodLogs] = useState<FoodLog[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [days, setDays] = useState(7)

  const fetchFoodLogs = async () => {
    try {
      setIsLoading(true)
      setError(null)
      const logs = await apiService.getFoodLogs(days)
      setFoodLogs(logs)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch food logs")
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchFoodLogs()
  }, [days, refreshTrigger])

  // Group logs by date
  const groupedLogs = foodLogs.reduce(
    (groups, log) => {
      const date = log.date
      if (!groups[date]) {
        groups[date] = []
      }
      groups[date].push(log)
      return groups
    },
    {} as Record<string, FoodLog[]>,
  )

  // Sort dates in descending order
  const sortedDates = Object.keys(groupedLogs).sort((a, b) => new Date(b).getTime() - new Date(a).getTime())

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
            <p className="text-muted-foreground">লোড হচ্ছে... | Loading...</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="text-lg">খাবারের ইতিহাস | Food History</CardTitle>
              <CardDescription>
                গত {days} দিনের খাবারের রেকর্ড | Food records from the last {days} days
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Button variant={days === 3 ? "default" : "outline"} size="sm" onClick={() => setDays(3)}>
                ৩ দিন | 3 Days
              </Button>
              <Button variant={days === 7 ? "default" : "outline"} size="sm" onClick={() => setDays(7)}>
                ৭ দিন | 7 Days
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {error && (
            <Alert variant="destructive" className="mb-4">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {foodLogs.length === 0 ? (
            <div className="text-center py-8">
              <Utensils className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">এখনো কোনো খাবার লগ করা হয়নি | No food logs yet</p>
              <p className="text-sm text-muted-foreground mt-2">
                উপরের ফর্ম ব্যবহার করে খাবার লগ করুন | Use the form above to log your food
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {sortedDates.map((date) => (
                <div key={date} className="space-y-3">
                  <div className="flex items-center gap-2 pb-2 border-b">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <h3 className="font-semibold">{format(new Date(date), "EEEE, MMMM d, yyyy")}</h3>
                  </div>

                  <div className="grid gap-3">
                    {groupedLogs[date]
                      .sort((a, b) => {
                        const mealOrder = { breakfast: 0, lunch: 1, snack: 2, dinner: 3 }
                        return (
                          mealOrder[a.meal_type as keyof typeof mealOrder] -
                          mealOrder[b.meal_type as keyof typeof mealOrder]
                        )
                      })
                      .map((log) => (
                        <div key={log.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <Clock className="h-3 w-3 text-muted-foreground" />
                              <span className="text-sm font-medium">
                                {MEAL_TYPE_LABELS[log.meal_type as keyof typeof MEAL_TYPE_LABELS]}
                              </span>
                            </div>
                            <p className="font-medium">{log.food_name}</p>
                            <p className="text-sm text-muted-foreground">
                              {log.quantity} {log.unit}
                            </p>
                          </div>
                          <div className="text-right">
                            <Badge variant="secondary" className="mb-1">
                              {CATEGORY_LABELS[log.category as keyof typeof CATEGORY_LABELS] || log.category}
                            </Badge>
                            <p className="text-xs text-muted-foreground">
                              {format(new Date(log.created_at), "h:mm a")}
                            </p>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
