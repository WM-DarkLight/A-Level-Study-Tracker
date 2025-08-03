"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { database, type Task } from "@/lib/database"
import { subjects } from "@/lib/subjects"
import { Plus, Trash2 } from "lucide-react"

interface BulkTaskDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onTasksAdded: () => void
}

interface TaskTemplate {
  id: string
  title: string
  description: string
  type: "revision" | "practice" | "assignment" | "exam"
  priority: "low" | "medium" | "high"
}

export function BulkTaskDialog({ open, onOpenChange, onTasksAdded }: BulkTaskDialogProps) {
  const [subjectCode, setSubjectCode] = useState("")
  const [startDate, setStartDate] = useState("")
  const [interval, setInterval] = useState<"daily" | "weekly" | "biweekly">("weekly")
  const [count, setCount] = useState(5)
  const [tasks, setTasks] = useState<TaskTemplate[]>([
    {
      id: crypto.randomUUID(),
      title: "",
      description: "",
      type: "revision",
      priority: "medium",
    },
  ])
  const [loading, setLoading] = useState(false)

  const addTask = () => {
    setTasks([
      ...tasks,
      {
        id: crypto.randomUUID(),
        title: "",
        description: "",
        type: "revision",
        priority: "medium",
      },
    ])
  }

  const removeTask = (id: string) => {
    setTasks(tasks.filter((t) => t.id !== id))
  }

  const updateTask = (id: string, field: keyof TaskTemplate, value: string) => {
    setTasks(tasks.map((t) => (t.id === id ? { ...t, [field]: value } : t)))
  }

  const calculateDueDate = (baseDate: Date, index: number): Date => {
    const date = new Date(baseDate)
    switch (interval) {
      case "daily":
        date.setDate(date.getDate() + index)
        break
      case "weekly":
        date.setDate(date.getDate() + index * 7)
        break
      case "biweekly":
        date.setDate(date.getDate() + index * 14)
        break
    }
    return date
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!subjectCode || !startDate || tasks.some((t) => !t.title)) return

    setLoading(true)
    try {
      const baseDate = new Date(startDate)
      const allTasks: Task[] = []

      for (let i = 0; i < count; i++) {
        for (const template of tasks) {
          if (!template.title) continue

          const task: Task = {
            id: crypto.randomUUID(),
            title: `${template.title} ${i + 1}`,
            description: template.description,
            subjectCode,
            type: template.type,
            priority: template.priority,
            dueDate: calculateDueDate(baseDate, i),
            completed: false,
            createdAt: new Date(),
          }

          allTasks.push(task)
        }
      }

      for (const task of allTasks) {
        await database.addTask(task)
      }

      onTasksAdded()
      onOpenChange(false)

      // Reset form
      setSubjectCode("")
      setStartDate("")
      setTasks([
        {
          id: crypto.randomUUID(),
          title: "",
          description: "",
          type: "revision",
          priority: "medium",
        },
      ])
    } catch (error) {
      console.error("Failed to add tasks:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create Bulk Tasks</DialogTitle>
          <DialogDescription>Create multiple recurring tasks with a schedule.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="subject">Subject</Label>
              <Select value={subjectCode} onValueChange={setSubjectCode} required>
                <SelectTrigger>
                  <SelectValue placeholder="Select subject" />
                </SelectTrigger>
                <SelectContent>
                  {subjects.map((subject) => (
                    <SelectItem key={subject.code} value={subject.code}>
                      {subject.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="startDate">Start Date</Label>
              <Input
                id="startDate"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="interval">Interval</Label>
              <Select value={interval} onValueChange={(value: any) => setInterval(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="daily">Daily</SelectItem>
                  <SelectItem value="weekly">Weekly</SelectItem>
                  <SelectItem value="biweekly">Bi-weekly</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="count">Number of Occurrences</Label>
              <Input
                id="count"
                type="number"
                min="1"
                max="20"
                value={count}
                onChange={(e) => setCount(Number.parseInt(e.target.value) || 1)}
                required
              />
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label>Task Templates</Label>
              <Button type="button" variant="outline" size="sm" onClick={addTask}>
                <Plus className="h-4 w-4 mr-2" />
                Add Template
              </Button>
            </div>

            {tasks.map((task, index) => (
              <div key={task.id} className="p-4 border rounded-lg space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-medium">Template {index + 1}</span>
                  {tasks.length > 1 && (
                    <Button type="button" variant="ghost" size="sm" onClick={() => removeTask(task.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>

                <div className="space-y-2">
                  <Input
                    placeholder="Task title (e.g., Review Chapter)"
                    value={task.title}
                    onChange={(e) => updateTask(task.id, "title", e.target.value)}
                    required
                  />
                  <Textarea
                    placeholder="Description (optional)"
                    value={task.description}
                    onChange={(e) => updateTask(task.id, "description", e.target.value)}
                    rows={2}
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <Select value={task.type} onValueChange={(value: any) => updateTask(task.id, "type", value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="revision">Revision</SelectItem>
                      <SelectItem value="practice">Practice</SelectItem>
                      <SelectItem value="assignment">Assignment</SelectItem>
                      <SelectItem value="exam">Exam</SelectItem>
                    </SelectContent>
                  </Select>

                  <Select value={task.priority} onValueChange={(value: any) => updateTask(task.id, "priority", value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low Priority</SelectItem>
                      <SelectItem value="medium">Medium Priority</SelectItem>
                      <SelectItem value="high">High Priority</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            ))}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Creating..." : `Create ${count * tasks.filter((t) => t.title).length} Tasks`}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
