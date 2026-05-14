"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { supabase, type Employee, type LeaveRequest } from "@/lib/supabase"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useToast } from "@/hooks/use-toast"
import { LeaveRequests } from "@/components/manager/leave-requests"
import { EmployeeList } from "@/components/manager/employee-list"
import { AssignTaskDialog } from "@/components/manager/assign-task-dialog"
import { Bell, Users, FileText, Clock, CheckCircle, AlertCircle, Plus } from "lucide-react"

export default function ManagerDashboard() {
  const router = useRouter()
  const { toast } = useToast()
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [managerName, setManagerName] = useState("")
  const [employees, setEmployees] = useState<Employee[]>([])
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([])
  const [pendingCount, setPendingCount] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [showAssignTaskDialog, setShowAssignTaskDialog] = useState(false)
  const [presentCount, setPresentCount] = useState(0)
  const [absentCount, setAbsentCount] = useState(0)

  useEffect(() => {
    checkAuthentication()
  }, [])

  async function checkAuthentication() {
    try {
      // Check if manager is authenticated via cookie
      const managerLoggedIn = document.cookie
        .split("; ")
        .find((row) => row.startsWith("managerLoggedIn="))
        ?.split("=")[1]

      if (!managerLoggedIn || managerLoggedIn !== "true") {
        router.push("/manager/login")
        return
      }

      // Get manager auth data
      const authCookie = document.cookie.split("; ").find((row) => row.startsWith("manager_auth="))

      if (authCookie) {
        try {
          const authData = JSON.parse(decodeURIComponent(authCookie.split("=")[1]))
          setManagerName(authData.manager_name)
        } catch (e) {
          console.error("Error parsing auth data:", e)
          setManagerName("Manager")
        }
      } else {
        setManagerName("Manager")
      }

      setIsAuthenticated(true)
      fetchDashboardData()
    } catch (error) {
      console.error("Auth error:", error)
      router.push("/manager/login")
    }
  }

  // Helper function to check if employee is on leave TODAY
  function isEmployeeOnLeaveToday(employeeId: string, leaves: LeaveRequest[]): boolean {
    const today = new Date()
    const todayString = today.toISOString().split("T")[0] // Format: YYYY-MM-DD

    return leaves.some((leave) => {
      // Only check APPROVED leaves
      if (leave.employee_id !== employeeId || leave.status !== "APPROVED") {
        return false
      }

      const fromDate = leave.from_date.split("T")[0] // Get just the date part
      const toDate = leave.to_date.split("T")[0] // Get just the date part

      // Check if today is within the leave date range (inclusive)
      return todayString >= fromDate && todayString <= toDate
    })
  }

  async function fetchDashboardData() {
    try {
      setIsLoading(true)

      // Fetch employees
      const { data: employeesData, error: employeesError } = await supabase
        .from("employees")
        .select("*")
        .order("name", { ascending: true })

      if (employeesError) throw employeesError
      setEmployees(employeesData as Employee[])

      // Fetch leave requests
      const { data: leaveData, error: leaveError } = await supabase
        .from("leave_requests")
        .select("*")
        .order("created_at", { ascending: false })

      if (leaveError) throw leaveError
      setLeaveRequests(leaveData as LeaveRequest[])

      // Count pending requests
      const pending = (leaveData as LeaveRequest[]).filter((req) => req.status === "PENDING").length
      setPendingCount(pending)

      // Calculate attendance for TODAY
      if (employeesData && leaveData) {
        let present = 0
        let absent = 0

        employeesData.forEach((emp) => {
          // Check if this employee is on leave TODAY
          const isOnLeaveTodayStatus = isEmployeeOnLeaveToday(emp.id, leaveData as LeaveRequest[])

          if (isOnLeaveTodayStatus) {
            absent++ // On leave today
          } else {
            present++ // Present today
          }
        })

        setPresentCount(present)
        setAbsentCount(absent)
      }
    } catch (error) {
      console.error("Error fetching dashboard data:", error)
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load dashboard data",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const approvedCount = leaveRequests.filter((req) => req.status === "APPROVED").length
  const rejectedCount = leaveRequests.filter((req) => req.status === "REJECTED").length
  const totalLeaveRequests = leaveRequests.length
  const attendancePercentage = employees.length > 0 ? Math.round((presentCount / employees.length) * 100) : 0

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-600 to-pink-600">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-white border-t-transparent"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4 md:p-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">Manager Dashboard</h1>
            <p className="text-purple-200">Welcome, {managerName}</p>
          </div>
          <Button
            onClick={() => setShowAssignTaskDialog(true)}
            className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 gap-2 text-white"
          >
            <Plus className="h-5 w-5" />
            Assign Task
          </Button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        {/* Total Employees */}
        <Card className="border-0 bg-gradient-to-br from-blue-500 to-blue-600 text-white shadow-lg">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Users className="h-4 w-4" />
              Total Employees
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{employees.length}</div>
          </CardContent>
        </Card>

        {/* Present Today */}
        <Card className="border-0 bg-gradient-to-br from-green-500 to-emerald-600 text-white shadow-lg">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <CheckCircle className="h-4 w-4" />
              Present Today
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{presentCount}</div>
            <p className="text-xs mt-1">Attendance Rate: {attendancePercentage}%</p>
          </CardContent>
        </Card>

        {/* Absent/On Leave */}
        <Card className="border-0 bg-gradient-to-br from-red-500 to-rose-600 text-white shadow-lg">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <AlertCircle className="h-4 w-4" />
              On Leave Today
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{absentCount}</div>
          </CardContent>
        </Card>

        {/* Pending Requests */}
        <Card className="border-0 bg-gradient-to-br from-yellow-500 to-orange-600 text-white shadow-lg">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Pending Requests
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{pendingCount}</div>
            <div className="flex items-center gap-1 mt-2 text-xs">
              <Bell className="h-3 w-3" />
              <span>Awaiting approval</span>
            </div>
          </CardContent>
        </Card>

        {/* Total Requests */}
        <Card className="border-0 bg-gradient-to-br from-purple-500 to-indigo-600 text-white shadow-lg">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Total Requests
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{totalLeaveRequests}</div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <Tabs defaultValue="leave-requests" className="w-full">
          <TabsList className="w-full justify-start border-b rounded-none bg-gray-50">
            <TabsTrigger value="leave-requests" className="rounded-none">
              Leave Requests {pendingCount > 0 && <Badge className="ml-2 bg-red-500">{pendingCount}</Badge>}
            </TabsTrigger>
            <TabsTrigger value="employees" className="rounded-none">
              Employees
            </TabsTrigger>
          </TabsList>

          <TabsContent value="leave-requests" className="p-6">
            <LeaveRequests leaveRequests={leaveRequests} onUpdate={() => fetchDashboardData()} />
          </TabsContent>

          <TabsContent value="employees" className="p-6">
            <EmployeeList
              employees={employees}
              presentCount={presentCount}
              absentCount={absentCount}
              leaveRequests={leaveRequests}
            />
          </TabsContent>
        </Tabs>
      </div>

      {/* Assign Task Dialog */}
      <AssignTaskDialog
        open={showAssignTaskDialog}
        onOpenChange={setShowAssignTaskDialog}
        onTaskAssigned={() => {
          toast({
            title: "Task Assigned",
            description: "The task has been successfully assigned to the employee",
          })
          setShowAssignTaskDialog(false)
        }}
      />
    </div>
  )
}
