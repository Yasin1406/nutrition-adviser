"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/contexts/auth-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Utensils, Brain, ShoppingCart, BarChart3 } from "lucide-react"

export default function HomePage() {
  const { isAuthenticated, isLoading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.push("/dashboard")
    }
  }, [isAuthenticated, isLoading, router])

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-muted-foreground">লোড হচ্ছে... | Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
            <span className="text-green-600">এআই পুষ্টি পরামর্শদাতা</span>
            <br />
            <span className="text-2xl md:text-3xl text-gray-600">AI Nutrition Advisor</span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            বাংলাদেশের জন্য বিশেষভাবে ডিজাইন করা এআই-চালিত পুষ্টি পরামর্শ সিস্টেম
            <br />
            <span className="text-lg">AI-powered nutrition guidance system designed specifically for Bangladesh</span>
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="text-lg px-8 py-3" onClick={() => router.push("/auth")}>
              শুরু করুন | Get Started
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="text-lg px-8 py-3 bg-transparent"
              onClick={() => router.push("/auth")}
            >
              লগইন | Sign In
            </Button>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          <Card className="text-center">
            <CardHeader>
              <Utensils className="h-12 w-12 text-green-600 mx-auto mb-4" />
              <CardTitle className="text-lg">খাদ্য লগিং | Food Logging</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                বাংলা ও ইংরেজিতে খাবার রেকর্ড করুন
                <br />
                Log your meals in Bangla or English
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardHeader>
              <Brain className="h-12 w-12 text-blue-600 mx-auto mb-4" />
              <CardTitle className="text-lg">এআই বিশ্লেষণ | AI Analysis</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                পুষ্টির ঘাটতি শনাক্ত করুন
                <br />
                Detect nutritional deficiencies
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardHeader>
              <ShoppingCart className="h-12 w-12 text-purple-600 mx-auto mb-4" />
              <CardTitle className="text-lg">কেনাকাটার তালিকা | Shopping List</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                বাজেট অনুযায়ী কেনাকাটার পরামর্শ
                <br />
                Budget-based shopping recommendations
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardHeader>
              <BarChart3 className="h-12 w-12 text-orange-600 mx-auto mb-4" />
              <CardTitle className="text-lg">সাপ্তাহিক রিপোর্ট | Weekly Reports</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                পুষ্টির অগ্রগতি ট্র্যাক করুন
                <br />
                Track your nutrition progress
              </CardDescription>
            </CardContent>
          </Card>
        </div>

        {/* About Section */}
        <div className="text-center">
          <Card className="max-w-4xl mx-auto">
            <CardHeader>
              <CardTitle className="text-2xl">বাংলাদেশের জন্য বিশেষভাবে তৈরি | Built for Bangladesh</CardTitle>
            </CardHeader>
            <CardContent className="text-left space-y-4">
              <p className="text-gray-600">
                আমাদের এআই সিস্টেম বাংলাদেশের স্থানীয় খাবার এবং পুষ্টির চাহিদা বিবেচনা করে তৈরি। WHO গাইডলাইন অনুসরণ করে আমরা আপনার পুষ্টির
                ঘাটতি শনাক্ত করি এবং স্থানীয় বাজারের দাম অনুযায়ী কেনাকাটার পরামর্শ দিই।
              </p>
              <p className="text-gray-600">
                Our AI system is built considering local Bangladeshi foods and nutritional needs. Following WHO
                guidelines, we detect your nutritional deficiencies and provide shopping recommendations based on local
                market prices.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
