"use client"

import { useEffect, useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { supabase, type LeaveRequest, type PendingWork } from "@/lib/supabase"
import { useToast } from "@/hooks/use-toast"
import { Loader2, AlertCircle, CheckCircle2, Clock, AlertTriangle } from "lucide-react"

interface PendingWorkDialogProps {
  leaveRequest: LeaveRequest | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function PendingWorkDialog({ leaveRequest, open, onOpenChange }: PendingWorkDialogProps) {
  const { toast } = useToast()
  const [pendingWork, setPendingWork] = useState<PendingWork[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [updatingWorkId, setUpdatingWorkId] = useState<string | null>(null)

  useEffect(() => {
    if (open && leaveRequest) {
      fetchPendingWork()
    }
  }, [open, leaveRequest])

  async function fetchPendingWork() {
    if (!leaveRequest) return

    try {
      setIsLoading(true)
      const { data, error } = await supabase
        .from("pending_work")
        .select("*")
        .eq("leave_request_id", leaveRequest.id)
        .order("created_at", { ascending: false })

      if (error) throw error

      setPendingWork(data as PendingWork[])
    } catch (error) {
      console.error("Error fetching pending work:", error)
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load pending work",
      })
    } finally {
      setIsLoading(false)
    }
  }

  async function updateWorkStatus(workId: string, newStatus: "ON_GOING" | "INCOMPLETE" | "COMPLETE") {
    try {
      setUpdatingWorkId(workId)
      const { error } = await supabase.from("pending_work").update({ status: newStatus }).eq("id", workId)

      if (error) throw error

      setPendingWork(pendingWork.map((work) => (work.id === workId ? { ...work, status: newStatus } : work)))

      toast({
        title: "Success",
        description: "Work status updated",
      })
    } catch (error) {
      console.error("Error updating work status:", error)
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to update work status",
      })
    } finally {
      setUpdatingWorkId(null)
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "INCOMPLETE":
        return <AlertTriangle className="h-5 w-5 text-orange-500" />
      case "ON_GOING":
        return <Clock className="h-5 w-5 text-blue-500" />
      case "COMPLETE":
        return <CheckCircle2 className="h-5 w-5 text-green-500" />
      default:
        return null
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "INCOMPLETE":
        return "bg-orange-100 text-orange-800"
      case "ON_GOING":
        return "bg-blue-100 text-blue-800"
      case "COMPLETE":
        return "bg-green-100 text-green-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  if (!leaveRequest) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Pending Work - {leaveRequest.employee?.name}</DialogTitle>
          <DialogDescription>
            Tasks assigned during leave period ({new Date(leaveRequest.from_date).toLocaleDateString()} -{" "}
            {new Date(leaveRequest.to_date).toLocaleDateString()})
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin text-purple-600" />
          </div>
        ) : pendingWork.length === 0 ? (
          <div className="text-center py-8">
            <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-2" />
            <p className="text-gray-500">No pending work assigned</p>
          </div>
        ) : (
          <div className="space-y-4 max-h-96 overflow-y-auto">
            {pendingWork.map((work) => (
              <div key={work.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-all">
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-start gap-3 flex-1">
                    {getStatusIcon(work.status)}
                    <div className="flex-1">
                      <p className="font-semibold text-gray-800">{work.task_description}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        Created: {new Date(work.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <Badge className={getStatusColor(work.status)}>
                    {work.status === "INCOMPLETE" ? "Incomplete" : work.status === "ON_GOING" ? "Ongoing" : "Complete"}
                  </Badge>
                </div>

                {/* Status Update Buttons */}
                <div className="flex gap-2 flex-wrap">
                  {["INCOMPLETE", "ON_GOING", "COMPLETE"].map((status) => (
                    <Button
                      key={status}
                      onClick={() => updateWorkStatus(work.id, status as any)}
                      disabled={updatingWorkId === work.id}
                      size="sm"
                      className={`text-xs font-semibold rounded-lg transition-all ${
                        work.status === status
                          ? status === "INCOMPLETE"
                            ? "bg-orange-500 text-white hover:bg-orange-600"
                            : status === "ON_GOING"
                              ? "bg-blue-500 text-white hover:bg-blue-600"
                              : "bg-green-500 text-white hover:bg-green-600"
                          : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                      }`}
                    >
                      {updatingWorkId === work.id ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <>{status === "INCOMPLETE" ? "Incomplete" : status === "ON_GOING" ? "Ongoing" : "Complete"}</>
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
