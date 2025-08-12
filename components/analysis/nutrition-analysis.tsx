"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { apiService } from "@/lib/api"
import { Loader2, TrendingUp, AlertTriangle, CheckCircle, RefreshCw } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface NutrientAnalysis {
  calories: number
  protein: number
  carbs: number
  fat: number
  vitamins: Record<string, number>
  minerals: Record<string, number>
  deficiencies: string[]
  recommendations: string[]
  score: number
}

const NUTRIENT_LABELS = {
  calories: "ক্যালোরি | Calories",
  protein: "প্রোটিন | Protein",
  carbs: "কার্বোহাইড্রেট | Carbs",
  fat: "চর্বি | Fat",
  vitamin_a: "ভিটামিন এ | Vitamin A",
  vitamin_c: "ভিটামিন সি | Vitamin C",
  vitamin_d: "ভিটামিন ডি | Vitamin D",
  vitamin_b12: "ভিটামিন বি১২ | Vitamin B12",
  folate: "ফোলেট | Folate",
  iron: "আয়রন | Iron",
  calcium: "ক্যালসিয়াম | Calcium",
}

const DEFICIENCY_LABELS = {
  iron: "আয়রনের ঘাটতি | Iron Deficiency",
  protein: "প্রোটিনের ঘাটতি | Protein Deficiency",
  vitamin_a: "ভিটামিন এ এর ঘাটতি | Vitamin A Deficiency",
  vitamin_c: "ভিটামিন সি এর ঘাটতি | Vitamin C Deficiency",
  vitamin_d: "ভিটামিন ডি এর ঘাটতি | Vitamin D Deficiency",
  calcium: "ক্যালসিয়ামের ঘাটতি | Calcium Deficiency",
  calories: "ক্যালোরির ঘাটতি | Calorie Deficiency",
  fiber: "ফাইবারের ঘাটতি | Fiber Deficiency",
}

