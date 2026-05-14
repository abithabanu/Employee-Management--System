import { createClient } from "@supabase/supabase-js"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ""
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export function isSupabaseConfigured(): boolean {
  return !!(supabaseUrl && supabaseAnonKey)
}

// Employee interface
export interface Employee {
  id: string
  user_id: string
  employee_id: string
  name: string
  email?: string
  mobile: string
  dob: string
  joining_date: string
  salary: number
  address: string
  created_at: string
  updated_at: string
}

// Leave Request interface
export interface LeaveRequest {
  id: string
  employee_id: string
  from_date: string
  to_date: string
  reason: string
  status: "PENDING" | "APPROVED" | "REJECTED"
  created_at: string
  updated_at: string
  employee?: Employee
  leave_category?: string
  duration_type?: string
  half_day_period?: string
}

// Pending Work interface
export interface PendingWork {
  id: string
  employee_id: string
  leave_request_id?: string
  task_description: string
  status: "ON_GOING" | "INCOMPLETE" | "COMPLETE"
  created_at: string
  updated_at: string
  employee?: Employee
  leave_request?: LeaveRequest
}

// Employee Task interface
export interface EmployeeTask {
  id: string
  employee_id: string
  task_description: string
  status: "INCOMPLETE" | "ONGOING" | "COMPLETED"
  created_at: string
  updated_at: string
  employee?: Employee
}

// Helper function to get leave category display name
export function getLeaveCategoryDisplayName(category?: string): string {
  switch (category) {
    case "SICK_LEAVE":
      return "Sick Leave"
    case "CASUAL_LEAVE":
      return "Casual Leave"
    case "EMERGENCY_LEAVE":
      return "Emergency Leave"
    case "VACATION_LEAVE":
      return "Vacation Leave"
    default:
      return category || "Leave"
  }
}

// Helper function to get duration type display name
export function getDurationTypeDisplayName(durationType?: string, halfDayPeriod?: string): string {
  if (durationType === "HALF_DAY") {
    const period = halfDayPeriod === "FIRST_HALF" ? "First Half" : "Second Half"
    return `Half Day (${period})`
  }
  return durationType === "FULL_DAY" ? "Full Day" : "Full Day"
}

// Helper function to calculate leave days in current month
export function calculateLeaveInCurrentMonth(leaveRequests: LeaveRequest[]): number {
  const now = new Date()
  const currentMonth = now.getMonth()
  const currentYear = now.getFullYear()

  return leaveRequests
    .filter((leave) => leave.status === "APPROVED")
    .reduce((total, leave) => {
      const fromDate = new Date(leave.from_date || "")
      const toDate = new Date(leave.to_date || "")

      if (isNaN(fromDate.getTime()) || isNaN(toDate.getTime())) {
        return total
      }

      if (
        (fromDate.getMonth() === currentMonth && fromDate.getFullYear() === currentYear) ||
        (toDate.getMonth() === currentMonth && toDate.getFullYear() === currentYear)
      ) {
        let startDate = fromDate
        let endDate = toDate

        if (fromDate.getMonth() !== currentMonth || fromDate.getFullYear() !== currentYear) {
          startDate = new Date(currentYear, currentMonth, 1)
        }

        const lastDayOfMonth = new Date(currentYear, currentMonth + 1, 0).getDate()
        if (toDate.getMonth() !== currentMonth || toDate.getFullYear() !== currentYear) {
          endDate = new Date(currentYear, currentMonth, lastDayOfMonth)
        }

        const diffTime = Math.abs(endDate.getTime() - startDate.getTime())
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1

        return total + diffDays
      }

      return total
    }, 0)
}

// Helper function to check if all tasks are complete
export function areAllTasksComplete(tasks: EmployeeTask[]): boolean {
  if (tasks.length === 0) return true
  return tasks.every((task) => task.status === "COMPLETED")
}

// Helper function to get overall task status
export function getOverallTaskStatus(tasks: EmployeeTask[]): "COMPLETED" | "IN_PROGRESS" | "NOT_STARTED" {
  if (tasks.length === 0) return "NOT_STARTED"

  const completedCount = tasks.filter((task) => task.status === "COMPLETED").length
  const ongoingCount = tasks.filter((task) => task.status === "ONGOING").length

  if (completedCount === tasks.length) {
    return "COMPLETED"
  } else if (completedCount > 0 || ongoingCount > 0) {
    return "IN_PROGRESS"
  } else {
    return "NOT_STARTED"
  }
}

// Helper function to get employee task status
export function getEmployeeTaskStatus(tasks: EmployeeTask[]): string {
  if (tasks.length === 0) return "NOT_STARTED"

  const completedCount = tasks.filter((task) => task.status === "COMPLETED").length
  const ongoingCount = tasks.filter((task) => task.status === "ONGOING").length

  if (completedCount === tasks.length) {
    return "COMPLETED"
  } else if (completedCount > 0 || ongoingCount > 0) {
    return "IN_PROGRESS"
  } else {
    return "NOT_STARTED"
  }
}

