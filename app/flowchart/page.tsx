"use client"

import { useCallback, useEffect, useState } from "react"
import ReactFlow, {
  type Node,
  type Edge,
  addEdge,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  type Connection,
  type NodeProps,
  Handle,
  Position,
} from "reactflow"
import "reactflow/dist/style.css"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { database } from "@/lib/database"
import { subjects } from "@/lib/subjects"
import { Navigation } from "@/components/navigation"

// Custom node component for chapters
function ChapterNode({ data }: NodeProps) {
  const subject = subjects.find((s) => s.code === data.subjectCode)

  return (
    <div
      className={`px-4 py-3 shadow-lg rounded-lg bg-background border-2 min-w-[200px] ${
        data.completed ? "border-green-500" : "border-gray-300"
      }`}
    >
      <Handle type="target" position={Position.Top} />

      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <div className={`w-3 h-3 rounded-full ${subject?.color || "bg-gray-500"}`} />
          <Badge variant="outline" className="text-xs">
            {data.subjectCode}
          </Badge>
        </div>

        <h3 className="font-semibold text-sm leading-tight">{data.title}</h3>

        <p className="text-xs text-muted-foreground line-clamp-2">{data.description}</p>

        <div className="space-y-1">
          <div className="flex justify-between text-xs">
            <span>Progress</span>
            <span>{data.progress}%</span>
          </div>
          <Progress value={data.progress} className="h-1" />
        </div>

        {data.completed && <Badge className="w-full justify-center bg-green-500">Completed</Badge>}
      </div>

      <Handle type="source" position={Position.Bottom} />
    </div>
  )
}

const nodeTypes = {
  chapter: ChapterNode,
}

export default function FlowchartPage() {
  const [nodes, setNodes, onNodesChange] = useNodesState([])
  const [edges, setEdges, onEdgesChange] = useEdgesState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    initializeFlowchart()
  }, [])

  const initializeFlowchart = async () => {
    await database.init()

    const flowNodes: Node[] = []
    const flowEdges: Edge[] = []

    let yOffset = 0
    const subjectSpacing = 400
    const chapterSpacing = 250

    for (const subject of subjects) {
      let chapters = await database.getChaptersBySubject(subject.code)

      if (chapters.length === 0) {
        // Initialize with default chapters if they don't exist
        for (const chapter of subject.chapters) {
          await database.addChapter(chapter)
        }
        chapters = subject.chapters
      }

      // Create nodes for each chapter
      chapters.forEach((chapter, index) => {
        const xOffset = (index % 3) * 300 // 3 columns
        const yPos = yOffset + Math.floor(index / 3) * 200

        flowNodes.push({
          id: chapter.id,
          type: "chapter",
          position: { x: xOffset, y: yPos },
          data: {
            ...chapter,
            title: chapter.title,
            description: chapter.description,
            progress: chapter.completed ? 100 : chapter.progress,
            completed: chapter.completed,
            subjectCode: chapter.subjectCode,
          },
        })

        // Create edges between sequential chapters
        if (index > 0) {
          const previousChapter = chapters[index - 1]
          flowEdges.push({
            id: `${previousChapter.id}-${chapter.id}`,
            source: previousChapter.id,
            target: chapter.id,
            type: "smoothstep",
            animated: !previousChapter.completed,
            style: {
              stroke: subject.color.replace("bg-", "#").replace("-500", ""),
              strokeWidth: 2,
            },
          })
        }
      })

      yOffset += Math.ceil(chapters.length / 3) * 200 + subjectSpacing
    }

    setNodes(flowNodes)
    setEdges(flowEdges)
    setLoading(false)
  }

  const onConnect = useCallback((params: Edge | Connection) => setEdges((eds) => addEdge(params, eds)), [setEdges])

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="container mx-auto p-6">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
              <p>Loading flowchart...</p>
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
            <h1 className="text-3xl font-bold">Study Flowchart</h1>
            <p className="text-muted-foreground">Interactive visualization of your study progress</p>
          </div>

          <div className="flex gap-4">
            {subjects.map((subject) => (
              <div key={subject.code} className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded-full ${subject.color}`} />
                <span className="text-sm font-medium">{subject.name}</span>
              </div>
            ))}
          </div>
        </div>

        <Card className="h-[600px]">
          <CardHeader>
            <CardTitle>Chapter Dependencies & Progress</CardTitle>
          </CardHeader>
          <CardContent className="p-0 h-full">
            <ReactFlow
              nodes={nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onConnect={onConnect}
              nodeTypes={nodeTypes}
              fitView
              attributionPosition="bottom-left"
            >
              <Controls />
              <MiniMap
                nodeColor={(node) => {
                  const subject = subjects.find((s) => s.code === node.data.subjectCode)
                  return subject?.color.replace("bg-", "#").replace("-500", "") || "#gray"
                }}
                className="bg-background border"
              />
              <Background variant="dots" gap={12} size={1} />
            </ReactFlow>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {subjects.map((subject) => {
            const subjectNodes = nodes.filter((n) => n.data.subjectCode === subject.code)
            const completedNodes = subjectNodes.filter((n) => n.data.completed)
            const progress = subjectNodes.length > 0 ? (completedNodes.length / subjectNodes.length) * 100 : 0

            return (
              <Card key={subject.code}>
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    <div className={`w-3 h-3 rounded-full ${subject.color}`} />
                    <CardTitle className="text-lg">{subject.name}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Progress</span>
                      <span>{Math.round(progress)}%</span>
                    </div>
                    <Progress value={progress} />
                    <p className="text-xs text-muted-foreground">
                      {completedNodes.length} of {subjectNodes.length} chapters completed
                    </p>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>
    </div>
  )
}
