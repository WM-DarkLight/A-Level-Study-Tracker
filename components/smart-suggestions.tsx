"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Lightbulb, TrendingUp, Clock, Target, BookOpen, X, RefreshCw } from "lucide-react"
import { database, type Chapter, type StudySession } from "@/lib/database"
import { subjects } from "@/lib/subjects"
import { FadeIn } from "@/components/fade-in"

interface Suggestion {
  id: string
  type: "study" | "task" | "goal" | "break"
  title: string
  description: string
  action?: string
  priority: "high" | "medium" | "low"
  icon: React.ComponentType<{ className?: string }>
}

export function SmartSuggestions() {
  const [suggestions, setSuggestions] = useState<Suggestion[]>([])
  const [dismissedSuggestions, setDismissedSuggestions] = useState<string[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    generateSuggestions()
  }, [])

  const generateSuggestions = async () => {
    try {
      const [tasks, goals, chapters] = await Promise.all([
        database.getAllTasks(),
        database.getAllGoals(),
        loadAllChapters(),
      ])

      const allSessions = await loadAllSessions()
      const newSuggestions: Suggestion[] = []

      // Study time suggestions
      const todayStudyTime = getTodayStudyTime(allSessions)
      if (todayStudyTime === 0) {
        newSuggestions.push({
          id: "start-studying",
          type: "study",
          title: "Start your study session",
          description: "You haven't studied today yet. Even 25 minutes can make a difference!",
          action: "Start Timer",
          priority: "high",
          icon: Clock,
        })
      } else if (todayStudyTime > 7200) {
        // 2+ hours
        newSuggestions.push({
          id: "take-break",
          type: "break",
          title: "Time for a break",
          description: "You've been studying for over 2 hours today. Take a well-deserved break!",
          priority: "medium",
          icon: Clock,
        })
      }

      // Overdue tasks
      const overdueTasks = tasks.filter((t) => !t.completed && new Date(t.dueDate) < new Date())
      if (overdueTasks.length > 0) {
        newSuggestions.push({
          id: "overdue-tasks",
          type: "task",
          title: `${overdueTasks.length} overdue task${overdueTasks.length > 1 ? "s" : ""}`,
          description: "These tasks need immediate attention to stay on track.",
          action: "View Tasks",
          priority: "high",
          icon: Target,
        })
      }

      // Upcoming deadlines
      const upcomingTasks = tasks.filter((t) => {
        if (t.completed) return false
        const dueDate = new Date(t.dueDate)
        const threeDaysFromNow = new Date()
        threeDaysFromNow.setDate(threeDaysFromNow.getDate() + 3)
        return dueDate <= threeDaysFromNow && dueDate >= new Date()
      })

      if (upcomingTasks.length > 0) {
        newSuggestions.push({
          id: "upcoming-deadlines",
          type: "task",
          title: "Upcoming deadlines",
          description: `${upcomingTasks.length} task${upcomingTasks.length > 1 ? "s" : ""} due in the next 3 days.`,
          action: "Plan Schedule",
          priority: "medium",
          icon: Target,
        })
      }

      // Subject balance
      const subjectStudyTime = getSubjectStudyTime(allSessions)
      const leastStudiedSubject = Object.entries(subjectStudyTime).sort(([, a], [, b]) => a - b)[0]

      if (leastStudiedSubject && leastStudiedSubject[1] < 3600) {
        // Less than 1 hour
        const subject = subjects.find((s) => s.code === leastStudiedSubject[0])
        if (subject) {
          newSuggestions.push({
            id: "balance-subjects",
            type: "study",
            title: `Focus on ${subject.name}`,
            description: "This subject needs more attention to maintain balanced progress.",
            action: "Study Now",
            priority: "medium",
            icon: BookOpen,
          })
        }
      }

      // Goal progress
      const staleGoals = goals.filter((g) => {
        if (g.completed) return false
        const daysSinceCreated = (Date.now() - new Date(g.createdAt).getTime()) / (1000 * 60 * 60 * 24)
        return daysSinceCreated > 7 // Goals older than a week
      })

      if (staleGoals.length > 0) {
        newSuggestions.push({
          id: "review-goals",
          type: "goal",
          title: "Review your goals",
          description: "Some goals haven't been updated recently. Consider breaking them into smaller tasks.",
          action: "View Goals",
          priority: "low",
          icon: TrendingUp,
        })
      }

      // Study streak
      const streak = getStudyStreak(allSessions)
      if (streak >= 7) {
        newSuggestions.push({
          id: "celebrate-streak",
          type: "study",
          title: `Amazing ${streak}-day streak! 🔥`,
          description: "You're on fire! Keep up the excellent consistency.",
          priority: "low",
          icon: TrendingUp,
        })
      }

      // Filter out dismissed suggestions
      const filteredSuggestions = newSuggestions.filter((s) => !dismissedSuggestions.includes(s.id))
      setSuggestions(filteredSuggestions.slice(0, 3)) // Show max 3 suggestions
    } catch (error) {
      console.error("Error generating suggestions:", error)
    } finally {
      setLoading(false)
    }
  }

  const loadAllChapters = async () => {
    const allChapters: Record<string, Chapter[]> = {}
    for (const subject of subjects) {
      allChapters[subject.code] = await database.getChaptersBySubject(subject.code)
    }
    return allChapters
  }

  const loadAllSessions = async () => {
    const allSessions: StudySession[] = []
    for (const subject of subjects) {
      const sessions = await database.getStudySessionsBySubject(subject.code)
      allSessions.push(...sessions)
    }
    return allSessions
  }

  const getTodayStudyTime = (sessions: StudySession[]) => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    return sessions
      .filter((s) => {
        const sessionDate = new Date(s.date)
        return sessionDate >= today && sessionDate < tomorrow
      })
      .reduce((sum, s) => sum + s.duration, 0)
  }

  const getSubjectStudyTime = (sessions: StudySession[]) => {
    const subjectTime: Record<string, number> = {}
    subjects.forEach((s) => {
      subjectTime[s.code] = 0
    })

    sessions.forEach((session) => {
      subjectTime[session.subjectCode] = (subjectTime[session.subjectCode] || 0) + session.duration
    })

    return subjectTime
  }

  const getStudyStreak = (sessions: StudySession[]) => {
    let streak = 0
    const today = new Date()

    for (let i = 0; i < 30; i++) {
      // Check last 30 days
      const checkDate = new Date(today)
      checkDate.setDate(checkDate.getDate() - i)
      checkDate.setHours(0, 0, 0, 0)
      const nextDay = new Date(checkDate)
      nextDay.setDate(nextDay.getDate() + 1)

      const hasSession = sessions.some((s) => {
        const sessionDate = new Date(s.date)
        return sessionDate >= checkDate && sessionDate < nextDay
      })

      if (hasSession) {
        streak++
      } else if (i > 0) {
        // Don't break on today
        break
      }
    }

    return streak
  }

  const dismissSuggestion = (id: string) => {
    setDismissedSuggestions((prev) => [...prev, id])
    setSuggestions((prev) => prev.filter((s) => s.id !== id))
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "border-red-200 bg-red-50 dark:bg-red-950/20"
      case "medium":
        return "border-yellow-200 bg-yellow-50 dark:bg-yellow-950/20"
      case "low":
        return "border-green-200 bg-green-50 dark:bg-green-950/20"
      default:
        return "border-gray-200 bg-gray-50 dark:bg-gray-950/20"
    }
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 bg-muted rounded animate-pulse" />
            <div className="w-32 h-5 bg-muted rounded animate-pulse" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {Array.from({ length: 2 }).map((_, i) => (
              <div key={i} className="p-3 border rounded-lg">
                <div className="w-48 h-4 bg-muted rounded animate-pulse mb-2" />
                <div className="w-full h-3 bg-muted rounded animate-pulse" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  if (suggestions.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-yellow-500" />
            Smart Suggestions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-6">
            <TrendingUp className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
            <p className="text-muted-foreground">You're doing great! No suggestions right now.</p>
            <Button variant="outline" size="sm" onClick={generateSuggestions} className="mt-3 bg-transparent">
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-yellow-500" />
            Smart Suggestions
          </div>
          <Button variant="ghost" size="sm" onClick={generateSuggestions} className="h-8 w-8 p-0">
            <RefreshCw className="h-4 w-4" />
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {suggestions.map((suggestion, index) => (
          <FadeIn key={suggestion.id} delay={index * 100}>
            <div className={`p-3 border rounded-lg ${getPriorityColor(suggestion.priority)} relative group`}>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => dismissSuggestion(suggestion.id)}
                className="absolute top-2 right-2 h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="h-3 w-3" />
              </Button>

              <div className="flex items-start gap-3 pr-8">
                <suggestion.icon className="h-4 w-4 mt-0.5 text-muted-foreground" />
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-medium text-sm">{suggestion.title}</h4>
                    <Badge
                      variant="outline"
                      className={`text-xs ${
                        suggestion.priority === "high"
                          ? "border-red-300 text-red-700"
                          : suggestion.priority === "medium"
                            ? "border-yellow-300 text-yellow-700"
                            : "border-green-300 text-green-700"
                      }`}
                    >
                      {suggestion.priority}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mb-2">{suggestion.description}</p>
                  {suggestion.action && (
                    <Button size="sm" variant="outline" className="h-7 text-xs bg-transparent">
                      {suggestion.action}
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </FadeIn>
        ))}
      </CardContent>
    </Card>
  )
}
