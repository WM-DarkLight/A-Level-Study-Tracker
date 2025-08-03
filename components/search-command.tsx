"use client"

import type React from "react"

import { useState, useEffect } from "react"
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import { Search, BookOpen, Target, Calendar, TrendingUp } from "lucide-react"
import { useRouter } from "next/navigation"

interface SearchItem {
  id: string
  title: string
  description: string
  type: "page" | "goal" | "task" | "chapter"
  href: string
  icon: React.ComponentType<{ className?: string }>
}

export function SearchCommand() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const router = useRouter()

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setOpen((open) => !open)
      }
    }

    document.addEventListener("keydown", down)
    return () => document.removeEventListener("keydown", down)
  }, [])

  const searchItems: SearchItem[] = [
    {
      id: "dashboard",
      title: "Dashboard",
      description: "View your study overview",
      type: "page",
      href: "/",
      icon: TrendingUp,
    },
    {
      id: "subjects",
      title: "Subjects",
      description: "Manage your A Level subjects",
      type: "page",
      href: "/subjects",
      icon: BookOpen,
    },
    {
      id: "goals",
      title: "Goals & Milestones",
      description: "Track your study objectives",
      type: "page",
      href: "/goals",
      icon: Target,
    },
    {
      id: "tasks",
      title: "Tasks & Revision",
      description: "Manage your study tasks",
      type: "page",
      href: "/tasks",
      icon: Calendar,
    },
    {
      id: "analytics",
      title: "Study Analytics",
      description: "View detailed progress insights",
      type: "page",
      href: "/analytics",
      icon: TrendingUp,
    },
  ]

  const filteredItems = searchItems.filter(
    (item) =>
      item.title.toLowerCase().includes(query.toLowerCase()) ||
      item.description.toLowerCase().includes(query.toLowerCase()),
  )

  const handleSelect = (href: string) => {
    setOpen(false)
    router.push(href)
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 px-3 py-2 text-sm text-muted-foreground border rounded-md hover:bg-muted/50 transition-colors"
      >
        <Search className="h-4 w-4" />
        <span>Search...</span>
        <kbd className="pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground opacity-100">
          <span className="text-xs">⌘</span>K
        </kbd>
      </button>

      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput placeholder="Search pages, goals, tasks..." value={query} onValueChange={setQuery} />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>
          <CommandGroup heading="Pages">
            {filteredItems.map((item) => (
              <CommandItem
                key={item.id}
                onSelect={() => handleSelect(item.href)}
                className="flex items-center gap-3 cursor-pointer"
              >
                <item.icon className="h-4 w-4" />
                <div>
                  <div className="font-medium">{item.title}</div>
                  <div className="text-sm text-muted-foreground">{item.description}</div>
                </div>
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </>
  )
}