// Helper function to calculate task completion percentage
export function calculateTaskCompletionPercentage(tasks: EmployeeTask[]): number {
  if (tasks.length === 0) return 0

  const completedCount = tasks.filter((task) => task.status === "COMPLETED").length
  return Math.round((completedCount / tasks.length) * 100)
}

// Helper function to check if all pending work is complete
export function areAllPendingWorkComplete(tasks: PendingWork[]): boolean {
  if (tasks.length === 0) return true
  return tasks.every((task) => task.status === "COMPLETE")
}

// Helper function to get overall pending work status
export function getOverallPendingWorkStatus(tasks: PendingWork[]): "COMPLETE" | "IN_PROGRESS" | "NOT_STARTED" {
  if (tasks.length === 0) return "NOT_STARTED"

  const completeCount = tasks.filter((task) => task.status === "COMPLETE").length
  const ongoingCount = tasks.filter((task) => task.status === "ON_GOING").length

  if (completeCount === tasks.length) {
    return "COMPLETE"
  } else if (completeCount > 0 || ongoingCount > 0) {
    return "IN_PROGRESS"
  } else {
    return "NOT_STARTED"
  }
}

// Helper function to calculate pending work completion percentage
export function calculatePendingWorkCompletionPercentage(tasks: PendingWork[]): number {
  if (tasks.length === 0) return 0

  const completeCount = tasks.filter((task) => task.status === "COMPLETE").length
  return Math.round((completeCount / tasks.length) * 100)
}

// Helper function to calculate leave days between two dates
export function calculateLeaveDays(fromDate: string, toDate: string, durationType?: string): number {
  if (durationType === "HALF_DAY") {
    return 0.5
  }

  const start = new Date(fromDate)
  const end = new Date(toDate)

  if (isNaN(start.getTime()) || isNaN(end.getTime())) {
    return 0
  }

  const diffTime = Math.abs(end.getTime() - start.getTime())
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1
  return diffDays
}

// Helper function to check if date range overlaps with any leave requests
export function checkLeaveOverlap(fromDate: Date, toDate: Date, leaveRequests: LeaveRequest[]): boolean {
  return leaveRequests.some((leave) => {
    const leaveFrom = new Date(leave.from_date || "")
    const leaveTo = new Date(leave.to_date || "")

    if (isNaN(leaveFrom.getTime()) || isNaN(leaveTo.getTime())) {
      return false
    }

    return fromDate <= leaveTo && toDate >= leaveFrom && (leave.status === "APPROVED" || leave.status === "PENDING")
  })
}

// Helper function to check if an employee is on leave on a specific date
export function isEmployeeOnLeave(date: Date, leaveRequests: LeaveRequest[]): boolean {
  return leaveRequests.some((leave) => {
    const leaveFrom = new Date(leave.from_date || "")
    const leaveTo = new Date(leave.to_date || "")

    if (isNaN(leaveFrom.getTime()) || isNaN(leaveTo.getTime())) {
      return false
    }

    return date >= leaveFrom && date <= leaveTo && (leave.status === "APPROVED" || leave.status === "PENDING")
  })
}

// Helper function to check if enhanced schema is available
export async function checkEnhancedSchemaAvailable(): Promise<boolean> {
  try {
    const { data, error } = await supabase.from("leave_requests").select("*").limit(1)

    return !error
  } catch (error) {
    return false
  }
}

// Helper function to format date
export function formatDate(dateString: string): string {
  try {
    const date = new Date(dateString)
    if (isNaN(date.getTime())) return dateString
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  } catch (error) {
    return dateString
  }
}

// Helper function to get status color
export function getStatusColor(status: string): string {
  switch (status?.toUpperCase()) {
    case "APPROVED":
      return "bg-green-100 text-green-800"
    case "REJECTED":
      return "bg-red-100 text-red-800"
    case "PENDING":
      return "bg-yellow-100 text-yellow-800"
    case "COMPLETED":
      return "bg-green-100 text-green-800"
    case "ONGOING":
      return "bg-blue-100 text-blue-800"
    case "INCOMPLETE":
      return "bg-orange-100 text-orange-800"
    case "COMPLETE":
      return "bg-green-100 text-green-800"
    case "ON_GOING":
      return "bg-blue-100 text-blue-800"
    default:
      return "bg-gray-100 text-gray-800"
  }
}

// Helper function to get pending leave requests count
export async function getPendingLeaveRequestsCount(): Promise<number> {
  try {
    const { data, error } = await supabase.from("leave_requests").select("id").eq("status", "PENDING")

    if (error) {
      throw error
    }

    return data?.length || 0
  } catch (error) {
    console.error("Error fetching pending leave requests count:", error)
    return 0
  }
}

// Helper function to get active leave requests for an employee
export async function getActiveLeaveRequests(employeeId: string): Promise<LeaveRequest[]> {
  try {
    const { data, error } = await supabase
      .from("leave_requests")
      .select("*")
      .eq("employee_id", employeeId)
      .in("status", ["PENDING", "APPROVED"])
      .order("from_date", { ascending: true })

    if (error) {
      throw error
    }

    return data as LeaveRequest[]
  } catch (error) {
    console.error("Error fetching active leave requests:", error)
    return []
  }
}
