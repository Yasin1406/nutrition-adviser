"use client"

import { useState } from "react"
import { ProtectedRoute } from "@/components/auth/protected-route"
import { FoodLoggingForm } from "@/components/food/food-logging-form"
import { FoodLogHistory } from "@/components/food/food-log-history"
import { NutritionAnalysis } from "@/components/analysis/nutrition-analysis"
import { ShoppingListGenerator } from "@/components/shopping/shopping-list-generator"
import { WeeklyReport } from "@/components/reports/weekly-report"
import { AIFoodParser } from "@/components/food/ai-food-parser"
import { Header } from "@/components/ui/header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useAuth } from "@/contexts/auth-context"
import { useLanguage } from "@/contexts/language-context"
import { Utensils, BarChart3, ShoppingCart, Calendar, User } from "lucide-react"

export default function DashboardPage() {
  const { user } = useAuth()
  const { t } = useLanguage()
  const [refreshTrigger, setRefreshTrigger] = useState(0)

  const handleFoodLogged = () => {
    setRefreshTrigger((prev) => prev + 1)
  }

  const handleFoodsParsed = (foods: any[]) => {
    // Handle parsed foods from AI
    handleFoodLogged()
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
        <Header />

        {/* Main Content */}
        <div className="container mx-auto px-4 py-8">
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-gray-900">
              {t("dashboard.welcome")}, {user?.name}
            </h1>
            <p className="text-muted-foreground mt-2">
              {user?.age} {t("auth.age").split(" | ")[0]} • {user?.height}cm • {user?.weight}kg
            </p>
          </div>

          <Tabs defaultValue="log-food" className="space-y-6">
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="log-food" className="flex items-center gap-2">
                <Utensils className="h-4 w-4" />
                {t("dashboard.food_log")}
              </TabsTrigger>
              <TabsTrigger value="analysis" className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4" />
                {t("dashboard.analysis")}
              </TabsTrigger>
              <TabsTrigger value="shopping" className="flex items-center gap-2">
                <ShoppingCart className="h-4 w-4" />
                {t("dashboard.shopping")}
              </TabsTrigger>
              <TabsTrigger value="reports" className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                {t("dashboard.reports")}
              </TabsTrigger>
              <TabsTrigger value="profile" className="flex items-center gap-2">
                <User className="h-4 w-4" />
                {t("nav.profile")}
              </TabsTrigger>
            </TabsList>

            <TabsContent value="log-food" className="space-y-6">
              <div className="mb-6">
                <AIFoodParser onFoodsParsed={handleFoodsParsed} />
              </div>

              <div className="grid lg:grid-cols-2 gap-6">
                <div>
                  <FoodLoggingForm onFoodLogged={handleFoodLogged} />
                </div>
                <div>
                  <FoodLogHistory refreshTrigger={refreshTrigger} />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="analysis">
              <NutritionAnalysis refreshTrigger={refreshTrigger} />
            </TabsContent>

            <TabsContent value="shopping">
              <ShoppingListGenerator />
            </TabsContent>

            <TabsContent value="reports">
              <WeeklyReport />
            </TabsContent>

            <TabsContent value="profile">
              <Card>
                <CardHeader>
                  <CardTitle>{t("nav.profile")}</CardTitle>
                  <CardDescription>{t("nav.profile").split(" | ")[0]} তথ্য | Profile information</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">{t("auth.name")}</p>
                      <p className="text-lg">{user?.name}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">{t("auth.email")}</p>
                      <p className="text-lg">{user?.email}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">{t("auth.age")}</p>
                      <p className="text-lg">{user?.age}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">{t("auth.gender")}</p>
                      <p className="text-lg">{user?.gender === "male" ? "পুরুষ | Male" : "মহিলা | Female"}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">{t("auth.height")}</p>
                      <p className="text-lg">{user?.height} cm</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">{t("auth.weight")}</p>
                      <p className="text-lg">{user?.weight} kg</p>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">{t("auth.activity")}</p>
                    <p className="text-lg capitalize">{user?.activity_level?.replace("_", " ")}</p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </ProtectedRoute>
  )
}
