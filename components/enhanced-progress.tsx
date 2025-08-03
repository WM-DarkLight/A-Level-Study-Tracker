"use client"

import { useEffect, useState } from "react"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"

interface EnhancedProgressProps {
  value: number
  className?: string
  showAnimation?: boolean
  color?: "default" | "success" | "warning" | "danger"
}

export function EnhancedProgress({ value, className, showAnimation = true, color = "default" }: EnhancedProgressProps) {
  const [animatedValue, setAnimatedValue] = useState(0)

  useEffect(() => {
    if (showAnimation) {
      const timer = setTimeout(() => {
        setAnimatedValue(value)
      }, 100)
      return () => clearTimeout(timer)
    } else {
      setAnimatedValue(value)
    }
  }, [value, showAnimation])

  const getColorClass = () => {
    switch (color) {
      case "success":
        return "bg-green-500"
      case "warning":
        return "bg-yellow-500"
      case "danger":
        return "bg-red-500"
      default:
        return "bg-primary"
    }
  }

  return (
    <div className={cn("relative", className)}>
      <Progress
        value={animatedValue}
        className={cn("transition-all duration-1000 ease-out", showAnimation && "animate-in slide-in-from-left")}
      />
      <style jsx>{`
        .progress-indicator::after {
          background-color: ${getColorClass()};
        }
      `}</style>
    </div>
  )
}
