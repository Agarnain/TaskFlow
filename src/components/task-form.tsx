"use client"

import { useState, useEffect } from "react"
import { Task } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Calendar as CalendarIcon, X } from "lucide-react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"
import { format } from "date-fns"
import { cn } from "@/lib/utils"

interface TaskFormProps {
  onSubmit: (task: Partial<Task>) => void;
  onCancel: () => void;
  initialData?: Task | null;
}

export function TaskForm({ onSubmit, onCancel, initialData }: TaskFormProps) {
  const [title, setTitle] = useState(initialData?.title || "")
  const [description, setDescription] = useState(initialData?.description || "")
  const [dueDate, setDueDate] = useState<Date | undefined>(
    initialData?.dueDate ? new Date(initialData.dueDate) : undefined
  )
  const [isCalendarOpen, setIsCalendarOpen] = useState(false)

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
    setDueDate(date)
    setIsCalendarOpen(false)
  }

  const clearDate = (e: React.MouseEvent) => {
    e.stopPropagation()
    setDueDate(undefined)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 p-1">
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="title" className="text-sm font-semibold">Task Title</Label>
          <Input
            id="title"
            placeholder="e.g., Finalize project presentation"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="h-11 px-4 text-base focus-visible:ring-accent"
            autoFocus
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="description" className="text-sm font-semibold text-muted-foreground">Description (Optional)</Label>
          <Textarea
            id="description"
            placeholder="Add some details about this task..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="min-h-[100px] resize-none focus-visible:ring-accent"
          />
        </div>

        <div className="space-y-2">
          <Label className="text-sm font-semibold text-muted-foreground">Due Date</Label>
          <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "w-full h-11 justify-start text-left font-normal border-input hover:bg-muted/50 transition-colors",
                  !dueDate && "text-muted-foreground"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4 text-accent" />
                {dueDate ? format(dueDate, "PPP") : <span>Set a due date</span>}
                {dueDate && (
                  <span
                    onClick={clearDate}
                    className="ml-auto hover:text-foreground transition-colors p-1"
                    role="button"
                    aria-label="Clear date"
                  >
                    <X className="h-3.5 w-3.5" />
                  </span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={dueDate}
                onSelect={handleDateSelect}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        </div>
      </div>

      <div className="flex items-center gap-3 pt-4">
        <Button
          type="button"
          variant="ghost"
          onClick={onCancel}
          className="flex-1 h-11 font-medium"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          className="flex-1 h-11 bg-accent hover:bg-accent/90 text-white font-medium shadow-sm transition-all active:scale-95"
          disabled={!title.trim()}
        >
          {initialData ? "Save Changes" : "Create Task"}
        </Button>
      </div>
    </form>
  )
}
