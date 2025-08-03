"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Plus, Calendar, Clock, AlertCircle, CheckCircle } from "lucide-react"
import { database, type Task } from "@/lib/database"
import { subjects } from "@/lib/subjects"
import { Navigation } from "@/components/navigation"
import { AddTaskDialog } from "@/components/add-task-dialog"
import { TaskFilters } from "@/components/task-filters"
import { BulkTaskDialog } from "@/components/bulk-task-dialog"

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [showAddTask, setShowAddTask] = useState(false)
  const [filter, setFilter] = useState<"all" | "pending" | "completed" | "overdue">("all")
  const [subjectFilter, setSubjectFilter] = useState("")
  const [priorityFilter, setPriorityFilter] = useState("")
  const [typeFilter, setTypeFilter] = useState("")
  const [searchQuery, setSearchQuery] = useState("")
  const [showBulkTask, setShowBulkTask] = useState(false)

  useEffect(() => {
    loadTasks()
  }, [])

  const loadTasks = async () => {
    await database.init()
    const tasksData = await database.getAllTasks()
    setTasks(tasksData.sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()))
    setLoading(false)
  }

  const toggleTaskCompletion = async (task: Task) => {
    const updatedTask = {
      ...task,
      completed: !task.completed,
    }

    await database.updateTask(updatedTask)
    setTasks((prev) => prev.map((t) => (t.id === task.id ? updatedTask : t)))
  }

  const getSubjectColor = (code: string) => {
    const subject = subjects.find((s) => s.code === code)
    return subject?.color || "bg-gray-500"
  }

  const getSubjectName = (code: string) => {
    const subject = subjects.find((s) => s.code === code)
    return subject?.name || "Unknown"
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "bg-red-500"
      case "medium":
        return "bg-yellow-500"
      case "low":
        return "bg-green-500"
      default:
        return "bg-gray-500"
    }
  }

  const isOverdue = (dueDate: Date) => {
    return new Date(dueDate) < new Date() && new Date(dueDate).toDateString() !== new Date().toDateString()
  }

  const filteredTasks = tasks.filter((task) => {
    // Status filter
    let statusMatch = true
    switch (filter) {
      case "pending":
        statusMatch = !task.completed
        break
      case "completed":
        statusMatch = task.completed
        break
      case "overdue":
        statusMatch = !task.completed && isOverdue(task.dueDate)
        break
      default:
        statusMatch = true
    }

    // Other filters
    const subjectMatch = !subjectFilter || task.subjectCode === subjectFilter
    const priorityMatch = !priorityFilter || task.priority === priorityFilter
    const typeMatch = !typeFilter || task.type === typeFilter
    const searchMatch =
      !searchQuery ||
      task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.description.toLowerCase().includes(searchQuery.toLowerCase())

    return statusMatch && subjectMatch && priorityMatch && typeMatch && searchMatch
  })

  const pendingTasks = tasks.filter((t) => !t.completed)
  const completedTasks = tasks.filter((t) => t.completed)
  const overdueTasks = pendingTasks.filter((t) => isOverdue(t.dueDate))

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="container mx-auto p-6">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
              <p>Loading tasks...</p>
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
            <h1 className="text-3xl font-bold">Task & Revision Planner</h1>
            <p className="text-muted-foreground">Manage your study tasks and revision schedule</p>
          </div>
          <div className="flex gap-2">
            <Button onClick={() => setShowAddTask(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Add Task
            </Button>
            <Button variant="outline" onClick={() => setShowBulkTask(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Bulk Tasks
            </Button>
          </div>
        </div>

        {/* Overview Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Tasks</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{tasks.length}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{pendingTasks.length}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Overdue</CardTitle>
              <AlertCircle className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-500">{overdueTasks.length}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Completed</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-500">{completedTasks.length}</div>
            </CardContent>
          </Card>
        </div>

        {/* Filter Buttons */}
        <TaskFilters
          filter={filter}
          onFilterChange={setFilter}
          subjectFilter={subjectFilter}
          onSubjectFilterChange={setSubjectFilter}
          priorityFilter={priorityFilter}
          onPriorityFilterChange={setPriorityFilter}
          typeFilter={typeFilter}
          onTypeFilterChange={setTypeFilter}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          taskCounts={{
            all: tasks.length,
            pending: pendingTasks.length,
            completed: completedTasks.length,
            overdue: overdueTasks.length,
          }}
        />

        {/* Tasks List */}
        <Card>
          <CardHeader>
            <CardTitle>
              {filter === "all" && "All Tasks"}
              {filter === "pending" && "Pending Tasks"}
              {filter === "completed" && "Completed Tasks"}
              {filter === "overdue" && "Overdue Tasks"}
            </CardTitle>
            <CardDescription>
              {filter === "all" && "All your study tasks and revision activities"}
              {filter === "pending" && "Tasks that need your attention"}
              {filter === "completed" && "Tasks you've successfully completed"}
              {filter === "overdue" && "Tasks that are past their due date"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {filteredTasks.map((task) => {
              const overdue = !task.completed && isOverdue(task.dueDate)

              return (
                <div
                  key={task.id}
                  className={`flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors ${
                    task.completed ? "bg-muted/30" : overdue ? "border-red-200 bg-red-50 dark:bg-red-950/20" : ""
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <Checkbox checked={task.completed} onCheckedChange={() => toggleTaskCompletion(task)} />
                    <div className={`w-3 h-3 rounded-full ${getSubjectColor(task.subjectCode)}`} />
                    <div className="flex-1">
                      <h3 className={`font-semibold ${task.completed ? "line-through text-muted-foreground" : ""}`}>
                        {task.title}
                      </h3>
                      {task.description && (
                        <p className={`text-sm text-muted-foreground mt-1 ${task.completed ? "line-through" : ""}`}>
                          {task.description}
                        </p>
                      )}
                      <div className="flex items-center gap-4 mt-2">
                        <Badge variant="outline">{getSubjectName(task.subjectCode)}</Badge>
                        <Badge variant="outline" className="capitalize">
                          {task.type}
                        </Badge>
                        <div className="flex items-center gap-1">
                          <div className={`w-2 h-2 rounded-full ${getPriorityColor(task.priority)}`} />
                          <span className="text-xs text-muted-foreground capitalize">{task.priority} priority</span>
                        </div>
                        <div
                          className={`flex items-center gap-1 text-sm ${overdue ? "text-red-500" : "text-muted-foreground"}`}
                        >
                          <Calendar className="h-3 w-3" />
                          {overdue ? "Overdue: " : "Due: "}
                          {new Date(task.dueDate).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {overdue && <AlertCircle className="h-4 w-4 text-red-500" />}
                    <Badge variant={task.completed ? "default" : overdue ? "destructive" : "secondary"}>
                      {task.completed ? "Completed" : overdue ? "Overdue" : "Pending"}
                    </Badge>
                  </div>
                </div>
              )
            })}

            {filteredTasks.length === 0 && (
              <div className="flex flex-col items-center justify-center py-12">
                <Calendar className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">
                  {filter === "all" && "No tasks yet"}
                  {filter === "pending" && "No pending tasks"}
                  {filter === "completed" && "No completed tasks"}
                  {filter === "overdue" && "No overdue tasks"}
                </h3>
                <p className="text-muted-foreground text-center mb-4">
                  {filter === "all" && "Start by adding your first study task"}
                  {filter === "pending" && "Great job! All tasks are completed"}
                  {filter === "completed" && "Complete some tasks to see them here"}
                  {filter === "overdue" && "Catch up on your overdue tasks!"}
                </p>
                {filter === "all" && (
                  <Button onClick={() => setShowAddTask(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Your First Task
                  </Button>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <AddTaskDialog open={showAddTask} onOpenChange={setShowAddTask} onTaskAdded={loadTasks} />
      <BulkTaskDialog open={showBulkTask} onOpenChange={setShowBulkTask} onTasksAdded={loadTasks} />
    </div>
  )
}
