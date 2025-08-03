"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Progress } from "@/components/ui/progress"
import { Plus, Target, Calendar, CheckCircle } from "lucide-react"
import { database, type Goal } from "@/lib/database"
import { subjects } from "@/lib/subjects"
import { Navigation } from "@/components/navigation"
import { AddGoalDialog } from "@/components/add-goal-dialog"

export default function GoalsPage() {
  const [goals, setGoals] = useState<Goal[]>([])
  const [loading, setLoading] = useState(true)
  const [showAddGoal, setShowAddGoal] = useState(false)

  useEffect(() => {
    loadGoals()
  }, [])

  const loadGoals = async () => {
    await database.init()
    const goalsData = await database.getAllGoals()
    setGoals(goalsData.sort((a, b) => new Date(a.targetDate).getTime() - new Date(b.targetDate).getTime()))
    setLoading(false)
  }

  const toggleGoalCompletion = async (goal: Goal) => {
    const updatedGoal = {
      ...goal,
      completed: !goal.completed,
    }

    await database.updateGoal(updatedGoal)
    setGoals((prev) => prev.map((g) => (g.id === goal.id ? updatedGoal : g)))
  }

  const getSubjectColor = (code: string) => {
    const subject = subjects.find((s) => s.code === code)
    return subject?.color || "bg-gray-500"
  }

  const getSubjectName = (code: string) => {
    const subject = subjects.find((s) => s.code === code)
    return subject?.name || "Unknown"
  }

  const activeGoals = goals.filter((g) => !g.completed)
  const completedGoals = goals.filter((g) => g.completed)
  const overallProgress = goals.length > 0 ? (completedGoals.length / goals.length) * 100 : 0

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="container mx-auto p-6">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
              <p>Loading goals...</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <div className="container mx-auto p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Goals & Milestones</h1>
            <p className="text-muted-foreground">Set and track your study objectives</p>
          </div>
          <Button onClick={() => setShowAddGoal(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Add Goal
          </Button>
        </div>

        {/* Overview Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Goals</CardTitle>
              <Target className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{goals.length}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Goals</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{activeGoals.length}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Completed</CardTitle>
              <CheckCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{completedGoals.length}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Progress</CardTitle>
              <Target className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{Math.round(overallProgress)}%</div>
              <Progress value={overallProgress} className="mt-2" />
            </CardContent>
          </Card>
        </div>

        {/* Active Goals */}
        {activeGoals.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Active Goals</CardTitle>
              <CardDescription>Goals you're currently working towards</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {activeGoals.map((goal) => (
                <div
                  key={goal.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <Checkbox checked={goal.completed} onCheckedChange={() => toggleGoalCompletion(goal)} />
                    <div className={`w-3 h-3 rounded-full ${getSubjectColor(goal.subjectCode)}`} />
                    <div className="flex-1">
                      <h3 className="font-semibold">{goal.title}</h3>
                      {goal.description && <p className="text-sm text-muted-foreground mt-1">{goal.description}</p>}
                      <div className="flex items-center gap-4 mt-2">
                        <Badge variant="outline">{getSubjectName(goal.subjectCode)}</Badge>
                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                          <Calendar className="h-3 w-3" />
                          Due: {new Date(goal.targetDate).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                  </div>
                  <Badge variant="secondary">Active</Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Completed Goals */}
        {completedGoals.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Completed Goals</CardTitle>
              <CardDescription>Goals you've successfully achieved</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {completedGoals.map((goal) => (
                <div key={goal.id} className="flex items-center justify-between p-4 border rounded-lg bg-muted/30">
                  <div className="flex items-center gap-4">
                    <Checkbox checked={goal.completed} onCheckedChange={() => toggleGoalCompletion(goal)} />
                    <div className={`w-3 h-3 rounded-full ${getSubjectColor(goal.subjectCode)}`} />
                    <div className="flex-1">
                      <h3 className="font-semibold line-through text-muted-foreground">{goal.title}</h3>
                      {goal.description && (
                        <p className="text-sm text-muted-foreground mt-1 line-through">{goal.description}</p>
                      )}
                      <div className="flex items-center gap-4 mt-2">
                        <Badge variant="outline">{getSubjectName(goal.subjectCode)}</Badge>
                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                          <Calendar className="h-3 w-3" />
                          Completed: {new Date(goal.targetDate).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                  </div>
                  <Badge className="bg-green-500">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    Completed
                  </Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {goals.length === 0 && (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Target className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No goals yet</h3>
              <p className="text-muted-foreground text-center mb-4">
                Start by setting your first study goal or milestone
              </p>
              <Button onClick={() => setShowAddGoal(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Add Your First Goal
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      <AddGoalDialog open={showAddGoal} onOpenChange={setShowAddGoal} onGoalAdded={loadGoals} />
    </div>
  )
}
