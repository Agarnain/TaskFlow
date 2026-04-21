"use client"

import { useState, useEffect, useMemo } from "react"
import { Task, TaskFilter } from "@/lib/types"
import { TaskItem } from "@/components/task-item"
import { TaskForm } from "@/components/task-form"
import { Button } from "@/components/ui/button"
import { 
  Plus, 
  LayoutList, 
  CheckCircle, 
  Circle, 
  Search,
  Settings2,
  Layers,
  Sparkles,
  Moon,
  Sun
} from "lucide-react"
import { Input } from "@/components/ui/input"
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogDescription
} from "@/components/ui/dialog"
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn } from "@/lib/utils"

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [filter, setFilter] = useState<TaskFilter>("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [mounted, setMounted] = useState(false)
  const [isDarkMode, setIsDarkMode] = useState(false)

  // Hydration fix & Initial Load
  useEffect(() => {
    setMounted(true)
    const savedTasks = localStorage.getItem("taskflow_tasks")
    if (savedTasks) {
      try {
        setTasks(JSON.parse(savedTasks))
      } catch (e) {
        console.error("Failed to load tasks", e)
      }
    }

    // Initialize theme
    const savedTheme = localStorage.getItem("taskflow_theme")
    if (savedTheme === "dark" || (!savedTheme && typeof window !== 'undefined' && window.matchMedia("(prefers-color-scheme: dark)").matches)) {
      setIsDarkMode(true)
      document.documentElement.classList.add("dark")
    }
  }, [])

  // Persistence
  useEffect(() => {
    if (mounted) {
      localStorage.setItem("taskflow_tasks", JSON.stringify(tasks))
    }
  }, [tasks, mounted])

  const toggleTheme = () => {
    const newMode = !isDarkMode
    setIsDarkMode(newMode)
    if (newMode) {
      document.documentElement.classList.add("dark")
      localStorage.setItem("taskflow_theme", "dark")
    } else {
      document.documentElement.classList.remove("dark")
      localStorage.setItem("taskflow_theme", "light")
    }
  }

  const filteredTasks = useMemo(() => {
    return tasks
      .filter((task) => {
        const matchesFilter = 
          filter === "all" ? true :
          filter === "active" ? !task.isCompleted :
          task.isCompleted;
        
        const matchesSearch = 
          task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          task.description?.toLowerCase().includes(searchQuery.toLowerCase());
          
        return matchesFilter && matchesSearch;
      })
      .sort((a, b) => {
        if (a.isCompleted !== b.isCompleted) return a.isCompleted ? 1 : -1;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }, [tasks, filter, searchQuery]);

  const stats = {
    total: tasks.length,
    active: tasks.filter(t => !t.isCompleted).length,
    completed: tasks.filter(t => t.isCompleted).length
  };

  const addTask = (taskData: Partial<Task>) => {
    const newTask: Task = {
      id: crypto.randomUUID(),
      title: taskData.title || "Untitled Task",
      description: taskData.description,
      dueDate: taskData.dueDate,
      startTime: taskData.startTime,
      endTime: taskData.endTime,
      isCompleted: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    setTasks([newTask, ...tasks])
    setIsFormOpen(false)
  }

  const updateTask = (taskData: Partial<Task>) => {
    if (!editingTask) return
    setTasks(tasks.map(t => 
      t.id === editingTask.id 
        ? { ...t, ...taskData, updatedAt: new Date().toISOString() } 
        : t
    ))
    setEditingTask(null)
    setIsFormOpen(false)
  }

  const toggleTask = (id: string) => {
    setTasks(tasks.map(t => 
      t.id === id ? { ...t, isCompleted: !t.isCompleted, updatedAt: new Date().toISOString() } : t
    ))
  }

  const deleteTask = (id: string) => {
    setTasks(tasks.filter(t => t.id !== id))
  }

  const openEditForm = (task: Task) => {
    setEditingTask(task)
    setIsFormOpen(true)
  }

  if (!mounted) return null;

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-background text-foreground transition-colors duration-300">
      {/* Sidebar - Desktop Only */}
      <aside className="hidden md:flex flex-col w-72 border-r bg-card/50 p-6 space-y-8">
        <div className="flex items-center gap-3 px-2">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shadow-lg shadow-primary/20">
            <LayoutList className="w-6 h-6 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">TaskFlow</h1>
            <p className="text-xs text-muted-foreground font-medium uppercase tracking-widest">
              {isDarkMode ? "Neon Grid" : "Vintage Studio"}
            </p>
          </div>
        </div>

        <nav className="space-y-1">
          <p className="px-2 text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-2">Workspace</p>
          <FilterButton 
            active={filter === 'all'} 
            onClick={() => setFilter('all')} 
            icon={<Layers className="w-4 h-4" />}
            label="All Tasks"
            count={stats.total}
          />
          <FilterButton 
            active={filter === 'active'} 
            onClick={() => setFilter('active')} 
            icon={<Circle className="w-4 h-4" />}
            label="Active"
            count={stats.active}
          />
          <FilterButton 
            active={filter === 'completed'} 
            onClick={() => setFilter('completed')} 
            icon={<CheckCircle className="w-4 h-4" />}
            label="Completed"
            count={stats.completed}
          />
        </nav>

        <div className="pt-4 mt-auto space-y-4">
          <Button 
            variant="ghost" 
            onClick={toggleTheme}
            className={cn(
              "w-full flex items-center justify-center gap-2 rounded-xl bg-muted/50 transition-all h-10 group",
              "hover:bg-foreground hover:text-background"
            )}
          >
            {isDarkMode ? (
              <Sun className="w-4 h-4 text-yellow-400 group-hover:text-background transition-colors" />
            ) : (
              <Moon className="w-4 h-4 text-primary group-hover:text-background transition-colors" />
            )}
            <span className="text-sm font-medium transition-colors">
              {isDarkMode ? "Light" : "Dark"}
            </span>
          </Button>

          <div className="rounded-2xl bg-accent/5 border border-accent/10 p-4 relative overflow-hidden group">
            <div className="relative z-10">
              <div className="flex items-center gap-2 text-accent mb-2">
                <Sparkles className="w-4 h-4" />
                <span className="text-sm font-semibold">Pro Tip</span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Set manual times for ultimate precision.
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col p-4 md:p-8 lg:p-12 max-w-5xl mx-auto w-full">
        {/* Header Mobile / Search Area */}
        <header className="flex flex-col gap-6 mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold font-headline">My Tasks</h2>
              <p className="text-muted-foreground text-sm font-medium mt-1">
                <span className="text-primary font-bold">{stats.active} tasks</span> left today.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={toggleTheme}
                className={cn(
                  "md:hidden h-12 w-12 rounded-xl bg-muted/50 transition-all group",
                  "hover:bg-foreground hover:text-background"
                )}
              >
                {isDarkMode ? (
                  <Sun className="w-5 h-5 text-yellow-400 group-hover:text-background transition-colors" />
                ) : (
                  <Moon className="w-5 h-5 text-primary group-hover:text-background transition-colors" />
                )}
              </Button>
              <Button 
                onClick={() => { setEditingTask(null); setIsFormOpen(true); }}
                className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl h-12 px-6 shadow-lg shadow-primary/20 transition-all active:scale-95 flex items-center gap-2 group"
              >
                <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform" />
                <span className="font-semibold text-sm sm:text-base">Add New</span>
              </Button>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative flex-1 group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
              <Input 
                placeholder="Search tasks..." 
                className="pl-10 h-11 bg-card/80 border-none shadow-sm focus-visible:ring-primary transition-all text-sm"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Button 
              variant="outline" 
              size="icon" 
              className="h-11 w-11 shrink-0 rounded-xl bg-card border-none shadow-sm hover:bg-foreground hover:text-background transition-colors group"
            >
              <Settings2 className="w-5 h-5 text-muted-foreground group-hover:text-background" />
            </Button>
          </div>

          {/* Mobile Filter Tabs */}
          <div className="flex md:hidden bg-muted/30 p-1 rounded-xl gap-1">
            <button 
              onClick={() => setFilter('all')}
              className={cn(
                "flex-1 py-2 text-[10px] sm:text-xs font-semibold rounded-lg transition-all",
                filter === 'all' ? "bg-card shadow-sm text-primary" : "text-muted-foreground"
              )}
            >
              All
            </button>
            <button 
              onClick={() => setFilter('active')}
              className={cn(
                "flex-1 py-2 text-[10px] sm:text-xs font-semibold rounded-lg transition-all",
                filter === 'active' ? "bg-card shadow-sm text-primary" : "text-muted-foreground"
              )}
            >
              Active
            </button>
            <button 
              onClick={() => setFilter('completed')}
              className={cn(
                "flex-1 py-2 text-[10px] sm:text-xs font-semibold rounded-lg transition-all",
                filter === 'completed' ? "bg-card shadow-sm text-primary" : "text-muted-foreground"
              )}
            >
              Done
            </button>
          </div>
        </header>

        {/* Task List Section */}
        <section className="flex-1">
          {filteredTasks.length > 0 ? (
            <div className="grid gap-3">
              {filteredTasks.map((task) => (
                <TaskItem 
                  key={task.id} 
                  task={task} 
                  onToggle={toggleTask}
                  onDelete={deleteTask}
                  onEdit={openEditForm}
                />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
              <div className="w-20 h-20 rounded-full bg-muted/20 flex items-center justify-center">
                <LayoutList className="w-10 h-10 text-muted-foreground/40" />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-semibold text-muted-foreground">No tasks found</h3>
                <p className="text-xs text-muted-foreground/60 max-w-xs">
                  {searchQuery 
                    ? "No matches found."
                    : "Your flow is empty. Start today."}
                </p>
              </div>
            </div>
          )}
        </section>
      </main>

      {/* Task Creation/Editing Dialog */}
      <Dialog open={isFormOpen} onOpenChange={(open) => {
        if (!open) {
          setIsFormOpen(false);
          setEditingTask(null);
        }
      }}>
        <DialogContent className="w-[95vw] sm:max-w-[520px] max-h-[90vh] p-0 overflow-hidden rounded-2xl border-none shadow-2xl flex flex-col">
          <DialogHeader className="p-4 sm:p-6 bg-primary text-primary-foreground space-y-1 shrink-0">
            <DialogTitle className="text-lg sm:text-xl font-bold">
              {editingTask ? "Edit Task" : "New Task"}
            </DialogTitle>
            <DialogDescription className="text-primary-foreground/80 text-xs sm:text-sm">
              {editingTask ? "Refine details." : "Organize your flow."}
            </DialogDescription>
          </DialogHeader>
          <ScrollArea className="flex-1 overflow-y-auto">
            <div className="p-4 sm:p-6">
              <TaskForm 
                onSubmit={editingTask ? updateTask : addTask}
                onCancel={() => setIsFormOpen(false)}
                initialData={editingTask}
              />
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function FilterButton({ active, onClick, icon, label, count }: { 
  active: boolean, 
  onClick: () => void, 
  icon: React.ReactNode, 
  label: string, 
  count: number 
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all font-medium text-sm group",
        active 
          ? "bg-primary text-primary-foreground shadow-md shadow-primary/10" 
          : "text-muted-foreground hover:bg-foreground hover:text-background"
      )}
    >
      <div className="flex items-center gap-3">
        <span className={cn(
          "transition-colors",
          active ? "text-primary-foreground" : "text-muted-foreground group-hover:text-background"
        )}>
          {icon}
        </span>
        {label}
      </div>
      <span className={cn(
        "text-[10px] font-bold px-1.5 py-0.5 rounded-md transition-colors",
        active ? "bg-primary-foreground/20 text-primary-foreground" : "bg-muted text-muted-foreground group-hover:bg-background group-hover:text-foreground"
      )}>
        {count}
      </span>
    </button>
  );
}
