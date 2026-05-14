"use client"

import { useState, useEffect } from "react"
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
import { Loader2, AlertCircle } from "lucide-react"

interface AssignTaskDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onTaskAssigned?: () => void
}

export function AssignTaskDialog({ open, onOpenChange, onTaskAssigned }: AssignTaskDialogProps) {
  const { toast } = useToast()
  const [employees, setEmployees] = useState<Employee[]>([])
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>("")
  const [taskDescription, setTaskDescription] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [isFetchingEmployees, setIsFetchingEmployees] = useState(false)

  useEffect(() => {
    if (open) {
      fetchEmployees()
    }
  }, [open])

  async function fetchEmployees() {
    try {
      setIsFetchingEmployees(true)
      const { data, error } = await supabase.from("employees").select("*").order("name", { ascending: true })

      if (error) throw error

      setEmployees(data as Employee[])
      if (data && data.length > 0) {
        setSelectedEmployeeId(data[0].id)
      }
    } catch (error) {
      console.error("Error fetching employees:", error)
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load employees",
      })
    } finally {
      setIsFetchingEmployees(false)
    }
  }

  async function handleAssignTask() {
    if (!selectedEmployeeId || !taskDescription.trim()) {
      toast({
        variant: "destructive",
        title: "Validation Error",
        description: "Please select an employee and enter a task description",
      })
      return
    }

    try {
      setIsLoading(true)

      const { error } = await supabase.from("employee_tasks").insert([
        {
          employee_id: selectedEmployeeId,
          task_description: taskDescription.trim(),
          status: "INCOMPLETE",
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      ])

      if (error) throw error

      toast({
        title: "Success",
        description: "Task assigned successfully",
      })

      // Reset form
      setTaskDescription("")
      if (employees.length > 0) {
        setSelectedEmployeeId(employees[0].id)
      }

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

  const selectedEmployee = employees.find((e) => e.id === selectedEmployeeId)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Assign Task to Employee</DialogTitle>
          <DialogDescription>Create and assign a new task to an employee</DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Employee Selection */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700">Select Employee</label>
            {isFetchingEmployees ? (
              <div className="flex items-center justify-center py-4">
                <Loader2 className="h-5 w-5 animate-spin text-purple-600" />
              </div>
            ) : employees.length === 0 ? (
              <div className="flex items-center gap-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-yellow-800">
                <AlertCircle className="h-4 w-4" />
                <span className="text-sm">No employees found</span>
              </div>
            ) : (
              <div className="border border-gray-300 rounded-lg overflow-hidden">
                <select
                  value={selectedEmployeeId}
                  onChange={(e) => setSelectedEmployeeId(e.target.value)}
                  className="w-full px-3 py-2 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name} ({emp.employee_id})
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* Selected Employee Info */}
          {selectedEmployee && (
            <div className="p-3 bg-purple-50 border border-purple-200 rounded-lg">
              <p className="text-sm">
                <span className="font-semibold text-gray-700">Email:</span>
                <span className="text-gray-600 ml-2">{selectedEmployee.email || "N/A"}</span>
              </p>
              <p className="text-sm mt-1">
                <span className="font-semibold text-gray-700">Mobile:</span>
                <span className="text-gray-600 ml-2">{selectedEmployee.mobile}</span>
              </p>
            </div>
          )}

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
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
              rows={4}
              disabled={isLoading}
            />
            <p className="text-xs text-gray-500">{taskDescription.length}/500 characters</p>
          </div>

          {/* Status Info */}
          <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-800">
              <span className="font-semibold">Initial Status:</span>
              <span className="ml-2 inline-block px-2 py-1 bg-orange-100 text-orange-800 rounded text-xs font-medium">
                INCOMPLETE
              </span>
            </p>
            <p className="text-xs text-blue-700 mt-1">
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
            disabled={isLoading || !selectedEmployeeId || !taskDescription.trim()}
            className="bg-purple-600 hover:bg-purple-700 gap-2"
          >
            {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
            Assign Task
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
