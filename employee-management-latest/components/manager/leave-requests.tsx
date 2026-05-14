"use client"

import { useEffect, useState } from "react"
import { format } from "date-fns"
import { Check, X, Info, AlertTriangle, CheckCircle, RefreshCw } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { useToast } from "@/hooks/use-toast"
import {
  calculateLeaveDays,
  supabase,
  type LeaveRequest,
  type PendingWork,
  type EmployeeTask,
  getOverallTaskStatus,
  getLeaveCategoryDisplayName,
  getDurationTypeDisplayName,
} from "@/lib/supabase"
import { PendingWorkDialog } from "./pending-work-dialog"

export function LeaveRequests() {
  const { toast } = useToast()
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedLeave, setSelectedLeave] = useState<LeaveRequest | null>(null)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isPendingWorkDialogOpen, setIsPendingWorkDialogOpen] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [pendingWorkStatus, setPendingWorkStatus] = useState<Record<string, string>>({})
  const [pendingWorkCounts, setPendingWorkCounts] = useState<Record<string, { total: number; complete: number }>>({})
  const [employeeTasks, setEmployeeTasks] = useState<Record<string, EmployeeTask[]>>({})
  const [tableError, setTableError] = useState(false)
  const [tasksTableError, setTasksTableError] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    fetchLeaveRequests()
  }, [refreshKey])

  async function fetchLeaveRequests() {
    try {
      setIsLoading(true)
      const { data, error } = await supabase
        .from("leave_requests")
        .select(
          `
          *,
          employee:employee_id (
            id,
            employee_id,
            name,
            mobile
          )
        `,
        )
        .eq("status", "PENDING")
        .order("created_at", { ascending: false })

      if (error) {
        throw error
      }

      const leaveData = data as LeaveRequest[]
      setLeaveRequests(leaveData)

      try {
        await supabase.from("pending_work").select("id").limit(1)
        setTableError(false)

        for (const leave of leaveData) {
          fetchPendingWorkStatus(leave.id)
        }
      } catch (error) {
        console.error("Error checking pending_work table:", error)
        setTableError(true)
      }

      try {
        await supabase.from("employee_tasks").select("id").limit(1)
        setTasksTableError(false)

        for (const leave of leaveData) {
          fetchEmployeeTasks(leave.employee_id)
        }
      } catch (error) {
        console.error("Error checking employee_tasks table:", error)
        setTasksTableError(true)
      }
    } catch (error) {
      console.error("Error fetching leave requests:", error)
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load leave requests",
      })
    } finally {
      setIsLoading(false)
    }
  }

  async function fetchPendingWorkStatus(leaveRequestId: string) {
    if (tableError) return

    try {
      const { data, error } = await supabase.from("pending_work").select("*").eq("leave_request_id", leaveRequestId)

      if (error) {
        throw error
      }

      const tasks = data as PendingWork[]
      const status = getOverallTaskStatus(tasks)

      const total = tasks.length
      const complete = tasks.filter((task) => task.status === "COMPLETE").length

      setPendingWorkStatus((prev) => ({
        ...prev,
        [leaveRequestId]: status,
      }))

      setPendingWorkCounts((prev) => ({
        ...prev,
        [leaveRequestId]: { total, complete },
      }))
    } catch (error) {
      console.error("Error fetching pending work status:", error)
    }
  }

  async function fetchEmployeeTasks(employeeId: string) {
    if (tasksTableError) return

    try {
      const { data, error } = await supabase
        .from("employee_tasks")
        .select("*")
        .eq("employee_id", employeeId)
        .in("status", ["INCOMPLETE", "ONGOING"])
        .order("created_at", { ascending: false })

      if (error) {
        throw error
      }

      setEmployeeTasks((prev) => ({
        ...prev,
        [employeeId]: data as EmployeeTask[],
      }))
    } catch (error) {
      console.error("Error fetching employee tasks:", error)
    }
  }

  async function handleLeaveAction(leaveId: string, status: "APPROVED" | "REJECTED") {
    setIsProcessing(true)
    try {
      const { error } = await supabase
        .from("leave_requests")
        .update({ status, updated_at: new Date().toISOString() })
        .eq("id", leaveId)

      if (error) {
        throw error
      }

      toast({
        title: `Leave Request ${status}! ✅`,
        description: `The leave request has been ${status.toLowerCase()} successfully`,
      })

      setLeaveRequests(leaveRequests.filter((leave) => leave.id !== leaveId))
      setIsDialogOpen(false)
    } catch (error) {
      console.error(`Error ${status.toLowerCase()} leave request:`, error)
      toast({
        variant: "destructive",
        title: "Error",
        description: `Failed to ${status.toLowerCase()} leave request`,
      })
    } finally {
      setIsProcessing(false)
    }
  }

  function viewLeaveDetails(leave: LeaveRequest) {
    setSelectedLeave(leave)
    setIsDialogOpen(true)
  }

  function viewPendingWork(leave: LeaveRequest) {
    if (tableError) {
      toast({
        variant: "warning",
        title: "Feature not available",
        description: "Pending work feature requires additional database setup.",
      })
      return
    }

    setSelectedLeave(leave)
    setIsPendingWorkDialogOpen(true)
  }

  function getWorkStatusBadge(leaveId: string) {
    if (tableError) return null

    const status = pendingWorkStatus[leaveId] || "NOT_STARTED"
    const counts = pendingWorkCounts[leaveId] || { total: 0, complete: 0 }

    switch (status) {
      case "COMPLETE":
        return (
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Badge className="bg-green-500 hover:bg-green-600 cursor-help">
                  All Tasks Complete ({counts.complete}/{counts.total})
                </Badge>
              </TooltipTrigger>
              <TooltipContent>
                <p>All {counts.total} tasks have been completed</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        )
      case "IN_PROGRESS":
        return (
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Badge className="bg-yellow-500 hover:bg-yellow-600 cursor-help">
                  Tasks In Progress ({counts.complete}/{counts.total})
                </Badge>
              </TooltipTrigger>
              <TooltipContent>
                <p>
                  {counts.complete} out of {counts.total} tasks completed
                </p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        )
      case "NOT_STARTED":
        return (
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Badge className="bg-blue-500 hover:bg-blue-600 text-white cursor-help">
                  No Tasks ({counts.total})
                </Badge>
              </TooltipTrigger>
              <TooltipContent>
                <p>No tasks have been completed yet</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        )
      default:
        return null
    }
  }

  function handleRefresh() {
    setRefreshKey((prev) => prev + 1)
  }

  function getPendingTasksCount(employeeId: string) {
    if (tasksTableError) return 0
    return employeeTasks[employeeId]?.length || 0
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center p-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-amber-200 border-t-amber-600 mx-auto mb-3"></div>
          <p className="text-gray-600">Loading leave requests...</p>
        </div>
      </div>
    )
  }

  return (
    <>
      <Card className="shadow-lg border-0">
        <CardHeader className="bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-t-lg">
          <div className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-2xl">📋 Pending Leave Requests</CardTitle>
              <CardDescription className="text-amber-100">
                Manage and process employee leave applications
              </CardDescription>
            </div>
            <Button variant="ghost" size="sm" onClick={handleRefresh} className="text-white hover:bg-white/20">
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="pt-6">
          {leaveRequests.length === 0 ? (
            <div className="text-center py-12">
              <CheckCircle className="h-16 w-16 mx-auto text-green-500 mb-4 opacity-50" />
              <p className="text-lg text-gray-500 font-semibold">No Pending Leave Requests</p>
              <p className="text-sm text-gray-400">All leave requests have been processed</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-gradient-to-r from-amber-100 to-orange-100">
                  <TableRow>
                    <TableHead className="font-bold text-gray-700">Employee</TableHead>
                    <TableHead className="font-bold text-gray-700">Leave Type</TableHead>
                    <TableHead className="font-bold text-gray-700">From</TableHead>
                    <TableHead className="font-bold text-gray-700">To</TableHead>
                    <TableHead className="font-bold text-gray-700">Days</TableHead>
                    <TableHead className="font-bold text-gray-700">Pending Tasks</TableHead>
                    <TableHead className="font-bold text-gray-700">Work Progress</TableHead>
                    <TableHead className="font-bold text-gray-700">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {leaveRequests.map((leave, idx) => {
                    const pendingTasksCount = getPendingTasksCount(leave.employee_id)

                    return (
                      <TableRow
                        key={leave.id}
                        className={idx % 2 === 0 ? "bg-white hover:bg-amber-50" : "bg-amber-50 hover:bg-amber-100"}
                      >
                        <TableCell>
                          <div>
                            <div className="font-semibold text-gray-800">{leave.employee?.name}</div>
                            <div className="text-xs text-gray-500">{leave.employee?.employee_id}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className="bg-purple-500 hover:bg-purple-600">
                            {getLeaveCategoryDisplayName(leave.leave_category)}
                          </Badge>
                        </TableCell>
                        <TableCell className="whitespace-nowrap">
                          {format(new Date(leave.from_date), "MMM dd, yyyy")}
                        </TableCell>
                        <TableCell className="whitespace-nowrap">
                          {format(new Date(leave.to_date), "MMM dd, yyyy")}
                        </TableCell>
                        <TableCell className="font-semibold text-center">
                          {calculateLeaveDays(leave.from_date, leave.to_date, leave.duration_type)}
                        </TableCell>
                        <TableCell>
                          {!tasksTableError && pendingTasksCount > 0 ? (
                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Badge className="bg-orange-500 hover:bg-orange-600 cursor-help">
                                    {pendingTasksCount} {pendingTasksCount === 1 ? "Task" : "Tasks"}
                                  </Badge>
                                </TooltipTrigger>
                                <TooltipContent>
                                  <p>Employee has {pendingTasksCount} pending tasks</p>
                                </TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                          ) : (
                            <Badge variant="outline" className="bg-gray-100">
                              No Tasks
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell>{getWorkStatusBadge(leave.id)}</TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="bg-green-50 hover:bg-green-100 text-green-700 border-green-300 hover:border-green-400"
                                    onClick={() => handleLeaveAction(leave.id, "APPROVED")}
                                    disabled={isProcessing}
                                  >
                                    <Check className="h-4 w-4" />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>Approve</TooltipContent>
                              </Tooltip>
                            </TooltipProvider>

                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="bg-red-50 hover:bg-red-100 text-red-700 border-red-300 hover:border-red-400"
                                    onClick={() => handleLeaveAction(leave.id, "REJECTED")}
                                    disabled={isProcessing}
                                  >
                                    <X className="h-4 w-4" />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>Reject</TooltipContent>
                              </Tooltip>
                            </TooltipProvider>

                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => viewLeaveDetails(leave)}
                                    className="hover:bg-blue-100 hover:text-blue-700"
                                  >
                                    <Info className="h-4 w-4" />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>View Details</TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-2xl">Leave Request Details</DialogTitle>
            <DialogDescription>Review the request and make a decision</DialogDescription>
          </DialogHeader>
          {selectedLeave && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4 p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg border border-purple-200">
                <div>
                  <h4 className="text-sm font-medium text-gray-600">Employee Name</h4>
                  <p className="text-lg font-semibold text-gray-800">{selectedLeave.employee?.name}</p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-600">Employee ID</h4>
                  <p className="text-lg font-semibold text-gray-800">{selectedLeave.employee?.employee_id}</p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-600">Leave Type</h4>
                  <Badge className="bg-purple-500 hover:bg-purple-600 mt-1">
                    {getLeaveCategoryDisplayName(selectedLeave.leave_category)}
                  </Badge>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-600">Duration</h4>
                  <Badge className="bg-blue-500 hover:bg-blue-600 mt-1">
                    {getDurationTypeDisplayName(selectedLeave.duration_type, selectedLeave.half_day_period)}
                  </Badge>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <h4 className="text-sm font-medium text-gray-600">From Date</h4>
                  <p className="text-lg font-semibold text-gray-800">
                    {format(new Date(selectedLeave.from_date), "MMM dd, yyyy")}
                  </p>
                </div>
                <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <h4 className="text-sm font-medium text-gray-600">To Date</h4>
                  <p className="text-lg font-semibold text-gray-800">
                    {format(new Date(selectedLeave.to_date), "MMM dd, yyyy")}
                  </p>
                </div>
                <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <h4 className="text-sm font-medium text-gray-600">Total Days</h4>
                  <p className="text-lg font-semibold text-gray-800">
                    {calculateLeaveDays(selectedLeave.from_date, selectedLeave.to_date, selectedLeave.duration_type)}{" "}
                    days
                  </p>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-medium text-gray-600 mb-2">Leave Reason</h4>
                <p className="p-4 bg-gray-100 rounded-lg text-gray-800 border border-gray-300">
                  {selectedLeave.reason}
                </p>
              </div>

              {!tasksTableError && employeeTasks[selectedLeave.employee_id]?.length > 0 && (
                <Alert className="border-orange-200 bg-orange-50">
                  <AlertTriangle className="h-4 w-4 text-orange-600" />
                  <AlertTitle className="text-orange-800">⚠️ Pending Tasks Alert</AlertTitle>
                  <AlertDescription className="text-orange-700">
                    This employee has{" "}
                    <span className="font-bold">{employeeTasks[selectedLeave.employee_id].length}</span> pending tasks
                    that may be affected by this leave approval.
                  </AlertDescription>
                </Alert>
              )}

              <div className="flex justify-end space-x-3 pt-4 border-t">
                <Button variant="outline" onClick={() => setIsDialogOpen(false)} className="px-6">
                  Close
                </Button>
                <Button
                  className="bg-red-500 hover:bg-red-600 text-white px-6"
                  onClick={() => {
                    handleLeaveAction(selectedLeave.id, "REJECTED")
                  }}
                  disabled={isProcessing}
                >
                  <X className="mr-2 h-4 w-4" />
                  Reject
                </Button>
                <Button
                  className="bg-green-500 hover:bg-green-600 text-white px-6"
                  onClick={() => {
                    handleLeaveAction(selectedLeave.id, "APPROVED")
                  }}
                  disabled={isProcessing}
                >
                  <Check className="mr-2 h-4 w-4" />
                  Approve
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {!tableError && (
        <PendingWorkDialog
          leaveRequest={selectedLeave}
          open={isPendingWorkDialogOpen}
          onOpenChange={setIsPendingWorkDialogOpen}
        />
      )}
    </>
  )
}
