"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { apiService } from "@/lib/api"
import { Loader2, Calendar, TrendingUp, TrendingDown, Minus, BarChart3 } from "lucide-react"
import { format, subDays, startOfWeek, endOfWeek } from "date-fns"

interface WeeklyStats {
  totalFoods: number
  totalCalories: number
  avgScore: number
  topCategories: string[]
  deficiencyTrend: string[]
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

export function WeeklyReport() {
  const [weeklyStats, setWeeklyStats] = useState<WeeklyStats | null>(null)
  const [foodLogs, setFoodLogs] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchWeeklyData = async () => {
    try {
      setIsLoading(true)
      setError(null)

      // Fetch food logs for the week
      const logs = await apiService.getFoodLogs(7)
      setFoodLogs(logs)

      // Calculate weekly statistics
      const stats = calculateWeeklyStats(logs)
      setWeeklyStats(stats)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch weekly data")
    } finally {
      setIsLoading(false)
    }
  }

  const calculateWeeklyStats = (logs: any[]): WeeklyStats => {
    const totalFoods = logs.length
    const totalCalories = logs.reduce((sum, log) => sum + log.quantity * 2, 0) // Simplified calorie calculation

    // Calculate category distribution
    const categoryCount: Record<string, number> = {}
    logs.forEach((log) => {
      categoryCount[log.category] = (categoryCount[log.category] || 0) + 1
    })

    const topCategories = Object.entries(categoryCount)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 3)
      .map(([category]) => category)

    return {
      totalFoods,
      totalCalories,
      avgScore: 75, // This would come from actual analysis
      topCategories,
      deficiencyTrend: ["iron", "vitamin_d"], // This would come from trend analysis
    }
  }

  useEffect(() => {
    fetchWeeklyData()
  }, [])

