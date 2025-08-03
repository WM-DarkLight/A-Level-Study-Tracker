export interface Subject {
  code: string
  name: string
  color: string
  chapters: Chapter[]
}

export interface Chapter {
  id: string
  subjectCode: string
  title: string
  description: string
  completed: boolean
  progress: number
  lastStudied?: Date
}

export interface Goal {
  id: string
  title: string
  description: string
  subjectCode: string
  targetDate: Date
  completed: boolean
  createdAt: Date
}

export interface Task {
  id: string
  title: string
  description: string
  subjectCode: string
  type: "revision" | "practice" | "assignment" | "exam"
  dueDate: Date
  completed: boolean
  priority: "low" | "medium" | "high"
  createdAt: Date
}

export interface StudySession {
  id: string
  subjectCode: string
  chapterId?: string
  duration: number
  notes: string
  date: Date
}

export interface ProgressType {
  id: string
  subjectCode: string
  chapterId: string
  progress: number
  completed: boolean
}

class StudyDatabase {
  private static instance: StudyDatabase
  private db: IDBDatabase | null = null
  private initPromise: Promise<void> | null = null

  private constructor() {}

  static getInstance(): StudyDatabase {
    if (!StudyDatabase.instance) {
      StudyDatabase.instance = new StudyDatabase()
    }
    return StudyDatabase.instance
  }

