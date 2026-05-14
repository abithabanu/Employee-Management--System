"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { isSupabaseConfigured } from "@/lib/supabase"
import { EnvSetupGuide } from "@/components/env-setup-guide"
import { LogIn, UserPlus, BarChart3 } from "lucide-react"

export default function Home() {
  const supabaseConfigured = isSupabaseConfigured()

  if (!supabaseConfigured) {
    return <EnvSetupGuide />
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-500 via-purple-500 to-indigo-600 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-50%] right-[-10%] w-96 h-96 bg-pink-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
        <div className="absolute top-[10%] left-[-5%] w-96 h-96 bg-blue-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute bottom-[-10%] right-[10%] w-96 h-96 bg-cyan-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
        <div className="absolute bottom-[20%] left-[10%] w-96 h-96 bg-orange-400 rounded-full mix-blend-multiply filter blur-3xl opacity-15 animate-blob animation-delay-3000"></div>
      </div>

      {/* Grid pattern overlay */}
      <div className="absolute inset-0 bg-grid-pattern opacity-5 pointer-events-none"></div>

      {/* Main content */}
      <div className="relative z-10 container mx-auto px-4 py-12 md:py-24 flex items-center justify-center min-h-screen">
        <div className="w-full max-w-2xl">
          {/* Header section */}
          <div className="text-center mb-12 md:mb-16 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-4 drop-shadow-lg">
              Employee Management
              <br />
              <span className="bg-gradient-to-r from-cyan-200 via-blue-200 to-pink-200 bg-clip-text text-transparent">
                System
              </span>
            </h1>
            <p className="text-lg md:text-xl text-blue-50 max-w-xl mx-auto drop-shadow-md">
              Efficiently manage your team, track attendance, and handle leave requests all in one place
            </p>
          </div>

          {/* Main card */}
          <Card className="glass-effect border-2 border-white/20 shadow-2xl mb-8 animate-in fade-in slide-in-from-bottom-6 duration-900">
            <CardHeader className="text-center pb-6">
              <CardTitle className="text-3xl md:text-4xl bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent">
                Welcome to Your Portal
              </CardTitle>
              <CardDescription className="text-base md:text-lg text-gray-700 mt-3">
                Choose your role to get started
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-6">
              {/* Employee and Manager Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Employee Card */}
                <div className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl p-6 border-2 border-emerald-200 hover:border-emerald-400 hover:shadow-lg transition-all duration-300 hover:scale-105">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-3 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-lg shadow-md">
                      <UserPlus className="h-6 w-6 text-white" />
                    </div>
                    <h3 className="text-xl font-bold text-emerald-900">Employee</h3>
                  </div>
                  <p className="text-sm text-gray-700 mb-6">
                    Access your dashboard, apply for leave, and manage your tasks
                  </p>
                  <div className="space-y-3">
                    <Button
                      asChild
                      className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-semibold py-2 h-auto shadow-lg hover:shadow-xl transition-all duration-300"
                    >
                      <Link href="/employee/login" className="flex items-center gap-2">
                        <LogIn className="h-4 w-4" />
                        Login
                      </Link>
                    </Button>
                    <Button
                      asChild
                      variant="outline"
                      className="w-full border-2 border-emerald-500 text-emerald-700 hover:bg-emerald-50 font-semibold py-2 h-auto transition-all duration-300 bg-transparent"
                    >
                      <Link href="/employee/register" className="flex items-center gap-2">
                        <UserPlus className="h-4 w-4" />
                        Register
                      </Link>
                    </Button>
                  </div>
                </div>

                {/* Manager Card */}
                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 border-2 border-blue-200 hover:border-blue-400 hover:shadow-lg transition-all duration-300 hover:scale-105">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-3 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-lg shadow-md">
                      <BarChart3 className="h-6 w-6 text-white" />
                    </div>
                    <h3 className="text-xl font-bold text-blue-900">Manager</h3>
                  </div>
                  <p className="text-sm text-gray-700 mb-6">
                    Manage your team, approve leave requests, and track attendance
                  </p>
                  <div className="space-y-3">
                    <Button
                      asChild
                      className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-semibold py-2 h-auto shadow-lg hover:shadow-xl transition-all duration-300"
                    >
                      <Link href="/manager/login" className="flex items-center gap-2">
                        <LogIn className="h-4 w-4" />
                        Login
                      </Link>
                    </Button>
                    <Button
                      asChild
                      variant="outline"
                      className="w-full border-2 border-blue-500 text-blue-700 hover:bg-blue-50 font-semibold py-2 h-auto transition-all duration-300 bg-transparent"
                    >
                      <Link href="/manager/login" className="flex items-center gap-2">
                        <BarChart3 className="h-4 w-4" />
                        Manager Access
                      </Link>
                    </Button>
                  </div>
                </div>
              </div>

              {/* Divider */}
              <div className="relative pt-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t-2 border-gray-200"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-3 bg-white text-gray-600 font-medium">Or use unified portal</span>
                </div>
              </div>

              {/* Unified Login Button */}
              <Button
                asChild
                className="w-full bg-gradient-to-r from-purple-500 via-pink-500 to-red-500 hover:from-purple-600 hover:via-pink-600 hover:to-red-600 text-white font-semibold py-3 h-auto shadow-lg hover:shadow-xl transition-all duration-300 text-base"
              >
                <Link href="/login" className="flex items-center justify-center gap-2">
                  <LogIn className="h-5 w-5" />
                  Go to Unified Login
                </Link>
              </Button>
            </CardContent>
          </Card>

          {/* Feature highlights */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-12 animate-in fade-in slide-in-from-bottom-8 duration-1000">
            <div className="glass-effect border border-white/20 rounded-lg p-4 text-center">
              <p className="text-white font-semibold text-sm md:text-base drop-shadow-md">✨ Modern Interface</p>
            </div>
            <div className="glass-effect border border-white/20 rounded-lg p-4 text-center">
              <p className="text-white font-semibold text-sm md:text-base drop-shadow-md">🔒 Secure & Reliable</p>
            </div>
            <div className="glass-effect border border-white/20 rounded-lg p-4 text-center">
              <p className="text-white font-semibold text-sm md:text-base drop-shadow-md">📱 Fully Responsive</p>
            </div>
          </div>
        </div>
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

        .animation-delay-3000 {
          animation-delay: 3s;
        }

        .animation-delay-4000 {
          animation-delay: 4s;
        }

        .glass-effect {
          background: rgba(255, 255, 255, 0.8);
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
        }

        .bg-grid-pattern {
          background-image: linear-gradient(0deg, transparent 24%, rgba(255, 255, 255, 0.05) 25%, rgba(255, 255, 255, 0.05) 26%, transparent 27%, transparent 74%, rgba(255, 255, 255, 0.05) 75%, rgba(255, 255, 255, 0.05) 76%, transparent 77%, transparent),
            linear-gradient(90deg, transparent 24%, rgba(255, 255, 255, 0.05) 25%, rgba(255, 255, 255, 0.05) 26%, transparent 27%, transparent 74%, rgba(255, 255, 255, 0.05) 75%, rgba(255, 255, 255, 0.05) 76%, transparent 77%, transparent);
          background-size: 50px 50px;
        }

        @media (max-width: 768px) {
          .animate-blob {
            animation: blob 10s infinite;
          }

          .bg-grid-pattern {
            background-size: 40px 40px;
          }
        }
      `}</style>
    </div>
  )
}
