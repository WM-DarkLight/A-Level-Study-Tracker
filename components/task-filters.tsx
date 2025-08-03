"use client"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Search, Filter } from "lucide-react"
import { subjects } from "@/lib/subjects"

interface TaskFiltersProps {
  filter: "all" | "pending" | "completed" | "overdue"
  onFilterChange: (filter: "all" | "pending" | "completed" | "overdue") => void
  subjectFilter: string
  onSubjectFilterChange: (subject: string) => void
  priorityFilter: string
  onPriorityFilterChange: (priority: string) => void
  typeFilter: string
  onTypeFilterChange: (type: string) => void
  searchQuery: string
  onSearchChange: (query: string) => void
  taskCounts: {
    all: number
    pending: number
    completed: number
    overdue: number
  }
}

export function TaskFilters({
  filter,
  onFilterChange,
  subjectFilter,
  onSubjectFilterChange,
  priorityFilter,
  onPriorityFilterChange,
  typeFilter,
  onTypeFilterChange,
  searchQuery,
  onSearchChange,
  taskCounts,
}: TaskFiltersProps) {
  return (
    <div className="space-y-4">
      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search tasks..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Status Filters */}
      <div className="flex flex-wrap gap-2">
        <Button
          variant={filter === "all" ? "default" : "outline"}
          size="sm"
          onClick={() => onFilterChange("all")}
          className="relative"
        >
          All Tasks
          <Badge variant="secondary" className="ml-2">
            {taskCounts.all}
          </Badge>
        </Button>
        <Button
          variant={filter === "pending" ? "default" : "outline"}
          size="sm"
          onClick={() => onFilterChange("pending")}
        >
          Pending
          <Badge variant="secondary" className="ml-2">
            {taskCounts.pending}
          </Badge>
        </Button>
        <Button
          variant={filter === "overdue" ? "destructive" : "outline"}
          size="sm"
          onClick={() => onFilterChange("overdue")}
        >
          Overdue
          <Badge variant="secondary" className="ml-2">
            {taskCounts.overdue}
          </Badge>
        </Button>
        <Button
          variant={filter === "completed" ? "default" : "outline"}
          size="sm"
          onClick={() => onFilterChange("completed")}
        >
          Completed
          <Badge variant="secondary" className="ml-2">
            {taskCounts.completed}
          </Badge>
        </Button>
      </div>

      {/* Advanced Filters */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        <Select value={subjectFilter} onValueChange={onSubjectFilterChange}>
          <SelectTrigger>
            <SelectValue placeholder="All subjects" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All subjects</SelectItem>
            {subjects.map((subject) => (
              <SelectItem key={subject.code} value={subject.code}>
                {subject.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={priorityFilter} onValueChange={onPriorityFilterChange}>
          <SelectTrigger>
            <SelectValue placeholder="All priorities" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All priorities</SelectItem>
            <SelectItem value="high">High Priority</SelectItem>
            <SelectItem value="medium">Medium Priority</SelectItem>
            <SelectItem value="low">Low Priority</SelectItem>
          </SelectContent>
        </Select>

        <Select value={typeFilter} onValueChange={onTypeFilterChange}>
          <SelectTrigger>
            <SelectValue placeholder="All types" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All types</SelectItem>
            <SelectItem value="revision">Revision</SelectItem>
            <SelectItem value="practice">Practice</SelectItem>
            <SelectItem value="assignment">Assignment</SelectItem>
            <SelectItem value="exam">Exam</SelectItem>
          </SelectContent>
        </Select>

        <Button
          variant="outline"
          onClick={() => {
            onSubjectFilterChange("all")
            onPriorityFilterChange("all")
            onTypeFilterChange("all")
            onSearchChange("")
          }}
        >
          <Filter className="h-4 w-4 mr-2" />
          Clear Filters
        </Button>
      </div>
    </div>
  )
}
