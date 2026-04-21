"use client"

import { useState, useEffect } from "react"
import { Task } from "@/lib/types"
import { cn } from "@/lib/utils"
import { CheckCircle2, Circle, Trash2, Calendar, Pencil, MoreVertical, Clock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { format, parseISO, isPast, isToday } from "date-fns"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

interface TaskItemProps {
  task: Task;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (task: Task) => void;
}

export function TaskItem({ task, onToggle, onDelete, onEdit }: TaskItemProps) {
  const [isPastDue, setIsPastDue] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    if (task.dueDate && !task.isCompleted) {
      const date = parseISO(task.dueDate)
      setIsPastDue(isPast(date) && !isToday(date))
    }
  }, [task.dueDate, task.isCompleted])

  const formatDate = (dateStr: string) => {
    try {
      return format(parseISO(dateStr), "MMM d, yyyy");
    } catch (e) {
      return dateStr;
    }
  }

  if (!mounted) return null

  return (
    <div className={cn(
      "group flex items-start gap-4 p-4 rounded-xl bg-card border shadow-sm transition-all duration-200 hover:shadow-md hover:bg-muted/20",
      task.isCompleted && "opacity-75 bg-muted/30"
    )}>
      <button
        onClick={() => onToggle(task.id)}
        className="mt-1 transition-transform active:scale-90"
        aria-label={task.isCompleted ? "Mark as incomplete" : "Mark as complete"}
      >
        {task.isCompleted ? (
          <CheckCircle2 className="w-6 h-6 text-primary fill-primary/10" />
        ) : (
          <Circle className="w-6 h-6 text-muted-foreground group-hover:text-foreground transition-colors" />
        )}
      </button>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <h3 className={cn(
            "text-base font-medium truncate",
            task.isCompleted && "line-through text-muted-foreground"
          )}>
            {task.title}
          </h3>
          {isPastDue && (
            <Badge variant="destructive" className="text-[10px] h-4 px-1 uppercase tracking-tighter">Overdue</Badge>
          )}
        </div>

        {task.description && (
          <p className={cn(
            "text-sm text-muted-foreground mb-2 line-clamp-2",
            task.isCompleted && "line-through opacity-50"
          )}>
            {task.description}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-4 mt-auto">
          {task.dueDate && (
            <div className={cn(
              "flex items-center gap-1.5 text-xs",
              isPastDue ? "text-destructive font-bold" : "text-muted-foreground"
            )}>
              <Calendar className="w-3.5 h-3.5 text-current" />
              <span>{formatDate(task.dueDate)}</span>
            </div>
          )}
          
          {(task.startTime || task.endTime) && (
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Clock className="w-3.5 h-3.5 text-current" />
              <span>
                {task.startTime || "--:--"} {task.endTime ? ` - ${task.endTime}` : ""}
              </span>
            </div>
          )}

          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
            <span>Added {format(parseISO(task.createdAt), "MMM d")}</span>
          </div>
        </div>
      </div>

      <div className="flex items-start">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:bg-foreground hover:text-background transition-colors">
              <MoreVertical className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-32">
            <DropdownMenuItem onClick={() => onEdit(task)} className="gap-2">
              <Pencil className="w-4 h-4" /> Edit
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onDelete(task.id)} className="gap-2 text-destructive focus:text-destructive">
              <Trash2 className="w-4 h-4" /> Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
