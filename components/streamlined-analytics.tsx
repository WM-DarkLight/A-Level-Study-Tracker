"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { TrendingUp, Clock, Target, Calendar, BookOpen, Award, Zap, BarChart3, PieChart, Activity } from "lucide-react"
import { database, type StudySession, type Task, type Goal, type Chapter } from "@/lib/database"
import { subjects } from "@/lib/subjects"
import { EnhancedProgress } from "@/components/enhanced-progress"
import { AnimatedCounter } from "@/components/animated-counter"
import { FadeIn } from "@/components/fade-in"

interface AnalyticsData {
  totalStudyTime: number
  weeklyStudyTime: number
  completionRate: number
  goalProgress: number
  studyStreak: number
  averageSessionLength: number
  mostStudiedSubject: string
  upcomingDeadlines: number
}

export function StreamlinedAnalytics() {
  const [sessions, setSessions] = useState<StudySession[]>([])
  const [tasks, setTasks] = useState<Task[]>([])
  const [goals, setGoals] = useState<Goal[]>([])
  const [chapters, setChapters] = useState<Record<string, Chapter[]>>({})
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadAnalyticsData()
  }, [])

  const loadAnalyticsData = async () => {
    try {
      const [tasksData, goalsData] = await Promise.all([database.getAllTasks(), database.getAllGoals()])

      // Load sessions and chapters for all subjects
      const allSessions: StudySession[] = []
      const chaptersData: Record<string, Chapter[]> = {}

      for (const subject of subjects) {
        const subjectSessions = await database.getStudySessionsBySubject(subject.code)
        allSessions.push(...subjectSessions)

        const subjectChapters = await database.getChaptersBySubject(subject.code)
        chaptersData[subject.code] = subjectChapters
      }

      setSessions(allSessions)
      setTasks(tasksData)
      setGoals(goalsData)
      setChapters(chaptersData)

      // Calculate analytics
      const analyticsData = calculateAnalytics(allSessions, tasksData, goalsData, chaptersData)
      setAnalytics(analyticsData)
    } catch (error) {
      console.error("Error loading analytics data:", error)
    } finally {
      setLoading(false)
    }
  }

  const calculateAnalytics = (
    sessions: StudySession[],
    tasks: Task[],
    goals: Goal[],
    chapters: Record<string, Chapter[]>,
  ): AnalyticsData => {
    const totalStudyTime = sessions.reduce((total, session) => total + session.duration, 0)

    const oneWeekAgo = new Date()
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7)
    const weeklyStudyTime = sessions
      .filter((session) => new Date(session.date) >= oneWeekAgo)
      .reduce((total, session) => total + session.duration, 0)

    const completionRate =
      tasks.length > 0 ? Math.round((tasks.filter((task) => task.completed).length / tasks.length) * 100) : 0

    const goalProgress =
      goals.length > 0 ? Math.round((goals.filter((goal) => goal.completed).length / goals.length) * 100) : 0

    // Calculate study streak
    let studyStreak = 0
    const today = new Date()
    const currentDate = new Date(today)

    while (true) {
      const dayStart = new Date(currentDate)
      dayStart.setHours(0, 0, 0, 0)
      const dayEnd = new Date(currentDate)
      dayEnd.setHours(23, 59, 59, 999)

      const hasStudySession = sessions.some((session) => {
        const sessionDate = new Date(session.date)
        return sessionDate >= dayStart && sessionDate <= dayEnd
      })

      if (hasStudySession) {
        studyStreak++
        currentDate.setDate(currentDate.getDate() - 1)
      } else {
        break
      }
    }

    const averageSessionLength = sessions.length > 0 ? Math.round(totalStudyTime / sessions.length) : 0

    // Find most studied subject
    const subjectTimes: Record<string, number> = {}
    sessions.forEach((session) => {
      subjectTimes[session.subjectCode] = (subjectTimes[session.subjectCode] || 0) + session.duration
    })
    const mostStudiedSubject = Object.keys(subjectTimes).reduce(
      (a, b) => (subjectTimes[a] > subjectTimes[b] ? a : b),
      subjects[0]?.code || "",
    )

    // Count upcoming deadlines (next 7 days)
    const nextWeek = new Date()
    nextWeek.setDate(nextWeek.getDate() + 7)
    const upcomingDeadlines = tasks.filter((task) => !task.completed && new Date(task.dueDate) <= nextWeek).length

    return {
      totalStudyTime,
      weeklyStudyTime,
      completionRate,
      goalProgress,
      studyStreak,
      averageSessionLength,
      mostStudiedSubject,
      upcomingDeadlines,
    }
  }

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    if (hours > 0) {
      return `${hours}h ${minutes}m`
    }
    return `${minutes}m`
  }

  const getSubjectName = (code: string) => {
    return subjects.find((s) => s.code === code)?.name || code
  }

  const getSubjectProgress = (subjectCode: string) => {
    const subjectChapters = chapters[subjectCode] || []
    if (subjectChapters.length === 0) return 0
    const completed = subjectChapters.filter((chapter) => chapter.completed).length
    return Math.round((completed / subjectChapters.length) * 100)
  }

  if (loading || !analytics) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                <div className="h-8 bg-muted rounded w-1/2"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  const keyMetrics = [
    {
      title: "Total Study Time",
      value: formatDuration(analytics.totalStudyTime),
      icon: Clock,
      color: "text-blue-500",
      bgColor: "bg-blue-50 dark:bg-blue-950/20",
      change: `+${formatDuration(analytics.weeklyStudyTime)} this week`,
    },
    {
      title: "Study Streak",
      value: analytics.studyStreak,
      suffix: " days",
      icon: Zap,
      color: "text-orange-500",
      bgColor: "bg-orange-50 dark:bg-orange-950/20",
      change: analytics.studyStreak > 0 ? "Keep it up!" : "Start today!",
    },
    {
      title: "Task Completion",
      value: analytics.completionRate,
      suffix: "%",
      icon: Target,
      color: "text-green-500",
      bgColor: "bg-green-50 dark:bg-green-950/20",
      change: `${tasks.filter((t) => t.completed).length}/${tasks.length} completed`,
    },
    {
      title: "Goal Progress",
      value: analytics.goalProgress,
      suffix: "%",
      icon: Award,
      color: "text-purple-500",
      bgColor: "bg-purple-50 dark:bg-purple-950/20",
      change: `${goals.filter((g) => g.completed).length}/${goals.length} achieved`,
    },
    {
      title: "Avg Session",
      value: formatDuration(analytics.averageSessionLength),
      icon: BarChart3,
      color: "text-cyan-500",
      bgColor: "bg-cyan-50 dark:bg-cyan-950/20",
      change: `${sessions.length} total sessions`,
    },
    {
      title: "Most Studied",
      value: getSubjectName(analytics.mostStudiedSubject),
      icon: BookOpen,
      color: "text-indigo-500",
      bgColor: "bg-indigo-50 dark:bg-indigo-950/20",
      change: "This week",
    },
    {
      title: "Upcoming Deadlines",
      value: analytics.upcomingDeadlines,
      suffix: " tasks",
      icon: Calendar,
      color: analytics.upcomingDeadlines > 0 ? "text-red-500" : "text-green-500",
      bgColor: analytics.upcomingDeadlines > 0 ? "bg-red-50 dark:bg-red-950/20" : "bg-green-50 dark:bg-green-950/20",
      change: "Next 7 days",
    },
    {
      title: "Weekly Activity",
      value: analytics.weeklyStudyTime > 0 ? "Active" : "Inactive",
      icon: Activity,
      color: analytics.weeklyStudyTime > 0 ? "text-green-500" : "text-gray-500",
      bgColor: analytics.weeklyStudyTime > 0 ? "bg-green-50 dark:bg-green-950/20" : "bg-gray-50 dark:bg-gray-950/20",
      change: formatDuration(analytics.weeklyStudyTime),
    },
  ]

  return (
    <div className="space-y-6">
      {/* Key Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {keyMetrics.map((metric, index) => (
          <FadeIn key={metric.title} delay={index * 50}>
            <Card className="hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">{metric.title}</p>
                    <div className="flex items-baseline gap-1">
                      <span className="text-2xl font-bold">
                        {typeof metric.value === "number" ? (
                          <AnimatedCounter value={metric.value} suffix={metric.suffix || ""} />
                        ) : (
                          metric.value
                        )}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">{metric.change}</p>
                  </div>
                  <div className={`p-3 rounded-full ${metric.bgColor}`}>
                    <metric.icon className={`h-5 w-5 ${metric.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          </FadeIn>
        ))}
      </div>

      {/* Detailed Analytics Tabs */}
      <FadeIn delay={400}>
        <Tabs defaultValue="subjects" className="space-y-4">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="subjects" className="flex items-center gap-2">
              <PieChart className="h-4 w-4" />
              Subjects
            </TabsTrigger>
            <TabsTrigger value="activity" className="flex items-center gap-2">
              <Activity className="h-4 w-4" />
              Activity
            </TabsTrigger>
            <TabsTrigger value="performance" className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Performance
            </TabsTrigger>
          </TabsList>

          <TabsContent value="subjects" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Subject Progress Overview</CardTitle>
                <CardDescription>Your progress across all A Level subjects</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {subjects.map((subject, index) => {
                  const progress = getSubjectProgress(subject.code)
                  const subjectSessions = sessions.filter((s) => s.subjectCode === subject.code)
                  const totalTime = subjectSessions.reduce((total, session) => total + session.duration, 0)
                  const subjectTasks = tasks.filter((t) => t.subjectCode === subject.code)
                  const completedTasks = subjectTasks.filter((t) => t.completed).length

                  return (
                    <FadeIn key={subject.code} delay={index * 100}>
                      <div className="space-y-3 p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className={`w-4 h-4 rounded-full ${subject.color}`} />
                            <div>
                              <h3 className="font-semibold">{subject.name}</h3>
                              <p className="text-sm text-muted-foreground">
                                {completedTasks}/{subjectTasks.length} tasks • {formatDuration(totalTime)} studied
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <Badge variant="outline" className="font-mono">
                              {progress}%
                            </Badge>
                          </div>
                        </div>
                        <EnhancedProgress
                          value={progress}
                          color={progress >= 75 ? "success" : progress >= 50 ? "warning" : "default"}
                        />
                      </div>
                    </FadeIn>
                  )
                })}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="activity" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Recent Study Activity</CardTitle>
                <CardDescription>Your latest study sessions and achievements</CardDescription>
              </CardHeader>
              <CardContent>
                {sessions.length === 0 ? (
                  <div className="text-center py-8">
                    <Clock className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                    <p className="text-muted-foreground">No study sessions yet</p>
                    <p className="text-sm text-muted-foreground">Start a study session to see your activity here</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {sessions
                      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                      .slice(0, 8)
                      .map((session, index) => {
                        const subject = subjects.find((s) => s.code === session.subjectCode)
                        return (
                          <FadeIn key={session.id} delay={index * 50}>
                            <div className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors">
                              <div className="flex items-center gap-3">
                                <div className={`w-3 h-3 rounded-full ${subject?.color || "bg-gray-500"}`} />
                                <div>
                                  <p className="font-medium">{subject?.name || session.subjectCode}</p>
                                  {session.notes && <p className="text-sm text-muted-foreground">{session.notes}</p>}
                                </div>
                              </div>
                              <div className="text-right">
                                <p className="font-medium">{formatDuration(session.duration)}</p>
                                <p className="text-xs text-muted-foreground">
                                  {new Date(session.date).toLocaleDateString()}
                                </p>
                              </div>
                            </div>
                          </FadeIn>
                        )
                      })}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="performance" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle>Study Consistency</CardTitle>
                  <CardDescription>Your study habits and patterns</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Current Streak</span>
                    <Badge variant={analytics.studyStreak > 0 ? "default" : "secondary"}>
                      {analytics.studyStreak} days
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Average Session</span>
                    <span className="text-sm font-mono">{formatDuration(analytics.averageSessionLength)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Total Sessions</span>
                    <span className="text-sm font-mono">{sessions.length}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">This Week</span>
                    <span className="text-sm font-mono">{formatDuration(analytics.weeklyStudyTime)}</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Task Performance</CardTitle>
                  <CardDescription>Your task completion statistics</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Completion Rate</span>
                    <Badge variant={analytics.completionRate >= 75 ? "default" : "secondary"}>
                      {analytics.completionRate}%
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Total Tasks</span>
                    <span className="text-sm font-mono">{tasks.length}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Completed</span>
                    <span className="text-sm font-mono">{tasks.filter((t) => t.completed).length}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Upcoming Deadlines</span>
                    <Badge variant={analytics.upcomingDeadlines > 0 ? "destructive" : "default"}>
                      {analytics.upcomingDeadlines}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </FadeIn>
    </div>
  )
}
