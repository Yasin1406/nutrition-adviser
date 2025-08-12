// API service for backend communication
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"

export interface User {
  id: number
  email: string
  name: string
  age: number
  height: number
  weight: number
  gender: string
  activity_level: string
}

export interface AuthResponse {
  id: number
  email: string
  name: string
  age: number
  height: number
  weight: number
  gender: string
  activity_level: string
  access_token: string
}

export interface RegisterData {
  email: string
  name: string
  age: number
  height: number
  weight: number
  gender: string
  activity_level: string
  password: string
}

export interface LoginData {
  email: string
  password: string
}

class ApiService {
  private getAuthHeaders() {
    const token = localStorage.getItem("auth_token")
    return {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
    }
  }

  async register(data: RegisterData): Promise<AuthResponse> {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.detail || "Registration failed")
    }

    return response.json()
  }

  async login(data: LoginData): Promise<AuthResponse> {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.detail || "Login failed")
    }

    return response.json()
  }

  async logFood(foodInput: string, mealType: string, date?: string) {
    const response = await fetch(`${API_BASE_URL}/food/log`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify({
        food_input: foodInput,
        meal_type: mealType,
        date,
      }),
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.detail || "Failed to log food")
    }

    return response.json()
  }

  async getFoodLogs(days = 7) {
    const response = await fetch(`${API_BASE_URL}/food/logs?days=${days}`, {
      method: "GET",
      headers: this.getAuthHeaders(),
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.detail || "Failed to fetch food logs")
    }

    return response.json()
  }

  async analyzeNutrients() {
    const response = await fetch(`${API_BASE_URL}/analysis/nutrients`, {
      method: "GET",
      headers: this.getAuthHeaders(),
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.detail || "Failed to analyze nutrients")
    }

    return response.json()
  }

  async generateShoppingList(budget: number, preferences: string[] = []) {
    const response = await fetch(`${API_BASE_URL}/shopping/list`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify({
        budget,
        preferences,
      }),
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.detail || "Failed to generate shopping list")
    }

    return response.json()
  }
}

export const apiService = new ApiService()
