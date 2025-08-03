"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useToast } from "@/components/toast-notifications"

interface KeyboardShortcutsProps {
  onAddGoal?: () => void
  onAddTask?: () => void
  onAddChapter?: () => void
  onOpenTimer?: () => void
  onToggleTheme?: () => void
}

export function KeyboardShortcuts({
  onAddGoal,
  onAddTask,
  onAddChapter,
  onOpenTimer,
  onToggleTheme,
}: KeyboardShortcutsProps) {
  const router = useRouter()
  const { info } = useToast()

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger shortcuts when typing in inputs
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return
      }

      const isMac = navigator.platform.toUpperCase().indexOf("MAC") >= 0
      const modifier = isMac ? e.metaKey : e.ctrlKey

      // Navigation shortcuts
      if (modifier) {
        switch (e.key) {
          case "1":
            e.preventDefault()
            router.push("/")
            info("Navigated to Dashboard", "Use Cmd/Ctrl + 1-6 for quick navigation")
            break
          case "2":
            e.preventDefault()
            router.push("/subjects")
            break
          case "3":
            e.preventDefault()
            router.push("/goals")
            break
          case "4":
            e.preventDefault()
            router.push("/tasks")
            break
          case "5":
            e.preventDefault()
            router.push("/analytics")
            break
          case "6":
            e.preventDefault()
            router.push("/flowchart")
            break
          case "g":
            e.preventDefault()
            onAddGoal?.()
            break
          case "t":
            e.preventDefault()
            onAddTask?.()
            break
          case "c":
            e.preventDefault()
            onAddChapter?.()
            break
          case "s":
            e.preventDefault()
            onOpenTimer?.()
            break
          case "d":
            e.preventDefault()
            onToggleTheme?.()
            break
        }
      }

      // Quick actions without modifier
      if (!modifier && !e.shiftKey && !e.altKey) {
        switch (e.key) {
          case "?":
            e.preventDefault()
            showShortcutsHelp()
            break
        }
      }
    }

    const showShortcutsHelp = () => {
      info(
        "Keyboard Shortcuts",
        "Press Cmd/Ctrl + G (Goal), T (Task), C (Chapter), S (Timer), D (Theme), 1-6 (Navigation)",
      )
    }

    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [router, onAddGoal, onAddTask, onAddChapter, onOpenTimer, onToggleTheme, info])

  return null
}
