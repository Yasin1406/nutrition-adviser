"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { useAuth } from "@/contexts/auth-context"
import { Loader2 } from "lucide-react"

interface RegisterFormProps {
  onSwitchToLogin?: () => void
}

export function RegisterForm({ onSwitchToLogin }: RegisterFormProps) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    age: "",
    height: "",
    weight: "",
    gender: "",
    activity_level: "",
  })

  const { register, isLoading, error, clearError } = useAuth()
  const router = useRouter()

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    clearError()

    // Validation
    if (formData.password !== formData.confirmPassword) {
      return // Could add error state for password mismatch
    }

    if (!formData.gender || !formData.activity_level) {
      return // Could add error state for required fields
    }

    try {
      await register({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        age: Number.parseInt(formData.age),
        height: Number.parseFloat(formData.height),
        weight: Number.parseFloat(formData.weight),
        gender: formData.gender,
        activity_level: formData.activity_level,
      })
      router.push("/dashboard")
    } catch (err) {
      // Error is handled by the auth context
    }
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl font-bold">নিবন্ধন | Register</CardTitle>
        <CardDescription>নতুন অ্যাকাউন্ট তৈরি করুন | Create a new account</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-2">
            <Label htmlFor="name">নাম | Name</Label>
            <Input
              id="name"
              type="text"
              value={formData.name}
              onChange={(e) => handleInputChange("name", e.target.value)}
              placeholder="আপনার নাম | Your name"
              required
              disabled={isLoading}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">ইমেইল | Email</Label>
            <Input
              id="email"
              type="email"
              value={formData.email}
              onChange={(e) => handleInputChange("email", e.target.value)}
              placeholder="your@email.com"
              required
              disabled={isLoading}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="age">বয়স | Age</Label>
              <Input
                id="age"
                type="number"
                value={formData.age}
                onChange={(e) => handleInputChange("age", e.target.value)}
                placeholder="25"
                min="13"
                max="100"
                required
                disabled={isLoading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="gender">লিঙ্গ | Gender</Label>
              <Select value={formData.gender} onValueChange={(value) => handleInputChange("gender", value)}>
                <SelectTrigger>
                  <SelectValue placeholder="নির্বাচন করুন | Select" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="male">পুরুষ | Male</SelectItem>
                  <SelectItem value="female">মহিলা | Female</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="height">উচ্চতা (সেমি) | Height (cm)</Label>
              <Input
                id="height"
                type="number"
                value={formData.height}
                onChange={(e) => handleInputChange("height", e.target.value)}
                placeholder="170"
                min="100"
                max="250"
                required
                disabled={isLoading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="weight">ওজন (কেজি) | Weight (kg)</Label>
              <Input
                id="weight"
                type="number"
                value={formData.weight}
                onChange={(e) => handleInputChange("weight", e.target.value)}
                placeholder="65"
                min="30"
                max="200"
                step="0.1"
                required
                disabled={isLoading}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="activity">কার্যকলাপের মাত্রা | Activity Level</Label>
            <Select
              value={formData.activity_level}
              onValueChange={(value) => handleInputChange("activity_level", value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="নির্বাচন করুন | Select" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="sedentary">বসে থাকা | Sedentary</SelectItem>
                <SelectItem value="light">হালকা | Light</SelectItem>
                <SelectItem value="moderate">মাঝারি | Moderate</SelectItem>
                <SelectItem value="active">সক্রিয় | Active</SelectItem>
                <SelectItem value="very_active">অত্যন্ত সক্রিয় | Very Active</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">পাসওয়ার্ড | Password</Label>
            <Input
              id="password"
              type="password"
              value={formData.password}
              onChange={(e) => handleInputChange("password", e.target.value)}
              placeholder="••••••••"
              required
              disabled={isLoading}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="confirmPassword">পাসওয়ার্ড নিশ্চিত করুন | Confirm Password</Label>
            <Input
              id="confirmPassword"
              type="password"
              value={formData.confirmPassword}
              onChange={(e) => handleInputChange("confirmPassword", e.target.value)}
              placeholder="••••••••"
              required
              disabled={isLoading}
            />
          </div>

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                নিবন্ধন করা হচ্ছে... | Registering...
              </>
            ) : (
              "নিবন্ধন করুন | Register"
            )}
          </Button>
        </form>

        {onSwitchToLogin && (
          <div className="mt-4 text-center text-sm">
            <span className="text-muted-foreground">ইতিমধ্যে অ্যাকাউন্ট আছে? | Already have an account? </span>
            <Button variant="link" className="p-0 h-auto font-normal" onClick={onSwitchToLogin}>
              লগইন করুন | Sign in
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
