"use client"

import { useState, useEffect } from "react"
import { Task } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Calendar as CalendarIcon, Clock } from "lucide-react"

interface TaskFormProps {
  onSubmit: (task: Partial<Task>) => void;
  onCancel: () => void;
  initialData?: Task | null;
}

export function TaskForm({ onSubmit, onCancel, initialData }: TaskFormProps) {
  const [title, setTitle] = useState(initialData?.title || "")
  const [description, setDescription] = useState(initialData?.description || "")
  const [dueDate, setDueDate] = useState(initialData?.dueDate || "")
  const [startTime, setStartTime] = useState(initialData?.startTime || "")
  const [endTime, setEndTime] = useState(initialData?.endTime || "")

  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title)
      setDescription(initialData.description || "")
      setDueDate(initialData.dueDate || "")
      setStartTime(initialData.startTime || "")
      setEndTime(initialData.endTime || "")
    }
  }, [initialData])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return

    onSubmit({
      title,
      description,
      dueDate,
      startTime,
      endTime,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
      <div className="space-y-4 sm:space-y-5">
        <div className="space-y-2">
          <Label htmlFor="title" className="text-xs sm:text-sm font-semibold tracking-wide">Task Title</Label>
          <Input
            id="title"
            placeholder="Objective..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="h-10 sm:h-12 px-4 text-xs sm:text-sm bg-background/50 border-border/50 focus-visible:ring-primary rounded-xl"
            autoFocus
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="description" className="text-xs sm:text-sm font-semibold tracking-wide text-muted-foreground">Notes</Label>
          <Textarea
            id="description"
            placeholder="Details..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="min-h-[80px] sm:min-h-[100px] bg-background/50 border-border/50 focus-visible:ring-primary resize-none rounded-xl text-xs sm:text-sm"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="date" className="text-[10px] sm:text-xs font-semibold tracking-wide text-muted-foreground flex items-center gap-2">
              <CalendarIcon className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-primary dark:text-foreground" />
              Date
            </Label>
            <Input
              id="date"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="h-10 sm:h-12 bg-background/50 border-border/50 focus-visible:ring-primary rounded-xl text-[10px] sm:text-xs dark:[color-scheme:dark]"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-2">
              <Label htmlFor="startTime" className="text-[10px] sm:text-xs font-semibold tracking-wide text-muted-foreground flex items-center gap-1 sm:gap-2">
                <Clock className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-primary dark:text-foreground shrink-0" />
                <span className="truncate">Start</span>
              </Label>
              <Input
                id="startTime"
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="h-10 sm:h-12 px-2 bg-background/50 border-border/50 focus-visible:ring-primary rounded-xl text-[10px] sm:text-xs dark:[color-scheme:dark]"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="endTime" className="text-[10px] sm:text-xs font-semibold tracking-wide text-muted-foreground flex items-center gap-1 sm:gap-2">
                <Clock className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-primary dark:text-foreground shrink-0" />
                <span className="truncate">End</span>
              </Label>
              <Input
                id="endTime"
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="h-10 sm:h-12 px-2 bg-background/50 border-border/50 focus-visible:ring-primary rounded-xl text-[10px] sm:text-xs dark:[color-scheme:dark]"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3 pt-4 sm:pt-6 border-t mt-4">
        <Button
          type="button"
          variant="ghost"
          onClick={onCancel}
          className="flex-1 h-10 sm:h-12 text-xs sm:text-sm font-bold tracking-tight rounded-xl hover:bg-muted/50"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={!title.trim()}
          className="flex-1 h-10 sm:h-12 bg-primary text-primary-foreground hover:bg-primary/90 text-xs sm:text-sm font-bold tracking-tight shadow-lg shadow-primary/20 rounded-xl"
        >
          {initialData ? "Update" : "Add"}
        </Button>
      </div>
    </form>
  )
}