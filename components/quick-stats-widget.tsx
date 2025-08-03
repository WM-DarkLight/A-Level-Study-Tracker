"use client"

import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from "@/components/ui/tooltip"
import { Clock, Calendar, ChevronDown, ChevronUp, Zap, Award } from "lucide-react"
import { database } from "@/lib/database"
import { subjects } from "@/lib/subjects"
import { AnimatedCounter } from "@/components/animated-counter"
import { cn } from "@/lib/utils"

export function QuickStatsWidget() {
  const [isExpanded, setIsExpanded] = useState(false)
  const [stats, setStats] = useState({
    todayStudyTime: 0,
    weekStreak: 0,
    pendingTasks: 0,
    completedGoals: 0,
    totalGoals: 0,
    upcomingDeadlines: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadQuickStats()
  }, [])

  const loadQuickStats = async () => {
    try {
      const [tasks, goals] = await Promise.all([database.getAllTasks(), database.getAllGoals()])

      // Get today's study sessions
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      const tomorrow = new Date(today)
      tomorrow.setDate(tomorrow.getDate() + 1)

      let todayStudyTime = 0
      for (const subject of subjects) {
        const sessions = await database.getStudySessionsBySubject(subject.code)
        const todaySessions = sessions.filter((s) => {
          const sessionDate = new Date(s.date)
          return sessionDate >= today && sessionDate < tomorrow
        })
        todayStudyTime += todaySessions.reduce((sum, s) => sum + s.duration, 0)
      }

      // Calculate week streak
      let weekStreak = 0
      const currentDate = new Date()
      for (let i = 0; i < 7; i++) {
        const checkDate = new Date(currentDate)
        checkDate.setDate(checkDate.getDate() - i)
        checkDate.setHours(0, 0, 0, 0)
        const nextDay = new Date(checkDate)
        nextDay.setDate(nextDay.getDate() + 1)

        let hasStudied = false
        for (const subject of subjects) {
          const sessions = await database.getStudySessionsBySubject(subject.code)
          const daySessions = sessions.filter((s) => {
            const sessionDate = new Date(s.date)
            return sessionDate >= checkDate && sessionDate < nextDay
          })
          if (daySessions.length > 0) {
            hasStudied = true
            break
          }
        }

        if (hasStudied) {
          weekStreak++
        } else if (i > 0) {
          // Don't break on today if no study yet
          break
        }
      }

      const pendingTasks = tasks.filter((t) => !t.completed).length
      const completedGoals = goals.filter((g) => g.completed).length

      // Upcoming deadlines (next 3 days)
      const threeDaysFromNow = new Date()
      threeDaysFromNow.setDate(threeDaysFromNow.getDate() + 3)
      const upcomingDeadlines = tasks.filter((t) => !t.completed && new Date(t.dueDate) <= threeDaysFromNow).length

      setStats({
        todayStudyTime,
        weekStreak,
        pendingTasks,
        completedGoals,
        totalGoals: goals.length,
        upcomingDeadlines,
      })
    } catch (error) {
      console.error("Error loading quick stats:", error)
    } finally {
      setLoading(false)
    }
  }

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    if (hours > 0) return `${hours}h ${minutes}m`
    return `${minutes}m`
  }

  const quickStats = [
    {
      label: "Today",
      value: formatTime(stats.todayStudyTime),
      icon: Clock,
      color: "text-blue-500",
      bgColor: "bg-blue-50 dark:bg-blue-950/20",
    },
    {
      label: "Streak",
      value: stats.weekStreak,
      suffix: "d",
      icon: Zap,
      color: "text-orange-500",
      bgColor: "bg-orange-50 dark:bg-orange-950/20",
    },
    {
      label: "Tasks",
      value: stats.pendingTasks,
      icon: Calendar,
      color: stats.pendingTasks > 0 ? "text-green-500" : "text-gray-500",
      bgColor: stats.pendingTasks > 0 ? "bg-green-50 dark:bg-green-950/20" : "bg-gray-50 dark:bg-gray-950/20",
    },
    {
      label: "Goals",
      value: `${stats.completedGoals}/${stats.totalGoals}`,
      icon: Award,
      color: "text-purple-500",
      bgColor: "bg-purple-50 dark:bg-purple-950/20",
    },
  ]

  if (loading) {
    return (
      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-muted rounded-full animate-pulse" />
                  <div className="space-y-1">
                    <div className="w-12 h-3 bg-muted rounded animate-pulse" />
                    <div className="w-8 h-2 bg-muted rounded animate-pulse" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <TooltipProvider>
      <Card className="mb-6 hover:shadow-md transition-all duration-300">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              {quickStats.map((stat, index) => (
                <Tooltip key={stat.label}>
                  <TooltipTrigger asChild>
                    <div className="flex items-center gap-2 cursor-help">
                      <div className={cn("p-2 rounded-full", stat.bgColor)}>
                        <stat.icon className={cn("h-4 w-4", stat.color)} />
                      </div>
                      <div>
                        <div className="font-semibold text-sm">
                          {typeof stat.value === "number" ? (
                            <AnimatedCounter value={stat.value} suffix={stat.suffix || ""} />
                          ) : (
                            stat.value
                          )}
                        </div>
                        <div className="text-xs text-muted-foreground">{stat.label}</div>
                      </div>
                    </div>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>
                      {stat.label === "Today" && "Study time completed today"}
                      {stat.label === "Streak" && "Consecutive days with study activity"}
                      {stat.label === "Tasks" && "Pending tasks to complete"}
                      {stat.label === "Goals" && "Goals completed out of total"}
                    </p>
                  </TooltipContent>
                </Tooltip>
              ))}
            </div>

            <div className="flex items-center gap-2">
              {stats.upcomingDeadlines > 0 && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Badge variant="destructive" className="animate-pulse">
                      {stats.upcomingDeadlines} due soon
                    </Badge>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Tasks due in the next 3 days</p>
                  </TooltipContent>
                </Tooltip>
              )}

              <Button variant="ghost" size="sm" onClick={() => setIsExpanded(!isExpanded)} className="h-8 w-8 p-0">
                {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </Button>
            </div>
          </div>

          {isExpanded && (
            <div className="mt-4 pt-4 border-t space-y-2 animate-in slide-in-from-top-2 duration-200">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">This week:</span>
                  <span className="font-medium">{stats.weekStreak}/7 days</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Goal progress:</span>
                  <span className="font-medium">
                    {stats.totalGoals > 0 ? Math.round((stats.completedGoals / stats.totalGoals) * 100) : 0}%
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Task completion:</span>
                  <span className="font-medium">
                    {stats.pendingTasks === 0 ? "All done! 🎉" : `${stats.pendingTasks} remaining`}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Today's focus:</span>
                  <span className="font-medium">{stats.todayStudyTime > 0 ? "Active 💪" : "Get started! 🚀"}</span>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </TooltipProvider>
  )
}
