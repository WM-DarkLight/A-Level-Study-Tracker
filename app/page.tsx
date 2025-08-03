"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { BookOpen, Target, Calendar, TrendingUp, AlertCircle, Plus } from "lucide-react"
import { EnhancedNavigation } from "@/components/enhanced-navigation"
import { AddGoalDialog } from "@/components/add-goal-dialog"
import { AddTaskDialog } from "@/components/add-task-dialog"
import { AddChapterDialog } from "@/components/add-chapter-dialog"
import { database, type Chapter, type Task, type Goal } from "@/lib/database"
import { subjects } from "@/lib/subjects"
import { QuickActions } from "@/components/quick-actions"
import { DashboardSkeleton } from "@/components/loading-skeletons"
import { FadeIn } from "@/components/fade-in"
import { AnimatedCounter } from "@/components/animated-counter"
import { EnhancedProgress } from "@/components/enhanced-progress"
import { FloatingActionButton } from "@/components/floating-action-button"
import { ToastNotifications, useToast } from "@/components/toast-notifications"
import { StudyTimer } from "@/components/study-timer"
import { QuickStatsWidget } from "@/components/quick-stats-widget"
import { SmartSuggestions } from "@/components/smart-suggestions"
import { KeyboardShortcuts } from "@/components/keyboard-shortcuts"
import { useTheme } from "next-themes"

