"use client"

import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { supabase, type Employee } from "@/lib/supabase"
import { useToast } from "@/hooks/use-toast"
import { Loader2 } from "lucide-react"

interface QuickAssignTaskDialogProps {
  employee: Employee | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onTaskAssigned?: () => void
}

export function QuickAssignTaskDialog({ employee, open, onOpenChange, onTaskAssigned }: QuickAssignTaskDialogProps) {
  const { toast } = useToast()
  const [taskDescription, setTaskDescription] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  async function handleAssignTask() {
    if (!employee || !taskDescription.trim()) {
      toast({
        variant: "destructive",
        title: "Validation Error",
        description: "Please enter a task description",
      })
      return
    }

    try {
      setIsLoading(true)

      const { error } = await supabase.from("employee_tasks").insert([
        {
          employee_id: employee.id,
          task_description: taskDescription.trim(),
          status: "INCOMPLETE",
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      ])

      if (error) throw error

      toast({
        title: "Success",
        description: `Task assigned to ${employee.name}`,
      })

      // Reset form
      setTaskDescription("")

      // Notify parent to refresh
      onTaskAssigned?.()

      // Close dialog
      onOpenChange(false)
    } catch (error) {
      console.error("Error assigning task:", error)
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to assign task",
      })
    } finally {
      setIsLoading(false)
    }
  }

  if (!employee) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Assign Task to {employee.name}</DialogTitle>
          <DialogDescription>
            Create and assign a new task to {employee.name} (ID: {employee.employee_id})
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Employee Details */}
          <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg space-y-2">
            <p className="text-sm">
              <span className="font-semibold text-gray-700">Name:</span>
              <span className="text-gray-600 ml-2">{employee.name}</span>
            </p>
            <p className="text-sm">
              <span className="font-semibold text-gray-700">Email:</span>
              <span className="text-gray-600 ml-2">{employee.email || "N/A"}</span>
            </p>
            <p className="text-sm">
              <span className="font-semibold text-gray-700">Mobile:</span>
              <span className="text-gray-600 ml-2">{employee.mobile}</span>
            </p>
          </div>

          {/* Task Description */}
          <div className="space-y-2">
            <label htmlFor="taskDescription" className="text-sm font-semibold text-gray-700">
              Task Description
            </label>
            <textarea
              id="taskDescription"
              value={taskDescription}
              onChange={(e) => setTaskDescription(e.target.value)}
              placeholder="Enter task description..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none"
              rows={4}
              disabled={isLoading}
            />
            <p className="text-xs text-gray-500">{taskDescription.length}/500 characters</p>
          </div>

          {/* Status Info */}
          <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-sm text-green-800">
              <span className="font-semibold">Initial Status:</span>
              <span className="ml-2 inline-block px-2 py-1 bg-orange-100 text-orange-800 rounded text-xs font-medium">
                INCOMPLETE
              </span>
            </p>
            <p className="text-xs text-green-700 mt-1">
              The employee can update the status as they progress on the task.
            </p>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isLoading}>
            Cancel
          </Button>
          <Button
            onClick={handleAssignTask}
            disabled={isLoading || !taskDescription.trim()}
            className="bg-green-600 hover:bg-green-700 gap-2"
          >
            {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
            Assign Task
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
