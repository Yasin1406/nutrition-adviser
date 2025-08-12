"use client"

import { Button } from "@/components/ui/button"
import { useLanguage } from "@/contexts/language-context"

export function LanguageToggle() {
  const { language, setLanguage } = useLanguage()

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={() => setLanguage(language === "bn" ? "en" : "bn")}
      className="font-medium"
    >
      {language === "bn" ? "English" : "বাংলা"}
    </Button>
  )
}
