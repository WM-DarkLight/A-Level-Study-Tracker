"use client"

import { useState, useEffect, useRef } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Play, Pause, Square, RotateCcw } from "lucide-react"
import { database, type StudySession, type Chapter } from "@/lib/database"
import { subjects } from "@/lib/subjects"

interface StudyTimerProps {
  onSessionComplete?: (session: StudySession) => void
}

export function StudyTimer({ onSessionComplete }: StudyTimerProps) {
  const [time, setTime] = useState(25 * 60) // 25 minutes in seconds
  const [isRunning, setIsRunning] = useState(false)
  const [selectedSubject, setSelectedSubject] = useState("")
  const [selectedChapter, setSelectedChapter] = useState("")
  const [chapters, setChapters] = useState<Chapter[]>([])
  const [notes, setNotes] = useState("")
  const [sessionStartTime, setSessionStartTime] = useState<Date | null>(null)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    if (selectedSubject) {
      loadChapters()
    }
  }, [selectedSubject])

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setTime((prevTime) => {
          if (prevTime <= 1) {
            handleSessionComplete()
            return 0
          }
          return prevTime - 1
        })
      }, 1000)
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [isRunning])

  const loadChapters = async () => {
    if (!selectedSubject) return
    const subjectChapters = await database.getChaptersBySubject(selectedSubject)
    setChapters(subjectChapters)
    setSelectedChapter("")
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }

  const handleStart = () => {
    if (!selectedSubject) return
    setIsRunning(true)
    if (!sessionStartTime) {
      setSessionStartTime(new Date())
    }
  }

  const handlePause = () => {
    setIsRunning(false)
  }

  const handleStop = async () => {
    setIsRunning(false)
    if (sessionStartTime) {
      await saveSession()
    }
    handleReset()
  }

  const handleReset = () => {
    setIsRunning(false)
    setTime(25 * 60)
    setSessionStartTime(null)
    setNotes("")
  }

  const handleSessionComplete = async () => {
    setIsRunning(false)
    if (sessionStartTime) {
      await saveSession()
    }
    // Play notification sound or show notification
    if ("Notification" in window && Notification.permission === "granted") {
      new Notification("Study Session Complete!", {
        body: "Great job! Take a break.",
        icon: "/favicon.ico",
      })
    }
    handleReset()
  }

  const saveSession = async () => {
    if (!selectedSubject || !sessionStartTime) return

    const duration = Math.floor((new Date().getTime() - sessionStartTime.getTime()) / 1000)
    const session: StudySession = {
      id: crypto.randomUUID(),
      subjectCode: selectedSubject,
      chapterId: selectedChapter || undefined,
      duration,
      notes,
      date: new Date(),
    }

    await database.addStudySession(session)
    onSessionComplete?.(session)
  }

  const presetTimes = [
    { label: "Pomodoro (25 min)", value: 25 * 60 },
    { label: "Short Break (5 min)", value: 5 * 60 },
    { label: "Long Break (15 min)", value: 15 * 60 },
    { label: "Deep Work (45 min)", value: 45 * 60 },
    { label: "Study Block (90 min)", value: 90 * 60 },
  ]

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Study Timer</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-center">
          <div className="text-6xl font-mono font-bold mb-4">{formatTime(time)}</div>
          <div className="flex justify-center gap-2">
            <Button onClick={handleStart} disabled={isRunning || !selectedSubject} size="sm">
              <Play className="h-4 w-4" />
            </Button>
            <Button onClick={handlePause} disabled={!isRunning} variant="outline" size="sm">
              <Pause className="h-4 w-4" />
            </Button>
            <Button onClick={handleStop} disabled={!sessionStartTime} variant="outline" size="sm">
              <Square className="h-4 w-4" />
            </Button>
            <Button onClick={handleReset} variant="outline" size="sm">
              <RotateCcw className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="space-y-2">
          <Label>Timer Preset</Label>
          <Select value={time.toString()} onValueChange={(value) => setTime(Number.parseInt(value))}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {presetTimes.map((preset) => (
                <SelectItem key={preset.value} value={preset.value.toString()}>
                  {preset.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Subject</Label>
          <Select value={selectedSubject} onValueChange={setSelectedSubject}>
            <SelectTrigger>
              <SelectValue placeholder="Select subject" />
            </SelectTrigger>
            <SelectContent>
              {subjects.map((subject) => (
                <SelectItem key={subject.code} value={subject.code}>
                  {subject.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {chapters.length > 0 && (
          <div className="space-y-2">
            <Label>Chapter (Optional)</Label>
            <Select value={selectedChapter} onValueChange={setSelectedChapter}>
              <SelectTrigger>
                <SelectValue placeholder="Select chapter" />
              </SelectTrigger>
              <SelectContent>
                {chapters.map((chapter) => (
                  <SelectItem key={chapter.id} value={chapter.id}>
                    {chapter.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        <div className="space-y-2">
          <Label>Session Notes</Label>
          <Textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="What are you studying?"
            rows={2}
          />
        </div>
      </CardContent>
    </Card>
  )
}
