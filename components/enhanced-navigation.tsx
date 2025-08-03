"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from "@/components/ui/tooltip"
import { Menu, Home, BookOpen, Target, Calendar, GitBranch, TrendingUp, Bell } from "lucide-react"
import { cn } from "@/lib/utils"
import { SearchCommand } from "@/components/search-command"
import { ThemeToggle } from "@/components/theme-toggle"
import { database } from "@/lib/database"

const navigation = [
  { name: "Dashboard", href: "/", icon: Home, shortcut: "1" },
  { name: "Subjects", href: "/subjects", icon: BookOpen, shortcut: "2" },
  { name: "Goals", href: "/goals", icon: Target, shortcut: "3" },
  { name: "Tasks", href: "/tasks", icon: Calendar, shortcut: "4" },
  { name: "Analytics", href: "/analytics", icon: TrendingUp, shortcut: "5" },
  { name: "Flowchart", href: "/flowchart", icon: GitBranch, shortcut: "6" },
]

export function EnhancedNavigation() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [notifications, setNotifications] = useState({
    overdueTasks: 0,
    upcomingDeadlines: 0,
  })

  useEffect(() => {
    loadNotifications()
  }, [])

  const loadNotifications = async () => {
    try {
      const tasks = await database.getAllTasks()
      const now = new Date()
      const threeDaysFromNow = new Date()
      threeDaysFromNow.setDate(threeDaysFromNow.getDate() + 3)

      const overdueTasks = tasks.filter((t) => !t.completed && new Date(t.dueDate) < now).length
      const upcomingDeadlines = tasks.filter(
        (t) => !t.completed && new Date(t.dueDate) >= now && new Date(t.dueDate) <= threeDaysFromNow,
      ).length

      setNotifications({ overdueTasks, upcomingDeadlines })
    } catch (error) {
      console.error("Error loading notifications:", error)
    }
  }

  const getTotalNotifications = () => {
    return notifications.overdueTasks + notifications.upcomingDeadlines
  }

  return (
    <TooltipProvider>
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center">
          <div className="mr-4 hidden md:flex">
            <Link href="/" className="mr-6 flex items-center space-x-2 group">
              <div className="relative">
                <BookOpen className="h-6 w-6 group-hover:rotate-12 transition-transform duration-300" />
                {getTotalNotifications() > 0 && (
                  <div className="absolute -top-1 -right-1 h-3 w-3 bg-red-500 rounded-full animate-pulse" />
                )}
              </div>
              <span className="hidden font-bold sm:inline-block bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                A Level Tracker
              </span>
            </Link>
            <nav className="flex items-center space-x-6 text-sm font-medium">
              {navigation.map((item) => {
                const hasNotification =
                  item.href === "/tasks" && (notifications.overdueTasks > 0 || notifications.upcomingDeadlines > 0)

                return (
                  <Tooltip key={item.href}>
                    <TooltipTrigger asChild>
                      <Link
                        href={item.href}
                        className={cn(
                          "transition-all duration-200 hover:text-foreground/80 hover:scale-105 relative flex items-center gap-2",
                          pathname === item.href ? "text-foreground" : "text-foreground/60",
                        )}
                      >
                        <item.icon className="h-4 w-4" />
                        {item.name}
                        {hasNotification && (
                          <Badge variant="destructive" className="h-5 px-1.5 text-xs animate-pulse">
                            {notifications.overdueTasks + notifications.upcomingDeadlines}
                          </Badge>
                        )}
                        {pathname === item.href && (
                          <div className="absolute -bottom-1 left-0 right-0 h-0.5 bg-primary rounded-full" />
                        )}
                      </Link>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>
                        {item.name}
                        <kbd className="ml-2 px-1.5 py-0.5 text-xs bg-muted rounded">⌘{item.shortcut}</kbd>
                      </p>
                    </TooltipContent>
                  </Tooltip>
                )
              })}
            </nav>
          </div>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                className="mr-2 px-0 text-base hover:bg-transparent focus-visible:bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 md:hidden relative"
              >
                <Menu className="h-5 w-5" />
                {getTotalNotifications() > 0 && (
                  <div className="absolute -top-1 -right-1 h-3 w-3 bg-red-500 rounded-full animate-pulse" />
                )}
                <span className="sr-only">Toggle Menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="pr-0">
              <Link href="/" className="flex items-center space-x-2" onClick={() => setOpen(false)}>
                <BookOpen className="h-6 w-6" />
                <span className="font-bold">A Level Tracker</span>
              </Link>
              <div className="my-4 h-[calc(100vh-8rem)] pb-10 pl-6">
                <div className="flex flex-col space-y-3">
                  {navigation.map((item) => {
                    const hasNotification =
                      item.href === "/tasks" && (notifications.overdueTasks > 0 || notifications.upcomingDeadlines > 0)

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setOpen(false)}
                        className={cn(
                          "flex items-center justify-between text-sm font-medium transition-colors hover:text-foreground/80",
                          pathname === item.href ? "text-foreground" : "text-foreground/60",
                        )}
                      >
                        <div className="flex items-center space-x-2">
                          <item.icon className="h-4 w-4" />
                          <span>{item.name}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          {hasNotification && (
                            <Badge variant="destructive" className="h-5 px-1.5 text-xs">
                              {notifications.overdueTasks + notifications.upcomingDeadlines}
                            </Badge>
                          )}
                          <kbd className="px-1.5 py-0.5 text-xs bg-muted rounded">⌘{item.shortcut}</kbd>
                        </div>
                      </Link>
                    )
                  })}
                </div>
              </div>
            </SheetContent>
          </Sheet>

          <div className="flex flex-1 items-center justify-between space-x-2 md:justify-end">
            <div className="w-full flex-1 md:w-auto md:flex-none">
              <Link href="/" className="flex items-center space-x-2 md:hidden">
                <div className="relative">
                  <BookOpen className="h-6 w-6" />
                  {getTotalNotifications() > 0 && (
                    <div className="absolute -top-1 -right-1 h-3 w-3 bg-red-500 rounded-full animate-pulse" />
                  )}
                </div>
                <span className="font-bold">A Level Tracker</span>
              </Link>
            </div>

            <div className="flex items-center gap-2">
              <div className="hidden md:block">
                <SearchCommand />
              </div>

              {getTotalNotifications() > 0 && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon" className="relative">
                      <Bell className="h-4 w-4" />
                      <Badge
                        variant="destructive"
                        className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center text-xs animate-pulse"
                      >
                        {getTotalNotifications()}
                      </Badge>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <div className="space-y-1">
                      {notifications.overdueTasks > 0 && (
                        <p>
                          {notifications.overdueTasks} overdue task{notifications.overdueTasks > 1 ? "s" : ""}
                        </p>
                      )}
                      {notifications.upcomingDeadlines > 0 && (
                        <p>
                          {notifications.upcomingDeadlines} upcoming deadline
                          {notifications.upcomingDeadlines > 1 ? "s" : ""}
                        </p>
                      )}
                    </div>
                  </TooltipContent>
                </Tooltip>
              )}

              <ThemeToggle />
            </div>
          </div>
        </div>
      </header>
    </TooltipProvider>
  )
}
