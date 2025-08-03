"use client"

import { Navigation } from "@/components/navigation"
import { StreamlinedAnalytics } from "@/components/streamlined-analytics"
import { FadeIn } from "@/components/fade-in"

export default function AnalyticsPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <div className="container mx-auto p-6 space-y-6">
        <FadeIn>
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              Study Analytics
            </h1>
            <p className="text-muted-foreground">Comprehensive insights into your study progress and performance</p>
          </div>
        </FadeIn>

        <StreamlinedAnalytics />
      </div>
    </div>
  )
}
