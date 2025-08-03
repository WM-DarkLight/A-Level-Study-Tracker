"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Plus, Target, Calendar, BookOpen, Timer, X } from "lucide-react"
import { cn } from "@/lib/utils"

interface FloatingActionButtonProps {
  onAddGoal: () => void
  onAddTask: () => void
  onAddChapter: () => void
  onOpenTimer: () => void
}

export function FloatingActionButton({ onAddGoal, onAddTask, onAddChapter, onOpenTimer }: FloatingActionButtonProps) {
  const [isOpen, setIsOpen] = useState(false)

  const actions = [
    { icon: Target, label: "Add Goal", onClick: onAddGoal, color: "bg-blue-500 hover:bg-blue-600" },
    { icon: Calendar, label: "Add Task", onClick: onAddTask, color: "bg-green-500 hover:bg-green-600" },
    { icon: BookOpen, label: "Add Chapter", onClick: onAddChapter, color: "bg-purple-500 hover:bg-purple-600" },
    { icon: Timer, label: "Study Timer", onClick: onOpenTimer, color: "bg-red-500 hover:bg-red-600" },
  ]

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Action buttons */}
      <div
        className={cn(
          "flex flex-col gap-3 mb-3 transition-all duration-300 ease-out",
          isOpen ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 pointer-events-none",
        )}
      >
        {actions.map((action, index) => (
          <div
            key={action.label}
            className={cn(
              "flex items-center gap-3 transition-all duration-300 ease-out",
              isOpen ? "opacity-100 translate-x-0" : "opacity-0 translate-x-4",
            )}
            style={{ transitionDelay: `${index * 50}ms` }}
          >
            <span className="bg-background border rounded-lg px-3 py-1 text-sm font-medium shadow-lg">
              {action.label}
            </span>
            <Button
              size="icon"
              className={cn("h-12 w-12 rounded-full shadow-lg", action.color)}
              onClick={() => {
                action.onClick()
                setIsOpen(false)
              }}
            >
              <action.icon className="h-5 w-5" />
            </Button>
          </div>
        ))}
      </div>

      {/* Main FAB */}
      <Button
        size="icon"
        className={cn(
          "h-14 w-14 rounded-full shadow-lg transition-all duration-300 ease-out",
          isOpen ? "rotate-45 bg-red-500 hover:bg-red-600" : "bg-primary hover:bg-primary/90",
        )}
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? <X className="h-6 w-6" /> : <Plus className="h-6 w-6" />}
      </Button>
    </div>
  )
}
