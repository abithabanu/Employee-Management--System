"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { supabase } from "@/lib/supabase"
import { Calendar, Send, AlertCircle } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"

interface ApplyLeaveFormProps {
  employeeId: string
  onSuccess?: () => void
}

const LEAVE_TYPES = [
  { value: "SICK", label: "🤒 Sick Leave", description: "For medical emergencies or illness" },
  { value: "CASUAL", label: "😌 Casual Leave", description: "General personal reasons" },
  { value: "VACATION", label: "🏖️ Vacation Leave", description: "Planned holidays" },
  { value: "EMERGENCY", label: "🚨 Emergency Leave", description: "Unexpected urgent matters" },
  { value: "OFFICIAL", label: "📋 Official Leave", description: "Company-related absences" },
  { value: "MATERNITY_PATERNITY", label: "👨‍👩‍👧 Maternity/Paternity", description: "Family leave" },
  { value: "WORK_FROM_HOME", label: "💻 Work From Home", description: "Remote working day" },
  { value: "BEREAVEMENT", label: "🕯️ Bereavement Leave", description: "Family loss" },
]

const DURATION_OPTIONS = [
  { value: "FULL_DAY", label: "Full Day", description: "Entire day off" },
  { value: "HALF_DAY_MORNING", label: "Half Day (Morning)", description: "First half off" },
  { value: "HALF_DAY_AFTERNOON", label: "Half Day (Afternoon)", description: "Second half off" },
]

