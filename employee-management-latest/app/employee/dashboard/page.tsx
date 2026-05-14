"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { supabase, type Employee } from "@/lib/supabase"
import { useToast } from "@/hooks/use-toast"
import { useAuth } from "@/components/auth-provider"
import { ApplyLeaveForm } from "@/components/employee/apply-leave-form"
import { LeaveHistory } from "@/components/employee/leave-history"
import { PendingWork } from "@/components/employee/pending-work"
import { EmployeeTasks } from "@/components/employee/employee-tasks"
import { LogOut, User, Briefcase, Calendar, CheckCircle2, Clock } from "lucide-react"

export default function EmployeeDashboard() {
  const router = useRouter()
  const { toast } = useToast()
  const { isAuthenticated, isLoading: authLoading, userId, signOut } = useAuth()
  const [employee, setEmployee] = useState<Employee | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [activeTab, setActiveTab] = useState("profile")

  useEffect(() => {
    if (authLoading) return

    if (!isAuthenticated || !userId) {
      router.push("/employee/login")
      return
    }

    async function fetchEmployeeData() {
      try {
        const { data, error } = await supabase.from("employees").select("*").eq("user_id", userId).single()

        if (error) {
          console.error("Error fetching employee data:", error)
          throw new Error("Failed to load employee data")
        }

        setEmployee(data as Employee)
      } catch (error) {
        console.error("Dashboard error:", error)
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to load employee data. Please try logging in again.",
        })

        signOut()
      } finally {
        setIsLoading(false)
      }
    }

    fetchEmployeeData()
  }, [authLoading, isAuthenticated, userId, router, toast, signOut])

  if (authLoading || isLoading) {
    return (
      <div className="fixed inset-0 -z-10 h-full w-full overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-violet-500 via-purple-500 to-indigo-600 animate-gradient" />
        <div className="absolute top-0 left-0 w-96 h-96 bg-pink-400 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-400 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000" />
        <div className="absolute -bottom-8 right-20 w-96 h-96 bg-purple-400 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-4000" />

        <div className="relative flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="animate-spin mb-4 inline-block">
              <div className="w-12 h-12 border-4 border-white/30 border-t-white rounded-full"></div>
            </div>
            <p className="text-white font-semibold text-lg drop-shadow-lg">Loading your dashboard...</p>
          </div>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <div className="fixed inset-0 -z-10 h-full w-full overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-violet-500 via-purple-500 to-indigo-600 animate-gradient" />

        <div className="relative flex items-center justify-center min-h-screen px-4">
          <Card className="w-full max-w-md bg-white/90 backdrop-blur-xl border-2 border-white/40 shadow-2xl">
            <CardContent className="pt-6">
              <p className="text-gray-800 text-center mb-4 font-semibold">
                You need to be logged in to view this page.
              </p>
              <Button
                onClick={() => router.push("/employee/login")}
                className="w-full bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white font-bold"
              >
                Go to Login
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  if (!employee) {
    return (
      <div className="fixed inset-0 -z-10 h-full w-full overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-violet-500 via-purple-500 to-indigo-600 animate-gradient" />

        <div className="relative flex items-center justify-center min-h-screen px-4">
          <Card className="w-full max-w-md bg-white/90 backdrop-blur-xl border-2 border-white/40 shadow-2xl">
            <CardContent className="pt-6">
              <p className="text-gray-800 text-center mb-4 font-semibold">
                No employee data found. Please log in again.
              </p>
              <Button
                onClick={() => router.push("/employee/login")}
                className="w-full bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white font-bold"
              >
                Go to Login
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 -z-10 h-full w-full overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-violet-500 via-purple-500 to-indigo-600 animate-gradient" />
      <div className="absolute top-0 left-0 w-96 h-96 bg-pink-400 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob" />
      <div className="absolute top-0 right-0 w-96 h-96 bg-blue-400 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000" />
      <div className="absolute -bottom-8 right-20 w-96 h-96 bg-purple-400 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-4000" />
      <div className="absolute inset-0 bg-grid-pattern opacity-5" />

      <div className="relative z-10 container mx-auto px-4 py-8 max-h-screen overflow-y-auto">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8 mt-6 animate-in fade-in slide-in-from-top-4 duration-700">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-white drop-shadow-lg">
              Welcome,{" "}
              <span className="bg-gradient-to-r from-cyan-200 to-blue-200 bg-clip-text text-transparent">
                {employee.name}
              </span>
            </h1>
            <p className="text-blue-50 text-sm md:text-base mt-2 drop-shadow-md">Employee ID: {employee.employee_id}</p>
          </div>
          <Button
            onClick={signOut}
            variant="outline"
            className="w-full sm:w-auto border-2 border-white text-white hover:bg-white/20 font-bold flex items-center gap-2 transition-all duration-300 bg-transparent"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </Button>
        </div>

        <Tabs defaultValue="profile" value={activeTab} onValueChange={setActiveTab} className="w-full">
          <div className="mb-8 bg-white/10 backdrop-blur-md border-2 border-white/20 rounded-xl p-2 shadow-lg animate-in fade-in duration-700">
            <TabsList className="bg-transparent w-full grid grid-cols-2 md:grid-cols-5 gap-2 h-auto">
              <TabsTrigger
                value="profile"
                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-violet-500 data-[state=active]:to-purple-600 data-[state=active]:text-white text-gray-700 hover:text-gray-900 hover:bg-white/30 rounded-lg transition-all duration-300 py-2 font-semibold text-xs md:text-sm"
              >
                <User className="h-4 w-4 mr-1" />
                Profile
              </TabsTrigger>
              <TabsTrigger
                value="tasks"
                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-violet-500 data-[state=active]:to-purple-600 data-[state=active]:text-white text-gray-700 hover:text-gray-900 hover:bg-white/30 rounded-lg transition-all duration-300 py-2 font-semibold text-xs md:text-sm"
              >
                <Briefcase className="h-4 w-4 mr-1" />
                Tasks
              </TabsTrigger>
              <TabsTrigger
                value="apply-leave"
                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-violet-500 data-[state=active]:to-purple-600 data-[state=active]:text-white text-gray-700 hover:text-gray-900 hover:bg-white/30 rounded-lg transition-all duration-300 py-2 font-semibold text-xs md:text-sm"
              >
                <Calendar className="h-4 w-4 mr-1" />
                Apply
              </TabsTrigger>
              <TabsTrigger
                value="leave-history"
                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-violet-500 data-[state=active]:to-purple-600 data-[state=active]:text-white text-gray-700 hover:text-gray-900 hover:bg-white/30 rounded-lg transition-all duration-300 py-2 font-semibold text-xs md:text-sm"
              >
                <CheckCircle2 className="h-4 w-4 mr-1" />
                History
              </TabsTrigger>
              <TabsTrigger
                value="pending-work"
                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-violet-500 data-[state=active]:to-purple-600 data-[state=active]:text-white text-gray-700 hover:text-gray-900 hover:bg-white/30 rounded-lg transition-all duration-300 py-2 font-semibold text-xs md:text-sm"
              >
                <Clock className="h-4 w-4 mr-1" />
                Pending
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="profile" className="animate-in fade-in duration-500">
            <Card className="glass-effect border-2 border-white/30 shadow-2xl mb-8 hover:shadow-3xl transition-shadow duration-300">
              <CardHeader className="bg-gradient-to-r from-violet-500/20 via-purple-500/20 to-indigo-500/20 border-b-2 border-white/20 rounded-t-xl">
                <CardTitle className="text-2xl md:text-3xl text-gray-800 flex items-center gap-2">
                  <User className="h-6 w-6 text-violet-600" />
                  Employee Information
                </CardTitle>
                <CardDescription className="text-gray-600">Your personal and employment details</CardDescription>
              </CardHeader>
              <CardContent className="pt-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="bg-gradient-to-br from-violet-50 to-purple-50 rounded-xl p-6 border-2 border-violet-200 hover:border-violet-400 hover:shadow-lg transition-all duration-300">
                    <h3 className="text-sm font-bold text-violet-600 uppercase tracking-wide mb-2">Employee ID</h3>
                    <p className="text-xl md:text-2xl font-bold text-gray-800">{employee.employee_id}</p>
                  </div>

                  <div className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-xl p-6 border-2 border-purple-200 hover:border-purple-400 hover:shadow-lg transition-all duration-300">
                    <h3 className="text-sm font-bold text-purple-600 uppercase tracking-wide mb-2">Full Name</h3>
                    <p className="text-xl md:text-2xl font-bold text-gray-800">{employee.name}</p>
                  </div>

                  <div className="bg-gradient-to-br from-pink-50 to-rose-50 rounded-xl p-6 border-2 border-pink-200 hover:border-pink-400 hover:shadow-lg transition-all duration-300">
                    <h3 className="text-sm font-bold text-pink-600 uppercase tracking-wide mb-2">Mobile</h3>
                    <p className="text-xl md:text-2xl font-bold text-gray-800">{employee.mobile}</p>
                  </div>

                  <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl p-6 border-2 border-blue-200 hover:border-blue-400 hover:shadow-lg transition-all duration-300">
                    <h3 className="text-sm font-bold text-blue-600 uppercase tracking-wide mb-2">Date of Birth</h3>
                    <p className="text-xl md:text-2xl font-bold text-gray-800">
                      {new Date(employee.dob).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-6 border-2 border-green-200 hover:border-green-400 hover:shadow-lg transition-all duration-300">
                    <h3 className="text-sm font-bold text-green-600 uppercase tracking-wide mb-2">Date of Joining</h3>
                    <p className="text-xl md:text-2xl font-bold text-gray-800">
                      {new Date(employee.joining_date).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="bg-gradient-to-br from-orange-50 to-amber-50 rounded-xl p-6 border-2 border-orange-200 hover:border-orange-400 hover:shadow-lg transition-all duration-300">
                    <h3 className="text-sm font-bold text-orange-600 uppercase tracking-wide mb-2">Salary</h3>
                    <p className="text-xl md:text-2xl font-bold text-gray-800">${employee.salary.toLocaleString()}</p>
                  </div>

                  <div className="md:col-span-2 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl p-6 border-2 border-indigo-200 hover:border-indigo-400 hover:shadow-lg transition-all duration-300">
                    <h3 className="text-sm font-bold text-indigo-600 uppercase tracking-wide mb-2">Address</h3>
                    <p className="text-lg font-semibold text-gray-800">{employee.address}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="tasks" className="animate-in fade-in duration-500">
            <div className="glass-effect border-2 border-white/30 shadow-2xl rounded-xl overflow-hidden">
              <EmployeeTasks employeeId={employee.id} />
            </div>
          </TabsContent>

          <TabsContent value="apply-leave" className="animate-in fade-in duration-500">
            <div className="glass-effect border-2 border-white/30 shadow-2xl rounded-xl overflow-hidden p-6">
              <ApplyLeaveForm employeeId={employee.id} onSuccess={() => setActiveTab("leave-history")} />
            </div>
          </TabsContent>

          <TabsContent value="leave-history" className="animate-in fade-in duration-500">
            <div className="glass-effect border-2 border-white/30 shadow-2xl rounded-xl overflow-hidden">
              <LeaveHistory employeeId={employee.id} />
            </div>
          </TabsContent>

          <TabsContent value="pending-work" className="animate-in fade-in duration-500">
            <div className="glass-effect border-2 border-white/30 shadow-2xl rounded-xl overflow-hidden">
              <PendingWork employeeId={employee.id} />
            </div>
          </TabsContent>
        </Tabs>

        <div className="pb-12" />
      </div>

      <style jsx>{`
        @keyframes blob {
          0%,
          100% {
            transform: translate(0, 0) scale(1);
          }
          33% {
            transform: translate(30px, -50px) scale(1.1);
          }
          66% {
            transform: translate(-20px, 20px) scale(0.9);
          }
        }

        @keyframes gradient-shift {
          0%,
          100% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
        }

        .animate-blob {
          animation: blob 7s infinite;
        }

        .animation-delay-2000 {
          animation-delay: 2s;
        }

        .animation-delay-4000 {
          animation-delay: 4s;
        }

        .animate-gradient {
          background-size: 200% 200%;
          animation: gradient-shift 3s ease infinite;
        }

        .glass-effect {
          background: rgba(255, 255, 255, 0.85);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
        }

        .bg-grid-pattern {
          background-image: linear-gradient(
              rgba(255, 255, 255, 0.1) 1px,
              transparent 1px
            ),
            linear-gradient(
              90deg,
              rgba(255, 255, 255, 0.1) 1px,
              transparent 1px
            );
          background-size: 50px 50px;
        }

        @media (max-width: 640px) {
          .animate-blob {
            animation: blob 10s infinite;
          }

          .animation-delay-2000 {
            animation-delay: 3s;
          }

          .animation-delay-4000 {
            animation-delay: 6s;
          }

          .animate-gradient {
            animation: gradient-shift 4s ease infinite;
          }
        }

        ::-webkit-scrollbar {
          width: 8px;
        }

        ::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 10px;
        }

        ::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.3);
          border-radius: 10px;
        }

        ::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.5);
        }
      `}</style>
    </div>
  )
}
