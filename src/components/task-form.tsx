"use client"

import { useState, useEffect } from "react"
import { Task } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Calendar as CalendarIcon, X, Info, ShieldAlert } from "lucide-react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"
import { format, isBefore, startOfToday } from "date-fns"
import { cn } from "@/lib/utils"
import { useToast } from "@/hooks/use-toast"

interface TaskFormProps {
  onSubmit: (task: Partial<Task>) => void;
  onCancel: () => void;
  initialData?: Task | null;
}

export function TaskForm({ onSubmit, onCancel, initialData }: TaskFormProps) {
  const { toast } = useToast()
  const [title, setTitle] = useState(initialData?.title || "")
  const [description, setDescription] = useState(initialData?.description || "")
  const [dueDate, setDueDate] = useState<Date | undefined>(
    initialData?.dueDate ? new Date(initialData.dueDate) : undefined
  )
  const [isCalendarOpen, setIsCalendarOpen] = useState(false)
  const today = startOfToday()

  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title)
      setDescription(initialData.description || "")
      setDueDate(initialData.dueDate ? new Date(initialData.dueDate) : undefined)
    }
  }, [initialData])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return

    onSubmit({
      title,
      description,
      dueDate: dueDate?.toISOString(),
    })
  }

  const handleDateSelect = (date: Date | undefined) => {
    if (date && isBefore(date, today)) {
      toast({
        title: "Future Focus Only",
        description: "TaskFlow is designed for future planning. Past dates are locked.",
        variant: "destructive"
      })
      return
    }
    setDueDate(date)
    setIsCalendarOpen(false)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="title" className="text-sm font-semibold tracking-wide">Task Title</Label>
          <Input
            id="title"
            placeholder="Enter objective..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="h-12 px-4 text-sm bg-background/50 border-border/50 focus-visible:ring-primary rounded-xl"
            autoFocus
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="description" className="text-sm font-semibold tracking-wide text-muted-foreground">Notes</Label>
          <Textarea
            id="description"
            placeholder="Contextual details..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="min-h-[100px] bg-background/50 border-border/50 focus-visible:ring-primary resize-none rounded-xl text-sm"
          />
        </div>

        <div className="space-y-2">
          <Label className="text-sm font-semibold tracking-wide text-muted-foreground">Target Date</Label>
          <div className="flex items-center gap-2">
            <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
              <PopoverTrigger asChild>
                <div 
                  role="button"
                  tabIndex={0}
                  className={cn(
                    "flex-1 h-12 flex items-center px-4 rounded-xl border border-border/50 bg-background/50 hover:bg-muted/50 cursor-pointer transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                    !dueDate && "text-muted-foreground"
                  )}
                  onKeyDown={(e) => e.key === 'Enter' && setIsCalendarOpen(true)}
                >
                  <CalendarIcon className="mr-3 h-4 w-4 text-primary" />
                  <span className="text-xs font-medium tracking-tight">
                    {dueDate ? format(dueDate, "PPP") : "Select future date"}
                  </span>
                </div>
              </PopoverTrigger>
              <PopoverContent 
                className="w-auto p-0 z-[150] shadow-2xl border-primary/20 bg-card rounded-2xl overflow-hidden" 
                align="start"
                side="bottom"
                sideOffset={10}
              >
                <div className="p-4 border-b border-border/50 bg-muted/20 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <Info className="w-4 h-4 text-primary" />
                    <span className="text-[10px] uppercase font-bold tracking-[0.2em] text-muted-foreground">Focus Mode</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[9px] font-bold text-destructive/80 uppercase tracking-widest">
                    <ShieldAlert className="w-3 h-3" />
                    Upcoming Only
                  </div>
                </div>
                <Calendar
                  mode="single"
                  selected={dueDate}
                  onSelect={handleDateSelect}
                  disabled={{ before: today }}
                  fromDate={today}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
            
            {dueDate && (
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="h-12 w-12 shrink-0 border-border/50 text-muted-foreground hover:text-destructive hover:bg-destructive/5 transition-colors rounded-xl"
                onClick={() => setDueDate(undefined)}
                title="Clear date"
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3 pt-6 border-t mt-4">
        <Button
          type="button"
          variant="ghost"
          onClick={onCancel}
          className="flex-1 h-12 font-bold tracking-tight rounded-xl"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={!title.trim()}
          className="flex-1 h-12 bg-primary text-primary-foreground hover:bg-primary/90 font-bold tracking-tight shadow-lg shadow-primary/20 rounded-xl"
        >
          {initialData ? "Update Task" : "Add Task"}
        </Button>
      </div>
    </form>
  )
}
