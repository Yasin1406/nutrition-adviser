"use client"

import { useAuth } from "@/contexts/auth-context"
import { useLanguage } from "@/contexts/language-context"
import { LanguageToggle } from "@/components/ui/language-toggle"
import { Button } from "@/components/ui/button"
import { User, LogOut } from "lucide-react"

export function Header() {
  const { user, logout } = useAuth()
  const { t } = useLanguage()

  if (!user) return null

  return (
    <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 items-center justify-between">
        <div className="flex items-center space-x-4">
          <h1 className="text-xl font-bold">{t("dashboard.title")}</h1>
        </div>

        <div className="flex items-center space-x-4">
          <LanguageToggle />

          <div className="flex items-center space-x-2 text-sm">
            <User className="h-4 w-4" />
            <span>{user.name}</span>
          </div>

          <Button variant="ghost" size="sm" onClick={logout} className="flex items-center space-x-2">
            <LogOut className="h-4 w-4" />
            <span>{t("nav.logout")}</span>
          </Button>
        </div>
      </div>
    </header>
  )
}
