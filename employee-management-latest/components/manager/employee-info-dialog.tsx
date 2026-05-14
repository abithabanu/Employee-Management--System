"use client"

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { Employee } from "@/lib/supabase"

interface EmployeeInfoDialogProps {
  employee: Employee | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function EmployeeInfoDialog({ employee, open, onOpenChange }: EmployeeInfoDialogProps) {
  if (!employee) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Employee Information</DialogTitle>
          <DialogDescription>Complete profile details for {employee.name}</DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Employee ID */}
          <Card className="border-2 border-blue-200 bg-blue-50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-blue-900">Employee ID</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-lg font-bold text-blue-700">{employee.employee_id}</p>
            </CardContent>
          </Card>

          {/* Name */}
          <Card className="border-2 border-purple-200 bg-purple-50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-purple-900">Full Name</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-lg font-bold text-purple-700">{employee.name}</p>
            </CardContent>
          </Card>

          {/* Mobile */}
          <Card className="border-2 border-pink-200 bg-pink-50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-pink-900">Mobile Number</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-lg font-bold text-pink-700">{employee.mobile}</p>
            </CardContent>
          </Card>

          {/* Email */}
          <Card className="border-2 border-green-200 bg-green-50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-green-900">Email</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-lg font-bold text-green-700 break-all">{employee.employee_id}</p>
            </CardContent>
          </Card>

          {/* DOB */}
          <Card className="border-2 border-orange-200 bg-orange-50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-orange-900">Date of Birth</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-lg font-bold text-orange-700">{new Date(employee.dob).toLocaleDateString()}</p>
            </CardContent>
          </Card>

          {/* Joining Date */}
          <Card className="border-2 border-red-200 bg-red-50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-red-900">Joining Date</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-lg font-bold text-red-700">{new Date(employee.joining_date).toLocaleDateString()}</p>
            </CardContent>
          </Card>

          {/* Salary */}
          <Card className="border-2 border-indigo-200 bg-indigo-50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-indigo-900">Salary</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-lg font-bold text-indigo-700">${employee.salary.toLocaleString()}</p>
            </CardContent>
          </Card>

          {/* Address */}
          <Card className="border-2 border-cyan-200 bg-cyan-50 md:col-span-2">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-cyan-900">Address</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-base font-semibold text-cyan-700">{employee.address}</p>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  )
}