  const currentWeekStart = startOfWeek(new Date())
  const currentWeekEnd = endOfWeek(new Date())

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
            <p className="text-muted-foreground">রিপোর্ট লোড হচ্ছে... | Loading report...</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">সাপ্তাহিক রিপোর্ট | Weekly Report</h2>
          <p className="text-muted-foreground">
            {format(currentWeekStart, "MMM d")} - {format(currentWeekEnd, "MMM d, yyyy")}
          </p>
        </div>
        <Button onClick={fetchWeeklyData} disabled={isLoading} variant="outline">
          <BarChart3 className="h-4 w-4 mr-2" />
          রিফ্রেশ | Refresh
        </Button>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {weeklyStats && (
        <>
          {/* Overview Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4 text-center">
                <p className="text-2xl font-bold text-blue-600">{weeklyStats.totalFoods}</p>
                <p className="text-sm text-muted-foreground">খাবার লগ | Food Logs</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4 text-center">
                <p className="text-2xl font-bold text-green-600">{Math.round(weeklyStats.totalCalories)}</p>
                <p className="text-sm text-muted-foreground">মোট ক্যালোরি | Total Calories</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4 text-center">
                <p className="text-2xl font-bold text-purple-600">{weeklyStats.avgScore}/100</p>
                <p className="text-sm text-muted-foreground">গড় স্কোর | Avg Score</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4 text-center">
                <p className="text-2xl font-bold text-orange-600">{Math.round(weeklyStats.totalCalories / 7)}</p>
                <p className="text-sm text-muted-foreground">দৈনিক গড় | Daily Avg</p>
              </CardContent>
            </Card>
          </div>

          {/* Top Food Categories */}
          <Card>
            <CardHeader>
              <CardTitle>প্রধান খাদ্য বিভাগ | Top Food Categories</CardTitle>
              <CardDescription>এই সপ্তাহে সবচেয়ে বেশি খাওয়া খাবারের ধরন | Most consumed food types this week</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {weeklyStats.topCategories.map((category, index) => {
                  const count = foodLogs.filter((log) => log.category === category).length
                  const percentage = (count / weeklyStats.totalFoods) * 100

                  return (
                    <div key={category} className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium">
                          #{index + 1} {CATEGORY_LABELS[category as keyof typeof CATEGORY_LABELS] || category}
                        </span>
                        <span className="text-sm text-muted-foreground">
                          {count} বার | {count} times ({Math.round(percentage)}%)
                        </span>
                      </div>
                      <Progress value={percentage} className="h-2" />
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>

          {/* Daily Breakdown */}
          <Card>
            <CardHeader>
              <CardTitle>দৈনিক ভাঙ্গন | Daily Breakdown</CardTitle>
              <CardDescription>প্রতিদিনের খাবার লগের সংখ্যা | Number of food logs per day</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {Array.from({ length: 7 }, (_, i) => {
                  const date = subDays(new Date(), 6 - i)
                  const dayLogs = foodLogs.filter((log) => {
                    const logDate = new Date(log.date)
                    return logDate.toDateString() === date.toDateString()
                  })

                  const dayName = format(date, "EEEE")
                  const dayNameBangla = {
                    Sunday: "রবিবার",
                    Monday: "সোমবার",
                    Tuesday: "মঙ্গলবার",
                    Wednesday: "বুধবার",
                    Thursday: "বৃহস্পতিবার",
                    Friday: "শুক্রবার",
                    Saturday: "শনিবার",
                  }[dayName]

                  return (
                    <div key={i} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <div>
                        <p className="font-medium">
                          {dayNameBangla} | {dayName}
                        </p>
                        <p className="text-sm text-muted-foreground">{format(date, "MMM d")}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-semibold">{dayLogs.length}</p>
                        <p className="text-xs text-muted-foreground">খাবার | foods</p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>

          {/* Nutrition Trends */}
          <Card>
            <CardHeader>
              <CardTitle>পুষ্টির প্রবণতা | Nutrition Trends</CardTitle>
              <CardDescription>আপনার পুষ্টির অবস্থার পরিবর্তন | Changes in your nutritional status</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg">
                  <TrendingUp className="h-5 w-5 text-green-600" />
                  <div>
                    <p className="font-medium text-green-800">উন্নতি | Improvement</p>
                    <p className="text-sm text-green-600">নিয়মিত খাবার লগ করছেন | Consistently logging food</p>
                  </div>
                </div>

                {weeklyStats.deficiencyTrend.length > 0 && (
                  <div className="flex items-center gap-3 p-3 bg-yellow-50 rounded-lg">
                    <TrendingDown className="h-5 w-5 text-yellow-600" />
                    <div>
                      <p className="font-medium text-yellow-800">মনোযোগ প্রয়োজন | Needs Attention</p>
                      <p className="text-sm text-yellow-600">
                        কিছু পুষ্টির ঘাটতি রয়েছে | Some nutritional deficiencies persist
                      </p>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {weeklyStats.deficiencyTrend.map((deficiency) => (
                          <Badge key={deficiency} variant="outline" className="text-xs">
                            {deficiency}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
                  <Minus className="h-5 w-5 text-blue-600" />
                  <div>
                    <p className="font-medium text-blue-800">পরামর্শ | Recommendation</p>
                    <p className="text-sm text-blue-600">
                      আরো বৈচিত্র্যময় খাবার খাওয়ার চেষ্টা করুন | Try to eat more variety of foods
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {/* No Data Message */}
      {!weeklyStats && !isLoading && (
        <Card>
          <CardContent className="text-center py-8">
            <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">কোনো ডেটা নেই | No Data Available</h3>
            <p className="text-muted-foreground">
              এই সপ্তাহে কোনো খাবার লগ করা হয়নি
              <br />
              No food logs found for this week
            </p>
            <p className="text-sm text-muted-foreground mt-2">
              খাবার লগ করা শুরু করুন রিপোর্ট দেখতে | Start logging food to see reports
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