export function NutritionAnalysis({ refreshTrigger }: { refreshTrigger?: number }) {
  const [analysis, setAnalysis] = useState<NutrientAnalysis | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { toast } = useToast()

  const fetchAnalysis = async () => {
    try {
      setIsLoading(true)
      setError(null)
      const result = await apiService.analyzeNutrients()
      setAnalysis(result)
      toast({
        title: "বিশ্লেষণ সম্পন্ন | Analysis Complete",
        description: "আপনার পুষ্টি বিশ্লেষণ প্রস্তুত | Your nutrition analysis is ready",
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to analyze nutrition")
      toast({
        title: "ত্রুটি | Error",
        description: "পুষ্টি বিশ্লেষণে সমস্যা হয়েছে | Failed to analyze nutrition",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (refreshTrigger !== undefined) {
      fetchAnalysis()
    }
  }, [refreshTrigger])

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600"
    if (score >= 60) return "text-yellow-600"
    return "text-red-600"
  }

  const getScoreLabel = (score: number) => {
    if (score >= 80) return "চমৎকার | Excellent"
    if (score >= 60) return "ভালো | Good"
    if (score >= 40) return "গড় | Average"
    return "উন্নতি প্রয়োজন | Needs Improvement"
  }

  const calculateNutrientPercentage = (current: number, target: number) => {
    return Math.min(100, (current / target) * 100)
  }

  // Estimated daily targets (simplified)
  const targets = {
    calories: 2000,
    protein: 50,
    carbs: 250,
    fat: 65,
  }

  if (!analysis && !isLoading && !error) {
    return (
      <Card>
        <CardHeader className="text-center">
          <CardTitle className="text-xl">পুষ্টি বিশ্লেষণ | Nutrition Analysis</CardTitle>
          <CardDescription>আপনার খাবারের পুষ্টিগুণ বিশ্লেষণ করুন | Analyze the nutritional value of your food</CardDescription>
        </CardHeader>
        <CardContent className="text-center space-y-4">
          <TrendingUp className="h-16 w-16 text-muted-foreground mx-auto" />
          <p className="text-muted-foreground">
            বিশ্লেষণ শুরু করতে নিচের বোতামে ক্লিক করুন
            <br />
            Click the button below to start analysis
          </p>
          <Button onClick={fetchAnalysis} size="lg">
            <TrendingUp className="h-4 w-4 mr-2" />
            বিশ্লেষণ শুরু করুন | Start Analysis
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header with Refresh Button */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">পুষ্টি বিশ্লেষণ | Nutrition Analysis</h2>
          <p className="text-muted-foreground">গত ৭ দিনের খাবারের ভিত্তিতে | Based on last 7 days of food logs</p>
        </div>
        <Button onClick={fetchAnalysis} disabled={isLoading} variant="outline">
          <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? "animate-spin" : ""}`} />
          রিফ্রেশ | Refresh
        </Button>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {isLoading && (
        <Card>
          <CardContent className="flex items-center justify-center py-8">
            <div className="text-center">
              <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
              <p className="text-muted-foreground">বিশ্লেষণ করা হচ্ছে... | Analyzing...</p>
            </div>
          </CardContent>
        </Card>
      )}

      {analysis && (
        <>
          {/* Overall Score */}
          <Card>
            <CardHeader className="text-center">
              <CardTitle className="text-3xl font-bold">
                <span className={getScoreColor(analysis.score)}>{Math.round(analysis.score)}/100</span>
              </CardTitle>
              <CardDescription className="text-lg">
                <span className={getScoreColor(analysis.score)}>{getScoreLabel(analysis.score)}</span>
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Progress value={analysis.score} className="h-3" />
            </CardContent>
          </Card>

          {/* Macronutrients */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                প্রধান পুষ্টি উপাদান | Macronutrients
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center p-4 bg-muted/50 rounded-lg">
                  <p className="text-2xl font-bold text-blue-600">{Math.round(analysis.calories)}</p>
                  <p className="text-sm text-muted-foreground">{NUTRIENT_LABELS.calories}</p>
                  <Progress value={calculateNutrientPercentage(analysis.calories, targets.calories)} className="mt-2" />
                </div>
                <div className="text-center p-4 bg-muted/50 rounded-lg">
                  <p className="text-2xl font-bold text-green-600">{Math.round(analysis.protein)}g</p>
                  <p className="text-sm text-muted-foreground">{NUTRIENT_LABELS.protein}</p>
                  <Progress value={calculateNutrientPercentage(analysis.protein, targets.protein)} className="mt-2" />
                </div>
                <div className="text-center p-4 bg-muted/50 rounded-lg">
                  <p className="text-2xl font-bold text-orange-600">{Math.round(analysis.carbs)}g</p>
                  <p className="text-sm text-muted-foreground">{NUTRIENT_LABELS.carbs}</p>
                  <Progress value={calculateNutrientPercentage(analysis.carbs, targets.carbs)} className="mt-2" />
                </div>
                <div className="text-center p-4 bg-muted/50 rounded-lg">
                  <p className="text-2xl font-bold text-purple-600">{Math.round(analysis.fat)}g</p>
                  <p className="text-sm text-muted-foreground">{NUTRIENT_LABELS.fat}</p>
                  <Progress value={calculateNutrientPercentage(analysis.fat, targets.fat)} className="mt-2" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Vitamins and Minerals */}
          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>ভিটামিন | Vitamins</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {Object.entries(analysis.vitamins).map(([vitamin, value]) => (
                  <div key={vitamin} className="flex justify-between items-center">
                    <span className="text-sm">{NUTRIENT_LABELS[vitamin as keyof typeof NUTRIENT_LABELS]}</span>
                    <span className="font-medium">{Math.round(value * 10) / 10}</span>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>খনিজ পদার্থ | Minerals</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {Object.entries(analysis.minerals).map(([mineral, value]) => (
                  <div key={mineral} className="flex justify-between items-center">
                    <span className="text-sm">{NUTRIENT_LABELS[mineral as keyof typeof NUTRIENT_LABELS]}</span>
                    <span className="font-medium">{Math.round(value * 10) / 10}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Deficiencies */}
          {analysis.deficiencies.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-red-600">
                  <AlertTriangle className="h-5 w-5" />
                  পুষ্টির ঘাটতি | Nutritional Deficiencies
                </CardTitle>
                <CardDescription>
                  নিচের পুষ্টি উপাদানগুলোর ঘাটতি রয়েছে | You have deficiencies in the following nutrients
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {analysis.deficiencies.map((deficiency) => (
                    <Badge key={deficiency} variant="destructive">
                      {DEFICIENCY_LABELS[deficiency as keyof typeof DEFICIENCY_LABELS] || deficiency}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Recommendations */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-green-600">
                <CheckCircle className="h-5 w-5" />
                সুপারিশ | Recommendations
              </CardTitle>
              <CardDescription>আপনার পুষ্টি উন্নতির জন্য পরামর্শ | Suggestions to improve your nutrition</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {analysis.recommendations.map((recommendation, index) => (
                  <div key={index} className="flex items-start gap-3 p-3 bg-green-50 rounded-lg">
                    <CheckCircle className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                    <p className="text-sm">{recommendation}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* No Deficiencies Message */}
          {analysis.deficiencies.length === 0 && (
            <Card>
              <CardContent className="text-center py-8">
                <CheckCircle className="h-16 w-16 text-green-600 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-green-600 mb-2">চমৎকার! | Excellent!</h3>
                <p className="text-muted-foreground">
                  আপনার কোনো বড় পুষ্টির ঘাটতি নেই
                  <br />
                  You don't have any major nutritional deficiencies
                </p>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  )
}
