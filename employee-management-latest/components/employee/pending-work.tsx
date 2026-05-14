"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { supabase } from "@/lib/supabase"
import { useToast } from "@/hooks/use-toast"
import { Clock, Loader2, AlertCircle } from "lucide-react"

interface PendingWorkProps {
  employeeId: string
}

export function PendingWork({ employeeId }: PendingWorkProps) {
  const { toast } = useToast()
  const [pendingWorkList, setPendingWorkList] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchPendingWork()
  }, [employeeId])

  async function fetchPendingWork() {
    try {
      setIsLoading(true)
      const { data, error } = await supabase
        .from("pending_work")
        .select("*")
        .eq("employee_id", employeeId)
        .in("status", ["ON_GOING", "INCOMPLETE"])
        .order("created_at", { ascending: false })

      if (error) throw error

      setPendingWorkList(data)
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

  if (isLoading) {
    return (
      <Card className="border-0 bg-transparent shadow-none">
        <CardContent className="flex items-center justify-center py-12">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-2 text-indigo-600" />
            <p className="text-gray-600">Loading pending work...</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="border-0 bg-transparent shadow-none">
      <CardHeader className="pb-4">
        <CardTitle className="text-2xl md:text-3xl flex items-center gap-2 text-gray-800">
          <Clock className="h-6 w-6 text-indigo-600" />
          Pending Work
        </CardTitle>
        <CardDescription className="text-gray-600">Tasks assigned during your leave periods</CardDescription>
      </CardHeader>
      <CardContent>
        {pendingWorkList.length === 0 ? (
          <div className="text-center py-8">
            <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-2" />
            <p className="text-gray-500">No pending work</p>
          </div>
        ) : (
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {pendingWorkList.map((work) => (
              <div
                key={work.id}
                className="bg-white rounded-lg border-2 border-gray-100 p-4 hover:shadow-lg transition-all"
              >
                <div className="flex justify-between items-start gap-2 mb-2">
                  <div className="flex-1">
                    <p className="font-semibold text-gray-800">{work.task_description}</p>
                    <p className="text-sm text-gray-600 mt-1">
                      Created: {new Date(work.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <Badge className={`${getStatusColor(work.status)}`}>
                    {work.status === "INCOMPLETE" ? "Incomplete" : work.status === "ON_GOING" ? "Ongoing" : "Complete"}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