export default function Dashboard() {
  const [chapters, setChapters] = useState<Record<string, Chapter[]>>({})
  const [tasks, setTasks] = useState<Task[]>([])
  const [goals, setGoals] = useState<Goal[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showAddGoal, setShowAddGoal] = useState(false)
  const [showAddTask, setShowAddTask] = useState(false)
  const [showAddChapter, setShowAddChapter] = useState(false)
  const [showTimer, setShowTimer] = useState(false)
  const { toasts, addToast, removeToast, success, error: showError } = useToast()
  const { setTheme, theme } = useTheme()

  const loadDashboardData = async () => {
    try {
      setLoading(true)
      setError(null)

      await database.init()

      // Load chapters for each subject
      const chaptersData: Record<string, Chapter[]> = {}
      for (const subject of subjects) {
        let subjectChapters = await database.getChaptersBySubject(subject.code)

        // Initialize chapters if they don't exist
        if (subjectChapters.length === 0) {
          for (const chapter of subject.chapters) {
            await database.addChapter(chapter)
          }
          subjectChapters = subject.chapters
        }

        chaptersData[subject.code] = subjectChapters
      }

      const [tasksData, goalsData] = await Promise.all([database.getAllTasks(), database.getAllGoals()])

      setChapters(chaptersData)
      setTasks(tasksData) // Corrected variable name
      setGoals(goalsData)

      // Show welcome message for first-time users
      if (tasksData.length === 0 && goalsData.length === 0) {
        success("Welcome to A Level Tracker!", "Press ? to see keyboard shortcuts, or start by adding your first goal.")
      }
    } catch (err) {
      console.error("Error loading dashboard data:", err)
      setError("Failed to load dashboard data. Please refresh the page.")
      showError("Failed to load data", "Please check your connection and try again.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDashboardData()
  }, [])

  const calculateSubjectProgress = (subjectCode: string): number => {
    const subjectChapters = chapters[subjectCode] || []
    if (subjectChapters.length === 0) return 0

    const completedChapters = subjectChapters.filter((c) => c.completed).length
    return Math.round((completedChapters / subjectChapters.length) * 100)
  }

  const getOverallProgress = (): number => {
    const totalProgress = subjects.reduce((sum, subject) => {
      return sum + calculateSubjectProgress(subject.code)
    }, 0)
    return Math.round(totalProgress / subjects.length)
  }

  const getUpcomingTasks = (): Task[] => {
    return tasks
      .filter((task) => !task.completed)
      .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
      .slice(0, 5)
  }

  const handleDataChange = () => {
    loadDashboardData()
    success("Data updated successfully!")
  }

  const toggleTheme = () => {
    setTheme(theme === "light" ? "dark" : "light")
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <EnhancedNavigation />
        <DashboardSkeleton />
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <FadeIn>
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-destructive">
                <AlertCircle className="h-5 w-5" />
                Error
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">{error}</p>
              <Button onClick={loadDashboardData} className="w-full">
                Try Again
              </Button>
            </CardContent>
          </Card>
        </FadeIn>
      </div>
    )
  }

  const activeGoals = goals.filter((g) => !g.completed)
  const upcomingTasks = getUpcomingTasks()
  const overallProgress = getOverallProgress()

  return (
    <div className="min-h-screen bg-background">
      <EnhancedNavigation />

      <KeyboardShortcuts
        onAddGoal={() => setShowAddGoal(true)}
        onAddTask={() => setShowAddTask(true)}
        onAddChapter={() => setShowAddChapter(true)}
        onOpenTimer={() => setShowTimer(true)}
        onToggleTheme={toggleTheme}
      />

      <div className="container mx-auto p-6 space-y-6">
        <FadeIn>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                A Level Study Tracker
              </h1>
              <p className="text-muted-foreground">Track your progress across Computer Science, Maths, and Sociology</p>
            </div>
          </div>
        </FadeIn>

        {/* Quick Stats Widget */}
        <FadeIn delay={100}>
          <QuickStatsWidget />
        </FadeIn>

        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              title: "Overall Progress",
              value: overallProgress,
              suffix: "%",
              icon: TrendingUp,
              color: overallProgress >= 75 ? "success" : overallProgress >= 50 ? "warning" : "default",
              delay: 200,
            },
            {
              title: "Active Goals",
              value: activeGoals.length,
              suffix: "",
              icon: Target,
              color: "default",
              delay: 300,
              subtitle: `${goals.filter((g) => g.completed).length} completed`,
            },
            {
              title: "Pending Tasks",
              value: upcomingTasks.length,
              suffix: "",
              icon: Calendar,
              color: "default",
              delay: 400,
              subtitle: "Due this week",
            },
            {
              title: "Subjects",
              value: subjects.length,
              suffix: "",
              icon: BookOpen,
              color: "default",
              delay: 500,
              subtitle: "A Level subjects",
            },
          ].map((stat, index) => (
            <FadeIn key={stat.title} delay={stat.delay}>
              <Card className="hover:shadow-lg transition-all duration-300 hover:-translate-y-1 group">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                  <stat.icon className="h-4 w-4 text-muted-foreground group-hover:scale-110 transition-transform" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    <AnimatedCounter value={stat.value} suffix={stat.suffix} />
                  </div>
                  {stat.title === "Overall Progress" && (
                    <EnhancedProgress value={overallProgress} className="mt-2" color={stat.color as any} />
                  )}
                  {stat.subtitle && <p className="text-xs text-muted-foreground mt-1">{stat.subtitle}</p>}
                </CardContent>
              </Card>
            </FadeIn>
          ))}
        </div>

        {/* Subject Progress */}
        <FadeIn delay={600}>
          <Card className="hover:shadow-md transition-shadow duration-300">
            <CardHeader>
              <CardTitle>Subject Progress</CardTitle>
              <CardDescription>Your progress across all A Level subjects</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {subjects.map((subject, index) => (
                <FadeIn key={subject.code} delay={700 + index * 100}>
                  <div className="space-y-2 group">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full ${subject.color} group-hover:animate-pulse`} />
                        <span className="font-medium">{subject.name}</span>
                        <Badge variant="outline">{subject.code}</Badge>
                      </div>
                      <span className="text-sm text-muted-foreground">
                        <AnimatedCounter value={calculateSubjectProgress(subject.code)} suffix="%" />
                      </span>
                    </div>
                    <EnhancedProgress
                      value={calculateSubjectProgress(subject.code)}
                      color={calculateSubjectProgress(subject.code) >= 75 ? "success" : "default"}
                    />
                  </div>
                </FadeIn>
              ))}
            </CardContent>
          </Card>
        </FadeIn>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Smart Suggestions */}
          <FadeIn delay={1000}>
            <SmartSuggestions />
          </FadeIn>

          {/* Goals */}
          <FadeIn delay={1100}>
            <Card className="hover:shadow-md transition-shadow duration-300">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Goals & Milestones</CardTitle>
                  <CardDescription>Track your study objectives</CardDescription>
                </div>
                <Button size="sm" onClick={() => setShowAddGoal(true)} className="hover:scale-105 transition-transform">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Goal
                </Button>
              </CardHeader>
              <CardContent className="space-y-3">
                {activeGoals.slice(0, 4).map((goal, index) => (
                  <FadeIn key={goal.id} delay={1200 + index * 50}>
                    <div className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors duration-200 group">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-2 h-2 rounded-full ${subjects.find((s) => s.code === goal.subjectCode)?.color || "bg-gray-500"} group-hover:animate-pulse`}
                        />
                        <div>
                          <p className="font-medium text-sm">{goal.title}</p>
                          <p className="text-xs text-muted-foreground">
                            Due: {new Date(goal.targetDate).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <Badge variant="secondary" className="text-xs">
                        Active
                      </Badge>
                    </div>
                  </FadeIn>
                ))}
                {activeGoals.length === 0 && (
                  <FadeIn delay={1200}>
                    <div className="text-center py-6">
                      <Target className="h-8 w-8 text-muted-foreground mx-auto mb-3 opacity-50" />
                      <p className="text-sm text-muted-foreground">No goals yet. Add your first goal!</p>
                    </div>
                  </FadeIn>
                )}
              </CardContent>
            </Card>
          </FadeIn>

          {/* Tasks */}
          <FadeIn delay={1200}>
            <Card className="hover:shadow-md transition-shadow duration-300">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Upcoming Tasks</CardTitle>
                  <CardDescription>Your revision and study tasks</CardDescription>
                </div>
                <Button size="sm" onClick={() => setShowAddTask(true)} className="hover:scale-105 transition-transform">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Task
                </Button>
              </CardHeader>
              <CardContent className="space-y-3">
                {upcomingTasks.slice(0, 4).map((task, index) => (
                  <FadeIn key={task.id} delay={1300 + index * 50}>
                    <div className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors duration-200 group">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-2 h-2 rounded-full ${subjects.find((s) => s.code === task.subjectCode)?.color || "bg-gray-500"} group-hover:animate-pulse`}
                        />
                        <div>
                          <p className="font-medium text-sm">{task.title}</p>
                          <p className="text-xs text-muted-foreground">{new Date(task.dueDate).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <Badge variant="outline" className="capitalize text-xs">
                        {task.type}
                      </Badge>
                    </div>
                  </FadeIn>
                ))}
                {upcomingTasks.length === 0 && (
                  <FadeIn delay={1300}>
                    <div className="text-center py-6">
                      <Calendar className="h-8 w-8 text-muted-foreground mx-auto mb-3 opacity-50" />
                      <p className="text-sm text-muted-foreground">No pending tasks. Great job!</p>
                    </div>
                  </FadeIn>
                )}
              </CardContent>
            </Card>
          </FadeIn>
        </div>

        {/* Quick Actions */}
        <FadeIn delay={1400}>
          <QuickActions onDataChange={handleDataChange} />
        </FadeIn>
      </div>

      {/* Floating Action Button */}
      <FloatingActionButton
        onAddGoal={() => setShowAddGoal(true)}
        onAddTask={() => setShowAddTask(true)}
        onAddChapter={() => setShowAddChapter(true)}
        onOpenTimer={() => setShowTimer(true)}
      />

      {/* Study Timer Modal */}
      {showTimer && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <FadeIn>
            <div className="relative">
              <Button
                variant="ghost"
                size="sm"
                className="absolute -top-2 -right-2 z-10 bg-background hover:bg-muted rounded-full"
                onClick={() => setShowTimer(false)}
              >
                ✕
              </Button>
              <StudyTimer onSessionComplete={handleDataChange} />
            </div>
          </FadeIn>
        </div>
      )}

      {/* Dialogs */}
      <AddGoalDialog open={showAddGoal} onOpenChange={setShowAddGoal} onGoalAdded={handleDataChange} />
      <AddTaskDialog open={showAddTask} onOpenChange={setShowAddTask} onTaskAdded={handleDataChange} />
      <AddChapterDialog open={showAddChapter} onOpenChange={setShowAddChapter} onChapterAdded={handleDataChange} />

      {/* Toast Notifications */}
      <ToastNotifications toasts={toasts} onRemove={removeToast} />
    </div>
  )
}
