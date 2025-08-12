"use client"

import type React from "react"
import { createContext, useContext, useEffect, useState } from "react"
import { type User, type AuthResponse, type RegisterData, type LoginData, apiService } from "@/lib/api"

interface AuthContextType {
  user: User | null
  isLoading: boolean
  isAuthenticated: boolean
  login: (data: LoginData) => Promise<void>
  register: (data: RegisterData) => Promise<void>
  logout: () => void
  error: string | null
  clearError: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const isAuthenticated = !!user

  useEffect(() => {
    // Check for stored auth token on mount
    const token = localStorage.getItem("auth_token")
    const userData = localStorage.getItem("user_data")

    if (token && userData) {
      try {
        const parsedUser = JSON.parse(userData)
        setUser(parsedUser)
      } catch (err) {
        // Clear invalid data
        localStorage.removeItem("auth_token")
        localStorage.removeItem("user_data")
      }
    }

    setIsLoading(false)
  }, [])

  const login = async (data: LoginData) => {
    try {
      setIsLoading(true)
      setError(null)

      const response: AuthResponse = await apiService.login(data)

      // Store token and user data
      localStorage.setItem("auth_token", response.access_token)
      localStorage.setItem(
        "user_data",
        JSON.stringify({
          id: response.id,
          email: response.email,
          name: response.name,
          age: response.age,
          height: response.height,
          weight: response.weight,
          gender: response.gender,
          activity_level: response.activity_level,
        }),
      )

      setUser({
        id: response.id,
        email: response.email,
        name: response.name,
        age: response.age,
        height: response.height,
        weight: response.weight,
        gender: response.gender,
        activity_level: response.activity_level,
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed")
      throw err
    } finally {
      setIsLoading(false)
    }
  }

  const register = async (data: RegisterData) => {
    try {
      setIsLoading(true)
      setError(null)

      const response: AuthResponse = await apiService.register(data)

      // Store token and user data
      localStorage.setItem("auth_token", response.access_token)
      localStorage.setItem(
        "user_data",
        JSON.stringify({
          id: response.id,
          email: response.email,
          name: response.name,
          age: response.age,
          height: response.height,
          weight: response.weight,
          gender: response.gender,
          activity_level: response.activity_level,
        }),
      )

      setUser({
        id: response.id,
        email: response.email,
        name: response.name,
        age: response.age,
        height: response.height,
        weight: response.weight,
        gender: response.gender,
        activity_level: response.activity_level,
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed")
      throw err
    } finally {
      setIsLoading(false)
    }
  }

  const logout = () => {
    localStorage.removeItem("auth_token")
    localStorage.removeItem("user_data")
    setUser(null)
    setError(null)
  }

  const clearError = () => {
    setError(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated,
        login,
        register,
        logout,
        error,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
