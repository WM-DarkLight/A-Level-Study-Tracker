"use client"

import { useEffect } from "react"
import { database } from "@/lib/database"

export function DatabaseInitializer() {
  useEffect(() => {
    const initDB = async () => {
      try {
        await database.init()
        console.log("Database initialized successfully")
      } catch (error) {
        console.error("Failed to initialize database:", error)
      }
    }

    initDB()
  }, [])

  return null
}
