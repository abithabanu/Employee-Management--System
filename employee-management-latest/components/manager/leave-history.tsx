"use client"

import { useEffect, useState } from "react"
import { format } from "date-fns"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { supabase, type LeaveRequest, calculateLeaveDays } from "@/lib/supabase"
import { useToast } from "@/hooks/use-toast"
import { Calendar, Loader2, Filter } from "lucide-react"
import { Button } from "@/components/ui/button"

export function LeaveHistory() {
  const { toast } = useToast()
  const [leaves, setLeaves] = useState<LeaveRequest[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [filterStatus, setFilterStatus] = useState<"ALL" | "APPROVED" | "REJECTED" | "PENDING">("ALL")

  useEffect(() => {
    fetchLeaveHistory()
  }, [])

  async function fetchLeaveHistory() {
    try {
      setIsLoading(true)
      const { data, error } = await supabase
        .from("leave_requests")
        .select(
          `
          *,
          employee:employee_id (
            id,
            name,
            employee_id
          )
        `,
        )
        .order("created_at", { ascending: false })

      if (error) throw error

      setLeaves(data as LeaveRequest[])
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

  const filteredLeaves = filterStatus === "ALL" ? leaves : leaves.filter((leave) => leave.status === filterStatus)

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case "APPROVED":
        return "bg-green-500 hover:bg-green-600"
      case "REJECTED":
        return "bg-red-500 hover:bg-red-600"
      case "PENDING":
        return "bg-yellow-500 hover:bg-yellow-600"
      default:
        return "bg-gray-500 hover:bg-gray-600"
    }
  }

  if (isLoading) {
    return (
      <Card className="border-0 bg-transparent shadow-none">
        <CardContent className="flex items-center justify-center py-12">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-2 text-purple-600" />
            <p className="text-gray-600">Loading leave history...</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="shadow-lg border-0">
      <CardHeader className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white rounded-t-lg">
        <div className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-2xl">📅 Leave History</CardTitle>
            <CardDescription className="text-indigo-100">Complete record of all leave requests</CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-6">
        {/* Filter Buttons */}
        <div className="flex gap-2 mb-6 flex-wrap">
          {["ALL", "PENDING", "APPROVED", "REJECTED"].map((status) => (
            <Button
              key={status}
              onClick={() => setFilterStatus(status as any)}
              variant={filterStatus === status ? "default" : "outline"}
              className={`text-sm font-semibold ${
                filterStatus === status
                  ? status === "APPROVED"
                    ? "bg-green-500 hover:bg-green-600"
                    : status === "REJECTED"
                      ? "bg-red-500 hover:bg-red-600"
                      : status === "PENDING"
                        ? "bg-yellow-500 hover:bg-yellow-600"
                        : "bg-gray-500 hover:bg-gray-600"
                  : ""
              }`}
            >
              <Filter className="h-4 w-4 mr-2" />
              {status}
            </Button>
          ))}
        </div>

        {filteredLeaves.length === 0 ? (
          <div className="text-center py-12">
            <Calendar className="h-16 w-16 mx-auto text-gray-400 mb-4 opacity-50" />
            <p className="text-lg text-gray-500 font-semibold">No Leave Records</p>
            <p className="text-sm text-gray-400">No leave requests found for the selected filter</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gradient-to-r from-indigo-100 to-purple-100">
                <tr>
                  <th className="px-4 py-3 text-left font-bold text-gray-700">Employee</th>
                  <th className="px-4 py-3 text-left font-bold text-gray-700">From</th>
                  <th className="px-4 py-3 text-left font-bold text-gray-700">To</th>
                  <th className="px-4 py-3 text-left font-bold text-gray-700">Days</th>
                  <th className="px-4 py-3 text-left font-bold text-gray-700">Reason</th>
                  <th className="px-4 py-3 text-left font-bold text-gray-700">Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredLeaves.map((leave, idx) => (
                  <tr
                    key={leave.id}
                    className={idx % 2 === 0 ? "bg-white hover:bg-indigo-50" : "bg-indigo-50 hover:bg-indigo-100"}
                  >
                    <td className="px-4 py-3">
                      <div className="font-semibold text-gray-800">{leave.employee?.name}</div>
                      <div className="text-xs text-gray-500">{leave.employee?.employee_id}</div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">{format(new Date(leave.from_date), "MMM dd, yyyy")}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{format(new Date(leave.to_date), "MMM dd, yyyy")}</td>
                    <td className="px-4 py-3 font-semibold text-center">
                      {calculateLeaveDays(leave.from_date, leave.to_date)}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">{leave.reason}</td>
                    <td className="px-4 py-3">
                      <Badge className={`${getStatusBadgeClass(leave.status)} text-white`}>{leave.status}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="mt-4 p-4 bg-indigo-50 border border-indigo-200 rounded-lg">
          <p className="text-sm text-indigo-800">
            <span className="font-semibold">Total Records:</span> {filteredLeaves.length} leave request(s)
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
