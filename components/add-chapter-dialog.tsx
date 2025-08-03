"use client"

import type React from "react"
import { useState, useEffect } from "react"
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
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { database, type Chapter } from "@/lib/database"
import { subjects } from "@/lib/subjects"
import { BookOpen, Sparkles, Clock, Target } from "lucide-react"
import { FadeIn } from "@/components/fade-in"

interface AddChapterDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onChapterAdded: () => void
  subjectCode?: string
}

const chapterTemplates = [
  {
    id: "theory",
    title: "Theory Chapter",
    description: "Conceptual understanding and theoretical knowledge",
    icon: BookOpen,
    color: "bg-blue-500",
    examples: ["Data Structures", "Sociological Theories", "Calculus Fundamentals"],
  },
  {
    id: "practical",
    title: "Practical Chapter",
    description: "Hands-on practice and application",
    icon: Target,
    color: "bg-green-500",
    examples: ["Programming Projects", "Statistical Analysis", "Research Methods"],
  },
  {
    id: "revision",
    title: "Revision Chapter",
    description: "Review and consolidation of topics",
    icon: Clock,
    color: "bg-orange-500",
    examples: ["Exam Preparation", "Topic Review", "Practice Questions"],
  },
  {
    id: "custom",
    title: "Custom Chapter",
    description: "Create your own chapter structure",
    icon: Sparkles,
    color: "bg-purple-500",
    examples: ["Mixed Topics", "Special Projects", "Independent Study"],
  },
]

export function AddChapterDialog({ open, onOpenChange, onChapterAdded, subjectCode }: AddChapterDialogProps) {
  const [step, setStep] = useState(1)
  const [selectedTemplate, setSelectedTemplate] = useState("")
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [selectedSubject, setSelectedSubject] = useState(subjectCode || "")
  const [estimatedHours, setEstimatedHours] = useState("")
  const [difficulty, setDifficulty] = useState<"beginner" | "intermediate" | "advanced">("intermediate")
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (open) {
      setStep(1)
      setSelectedTemplate("")
      setTitle("")
      setDescription("")
      setEstimatedHours("")
      setDifficulty("intermediate")
      if (!subjectCode) setSelectedSubject("")
    }
  }, [open, subjectCode])

  const handleTemplateSelect = (templateId: string) => {
    setSelectedTemplate(templateId)
    const template = chapterTemplates.find((t) => t.id === templateId)
    if (template && template.id !== "custom") {
      setTitle(`${template.title} - `)
      setDescription(template.description)
    }
    setStep(2)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title || !selectedSubject) return

    setLoading(true)
    try {
      const chapter: Chapter = {
        id: crypto.randomUUID(),
        subjectCode: selectedSubject,
        title: title.trim(),
        description: description.trim(),
        completed: false,
        progress: 0,
      }

      await database.addChapter(chapter)
      onChapterAdded()
      onOpenChange(false)
    } catch (error) {
      console.error("Failed to add chapter:", error)
    } finally {
      setLoading(false)
    }
  }

  const selectedTemplateData = chapterTemplates.find((t) => t.id === selectedTemplate)
  const selectedSubjectData = subjects.find((s) => s.code === selectedSubject)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            Add New Chapter
            {step === 2 && selectedTemplateData && (
              <Badge variant="outline" className="ml-2">
                {selectedTemplateData.title}
              </Badge>
            )}
          </DialogTitle>
          <DialogDescription>
            {step === 1
              ? "Choose a chapter template to get started quickly"
              : "Fill in the details for your new chapter"}
          </DialogDescription>
        </DialogHeader>

        {step === 1 && (
          <FadeIn>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {chapterTemplates.map((template) => (
                  <Card
                    key={template.id}
                    className="cursor-pointer hover:shadow-md transition-all duration-200 hover:-translate-y-1 border-2 hover:border-primary/50"
                    onClick={() => handleTemplateSelect(template.id)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        <div className={`p-2 rounded-lg ${template.color} text-white`}>
                          <template.icon className="h-4 w-4" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold text-sm">{template.title}</h3>
                          <p className="text-xs text-muted-foreground mt-1">{template.description}</p>
                          <div className="mt-2">
                            <p className="text-xs font-medium text-muted-foreground mb-1">Examples:</p>
                            <div className="flex flex-wrap gap-1">
                              {template.examples.slice(0, 2).map((example, index) => (
                                <Badge key={index} variant="secondary" className="text-xs">
                                  {example}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </FadeIn>
        )}

        {step === 2 && (
          <FadeIn>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Subject Selection */}
              <div className="space-y-2">
                <Label htmlFor="subject">Subject</Label>
                <Select value={selectedSubject} onValueChange={setSelectedSubject} required disabled={!!subjectCode}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a subject" />
                  </SelectTrigger>
                  <SelectContent>
                    {subjects.map((subject) => (
                      <SelectItem key={subject.code} value={subject.code}>
                        <div className="flex items-center gap-2">
                          <div className={`w-3 h-3 rounded-full ${subject.color}`} />
                          {subject.name} ({subject.code})
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {selectedSubjectData && (
                  <div className="flex items-center gap-2 mt-2">
                    <div className={`w-2 h-2 rounded-full ${selectedSubjectData.color}`} />
                    <span className="text-sm text-muted-foreground">Adding to {selectedSubjectData.name}</span>
                  </div>
                )}
              </div>

              {/* Chapter Title */}
              <div className="space-y-2">
                <Label htmlFor="title">Chapter Title</Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Advanced Data Structures"
                  required
                  className="text-base"
                />
              </div>

              {/* Chapter Description */}
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe what this chapter covers..."
                  rows={3}
                  className="resize-none"
                />
              </div>

              {/* Additional Options */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="difficulty">Difficulty Level</Label>
                  <Select value={difficulty} onValueChange={(value: any) => setDifficulty(value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="beginner">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-green-500" />
                          Beginner
                        </div>
                      </SelectItem>
                      <SelectItem value="intermediate">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-yellow-500" />
                          Intermediate
                        </div>
                      </SelectItem>
                      <SelectItem value="advanced">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-red-500" />
                          Advanced
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="hours">Estimated Hours (Optional)</Label>
                  <Input
                    id="hours"
                    type="number"
                    min="1"
                    max="100"
                    value={estimatedHours}
                    onChange={(e) => setEstimatedHours(e.target.value)}
                    placeholder="e.g., 8"
                  />
                </div>
              </div>

              {/* Preview Card */}
              {title && (
                <Card className="border-dashed">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <BookOpen className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-medium text-muted-foreground">Preview</span>
                    </div>
                    <h3 className="font-semibold">{title}</h3>
                    {description && <p className="text-sm text-muted-foreground mt-1">{description}</p>}
                    <div className="flex items-center gap-2 mt-2">
                      <Badge variant="outline" className="capitalize">
                        {difficulty}
                      </Badge>
                      {estimatedHours && <Badge variant="secondary">~{estimatedHours} hours</Badge>}
                    </div>
                  </CardContent>
                </Card>
              )}

              <DialogFooter className="flex gap-2">
                <Button type="button" variant="outline" onClick={() => setStep(1)}>
                  Back
                </Button>
                <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={loading || !title || !selectedSubject}>
                  {loading ? "Adding..." : "Add Chapter"}
                </Button>
              </DialogFooter>
            </form>
          </FadeIn>
        )}

        {step === 1 && (
          <DialogFooter>
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  )
}
