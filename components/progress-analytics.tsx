"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { TrendingUp, Clock, Target, Calendar } from "lucide-react"
import { database, type StudySession, type Task, type Goal, type Chapter } from "@/lib/database"
import { subjects } from "@/lib/subjects"

export function ProgressAnalytics() {
  const [sessions, setSessions] = useState<StudySession[]>([])
  const [tasks, setTasks] = useState<Task[]>([])
  const [goals, setGoals] = useState<Goal[]>([])
  const [chapters, setChapters] = useState<Record<string, Chapter[]>>({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadAnalyticsData()
  }, [])

  const loadAnalyticsData = async () => {
    try {
      const [tasksData, goalsData] = await Promise.all([database.getAllTasks(), database.getAllGoals()])

      // Load sessions for all subjects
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
    } catch (error) {
      console.error("Error loading analytics data:", error)
    } finally {
      setLoading(false)
    }
  }

  const getTotalStudyTime = () => {
    return sessions.reduce((total, session) => total + session.duration, 0)
  }

  const getWeeklyStudyTime = () => {
    const oneWeekAgo = new Date()
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7)

    return sessions
      .filter((session) => new Date(session.date) >= oneWeekAgo)
      .reduce((total, session) => total + session.duration, 0)
  }

  const getCompletionRate = () => {
    if (tasks.length === 0) return 0
    const completed = tasks.filter((task) => task.completed).length
    return Math.round((completed / tasks.length) * 100)
  }

  const getGoalProgress = () => {
    if (goals.length === 0) return 0
    const completed = goals.filter((goal) => goal.completed).length
    return Math.round((completed / goals.length) * 100)
  }

  const getSubjectProgress = (subjectCode: string) => {
    const subjectChapters = chapters[subjectCode] || []
    if (subjectChapters.length === 0) return 0
    const completed = subjectChapters.filter((chapter) => chapter.completed).length
    return Math.round((completed / subjectChapters.length) * 100)
  }

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    if (hours > 0) {
      return `${hours}h ${minutes}m`
    }
    return `${minutes}m`
  }

  const getStudyStreak = () => {
    const today = new Date()
    let streak = 0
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
        streak++
        currentDate.setDate(currentDate.getDate() - 1)
      } else {
        break
      }
    }

    return streak
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Study Time</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatDuration(getTotalStudyTime())}</div>
            <p className="text-xs text-muted-foreground">{formatDuration(getWeeklyStudyTime())} this week</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Task Completion</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{getCompletionRate()}%</div>
            <Progress value={getCompletionRate()} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Goal Progress</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{getGoalProgress()}%</div>
            <Progress value={getGoalProgress()} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Study Streak</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{getStudyStreak()}</div>
            <p className="text-xs text-muted-foreground">days in a row</p>
          </CardContent>
        </Card>
      </div>

      {/* Subject Progress */}
      <Card>
        <CardHeader>
          <CardTitle>Subject Progress</CardTitle>
          <CardDescription>Your progress across all subjects</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {subjects.map((subject) => {
            const progress = getSubjectProgress(subject.code)
            const subjectSessions = sessions.filter((s) => s.subjectCode === subject.code)
            const totalTime = subjectSessions.reduce((total, session) => total + session.duration, 0)

            return (
              <div key={subject.code} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={`w-3 h-3 rounded-full ${subject.color}`} />
                    <span className="font-medium">{subject.name}</span>
                    <Badge variant="outline">{subject.code}</Badge>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-sm text-muted-foreground">{formatDuration(totalTime)} studied</span>
                    <span className="text-sm text-muted-foreground">{progress}%</span>
                  </div>
                </div>
                <Progress value={progress} />
              </div>
            )
          })}
        </CardContent>
      </Card>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Study Sessions</CardTitle>
          <CardDescription>Your latest study activities</CardDescription>
        </CardHeader>
        <CardContent>
          {sessions.length === 0 ? (
            <p className="text-center text-muted-foreground py-4">No study sessions yet</p>
          ) : (
            <div className="space-y-3">
              {sessions
                .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                .slice(0, 5)
                .map((session) => {
                  const subject = subjects.find((s) => s.code === session.subjectCode)
                  return (
                    <div key={session.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className={`w-2 h-2 rounded-full ${subject?.color || "bg-gray-500"}`} />
                        <div>
                          <p className="font-medium">{subject?.name || session.subjectCode}</p>
                          {session.notes && <p className="text-sm text-muted-foreground">{session.notes}</p>}
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium">{formatDuration(session.duration)}</p>
                        <p className="text-xs text-muted-foreground">{new Date(session.date).toLocaleDateString()}</p>
                      </div>
                    </div>
                  )
                })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
