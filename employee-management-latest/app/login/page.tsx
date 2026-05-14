"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Eye, EyeOff, LogOut } from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { supabase, isSupabaseConfigured } from "@/lib/supabase"

export default function UnifiedLogin() {
  const router = useRouter()
  const { toast } = useToast()
  const [activeTab, setActiveTab] = useState("employee")

  // Employee login state
  const [employeeEmail, setEmployeeEmail] = useState("")
  const [employeePassword, setEmployeePassword] = useState("")
  const [showEmployeePassword, setShowEmployeePassword] = useState(false)
  const [employeeLoading, setEmployeeLoading] = useState(false)

  // Manager login state
  const [managerUsername, setManagerUsername] = useState("")
  const [managerPassword, setManagerPassword] = useState("")
  const [showManagerPassword, setShowManagerPassword] = useState(false)
  const [managerLoading, setManagerLoading] = useState(false)

  if (!isSupabaseConfigured()) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-violet-500 via-purple-500 to-indigo-600 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Configuration Error</CardTitle>
            <CardDescription>Supabase is not configured</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-red-600 mb-4">Missing environment variables</p>
            <Button asChild variant="outline" className="w-full bg-transparent">
              <Link href="/">Back to Home</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  async function handleEmployeeLogin(e: React.FormEvent) {
    e.preventDefault()
    setEmployeeLoading(true)

    const trimmedEmail = employeeEmail.trim()
    const trimmedPassword = employeePassword.trim()

    if (!trimmedEmail || !trimmedPassword) {
      toast({
        variant: "destructive",
        title: "Validation Error",
        description: "Please enter both email and password",
      })
      setEmployeeLoading(false)
      return
    }

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password: trimmedPassword,
      })

      if (error) {
        throw new Error(error.message)
      }

      toast({
        title: "Success",
        description: "Login successful",
      })

      router.push("/employee/dashboard")
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Login Failed",
        description: error instanceof Error ? error.message : "An error occurred",
      })
    } finally {
      setEmployeeLoading(false)
    }
  }

  async function handleManagerLogin(e: React.FormEvent) {
    e.preventDefault()
    setManagerLoading(true)

    const trimmedUsername = managerUsername.trim()
    const trimmedPassword = managerPassword.trim()

    if (!trimmedUsername || !trimmedPassword) {
      toast({
        variant: "destructive",
        title: "Validation Error",
        description: "Please enter both username and password",
      })
      setManagerLoading(false)
      return
    }

    try {
      if (trimmedUsername === "managerABC" && trimmedPassword === "mana@ABC") {
        // Set cookies for authentication
        document.cookie = `managerLoggedIn=true; path=/; max-age=${7 * 24 * 60 * 60}`
        document.cookie = `managerUsername=${encodeURIComponent(trimmedUsername)}; path=/; max-age=${7 * 24 * 60 * 60}`

        toast({
          title: "Success",
          description: "Manager login successful",
        })

        await new Promise((resolve) => setTimeout(resolve, 100))
        router.push("/manager/dashboard")
      } else {
        throw new Error("Invalid username or password")
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Login Failed",
        description: error instanceof Error ? error.message : "An error occurred",
      })
    } finally {
      setManagerLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-500 via-purple-500 to-indigo-600 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-50%] right-[-10%] w-96 h-96 bg-pink-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
        <div className="absolute top-[10%] left-[-5%] w-96 h-96 bg-blue-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute bottom-[-10%] right-[10%] w-96 h-96 bg-cyan-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
      </div>

      {/* Main content */}
      <div className="relative z-10 container mx-auto px-4 py-8 md:py-12 flex items-center justify-center min-h-screen">
        <Card className="glass-effect border-2 border-white/20 shadow-2xl w-full max-w-2xl animate-in fade-in slide-in-from-bottom-4 duration-700">
          <CardHeader className="text-center pb-6">
            <div className="mb-4">
              <Link
                href="/"
                className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-800 transition"
              >
                <LogOut className="h-4 w-4" />
                Back to Home
              </Link>
            </div>
            <CardTitle className="text-3xl md:text-4xl bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent">
              Login Portal
            </CardTitle>
            <CardDescription className="text-base md:text-lg text-gray-700 mt-3">
              Choose your account type to continue
            </CardDescription>
          </CardHeader>

          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-2 bg-gradient-to-r from-emerald-100 to-blue-100 p-1 rounded-lg">
                <TabsTrigger
                  value="employee"
                  className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-emerald-500 data-[state=active]:to-teal-600 data-[state=active]:text-white rounded-md transition-all duration-300"
                >
                  Employee
                </TabsTrigger>
                <TabsTrigger
                  value="manager"
                  className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-indigo-600 data-[state=active]:text-white rounded-md transition-all duration-300"
                >
                  Manager
                </TabsTrigger>
              </TabsList>

              {/* Employee Login Tab */}
              <TabsContent value="employee" className="mt-6 space-y-6">
                <div className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl p-4 border border-emerald-200">
                  <p className="text-sm text-emerald-800">
                    <strong>Demo:</strong> Use your Supabase registered email and password
                  </p>
                </div>

                <form onSubmit={handleEmployeeLogin} className="space-y-5">
                  <div className="space-y-2">
                    <Label htmlFor="employee-email" className="text-gray-700 font-semibold">
                      Email Address
                    </Label>
                    <Input
                      id="employee-email"
                      type="email"
                      placeholder="Enter your email"
                      value={employeeEmail}
                      onChange={(e) => setEmployeeEmail(e.target.value)}
                      disabled={employeeLoading}
                      className="border-2 border-emerald-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 rounded-lg transition-all"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="employee-password" className="text-gray-700 font-semibold">
                      Password
                    </Label>
                    <div className="relative">
                      <Input
                        id="employee-password"
                        type={showEmployeePassword ? "text" : "password"}
                        placeholder="Enter your password"
                        value={employeePassword}
                        onChange={(e) => setEmployeePassword(e.target.value)}
                        disabled={employeeLoading}
                        className="border-2 border-emerald-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 rounded-lg transition-all pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowEmployeePassword(!showEmployeePassword)}
                        disabled={employeeLoading}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 transition"
                      >
                        {showEmployeePassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <Button
                    type="submit"
                    disabled={employeeLoading}
                    className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-semibold py-2 h-auto shadow-lg hover:shadow-xl transition-all"
                  >
                    {employeeLoading ? "Logging in..." : "Login as Employee"}
                  </Button>

                  <p className="text-center text-sm text-gray-600">
                    Don't have an account?{" "}
                    <Link href="/employee/register" className="text-emerald-600 hover:text-emerald-700 font-semibold">
                      Register here
                    </Link>
                  </p>
                </form>
              </TabsContent>

              {/* Manager Login Tab */}
              <TabsContent value="manager" className="mt-6 space-y-6">
                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-4 border border-blue-200">
                  <p className="text-sm text-blue-800">
                    <strong>Demo Credentials:</strong>
                    <br />
                    Username: <code className="bg-white px-2 py-1 rounded text-xs font-mono">managerABC</code>
                    <br />
                    Password: <code className="bg-white px-2 py-1 rounded text-xs font-mono">mana@ABC</code>
                  </p>
                </div>

                <form onSubmit={handleManagerLogin} className="space-y-5">
                  <div className="space-y-2">
                    <Label htmlFor="manager-username" className="text-gray-700 font-semibold">
                      Username
                    </Label>
                    <Input
                      id="manager-username"
                      type="text"
                      placeholder="Enter your username"
                      value={managerUsername}
                      onChange={(e) => setManagerUsername(e.target.value)}
                      disabled={managerLoading}
                      className="border-2 border-blue-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 rounded-lg transition-all"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="manager-password" className="text-gray-700 font-semibold">
                      Password
                    </Label>
                    <div className="relative">
                      <Input
                        id="manager-password"
                        type={showManagerPassword ? "text" : "password"}
                        placeholder="Enter your password"
                        value={managerPassword}
                        onChange={(e) => setManagerPassword(e.target.value)}
                        disabled={managerLoading}
                        className="border-2 border-blue-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 rounded-lg transition-all pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowManagerPassword(!showManagerPassword)}
                        disabled={managerLoading}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 transition"
                      >
                        {showManagerPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <Button
                    type="submit"
                    disabled={managerLoading}
                    className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-semibold py-2 h-auto shadow-lg hover:shadow-xl transition-all"
                  >
                    {managerLoading ? "Logging in..." : "Login as Manager"}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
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

        .animate-blob {
          animation: blob 7s infinite;
        }

        .animation-delay-2000 {
          animation-delay: 2s;
        }

        .animation-delay-4000 {
          animation-delay: 4s;
        }

        .glass-effect {
          background: rgba(255, 255, 255, 0.85);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
        }

        @media (max-width: 768px) {
          .animate-blob {
            animation: blob 10s infinite;
          }
        }
      `}</style>
    </div>
  )
}