export function ApplyLeaveForm({ employeeId, onSuccess }: ApplyLeaveFormProps) {
  const { toast } = useToast()
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    fromDate: "",
    toDate: "",
    leaveType: "CASUAL",
    durationType: "FULL_DAY",
    reason: "",
    otherRemarks: "",
  })
  const [dateError, setDateError] = useState("")

  const handleDateChange = (field: string, value: string) => {
    setFormData({ ...formData, [field]: value })
    setDateError("")

    // Validate dates when both are selected
    if (field === "toDate" && formData.fromDate && value) {
      if (new Date(formData.fromDate) > new Date(value)) {
        setDateError("End date must be after start date")
      }
    }
    if (field === "fromDate" && formData.toDate && value) {
      if (new Date(value) > new Date(formData.toDate)) {
        setDateError("End date must be after start date")
      }
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setIsLoading(true)

    // Validation
    if (!formData.fromDate || !formData.toDate) {
      toast({
        variant: "destructive",
        title: "Validation Error",
        description: "Please select both start and end dates",
      })
      setIsLoading(false)
      return
    }

    if (!formData.reason.trim()) {
      toast({
        variant: "destructive",
        title: "Validation Error",
        description: "Please provide a reason for leave",
      })
      setIsLoading(false)
      return
    }

    if (dateError) {
      toast({
        variant: "destructive",
        title: "Date Error",
        description: dateError,
      })
      setIsLoading(false)
      return
    }

    const fromDate = new Date(formData.fromDate)
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    if (fromDate < today) {
      toast({
        variant: "destructive",
        title: "Invalid Date",
        description: "Leave start date cannot be in the past",
      })
      setIsLoading(false)
      return
    }

 try {
  const [firstPart, secondPart] = formData.durationType.split("_");

  let duration_type = "FULL_DAY";
  let half_day_period: string | null = null;

  if (firstPart === "HALF") {
    duration_type = "HALF_DAY";
    half_day_period = secondPart === "MORNING" ? "MORNING" : "AFTERNOON";
  }

  const insertData: any = {
    employee_id: employeeId,
    from_date: formData.fromDate,
    to_date: formData.toDate,
    leave_category: formData.leaveType,
    duration_type,
    reason: formData.reason.trim(),
    status: "PENDING",
  };

  if (half_day_period) {
    insertData.half_day_period = half_day_period;
  }

  if (formData.leaveType === "OTHER" && formData.otherRemarks) {
    insertData.other_remarks = formData.otherRemarks.trim();
  }

  const { error } = await supabase.from("leave_requests").insert(insertData);

  if (error) throw error;

  toast({
    title: "Success! ✅",
    description: `${formData.leaveType.replace(/_/g, " ")} leave request submitted successfully`,
  });

  setFormData({
    fromDate: "",
    toDate: "",
    leaveType: "CASUAL",
    durationType: "FULL_DAY",
    reason: "",
    otherRemarks: "",
  });

  onSuccess?.();
} catch (error) {
  console.error("Error submitting leave request:", error);
  toast({
    variant: "destructive",
    title: "Error",
    description: "Failed to submit leave request. Please try again.",
  });
} finally {
  setIsLoading(false);
}
  }

  const selectedLeaveType = LEAVE_TYPES.find((t) => t.value === formData.leaveType)
  const selectedDuration = DURATION_OPTIONS.find((d) => d.value === formData.durationType)

  return (
    <Card className="border-0 bg-white/80 backdrop-blur-sm shadow-lg">
      <CardHeader className="pb-4 bg-gradient-to-r from-violet-500 via-purple-500 to-indigo-600 text-white rounded-t-lg">
        <CardTitle className="text-2xl md:text-3xl flex items-center gap-2">
          <Calendar className="h-6 w-6" />
          Apply for Leave
        </CardTitle>
        <CardDescription className="text-violet-100">Submit your leave request with all details</CardDescription>
      </CardHeader>
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Leave Type Selection */}
          <div className="space-y-2">
            <Label className="text-gray-700 font-semibold">Leave Type</Label>
            <Select
              value={formData.leaveType}
              onValueChange={(value) => setFormData({ ...formData, leaveType: value })}
            >
              <SelectTrigger className="border-2 border-violet-200 bg-violet-50/50 focus:border-violet-500 focus:ring-2 focus:ring-violet-200 h-11">
                <SelectValue placeholder="Select leave type" />
              </SelectTrigger>
              <SelectContent>
                {LEAVE_TYPES.map((type) => (
                  <SelectItem key={type.value} value={type.value}>
                    <div className="flex flex-col">
                      <span>{type.label}</span>
                      <span className="text-xs text-gray-500">{type.description}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {selectedLeaveType && <p className="text-sm text-gray-600 mt-2">{selectedLeaveType.description}</p>}
          </div>

          {/* Duration Type Selection */}
          <div className="space-y-2">
            <Label className="text-gray-700 font-semibold">Duration</Label>
            <Select
              value={formData.durationType}
              onValueChange={(value) => setFormData({ ...formData, durationType: value })}
            >
              <SelectTrigger className="border-2 border-violet-200 bg-violet-50/50 focus:border-violet-500 focus:ring-2 focus:ring-violet-200 h-11">
                <SelectValue placeholder="Select duration" />
              </SelectTrigger>
              <SelectContent>
                {DURATION_OPTIONS.map((duration) => (
                  <SelectItem key={duration.value} value={duration.value}>
                    <div className="flex flex-col">
                      <span>{duration.label}</span>
                      <span className="text-xs text-gray-500">{duration.description}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {selectedDuration && <p className="text-sm text-gray-600 mt-2">{selectedDuration.description}</p>}
          </div>

          {/* Date Fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="fromDate" className="text-gray-700 font-semibold">
                Start Date
              </Label>
              <Input
                id="fromDate"
                type="date"
                value={formData.fromDate}
                onChange={(e) => handleDateChange("fromDate", e.target.value)}
                disabled={isLoading}
                className="border-2 border-violet-200 bg-violet-50/50 text-gray-800 focus:border-violet-500 focus:bg-white focus:ring-2 focus:ring-violet-200 transition-all duration-300 rounded-lg h-11"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="toDate" className="text-gray-700 font-semibold">
                End Date
              </Label>
              <Input
                id="toDate"
                type="date"
                value={formData.toDate}
                onChange={(e) => handleDateChange("toDate", e.target.value)}
                disabled={isLoading}
                className="border-2 border-violet-200 bg-violet-50/50 text-gray-800 focus:border-violet-500 focus:bg-white focus:ring-2 focus:ring-violet-200 transition-all duration-300 rounded-lg h-11"
                required
              />
            </div>
          </div>

          {dateError && (
            <Alert className="border-red-200 bg-red-50">
              <AlertCircle className="h-4 w-4 text-red-600" />
              <AlertDescription className="text-red-800">{dateError}</AlertDescription>
            </Alert>
          )}

          {/* Reason */}
          <div className="space-y-2">
            <Label htmlFor="reason" className="text-gray-700 font-semibold">
              Reason for Leave
            </Label>
            <textarea
              id="reason"
              placeholder="Explain the reason for your leave request..."
              value={formData.reason}
              onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              disabled={isLoading}
              rows={3}
              className="w-full border-2 border-violet-200 bg-violet-50/50 text-gray-800 placeholder:text-gray-400 focus:border-violet-500 focus:bg-white focus:ring-2 focus:ring-violet-200 transition-all duration-300 rounded-lg p-4 font-medium resize-none"
              required
            />
          </div>

          {formData.leaveType === "OTHER" && (
            <div className="space-y-2">
              <Label htmlFor="otherRemarks" className="text-gray-700 font-semibold">
                Additional Remarks
              </Label>
              <textarea
                id="otherRemarks"
                placeholder="Please provide more details about your leave reason..."
                value={formData.otherRemarks}
                onChange={(e) => setFormData({ ...formData, otherRemarks: e.target.value })}
                disabled={isLoading}
                rows={2}
                className="w-full border-2 border-violet-200 bg-violet-50/50 text-gray-800 placeholder:text-gray-400 focus:border-violet-500 focus:bg-white focus:ring-2 focus:ring-violet-200 transition-all duration-300 rounded-lg p-4 font-medium resize-none"
              />
            </div>
          )}

          {/* Submit Button */}
          <Button
            type="submit"
            className="w-full h-12 bg-gradient-to-r from-violet-500 via-purple-500 to-indigo-600 hover:from-violet-600 hover:via-purple-600 hover:to-indigo-700 text-white font-bold shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 active:scale-95 rounded-lg flex items-center justify-center gap-2 border-2 border-violet-400/30"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <span className="animate-spin">⏳</span>
                Submitting...
              </>
            ) : (
              <>
                <Send className="h-5 w-5" />
                Submit Leave Request
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
