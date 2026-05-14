"use client"

import { useEffect, useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { supabase, type Employee, type EmployeeTask } from "@/lib/supabase"
import { useToast } from "@/hooks/use-toast"
import { Loader2, AlertCircle, CheckCircle2, Clock, AlertTriangle } from "lucide-react"

interface EmployeeTasksDialogProps {
  employee: Employee | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function EmployeeTasksDialog({ employee, open, onOpenChange }: EmployeeTasksDialogProps) {
  const { toast } = useToast()
  const [tasks, setTasks] = useState<EmployeeTask[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [updatingTaskId, setUpdatingTaskId] = useState<string | null>(null)

  useEffect(() => {
    if (open && employee) {
      fetchTasks()
    }
  }, [open, employee])

  async function fetchTasks() {
    if (!employee) return

    try {
      setIsLoading(true)
      const { data, error } = await supabase
        .from("employee_tasks")
        .select("*")
        .eq("employee_id", employee.id)
        .order("created_at", { ascending: false })

      if (error) throw error

      setTasks(data as EmployeeTask[])
    } catch (error) {
      console.error("Error fetching tasks:", error)
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load tasks",
      })
    } finally {
      setIsLoading(false)
    }
  }

  async function updateTaskStatus(taskId: string, newStatus: "INCOMPLETE" | "ONGOING" | "COMPLETED") {
    try {
      setUpdatingTaskId(taskId)
      const { error } = await supabase.from("employee_tasks").update({ status: newStatus }).eq("id", taskId)

      if (error) throw error

      setTasks(tasks.map((task) => (task.id === taskId ? { ...task, status: newStatus } : task)))

      toast({
        title: "Success",
        description: "Task status updated",
      })
    } catch (error) {
      console.error("Error updating task:", error)
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to update task",
      })
    } finally {
      setUpdatingTaskId(null)
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "INCOMPLETE":
        return <AlertTriangle className="h-5 w-5 text-orange-500" />
      case "ONGOING":
        return <Clock className="h-5 w-5 text-blue-500" />
      case "COMPLETED":
        return <CheckCircle2 className="h-5 w-5 text-green-500" />
      default:
        return null
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "INCOMPLETE":
        return "bg-orange-100 text-orange-800"
      case "ONGOING":
        return "bg-blue-100 text-blue-800"
      case "COMPLETED":
        return "bg-green-100 text-green-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  if (!employee) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Tasks for {employee.name}</DialogTitle>
          <DialogDescription>View and manage assigned tasks</DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin text-purple-600" />
          </div>
        ) : tasks.length === 0 ? (
          <div className="text-center py-8">
            <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-2" />
            <p className="text-gray-500">No tasks assigned yet</p>
          </div>
        ) : (
          <div className="space-y-4 max-h-96 overflow-y-auto">
            {tasks.map((task) => (
              <div key={task.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-all">
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-start gap-3 flex-1">
                    {getStatusIcon(task.status)}
                    <div className="flex-1">
                      <p className="font-semibold text-gray-800">{task.task_description}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        Assigned: {new Date(task.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <Badge className={getStatusColor(task.status)}>
                    {task.status === "INCOMPLETE"
                      ? "Incomplete"
                      : task.status === "ONGOING"
                        ? "In Progress"
                        : "Completed"}
                  </Badge>
                </div>

                {/* Status Update Buttons */}
                <div className="flex gap-2 flex-wrap">
                  {["INCOMPLETE", "ONGOING", "COMPLETED"].map((status) => (
                    <Button
                      key={status}
                      onClick={() => updateTaskStatus(task.id, status as any)}
                      disabled={updatingTaskId === task.id}
                      size="sm"
                      className={`text-xs font-semibold rounded-lg transition-all ${
                        task.status === status
                          ? status === "INCOMPLETE"
                            ? "bg-orange-500 text-white hover:bg-orange-600"
                            : status === "ONGOING"
                              ? "bg-blue-500 text-white hover:bg-blue-600"
                              : "bg-green-500 text-white hover:bg-green-600"
                          : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                      }`}
                    >
                      {updatingTaskId === task.id ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <>
                          {status === "INCOMPLETE" ? "Incomplete" : status === "ONGOING" ? "In Progress" : "Completed"}
                        </>
                      )}
                    </Button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
