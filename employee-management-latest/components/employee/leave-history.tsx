"use client"

import { useEffect, useState } from "react"
import { format } from "date-fns"
import { Trash2, AlertCircle, CheckCircle, Clock, XCircle, RefreshCw } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { useToast } from "@/hooks/use-toast"
import {
  supabase,
  calculateLeaveDays,
  getLeaveCategoryDisplayName,
  getDurationTypeDisplayName,
  type LeaveRequest,
} from "@/lib/supabase"

interface LeaveHistoryProps {
  employeeId: string
}

export function LeaveHistory({ employeeId }: LeaveHistoryProps) {
  const { toast } = useToast()
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedLeave, setSelectedLeave] = useState<LeaveRequest | null>(null)
  const [isCancelDialogOpen, setIsCancelDialogOpen] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    fetchLeaveHistory()
  }, [employeeId, refreshKey])

  async function fetchLeaveHistory() {
    try {
      setIsLoading(true)
      const { data, error } = await supabase
        .from("leave_requests")
        .select("*")
        .eq("employee_id", employeeId)
        .order("created_at", { ascending: false })

      if (error) throw error
      setLeaveRequests(data as LeaveRequest[])
    } catch (error) {
      console.error("Error fetching leave history:", error)
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load leave history",
      })
    } finally {
      setIsLoading(false)
    }
  }

  function canCancelLeave(leave: LeaveRequest): boolean {
    const fromDate = new Date(leave.from_date)
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    fromDate.setHours(0, 0, 0, 0)

    // Can only cancel PENDING or APPROVED leaves that haven't started yet
    return (leave.status === "PENDING" || leave.status === "APPROVED") && fromDate > today
  }

  async function handleCancelLeave(leaveId: string) {
    setIsDeleting(true)
    try {
      const { error } = await supabase
        .from("leave_requests")
        .update({ status: "REJECTED", updated_at: new Date().toISOString() })
        .eq("id", leaveId)

      if (error) throw error

      toast({
        title: "Leave Cancelled ✅",
        description: "Your leave request has been cancelled successfully",
      })

      setIsCancelDialogOpen(false)
      setRefreshKey((prev) => prev + 1)
    } catch (error) {
      console.error("Error cancelling leave:", error)
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to cancel leave request",
      })
    } finally {
      setIsDeleting(false)
    }
  }

  function getStatusIcon(status: string) {
    switch (status) {
      case "APPROVED":
        return <CheckCircle className="h-4 w-4 text-green-600" />
      case "PENDING":
        return <Clock className="h-4 w-4 text-yellow-600" />
      case "REJECTED":
        return <XCircle className="h-4 w-4 text-red-600" />
      default:
        return null
    }
  }

  function getStatusBadge(status: string) {
    switch (status) {
      case "APPROVED":
        return <Badge className="bg-green-500 hover:bg-green-600">Approved</Badge>
      case "PENDING":
        return <Badge className="bg-yellow-500 hover:bg-yellow-600">Pending</Badge>
      case "REJECTED":
        return <Badge className="bg-red-500 hover:bg-red-600">Cancelled</Badge>
      default:
        return <Badge>{status}</Badge>
    }
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center p-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-purple-200 border-t-purple-600 mx-auto mb-3"></div>
          <p className="text-gray-600">Loading leave history...</p>
        </div>
      </div>
    )
  }

  return (
    <>
      <Card className="border-0 bg-white/80 backdrop-blur-sm shadow-lg">
        <CardHeader className="pb-4 bg-gradient-to-r from-purple-500 via-pink-500 to-red-500 text-white rounded-t-lg">
          <div className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-2xl md:text-3xl flex items-center gap-2">📅 Leave History</CardTitle>
              <CardDescription className="text-purple-100">
                View all your leave requests and their status
              </CardDescription>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setRefreshKey((prev) => prev + 1)}
              className="text-white hover:bg-white/20"
            >
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="pt-6">
          {leaveRequests.length === 0 ? (
            <div className="text-center py-12">
              <AlertCircle className="h-16 w-16 mx-auto text-gray-300 mb-4" />
              <p className="text-lg text-gray-500 font-semibold">No Leave Requests Yet</p>
              <p className="text-sm text-gray-400">Your leave history will appear here</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-gradient-to-r from-purple-100 to-pink-100">
                  <TableRow>
                    <TableHead className="font-bold text-gray-700">Leave Type</TableHead>
                    <TableHead className="font-bold text-gray-700">From Date</TableHead>
                    <TableHead className="font-bold text-gray-700">To Date</TableHead>
                    <TableHead className="font-bold text-gray-700">Duration</TableHead>
                    <TableHead className="font-bold text-gray-700">Days</TableHead>
                    <TableHead className="font-bold text-gray-700">Status</TableHead>
                    <TableHead className="font-bold text-gray-700">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {leaveRequests.map((leave, idx) => (
                    <TableRow
                      key={leave.id}
                      className={idx % 2 === 0 ? "bg-white hover:bg-purple-50" : "bg-purple-50 hover:bg-purple-100"}
                    >
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {getStatusIcon(leave.status)}
                          <span className="font-semibold text-gray-800">
                            {getLeaveCategoryDisplayName(leave.leave_category)}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        {format(new Date(leave.from_date), "MMM dd, yyyy")}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        {format(new Date(leave.to_date), "MMM dd, yyyy")}
                      </TableCell>
                      <TableCell>
                        <Badge className="bg-blue-100 text-blue-800">
                          {getDurationTypeDisplayName(leave.duration_type, leave.half_day_period)}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-semibold text-center">
                        {calculateLeaveDays(leave.from_date, leave.to_date, leave.duration_type)}
                      </TableCell>
                      <TableCell>{getStatusBadge(leave.status)}</TableCell>
                      <TableCell>
                        {canCancelLeave(leave) ? (
                          <Button
                            variant="outline"
                            size="sm"
                            className="bg-red-50 hover:bg-red-100 text-red-700 border-red-300 hover:border-red-400"
                            onClick={() => {
                              setSelectedLeave(leave)
                              setIsCancelDialogOpen(true)
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        ) : (
                          <span className="text-xs text-gray-400">Cannot cancel</span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Cancel Confirmation Dialog */}
      <Dialog open={isCancelDialogOpen} onOpenChange={setIsCancelDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl">
              <AlertCircle className="h-5 w-5 text-red-600" />
              Cancel Leave Request?
            </DialogTitle>
            <DialogDescription>Are you sure you want to cancel this leave request?</DialogDescription>
          </DialogHeader>

          {selectedLeave && (
            <div className="space-y-4">
              <Alert className="border-orange-200 bg-orange-50">
                <AlertTitle className="text-orange-800">⚠️ This action cannot be undone</AlertTitle>
                <AlertDescription className="text-orange-700">
                  Cancelling this leave will notify your manager. You can apply for new leave later.
                </AlertDescription>
              </Alert>

              <div className="p-4 bg-gray-50 rounded-lg border border-gray-200 space-y-2">
                <p className="text-sm text-gray-600">
                  <span className="font-semibold">Leave Type:</span>{" "}
                  {getLeaveCategoryDisplayName(selectedLeave.leave_category)}
                </p>
                <p className="text-sm text-gray-600">
                  <span className="font-semibold">Dates:</span>{" "}
                  {format(new Date(selectedLeave.from_date), "MMM dd, yyyy")} to{" "}
                  {format(new Date(selectedLeave.to_date), "MMM dd, yyyy")}
                </p>
                <p className="text-sm text-gray-600">
                  <span className="font-semibold">Status:</span> {selectedLeave.status}
                </p>
              </div>

              <div className="flex gap-3 justify-end">
                <Button variant="outline" onClick={() => setIsCancelDialogOpen(false)} disabled={isDeleting}>
                  Keep It
                </Button>
                <Button
                  className="bg-red-500 hover:bg-red-600 text-white"
                  onClick={() => handleCancelLeave(selectedLeave.id)}
                  disabled={isDeleting}
                >
                  {isDeleting ? "Cancelling..." : "Yes, Cancel Leave"}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
