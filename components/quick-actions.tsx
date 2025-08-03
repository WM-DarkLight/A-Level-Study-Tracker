"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Plus, Target, Calendar, BookOpen, Timer } from "lucide-react"
import { AddGoalDialog } from "./add-goal-dialog"
import { AddTaskDialog } from "./add-task-dialog"
import { AddChapterDialog } from "./add-chapter-dialog"
import { BulkTaskDialog } from "./bulk-task-dialog"
import { StudyTimer } from "./study-timer"

interface QuickActionsProps {
  onDataChange?: () => void
}

export function QuickActions({ onDataChange }: QuickActionsProps) {
  const [showAddGoal, setShowAddGoal] = useState(false)
  const [showAddTask, setShowAddTask] = useState(false)
  const [showAddChapter, setShowAddChapter] = useState(false)
  const [showBulkTask, setShowBulkTask] = useState(false)
  const [showTimer, setShowTimer] = useState(false)

  const handleDataChange = () => {
    onDataChange?.()
  }

  const quickActions = [
    {
      title: "Add Goal",
      description: "Set a new study milestone",
      icon: Target,
      color: "bg-blue-500",
      onClick: () => setShowAddGoal(true),
    },
    {
      title: "Add Task",
      description: "Create a study task",
      icon: Calendar,
      color: "bg-green-500",
      onClick: () => setShowAddTask(true),
    },
    {
      title: "Add Chapter",
      description: "Create custom chapter",
      icon: BookOpen,
      color: "bg-purple-500",
      onClick: () => setShowAddChapter(true),
    },
    {
      title: "Bulk Tasks",
      description: "Create multiple tasks",
      icon: Plus,
      color: "bg-orange-500",
      onClick: () => setShowBulkTask(true),
    },
    {
      title: "Study Timer",
      description: "Start a study session",
      icon: Timer,
      color: "bg-red-500",
      onClick: () => setShowTimer(true),
    },
  ]

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
            {quickActions.map((action) => (
              <Button
                key={action.title}
                variant="outline"
                className="h-auto p-4 flex flex-col items-center gap-2 bg-transparent"
                onClick={action.onClick}
              >
                <div className={`p-2 rounded-full ${action.color} text-white`}>
                  <action.icon className="h-4 w-4" />
                </div>
                <div className="text-center">
                  <div className="font-medium text-sm">{action.title}</div>
                  <div className="text-xs text-muted-foreground">{action.description}</div>
                </div>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {showTimer && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="relative">
            <Button
              variant="ghost"
              size="sm"
              className="absolute -top-2 -right-2 z-10"
              onClick={() => setShowTimer(false)}
            >
              ✕
            </Button>
            <StudyTimer onSessionComplete={handleDataChange} />
          </div>
        </div>
      )}

      <AddGoalDialog open={showAddGoal} onOpenChange={setShowAddGoal} onGoalAdded={handleDataChange} />
      <AddTaskDialog open={showAddTask} onOpenChange={setShowAddTask} onTaskAdded={handleDataChange} />
      <AddChapterDialog open={showAddChapter} onOpenChange={setShowAddChapter} onChapterAdded={handleDataChange} />
      <BulkTaskDialog open={showBulkTask} onOpenChange={setShowBulkTask} onTasksAdded={handleDataChange} />
    </>
  )
}
