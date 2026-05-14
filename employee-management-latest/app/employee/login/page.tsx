"use client"

import type React from "react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Eye, EyeOff, Mail, Lock, ArrowRight, Home } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { supabase, isSupabaseConfigured } from "@/lib/supabase"

export default function EmployeeLogin() {
  const router = useRouter()
  const { toast } = useToast()
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [debugError, setDebugError] = useState<string | null>(null)
  const [isResendingVerification, setIsResendingVerification] = useState(false)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setIsLoading(true)
    setDebugError(null)

    const trimmedEmail = email.trim()
    const trimmedPassword = password.trim()

    if (!trimmedEmail || !trimmedPassword) {
      toast({
        variant: "destructive",
        title: "Validation Error",
        description: "Please enter both email and password",
      })
      setIsLoading(false)
      return
    }

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password: trimmedPassword,
      })

      if (error) {
        console.error("Login error details:", error)
        throw new Error(`Authentication error: ${error.message}`)
      }

      toast({
        title: "Login successful",
        description: "Welcome back!",
      })

      router.push("/employee/dashboard")
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error occurred"
      console.error("Login error:", error)
      setDebugError(errorMessage)

      let toastMessage = "Invalid email or password"
      if (errorMessage.includes("Email not confirmed")) {
        toastMessage = "Please verify your email address before logging in. Check your inbox for a verification link."
      } else if (errorMessage.includes("Invalid login credentials")) {
        toastMessage = "Invalid email or password. Make sure you've verified your email."
      }

      toast({
        variant: "destructive",
        title: "Login failed",
        description: toastMessage,
      })
    } finally {
      setIsLoading(false)
    }
  }

  async function handleResendVerification() {
    if (!email.trim()) {
      toast({
        variant: "destructive",
        title: "Email required",
        description: "Please enter your email address first",
      })
      return
    }

    setIsResendingVerification(true)

    try {
      const { error } = await supabase.auth.resend({
        type: "signup",
        email: email.trim(),
      })

      if (error) {
        throw new Error(error.message)
      }

      toast({
        title: "Verification email sent",
        description: "Please check your inbox and spam folder",
      })
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error occurred"
      console.error("Resend verification error:", error)

      toast({
        variant: "destructive",
        title: "Failed to resend verification",
        description: errorMessage.includes("rate limit")
          ? "Too many attempts. Please wait a few minutes before trying again."
          : errorMessage,
      })
    } finally {
      setIsResendingVerification(false)
    }
  }

  if (!isSupabaseConfigured()) {
    return (
      <div className="fixed inset-0 -z-10 h-full w-full overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-400 via-cyan-400 to-blue-500 animate-gradient" />
        <div className="absolute top-0 left-0 w-96 h-96 bg-emerald-300 rounded-full mix-blend-multiply filter blur-3xl opacity-40 animate-blob" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-300 rounded-full mix-blend-multiply filter blur-3xl opacity-40 animate-blob animation-delay-2000" />
        <div className="absolute -bottom-8 left-20 w-96 h-96 bg-blue-300 rounded-full mix-blend-multiply filter blur-3xl opacity-40 animate-blob animation-delay-4000" />

        <div className="relative flex items-center justify-center min-h-screen py-12 px-4 sm:px-6 lg:px-8">
          <Card className="w-full max-w-md bg-white/90 backdrop-blur-xl border-2 border-white/30 shadow-2xl">
            <CardHeader className="bg-gradient-to-r from-red-500 via-red-600 to-red-700 text-white rounded-t-lg">
              <CardTitle>Configuration Error</CardTitle>
              <CardDescription className="text-red-100">Supabase is not properly configured</CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="p-4 border-2 border-red-300 bg-red-50 rounded-lg text-red-800 dark:bg-red-900/30 dark:text-red-200 dark:border-red-800">
                <p className="font-semibold">Missing environment variables:</p>
                <ul className="list-disc ml-6 mt-2 space-y-1 text-sm">
                  <li>NEXT_PUBLIC_SUPABASE_URL</li>
                  <li>NEXT_PUBLIC_SUPABASE_ANON_KEY</li>
                </ul>
                <p className="mt-3 text-sm">Please add these to your .env.local file or deployment environment.</p>
              </div>
            </CardContent>
            <CardFooter className="flex justify-center border-t border-gray-200">
              <p className="text-sm text-gray-600">
                <Link href="/" className="text-emerald-600 font-semibold hover:text-emerald-700 underline">
                  Back to home
                </Link>
              </p>
            </CardFooter>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 -z-10 h-full w-full overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-emerald-400 via-cyan-400 to-blue-500 animate-gradient" />
      <div className="absolute top-0 left-0 w-96 h-96 bg-emerald-300 rounded-full mix-blend-multiply filter blur-3xl opacity-40 animate-blob" />
      <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-300 rounded-full mix-blend-multiply filter blur-3xl opacity-40 animate-blob animation-delay-2000" />
      <div className="absolute -bottom-8 left-20 w-96 h-96 bg-blue-300 rounded-full mix-blend-multiply filter blur-3xl opacity-40 animate-blob animation-delay-4000" />
      <div className="absolute inset-0 bg-grid-pattern opacity-10" />

      <div className="relative flex items-center justify-center min-h-screen py-12 px-4 sm:px-6 lg:px-8">
        {/* Back to Home Button */}
        <Link
          href="/"
          className="absolute top-6 left-6 inline-flex items-center gap-2 px-4 py-2 bg-white/20 hover:bg-white/30 text-white font-bold rounded-lg border-2 border-white/40 backdrop-blur-sm transition-all duration-300 hover:scale-105 active:scale-95"
        >
          <Home className="h-5 w-5" />
          <span className="hidden sm:inline">Back to Home</span>
          <span className="sm:hidden">Home</span>
        </Link>

        <Card className="w-full max-w-md md:max-w-lg bg-white/85 backdrop-blur-2xl border-2 border-white/40 shadow-2xl hover:shadow-3xl transition-shadow duration-500">
          <CardHeader className="bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-600 text-white rounded-t-xl">
            <div className="flex items-center justify-center mb-2">
              <div className="p-3 bg-white/20 rounded-full backdrop-blur-sm">
                <Mail className="h-6 w-6" />
              </div>
            </div>
            <CardTitle className="text-center text-2xl font-bold">Employee Portal</CardTitle>
            <CardDescription className="text-center text-emerald-50">
              Welcome back! Log in to access your dashboard
            </CardDescription>
          </CardHeader>

          <CardContent className="pt-8 pb-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-gray-700 font-semibold text-sm md:text-base">
                  Email Address
                </Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-emerald-400 pointer-events-none" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="you@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={isLoading}
                    required
                    className="pl-10 h-11 md:h-12 border-2 border-emerald-200 bg-emerald-50/50 text-gray-800 placeholder:text-gray-400 focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-200 focus:outline-none transition-all duration-300 rounded-lg font-medium"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-gray-700 font-semibold text-sm md:text-base">
                  Password
                </Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-emerald-400 pointer-events-none" />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={isLoading}
                    required
                    className="pl-10 pr-12 h-11 md:h-12 border-2 border-emerald-200 bg-emerald-50/50 text-gray-800 placeholder:text-gray-400 focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-200 focus:outline-none transition-all duration-300 rounded-lg font-medium"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute right-1 top-1/2 transform -translate-y-1/2 h-9 w-9 text-gray-500 hover:text-emerald-600 hover:bg-emerald-100 transition-all duration-200"
                    onClick={() => setShowPassword(!showPassword)}
                    disabled={isLoading}
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </Button>
                </div>
              </div>

              {debugError && (
                <div className="p-4 border-2 border-red-300 bg-red-50/90 rounded-lg text-red-800 dark:bg-red-900/30 dark:text-red-200 dark:border-red-800 animate-pulse-gentle">
                  <p className="font-bold text-sm">Error:</p>
                  <p className="font-mono text-xs mt-2 break-words">{debugError}</p>
                </div>
              )}

              <Button
                type="submit"
                className="w-full h-12 md:h-13 bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-600 hover:from-emerald-600 hover:via-teal-600 hover:to-cyan-700 text-white font-bold text-lg shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:scale-105 active:scale-95 rounded-lg flex items-center justify-center gap-2 border-2 border-emerald-400/30"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <span className="animate-spin">⏳</span>
                    Logging in...
                  </>
                ) : (
                  <>
                    Login
                    <ArrowRight className="h-5 w-5" />
                  </>
                )}
              </Button>

              <div className="text-center pt-2">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={handleResendVerification}
                  disabled={isResendingVerification || isLoading}
                  className="text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 font-semibold text-sm transition-all duration-200"
                >
                  {isResendingVerification ? "Sending..." : "Resend verification email"}
                </Button>
              </div>
            </form>
          </CardContent>

          <CardFooter className="flex justify-center border-t-2 border-emerald-100 bg-gradient-to-r from-emerald-50 to-cyan-50 rounded-b-xl">
            <p className="text-sm text-gray-700">
              Don't have an account?{" "}
              <Link
                href="/employee/register"
                className="text-emerald-600 font-bold hover:text-emerald-700 hover:underline transition-colors duration-200"
              >
                Register Now
              </Link>
            </p>
          </CardFooter>
        </Card>

        <div className="absolute bottom-4 left-0 right-0 text-center">
          <p className="text-white/70 text-xs md:text-sm font-medium backdrop-blur-sm">
            Secure Employee Management System
          </p>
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

        @keyframes gradient-shift {
          0%,
          100% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
        }

        @keyframes pulse-gentle {
          0%,
          100% {
            opacity: 1;
          }
          50% {
            opacity: 0.8;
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

        .animate-pulse-gentle {
          animation: pulse-gentle 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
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
          background-size: 40px 40px;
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
      `}</style>
    </div>
  )
}
