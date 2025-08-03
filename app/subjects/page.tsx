"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Clock, CheckCircle, Plus } from "lucide-react"
import { database, type Chapter } from "@/lib/database"
import { subjects } from "@/lib/subjects"
import { Navigation } from "@/components/navigation"
import { AddChapterDialog } from "@/components/add-chapter-dialog"
import { Button } from "@/components/ui/button"
import { SubjectsSkeleton } from "@/components/loading-skeletons"
import { FadeIn } from "@/components/fade-in"
import { EnhancedProgress } from "@/components/enhanced-progress"
import { useToast } from "@/components/toast-notifications"
import { ToastNotifications } from "@/components/toast-notifications"

export default function SubjectsPage() {
  const [subjectData, setSubjectData] = useState<Record<string, Chapter[]>>({})
  const [loading, setLoading] = useState(true)
  const [showAddChapter, setShowAddChapter] = useState(false)
  const [selectedSubject, setSelectedSubject] = useState("")
  const { toasts, removeToast, success } = useToast()

  useEffect(() => {
    initializeData()
  }, [])

  const initializeData = async () => {
    await database.init()

    const data: Record<string, Chapter[]> = {}

    for (const subject of subjects) {
      let chapters = await database.getChaptersBySubject(subject.code)

      if (chapters.length === 0) {
        // Initialize with default chapters
        for (const chapter of subject.chapters) {
          await database.addChapter(chapter)
        }
        chapters = subject.chapters
      }

      data[subject.code] = chapters
    }

    setSubjectData(data)
    setLoading(false)
  }

  const toggleChapterCompletion = async (chapter: Chapter) => {
    const updatedChapter = {
      ...chapter,
      completed: !chapter.completed,
      progress: !chapter.completed ? 100 : 0,
      lastStudied: new Date(),
    }

    await database.updateChapter(updatedChapter)

    setSubjectData((prev) => ({
      ...prev,
      [chapter.subjectCode]: prev[chapter.subjectCode].map((c) => (c.id === chapter.id ? updatedChapter : c)),
    }))

    success(
      updatedChapter.completed ? "Chapter completed!" : "Chapter marked as incomplete",
      `${chapter.title} has been updated`,
    )
  }

  const getSubjectProgress = (subjectCode: string) => {
    const chapters = subjectData[subjectCode] || []
    if (chapters.length === 0) return 0
    const completed = chapters.filter((c) => c.completed).length
    return (completed / chapters.length) * 100
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <SubjectsSkeleton />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <div className="container mx-auto p-6 space-y-6">
        <FadeIn>
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              Subject Tracker
            </h1>
            <p className="text-muted-foreground">Track your progress through each A Level subject</p>
          </div>
        </FadeIn>

        <div className="grid gap-6">
          {subjects.map((subject, index) => {
            const chapters = subjectData[subject.code] || []
            const progress = getSubjectProgress(subject.code)
            const completedChapters = chapters.filter((c) => c.completed).length

            return (
              <FadeIn key={subject.code} delay={index * 100}>
                <Card className="hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`w-4 h-4 rounded-full ${subject.color} animate-pulse`} />
                        <div>
                          <CardTitle className="flex items-center gap-2">
                            {subject.name}
                            <Badge variant="outline" className="animate-bounce">
                              {subject.code}
                            </Badge>
                          </CardTitle>
                          <CardDescription>
                            {completedChapters}/{chapters.length} chapters completed
                          </CardDescription>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setSelectedSubject(subject.code)
                            setShowAddChapter(true)
                          }}
                          className="hover:scale-105 transition-transform"
                        >
                          <Plus className="h-4 w-4 mr-1" />
                          Add Chapter
                        </Button>
                        <Badge variant="outline" className="font-mono">
                          {Math.round(progress)}% Complete
                        </Badge>
                      </div>
                    </div>
                    <EnhancedProgress
                      value={progress}
                      className="mt-4"
                      color={progress >= 75 ? "success" : progress >= 50 ? "warning" : "default"}
                    />
                  </CardHeader>
                  <CardContent>
                    <div className="grid gap-3">
                      {chapters.map((chapter, chapterIndex) => (
                        <FadeIn key={chapter.id} delay={200 + chapterIndex * 50}>
                          <div className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-all duration-200 hover:shadow-sm">
                            <div className="flex items-center gap-3">
                              <Checkbox
                                checked={chapter.completed}
                                onCheckedChange={() => toggleChapterCompletion(chapter)}
                                className="transition-transform hover:scale-110"
                              />
                              <div className="flex-1">
                                <h4
                                  className={`font-medium transition-all duration-200 ${
                                    chapter.completed ? "line-through text-muted-foreground" : ""
                                  }`}
                                >
                                  {chapter.title}
                                </h4>
                                <p className="text-sm text-muted-foreground">{chapter.description}</p>
                                {chapter.lastStudied && (
                                  <div className="flex items-center gap-1 mt-1">
                                    <Clock className="h-3 w-3" />
                                    <span className="text-xs text-muted-foreground">
                                      Last studied: {new Date(chapter.lastStudied).toLocaleDateString()}
                                    </span>
                                  </div>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              {chapter.completed && <CheckCircle className="h-4 w-4 text-green-500 animate-pulse" />}
                              <EnhancedProgress
                                value={chapter.progress}
                                className="w-16"
                                showAnimation={false}
                                color={chapter.completed ? "success" : "default"}
                              />
                            </div>
                          </div>
                        </FadeIn>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </FadeIn>
            )
          })}
        </div>
      </div>

      <AddChapterDialog
        open={showAddChapter}
        onOpenChange={setShowAddChapter}
        onChapterAdded={() => {
          initializeData()
          success("Chapter added successfully!")
        }}
        subjectCode={selectedSubject}
      />

      <ToastNotifications toasts={toasts} onRemove={removeToast} />
    </div>
  )
}
