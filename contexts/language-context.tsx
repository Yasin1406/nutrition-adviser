"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"

type Language = "bn" | "en"

interface LanguageContextType {
  language: Language
  setLanguage: (lang: Language) => void
  t: (key: string) => string
}

const translations = {
  // Navigation & Common
  "nav.dashboard": "ড্যাশবোর্ড | Dashboard",
  "nav.profile": "প্রোফাইল | Profile",
  "nav.logout": "লগআউট | Logout",
  "common.loading": "লোড হচ্ছে... | Loading...",
  "common.error": "ত্রুটি | Error",
  "common.success": "সফল | Success",
  "common.submit": "জমা দিন | Submit",
  "common.cancel": "বাতিল | Cancel",
  "common.save": "সংরক্ষণ | Save",
  "common.edit": "সম্পাদনা | Edit",
  "common.delete": "মুছুন | Delete",

  // Auth
  "auth.login": "লগইন | Login",
  "auth.register": "নিবন্ধন | Register",
  "auth.email": "ইমেইল | Email",
  "auth.password": "পাসওয়ার্ড | Password",
  "auth.name": "নাম | Name",
  "auth.age": "বয়স | Age",
  "auth.height": "উচ্চতা (সেমি) | Height (cm)",
  "auth.weight": "ওজন (কেজি) | Weight (kg)",
  "auth.gender": "লিঙ্গ | Gender",
  "auth.activity": "কার্যকলাপের স্তর | Activity Level",

  // Food Categories
  "food.vegetables": "শাকসবজি | Vegetables",
  "food.pulses": "ডাল | Pulses",
  "food.fruits": "ফল | Fruits",
  "food.dairy": "দুগ্ধজাত | Dairy",
  "food.meat": "মাছ ও মাংস | Fish & Meat",
  "food.oils": "তেল ও চর্বি | Oils & Fats",
  "food.carbohydrates": "শর্করা | Carbohydrates",
  "food.other": "অন্যান্য | Other",

  // Food Logging
  "food.quick_add": "দ্রুত যোগ করুন | Quick Add",
  "food.quick_add_desc": "নিচের তালিকা থেকে খাবার নির্বাচন করুন | Select foods from the categories below",
  "food.category": "খাদ্য বিভাগ | Food Category",
  "food.select_category": "বিভাগ নির্বাচন করুন | Select category",
  "food.foods": "খাবার | Foods",
  "food.other_foods": "অন্যান্য খাবার | Other Foods",
  "food.other_placeholder": "যেমন: ভাত, রুটি, মাছের তরকারি | e.g: rice, bread, fish curry",
  "food.list_title": "খাবারের তালিকা | Food List",
  "food.list_desc": "আপনার খাওয়া খাবারের বিস্তারিত তথ্য দিন | Provide details of the foods you ate",
  "food.item": "খাবার | Food",
  "food.name_quantity": "খাবারের নাম ও পরিমাণ | Food Name & Quantity",
  "food.name_placeholder": "যেমন: ২০০ গ্রাম আলু, ১ কাপ দুধ | e.g: 200g potato, 1 cup milk",
  "food.meal_type": "খাবারের সময় | Meal Type",
  "food.add_more": "আরো খাবার যোগ করুন | Add More Food",
  "food.log_food": "খাবার লগ করুন | Log Food",
  "food.logging": "লগ করা হচ্ছে... | Logging...",

  // Meal Types
  "meal.breakfast": "সকালের নাস্তা | Breakfast",
  "meal.lunch": "দুপুরের খাবার | Lunch",
  "meal.dinner": "রাতের খাবার | Dinner",
  "meal.snack": "নাস্তা | Snack",

  // Dashboard
  "dashboard.title": "পুষ্টি উপদেষ্টা | Nutrition Advisor",
  "dashboard.welcome": "স্বাগতম | Welcome",
  "dashboard.food_log": "খাদ্য লগ | Food Log",
  "dashboard.analysis": "বিশ্লেষণ | Analysis",
  "dashboard.shopping": "কেনাকাটার তালিকা | Shopping List",
  "dashboard.reports": "রিপোর্ট | Reports",

  // Analysis
  "analysis.nutrition_score": "পুষ্টি স্কোর | Nutrition Score",
  "analysis.deficiencies": "ঘাটতি | Deficiencies",
  "analysis.recommendations": "সুপারিশ | Recommendations",
  "analysis.macronutrients": "ম্যাক্রোনিউট্রিয়েন্ট | Macronutrients",
  "analysis.vitamins": "ভিটামিন | Vitamins",
  "analysis.minerals": "খনিজ | Minerals",

  // Shopping
  "shopping.budget": "বাজেট (টাকা) | Budget (BDT)",
  "shopping.generate": "তালিকা তৈরি করুন | Generate List",
  "shopping.total_cost": "মোট খরচ | Total Cost",
  "shopping.market_price": "বাজার দর | Market Price",

  // Reports
  "reports.weekly": "সাপ্তাহিক রিপোর্ট | Weekly Report",
  "reports.daily_avg": "দৈনিক গড় | Daily Average",
  "reports.trend": "প্রবণতা | Trend",
  "reports.top_foods": "প্রধান খাবার | Top Foods",

  // Toast Messages
  "toast.food_logged": "খাবার সফলভাবে লগ করা হয়েছে | Food logged successfully",
  "toast.food_log_error": "খাবার লগ করতে সমস্যা হয়েছে | Failed to log food",
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>("bn")

  useEffect(() => {
    const saved = localStorage.getItem("language") as Language
    if (saved && (saved === "bn" || saved === "en")) {
      setLanguage(saved)
    }
  }, [])

  const handleSetLanguage = (lang: Language) => {
    setLanguage(lang)
    localStorage.setItem("language", lang)
  }

  const t = (key: string): string => {
    const translation = translations[key as keyof typeof translations]
    if (!translation) return key

    const [bangla, english] = translation.split(" | ")
    return language === "bn" ? bangla : english
  }

  return (
    <LanguageContext.Provider value={{ language, setLanguage: handleSetLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (context === undefined) {
    throw new Error("useLanguage must be used within a LanguageProvider")
  }
  return context
}