  async init(): Promise<void> {
    if (this.initPromise) {
      return this.initPromise
    }

    this.initPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open("StudyTrackerDB", 1)

      request.onerror = () => {
        console.error("Database failed to open")
        reject(new Error("Failed to open database"))
      }

      request.onsuccess = () => {
        this.db = request.result
        console.log("Database opened successfully")
        resolve()
      }

      request.onupgradeneeded = (event) => {
        this.db = (event.target as IDBOpenDBRequest).result
        this.createTables()
      }
    })

    return this.initPromise
  }

  private async ensureInitialized(): Promise<void> {
    if (!this.db) {
      await this.init()
    }
    if (!this.db) {
      throw new Error("Database not initialized")
    }
  }

  private createTables() {
    // Chapters store
    if (!this.db!.objectStoreNames.contains("chapters")) {
      const chaptersStore = this.db!.createObjectStore("chapters", { keyPath: "id" })
      chaptersStore.createIndex("subjectCode", "subjectCode", { unique: false })
    }

    // Goals store
    if (!this.db!.objectStoreNames.contains("goals")) {
      const goalsStore = this.db!.createObjectStore("goals", { keyPath: "id" })
      goalsStore.createIndex("subjectCode", "subjectCode", { unique: false })
    }

    // Tasks store
    if (!this.db!.objectStoreNames.contains("tasks")) {
      const tasksStore = this.db!.createObjectStore("tasks", { keyPath: "id" })
      tasksStore.createIndex("subjectCode", "subjectCode", { unique: false })
      tasksStore.createIndex("dueDate", "dueDate", { unique: false })
    }

    // Study sessions store
    if (!this.db!.objectStoreNames.contains("studySessions")) {
      const sessionsStore = this.db!.createObjectStore("studySessions", { keyPath: "id" })
      sessionsStore.createIndex("subjectCode", "subjectCode", { unique: false })
      sessionsStore.createIndex("date", "date", { unique: false })
    }

    // Progress store
    if (!this.db!.objectStoreNames.contains("progress")) {
      const progressStore = this.db!.createObjectStore("progress", { keyPath: "id" })
      progressStore.createIndex("subjectCode", "subjectCode", { unique: false })
    }
  }

  // Chapter methods
  async addChapter(chapter: Chapter): Promise<void> {
    await this.ensureInitialized()

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(["chapters"], "readwrite")
      const store = transaction.objectStore("chapters")
      const request = store.add(chapter)

      request.onsuccess = () => resolve()
      request.onerror = () => reject(request.error)
    })
  }

  async updateChapter(chapter: Chapter): Promise<void> {
    await this.ensureInitialized()

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(["chapters"], "readwrite")
      const store = transaction.objectStore("chapters")
      const request = store.put(chapter)

      request.onsuccess = () => resolve()
      request.onerror = () => reject(request.error)
    })
  }

  async getChaptersBySubject(subjectCode: string): Promise<Chapter[]> {
    await this.ensureInitialized()

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(["chapters"], "readonly")
      const store = transaction.objectStore("chapters")
      const index = store.index("subjectCode")
      const request = index.getAll(subjectCode)

      request.onsuccess = () => resolve(request.result || [])
      request.onerror = () => reject(request.error)
    })
  }

  // Goal methods
  async addGoal(goal: Goal): Promise<void> {
    await this.ensureInitialized()

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(["goals"], "readwrite")
      const store = transaction.objectStore("goals")
      const request = store.add(goal)

      request.onsuccess = () => resolve()
      request.onerror = () => reject(request.error)
    })
  }

  async updateGoal(goal: Goal): Promise<void> {
    await this.ensureInitialized()

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(["goals"], "readwrite")
      const store = transaction.objectStore("goals")
      const request = store.put(goal)

      request.onsuccess = () => resolve()
      request.onerror = () => reject(request.error)
    })
  }

  async getAllGoals(): Promise<Goal[]> {
    await this.ensureInitialized()

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(["goals"], "readonly")
      const store = transaction.objectStore("goals")
      const request = store.getAll()

      request.onsuccess = () => resolve(request.result || [])
      request.onerror = () => reject(request.error)
    })
  }

  // Task methods
  async getTasks(): Promise<Task[]> {
    await this.ensureInitialized()

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(["tasks"], "readonly")
      const store = transaction.objectStore("tasks")
      const request = store.getAll()

      request.onsuccess = () => resolve(request.result || [])
      request.onerror = () => reject(request.error)
    })
  }

  async addTask(task: Task): Promise<void> {
    await this.ensureInitialized()

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(["tasks"], "readwrite")
      const store = transaction.objectStore("tasks")
      const request = store.add(task)

      request.onsuccess = () => resolve()
      request.onerror = () => reject(request.error)
    })
  }

  async updateTask(task: Task): Promise<void> {
    await this.ensureInitialized()

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(["tasks"], "readwrite")
      const store = transaction.objectStore("tasks")
      const request = store.put(task)

      request.onsuccess = () => resolve()
      request.onerror = () => reject(request.error)
    })
  }

  async deleteTask(id: string): Promise<void> {
    await this.ensureInitialized()

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(["tasks"], "readwrite")
      const store = transaction.objectStore("tasks")
      const request = store.delete(id)

      request.onsuccess = () => resolve()
      request.onerror = () => reject(request.error)
    })
  }

  async addStudySession(session: StudySession): Promise<void> {
    const transaction = this.db!.transaction(["studySessions"], "readwrite")
    const store = transaction.objectStore("studySessions")
    await store.add(session)
  }

  async getStudySessionsBySubject(subjectCode: string): Promise<StudySession[]> {
    const transaction = this.db!.transaction(["studySessions"], "readonly")
    const store = transaction.objectStore("studySessions")
    const index = store.index("subjectCode")
    const request = index.getAll(subjectCode)

    return new Promise((resolve, reject) => {
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
  }

  async getProgressBySubject(subjectCode: string): Promise<ProgressType[]> {
    await this.ensureInitialized()

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(["progress"], "readonly")
      const store = transaction.objectStore("progress")
      const index = store.index("subjectCode")
      const request = index.getAll(subjectCode)

      request.onsuccess = () => resolve(request.result || [])
      request.onerror = () => reject(request.error)
    })
  }

  async updateProgress(progress: ProgressType): Promise<void> {
    await this.ensureInitialized()

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(["progress"], "readwrite")
      const store = transaction.objectStore("progress")
      const request = store.put(progress)

      request.onsuccess = () => resolve()
      request.onerror = () => reject(request.error)
    })
  }

  async getAllTasks(): Promise<Task[]> {
    await this.ensureInitialized()

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(["tasks"], "readonly")
      const store = transaction.objectStore("tasks")
      const request = store.getAll()

      request.onsuccess = () => resolve(request.result || [])
      request.onerror = () => reject(request.error)
    })
  }
}

// Export the singleton instance
export const database = StudyDatabase.getInstance()

// Also export the class for type checking
export { StudyDatabase }

// Export all types
export type { Subject, Chapter, Goal, Task, StudySession, ProgressType }
