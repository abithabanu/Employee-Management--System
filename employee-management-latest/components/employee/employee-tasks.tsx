"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import { supabase } from "@/lib/supabase"
import { AlertCircle, Clock, CheckCircle2, Loader2 } from "lucide-react"

interface Task {
  id: string
  task_description: string
  status: "INCOMPLETE" | "ONGOING" | "COMPLETED"
  created_at: string
}

interface EmployeeTasksProps {
  employeeId: string
}

export function EmployeeTasks({ employeeId }: EmployeeTasksProps) {
  const { toast } = useToast()
  const [tasks, setTasks] = useState<Task[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [updatingTaskId, setUpdatingTaskId] = useState<string | null>(null)

  useEffect(() => {
    fetchTasks()
  }, [employeeId])

  async function fetchTasks() {
    try {
      setIsLoading(true)
      const { data, error } = await supabase
        .from("employee_tasks")
        .select("*")
        .eq("employee_id", employeeId)
        .order("created_at", { ascending: false })

      if (error) throw error

      setTasks(data || [])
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
        description: "Task status updated successfully",
      })
    } catch (error) {
      console.error("Error updating task:", error)
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to update task status",
      })
    } finally {
      setUpdatingTaskId(null)
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "INCOMPLETE":
        return <AlertCircle className="h-5 w-5 text-orange-500" />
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

  const getStatusButtonClass = (status: string, isActive: boolean) => {
    if (isActive) {
      switch (status) {
        case "INCOMPLETE":
          return "bg-orange-500 text-white hover:bg-orange-600"
        case "ONGOING":
          return "bg-blue-500 text-white hover:bg-blue-600"
        case "COMPLETED":
          return "bg-green-500 text-white hover:bg-green-600"
        default:
          return "bg-gray-500 text-white hover:bg-gray-600"
      }
    }
    return "bg-gray-200 text-gray-700 hover:bg-gray-300"
  }

  const statusCounts = {
    INCOMPLETE: tasks.filter((t) => t.status === "INCOMPLETE").length,
    ONGOING: tasks.filter((t) => t.status === "ONGOING").length,
    COMPLETED: tasks.filter((t) => t.status === "COMPLETED").length,
  }

  if (isLoading) {
    return (
      <Card className="border-0 bg-transparent shadow-none">
        <CardContent className="flex items-center justify-center py-12">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-2 text-violet-600" />
            <p className="text-gray-600">Loading tasks...</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="border-0 bg-transparent shadow-none">
      <CardHeader className="pb-4">
        <CardTitle className="text-2xl md:text-3xl text-gray-800">My Tasks</CardTitle>
        <CardDescription className="text-gray-600">View and update your assigned tasks</CardDescription>
      </CardHeader>
      <CardContent>
        {/* Task Statistics */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          <div className="bg-gradient-to-br from-orange-50 to-amber-50 border-2 border-orange-200 rounded-lg p-4 text-center">
            <div className="text-2xl font-bold text-orange-600">{statusCounts.INCOMPLETE}</div>
            <div className="text-sm text-orange-700">Incomplete</div>
          </div>
          <div className="bg-gradient-to-br from-blue-50 to-cyan-50 border-2 border-blue-200 rounded-lg p-4 text-center">
            <div className="text-2xl font-bold text-blue-600">{statusCounts.ONGOING}</div>
            <div className="text-sm text-blue-700">In Progress</div>
          </div>
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200 rounded-lg p-4 text-center">
            <div className="text-2xl font-bold text-green-600">{statusCounts.COMPLETED}</div>
            <div className="text-sm text-green-700">Completed</div>
          </div>
        </div>

        {/* Tasks List */}
        {tasks.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500">No tasks assigned yet</p>
          </div>
        ) : (
          <div className="space-y-4">
            {tasks.map((task) => (
              <div
                key={task.id}
                className="bg-white rounded-lg border-2 border-gray-100 p-4 hover:shadow-lg transition-all duration-300"
              >
                <div className="flex items-start gap-3 mb-3">
                  {getStatusIcon(task.status)}
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-800 break-words">{task.task_description}</p>
                    <p className="text-sm text-gray-500 mt-1">
                      Assigned: {new Date(task.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-medium whitespace-nowrap ${getStatusColor(task.status)}`}
                  >
                    {task.status === "INCOMPLETE"
                      ? "Incomplete"
                      : task.status === "ONGOING"
                        ? "In Progress"
                        : "Completed"}
                  </span>
                </div>

                {/* Status Update Buttons */}
                <div className="flex gap-2 flex-wrap">
                  {["INCOMPLETE", "ONGOING", "COMPLETED"].map((status) => (
                    <Button
                      key={status}
                      onClick={() => updateTaskStatus(task.id, status as "INCOMPLETE" | "ONGOING" | "COMPLETED")}
                      disabled={updatingTaskId === task.id}
                      className={`px-3 py-2 text-sm font-semibold rounded-lg transition-all duration-300 transform hover:scale-105 active:scale-95 ${getStatusButtonClass(status, task.status === status)}`}
                    >
                      {updatingTaskId === task.id ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin mr-1" />
                          Updating...
                        </>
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
      </CardContent>
    </Card>
  )
}
