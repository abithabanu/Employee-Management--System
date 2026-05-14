"use client"

import { useEffect, useState } from "react"
import { Search, Users, AlertCircle, Plus } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { supabase, type Employee, type EmployeeTask, type LeaveRequest, getEmployeeTaskStatus } from "@/lib/supabase"
import { useToast } from "@/hooks/use-toast"
import { EmployeeInfoDialog } from "./employee-info-dialog"
import { EmployeeTasksDialog } from "./employee-tasks-dialog"
import { QuickAssignTaskDialog } from "./quick-assign-task-dialog"

interface EmployeeListProps {
  employees: Employee[]
  presentCount: number
  absentCount: number
  leaveRequests: LeaveRequest[]
}

export function EmployeeList({ employees, presentCount, absentCount, leaveRequests }: EmployeeListProps) {
  const { toast } = useToast()
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null)
  const [isInfoDialogOpen, setIsInfoDialogOpen] = useState(false)
  const [isTasksDialogOpen, setIsTasksDialogOpen] = useState(false)
  const [isQuickAssignDialogOpen, setIsQuickAssignDialogOpen] = useState(false)
  const [employeeTasks, setEmployeeTasks] = useState<Record<string, EmployeeTask[]>>({})
  const [employeeLeaves, setEmployeeLeaves] = useState<Record<string, LeaveRequest[]>>({})
  const [isLoading, setIsLoading] = useState(false)
  const [taskStatuses, setTaskStatuses] = useState<Record<string, string>>({})

  const filteredEmployees = employees.filter((emp) => {
    const searchLower = searchTerm.toLowerCase()
    return (
      emp.name.toLowerCase().includes(searchLower) ||
      emp.employee_id.toLowerCase().includes(searchLower) ||
      (emp.mobile && emp.mobile.includes(searchLower))
    )
  })

  useEffect(() => {
    fetchEmployeeDetails()
  }, [employees])

  async function fetchEmployeeDetails() {
    try {
      for (const employee of employees) {
        // Fetch tasks
        const { data: tasksData, error: tasksError } = await supabase
          .from("employee_tasks")
          .select("*")
          .eq("employee_id", employee.id)
          .in("status", ["INCOMPLETE", "ONGOING", "COMPLETED"])

        if (!tasksError && tasksData) {
          setEmployeeTasks((prev) => ({
            ...prev,
            [employee.id]: tasksData as EmployeeTask[],
          }))

          // Calculate task status
          const status = getEmployeeTaskStatus(tasksData as EmployeeTask[])
          setTaskStatuses((prev) => ({
            ...prev,
            [employee.id]: status,
          }))
        }

        // Fetch leave requests for this employee
        const { data: leaveData, error: leaveError } = await supabase
          .from("leave_requests")
          .select("*")
          .eq("employee_id", employee.id)

        if (!leaveError && leaveData) {
          setEmployeeLeaves((prev) => ({
            ...prev,
            [employee.id]: leaveData as LeaveRequest[],
          }))
        }
      }
    } catch (error) {
      console.error("Error fetching employee details:", error)
    }
  }

  // Helper function to check if employee is on leave TODAY
  function isEmployeeOnLeaveToday(employeeId: string): boolean {
    const today = new Date()
    const todayString = today.toISOString().split("T")[0] // Format: YYYY-MM-DD

    const leaves = employeeLeaves[employeeId] || []

    return leaves.some((leave) => {
      // Only check APPROVED leaves
      if (leave.status !== "APPROVED") {
        return false
      }

      const fromDate = leave.from_date.split("T")[0] // Get just the date part
      const toDate = leave.to_date.split("T")[0] // Get just the date part

      // Check if today is within the leave date range (inclusive)
      return todayString >= fromDate && todayString <= toDate
    })
  }

  function getLeaveStatus(employeeId: string): string {
    // Check if employee is on leave TODAY
    if (isEmployeeOnLeaveToday(employeeId)) {
      return "On Leave Today"
    }

    // Check for pending leave requests
    const leaves = employeeLeaves[employeeId] || []
    const pendingLeaves = leaves.filter((l) => l.status === "PENDING")

    if (pendingLeaves.length > 0) {
      return "Pending Request"
    }

    return "Present"
  }

  function getTaskStatusColor(status: string): string {
    switch (status) {
      case "COMPLETED":
        return "bg-green-100 text-green-800"
      case "IN_PROGRESS":
        return "bg-blue-100 text-blue-800"
      case "NOT_STARTED":
        return "bg-gray-100 text-gray-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  function getLeaveStatusColor(status: string): string {
    switch (status) {
      case "On Leave Today":
        return "bg-red-100 text-red-800"
      case "Pending Request":
        return "bg-yellow-100 text-yellow-800"
      case "Present":
        return "bg-green-100 text-green-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  function viewEmployeeInfo(employee: Employee) {
    setSelectedEmployee(employee)
    setIsInfoDialogOpen(true)
  }

  function manageTasks(employee: Employee) {
    setSelectedEmployee(employee)
    setIsTasksDialogOpen(true)
  }

  function quickAssignTask(employee: Employee) {
    setSelectedEmployee(employee)
    setIsQuickAssignDialogOpen(true)
  }

  const attendancePercentage = employees.length > 0 ? Math.round((presentCount / employees.length) * 100) : 0

  return (
    <div className="space-y-6">
      {/* Summary Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-blue-900">Active Employees</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-700">{employees.length}</div>
            <p className="text-xs text-blue-600 mt-1">Total workforce</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-green-900">Attendance Today</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-700">{attendancePercentage}%</div>
            <p className="text-xs text-green-600 mt-1">
              {presentCount} present, {absentCount} on leave
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-purple-900">Task Completion</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-purple-700">
              {employeeTasks &&
                Object.values(employeeTasks).reduce(
                  (total, tasks) => total + tasks.filter((t) => t.status === "COMPLETED").length,
                  0,
                )}
            </div>
            <p className="text-xs text-purple-600 mt-1">Tasks completed</p>
          </CardContent>
        </Card>
      </div>

      {/* Search Section */}
      <Card className="border-0 shadow-md">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Employee Directory
          </CardTitle>
          <CardDescription>Search and manage employee information</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
            <Input
              placeholder="Search by name, employee ID, or mobile..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 py-2 bg-gray-50 border-gray-300"
            />
          </div>

          {filteredEmployees.length === 0 && searchTerm ? (
            <div className="text-center py-8">
              <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-2" />
              <p className="text-gray-500">No employees found matching "{searchTerm}"</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-gray-100 hover:bg-gray-100">
                  <TableRow>
                    <TableHead className="font-semibold text-gray-700">Employee</TableHead>
                    <TableHead className="font-semibold text-gray-700">Employee ID</TableHead>
                    <TableHead className="font-semibold text-gray-700">Mobile</TableHead>
                    <TableHead className="font-semibold text-gray-700">Status Today</TableHead>
                    <TableHead className="font-semibold text-gray-700">Task Status</TableHead>
                    <TableHead className="font-semibold text-gray-700">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredEmployees.map((employee, idx) => {
                    const leaveStatus = getLeaveStatus(employee.id)
                    const taskStatus = taskStatuses[employee.id] || "NOT_STARTED"
                    const taskCount = employeeTasks[employee.id]?.length || 0

                    return (
                      <TableRow
                        key={employee.id}
                        className={idx % 2 === 0 ? "bg-white hover:bg-gray-50" : "bg-gray-50 hover:bg-gray-100"}
                      >
                        <TableCell>
                          <div>
                            <p className="font-semibold text-gray-800">{employee.name}</p>
                            <p className="text-xs text-gray-500">{employee.dob}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <p className="font-mono text-sm font-semibold">{employee.employee_id}</p>
                        </TableCell>
                        <TableCell>
                          <p className="text-sm text-gray-600">{employee.mobile}</p>
                        </TableCell>
                        <TableCell>
                          <Badge className={`${getLeaveStatusColor(leaveStatus)}`}>{leaveStatus}</Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Badge className={`${getTaskStatusColor(taskStatus)}`}>{taskStatus}</Badge>
                            <span className="text-xs text-gray-600">({taskCount})</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2 flex-wrap">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => viewEmployeeInfo(employee)}
                              className="bg-blue-50 hover:bg-blue-100 text-blue-700 border-blue-300 text-xs"
                            >
                              Info
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => manageTasks(employee)}
                              className="bg-purple-50 hover:bg-purple-100 text-purple-700 border-purple-300 text-xs"
                            >
                              Tasks
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => quickAssignTask(employee)}
                              className="bg-green-50 hover:bg-green-100 text-green-700 border-green-300 text-xs gap-1"
                            >
                              <Plus className="h-3 w-3" />
                              Add Task
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>
          )}

          {filteredEmployees.length > 0 && (
            <p className="text-xs text-gray-500 mt-4 text-center">
              Showing {filteredEmployees.length} of {employees.length} employees
            </p>
          )}
        </CardContent>
      </Card>

      {/* Employee Info Dialog */}
      <EmployeeInfoDialog employee={selectedEmployee} open={isInfoDialogOpen} onOpenChange={setIsInfoDialogOpen} />

      {/* Employee Tasks Dialog */}
      <EmployeeTasksDialog employee={selectedEmployee} open={isTasksDialogOpen} onOpenChange={setIsTasksDialogOpen} />

      {/* Quick Assign Task Dialog */}
      <QuickAssignTaskDialog
        employee={selectedEmployee}
        open={isQuickAssignDialogOpen}
        onOpenChange={setIsQuickAssignDialogOpen}
        onTaskAssigned={() => {
          toast({
            title: "Task Assigned",
            description: `Task has been assigned to ${selectedEmployee?.name}`,
          })
          setIsQuickAssignDialogOpen(false)
          fetchEmployeeDetails()
        }}
      />
    </div>
  )
}
