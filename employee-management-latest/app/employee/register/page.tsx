"use client"

import type React from "react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Eye, EyeOff, CheckCircle2, ArrowRight, Home } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/hooks/use-toast"
import { supabase, isSupabaseConfigured } from "@/lib/supabase"

export default function EmployeeRegister() {
  const router = useRouter()
  const { toast } = useToast()
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [registrationSuccess, setRegistrationSuccess] = useState(false)
  const [isRateLimited, setIsRateLimited] = useState(false)

  const [formData, setFormData] = useState({
    employee_id: "",
    name: "",
    mobile: "",
    dob: "",
    address: "",
    joining_date: "",
    salary: "",
    password: "",
    confirm_password: "",
  })

  const [errors, setErrors] = useState<Record<string, string>>({})

  function validateForm(): boolean {
    const newErrors: Record<string, string> = {}

    if (!formData.employee_id.trim()) {
      newErrors.employee_id = "Email is required"
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.employee_id)) {
      newErrors.employee_id = "Please enter a valid email"
    }

    if (!formData.name.trim()) {
      newErrors.name = "Name is required"
    } else if (formData.name.length < 2) {
      newErrors.name = "Name must be at least 2 characters"
    }

    if (!formData.mobile.trim()) {
      newErrors.mobile = "Mobile number is required"
    } else if (formData.mobile.length < 10) {
      newErrors.mobile = "Mobile must be at least 10 digits"
    }

    if (!formData.dob) {
      newErrors.dob = "Date of birth is required"
    }

    if (!formData.joining_date) {
      newErrors.joining_date = "Joining date is required"
    }

    if (!formData.address.trim()) {
      newErrors.address = "Address is required"
    } else if (formData.address.length < 5) {
      newErrors.address = "Address must be at least 5 characters"
    }

    if (!formData.salary) {
      newErrors.salary = "Salary is required"
    } else if (isNaN(Number(formData.salary)) || Number(formData.salary) <= 0) {
      newErrors.salary = "Salary must be a positive number"
    }

    if (!formData.password) {
      newErrors.password = "Password is required"
    } else if (formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters"
    }

    if (!formData.confirm_password) {
      newErrors.confirm_password = "Please confirm your password"
    } else if (formData.password !== formData.confirm_password) {
      newErrors.confirm_password = "Passwords don't match"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setIsLoading(true)

    if (!validateForm()) {
      setIsLoading(false)
      return
    }

    try {
      const { data: existingEmployee } = await supabase
        .from("employees")
        .select("employee_id")
        .eq("employee_id", formData.employee_id)
        .maybeSingle()

      if (existingEmployee) {
        toast({
          variant: "destructive",
          title: "Registration failed",
          description: "Employee ID already exists",
        })
        setIsLoading(false)
        return
      }

      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: formData.employee_id,
        password: formData.password,
        options: {
          data: {
            employee_id: formData.employee_id,
            name: formData.name,
          },
        },
      })

      if (authError) {
        console.error("Auth error details:", authError)

        if (authError.message.includes("rate limit") || authError.message.includes("too many requests")) {
          setIsRateLimited(true)
          throw new Error(`Please wait before trying again. Too many registration attempts.`)
        }

        throw new Error(`Authentication error: ${authError.message}`)
      }

      if (!authData.user) {
        throw new Error("User creation failed: No user returned from auth")
      }

      const { error: insertError } = await supabase.from("employees").insert({
        employee_id: formData.employee_id,
        name: formData.name,
        mobile: formData.mobile,
        dob: formData.dob,
        address: formData.address,
        joining_date: formData.joining_date,
        salary: Number(formData.salary),
        user_id: authData.user.id,
      })

      if (insertError) {
        console.error("Insert error details:", insertError)
        throw new Error(`Database insert error: ${insertError.message}`)
      }

      setRegistrationSuccess(true)

      toast({
        title: "Registration successful",
        description: "You can now login with your email and password",
      })
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error occurred"
      console.error("Registration error:", error)

      toast({
        variant: "destructive",
        title: "Registration failed",
        description: errorMessage,
      })
    } finally {
      setIsLoading(false)
    }
  }

  if (!isSupabaseConfigured()) {
    return (
      <div className="fixed inset-0 -z-10 h-full w-full overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-rose-400 via-pink-400 to-fuchsia-500 animate-gradient" />
        <div className="absolute top-0 left-0 w-96 h-96 bg-rose-300 rounded-full mix-blend-multiply filter blur-3xl opacity-40 animate-blob" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-pink-300 rounded-full mix-blend-multiply filter blur-3xl opacity-40 animate-blob animation-delay-2000" />
        <div className="absolute -bottom-8 left-20 w-96 h-96 bg-fuchsia-300 rounded-full mix-blend-multiply filter blur-3xl opacity-40 animate-blob animation-delay-4000" />

        <div className="relative flex items-center justify-center min-h-screen py-12 px-4">
          <Card className="w-full max-w-md bg-white/90 backdrop-blur-xl border-2 border-white/30 shadow-2xl">
            <CardHeader className="bg-gradient-to-r from-red-500 to-pink-600 text-white rounded-t-lg">
              <CardTitle>Configuration Error</CardTitle>
              <CardDescription className="text-red-100">Supabase is not properly configured</CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="p-4 border-2 border-red-300 bg-red-50 rounded-lg text-red-800">
                <p className="font-semibold">Missing environment variables:</p>
                <ul className="list-disc ml-6 mt-2 space-y-1 text-sm">
                  <li>NEXT_PUBLIC_SUPABASE_URL</li>
                  <li>NEXT_PUBLIC_SUPABASE_ANON_KEY</li>
                </ul>
              </div>
            </CardContent>
            <CardFooter className="flex justify-center border-t">
              <Link href="/" className="text-pink-600 font-semibold hover:underline">
                Back to home
              </Link>
            </CardFooter>
          </Card>
        </div>
      </div>
    )
  }

  if (registrationSuccess) {
    return (
      <div className="fixed inset-0 -z-10 h-full w-full overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-green-400 via-emerald-400 to-teal-500 animate-gradient" />
        <div className="absolute top-0 left-0 w-96 h-96 bg-green-300 rounded-full mix-blend-multiply filter blur-3xl opacity-40 animate-blob" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-300 rounded-full mix-blend-multiply filter blur-3xl opacity-40 animate-blob animation-delay-2000" />
        <div className="absolute -bottom-8 right-20 w-96 h-96 bg-teal-300 rounded-full mix-blend-multiply filter blur-3xl opacity-40 animate-blob animation-delay-4000" />

        <div className="relative flex items-center justify-center min-h-screen py-12 px-4">
          <Card className="w-full max-w-md bg-white/90 backdrop-blur-xl border-2 border-white/40 shadow-2xl">
            <CardHeader className="bg-gradient-to-r from-green-500 via-emerald-500 to-teal-600 text-white rounded-t-xl">
              <CardTitle className="flex items-center justify-center gap-2 text-green-50">
                <CheckCircle2 className="h-6 w-6" />
                Registration Successful
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-8 text-center">
              <p className="text-gray-700 mb-6">
                Your employee account has been created successfully. A verification email has been sent to your email
                address.
              </p>
              <div className="p-4 border-2 border-green-200 bg-green-50 rounded-lg text-green-800 mb-6">
                <p className="font-bold text-sm">Email: {formData.employee_id}</p>
                <p className="text-xs mt-2">Please verify your email before logging in.</p>
              </div>
              <Button
                asChild
                className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-bold"
              >
                <Link href="/employee/login" className="flex items-center justify-center gap-2">
                  Go to Login
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 -z-10 h-full w-full overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-rose-400 via-pink-400 to-fuchsia-500 animate-gradient" />
      <div className="absolute top-0 left-0 w-96 h-96 bg-rose-300 rounded-full mix-blend-multiply filter blur-3xl opacity-40 animate-blob" />
      <div className="absolute top-0 right-0 w-96 h-96 bg-pink-300 rounded-full mix-blend-multiply filter blur-3xl opacity-40 animate-blob animation-delay-2000" />
      <div className="absolute -bottom-8 left-20 w-96 h-96 bg-fuchsia-300 rounded-full mix-blend-multiply filter blur-3xl opacity-40 animate-blob animation-delay-4000" />
      <div className="absolute inset-0 bg-grid-pattern opacity-10" />

      <div className="relative flex items-center justify-center min-h-screen py-8 px-4 sm:px-6 lg:px-8 overflow-y-auto">
        {/* Back to Home Button */}
        <Link
          href="/"
          className="fixed top-6 left-6 z-50 inline-flex items-center gap-2 px-4 py-2 bg-white/20 hover:bg-white/30 text-white font-bold rounded-lg border-2 border-white/40 backdrop-blur-sm transition-all duration-300 hover:scale-105 active:scale-95"
        >
          <Home className="h-5 w-5" />
          <span className="hidden sm:inline">Back to Home</span>
          <span className="sm:hidden">Home</span>
        </Link>

        <Card className="w-full max-w-2xl bg-white/85 backdrop-blur-2xl border-2 border-white/40 shadow-2xl hover:shadow-3xl transition-shadow duration-500 my-16">
          <CardHeader className="bg-gradient-to-r from-rose-500 via-pink-500 to-fuchsia-600 text-white rounded-t-xl pb-6 sticky top-0 z-10">
            <CardTitle className="text-center text-3xl font-bold">Employee Registration</CardTitle>
            <CardDescription className="text-center text-pink-50 mt-2">
              Join our team - Create your account today
            </CardDescription>
          </CardHeader>

          <CardContent className="pt-8 pb-6 overflow-y-auto max-h-[calc(100vh-200px)]">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {/* Email */}
                <div className="space-y-2">
                  <Label className="text-gray-700 font-semibold text-sm">Email Address</Label>
                  <Input
                    type="email"
                    placeholder="Enter your email"
                    value={formData.employee_id}
                    onChange={(e) => {
                      setFormData({ ...formData, employee_id: e.target.value })
                      if (errors.employee_id) setErrors({ ...errors, employee_id: "" })
                    }}
                    disabled={isLoading}
                    className="border-2 border-rose-200 bg-rose-50/50 text-gray-800 placeholder:text-gray-400 focus:border-rose-500 focus:bg-white focus:ring-2 focus:ring-rose-200 transition-all duration-300 rounded-lg h-11"
                  />
                  {errors.employee_id && <p className="text-red-600 text-xs font-semibold">{errors.employee_id}</p>}
                </div>

                {/* Name */}
                <div className="space-y-2">
                  <Label className="text-gray-700 font-semibold text-sm">Full Name</Label>
                  <Input
                    type="text"
                    placeholder="Enter your full name"
                    value={formData.name}
                    onChange={(e) => {
                      setFormData({ ...formData, name: e.target.value })
                      if (errors.name) setErrors({ ...errors, name: "" })
                    }}
                    disabled={isLoading}
                    className="border-2 border-pink-200 bg-pink-50/50 text-gray-800 placeholder:text-gray-400 focus:border-pink-500 focus:bg-white focus:ring-2 focus:ring-pink-200 transition-all duration-300 rounded-lg h-11"
                  />
                  {errors.name && <p className="text-red-600 text-xs font-semibold">{errors.name}</p>}
                </div>

                {/* Mobile */}
                <div className="space-y-2">
                  <Label className="text-gray-700 font-semibold text-sm">Mobile Number</Label>
                  <Input
                    type="tel"
                    placeholder="Enter mobile number"
                    value={formData.mobile}
                    onChange={(e) => {
                      setFormData({ ...formData, mobile: e.target.value })
                      if (errors.mobile) setErrors({ ...errors, mobile: "" })
                    }}
                    disabled={isLoading}
                    className="border-2 border-fuchsia-200 bg-fuchsia-50/50 text-gray-800 placeholder:text-gray-400 focus:border-fuchsia-500 focus:bg-white focus:ring-2 focus:ring-fuchsia-200 transition-all duration-300 rounded-lg h-11"
                  />
                  {errors.mobile && <p className="text-red-600 text-xs font-semibold">{errors.mobile}</p>}
                </div>

                {/* DOB */}
                <div className="space-y-2">
                  <Label className="text-gray-700 font-semibold text-sm">Date of Birth</Label>
                  <Input
                    type="date"
                    value={formData.dob}
                    onChange={(e) => {
                      setFormData({ ...formData, dob: e.target.value })
                      if (errors.dob) setErrors({ ...errors, dob: "" })
                    }}
                    disabled={isLoading}
                    className="border-2 border-rose-200 bg-rose-50/50 text-gray-800 focus:border-rose-500 focus:bg-white focus:ring-2 focus:ring-rose-200 transition-all duration-300 rounded-lg h-11"
                  />
                  {errors.dob && <p className="text-red-600 text-xs font-semibold">{errors.dob}</p>}
                </div>

                {/* Joining Date */}
                <div className="space-y-2">
                  <Label className="text-gray-700 font-semibold text-sm">Date of Joining</Label>
                  <Input
                    type="date"
                    value={formData.joining_date}
                    onChange={(e) => {
                      setFormData({ ...formData, joining_date: e.target.value })
                      if (errors.joining_date) setErrors({ ...errors, joining_date: "" })
                    }}
                    disabled={isLoading}
                    className="border-2 border-pink-200 bg-pink-50/50 text-gray-800 focus:border-pink-500 focus:bg-white focus:ring-2 focus:ring-pink-200 transition-all duration-300 rounded-lg h-11"
                  />
                  {errors.joining_date && <p className="text-red-600 text-xs font-semibold">{errors.joining_date}</p>}
                </div>

                {/* Salary */}
                <div className="space-y-2">
                  <Label className="text-gray-700 font-semibold text-sm">Salary</Label>
                  <Input
                    type="number"
                    placeholder="Enter salary"
                    value={formData.salary}
                    onChange={(e) => {
                      setFormData({ ...formData, salary: e.target.value })
                      if (errors.salary) setErrors({ ...errors, salary: "" })
                    }}
                    disabled={isLoading}
                    className="border-2 border-fuchsia-200 bg-fuchsia-50/50 text-gray-800 placeholder:text-gray-400 focus:border-fuchsia-500 focus:bg-white focus:ring-2 focus:ring-fuchsia-200 transition-all duration-300 rounded-lg h-11"
                  />
                  {errors.salary && <p className="text-red-600 text-xs font-semibold">{errors.salary}</p>}
                </div>
              </div>

              {/* Address */}
              <div className="space-y-2">
                <Label className="text-gray-700 font-semibold text-sm">Address</Label>
                <Textarea
                  placeholder="Enter your address"
                  value={formData.address}
                  onChange={(e) => {
                    setFormData({ ...formData, address: e.target.value })
                    if (errors.address) setErrors({ ...errors, address: "" })
                  }}
                  disabled={isLoading}
                  rows={3}
                  className="border-2 border-rose-200 bg-rose-50/50 text-gray-800 placeholder:text-gray-400 focus:border-rose-500 focus:bg-white focus:ring-2 focus:ring-rose-200 transition-all duration-300 rounded-lg p-3 font-medium resize-none"
                />
                {errors.address && <p className="text-red-600 text-xs font-semibold">{errors.address}</p>}
              </div>

              {/* Password Fields - NOW VISIBLE */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label className="text-gray-700 font-semibold text-sm">Password</Label>
                  <div className="relative">
                    <Input
                      type={showPassword ? "text" : "password"}
                      placeholder="Create password (min 6 chars)"
                      value={formData.password}
                      onChange={(e) => {
                        setFormData({ ...formData, password: e.target.value })
                        if (errors.password) setErrors({ ...errors, password: "" })
                      }}
                      disabled={isLoading}
                      className="pr-12 border-2 border-pink-200 bg-pink-50/50 text-gray-800 placeholder:text-gray-400 focus:border-pink-500 focus:bg-white focus:ring-2 focus:ring-pink-200 transition-all duration-300 rounded-lg h-11"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute right-1 top-1/2 transform -translate-y-1/2 h-9 w-9 text-gray-500 hover:text-pink-600"
                      onClick={() => setShowPassword(!showPassword)}
                      disabled={isLoading}
                    >
                      {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </Button>
                  </div>
                  {errors.password && <p className="text-red-600 text-xs font-semibold">{errors.password}</p>}
                </div>

                <div className="space-y-2">
                  <Label className="text-gray-700 font-semibold text-sm">Confirm Password</Label>
                  <div className="relative">
                    <Input
                      type={showConfirmPassword ? "text" : "password"}
                      placeholder="Confirm password"
                      value={formData.confirm_password}
                      onChange={(e) => {
                        setFormData({ ...formData, confirm_password: e.target.value })
                        if (errors.confirm_password) setErrors({ ...errors, confirm_password: "" })
                      }}
                      disabled={isLoading}
                      className="pr-12 border-2 border-fuchsia-200 bg-fuchsia-50/50 text-gray-800 placeholder:text-gray-400 focus:border-fuchsia-500 focus:bg-white focus:ring-2 focus:ring-fuchsia-200 transition-all duration-300 rounded-lg h-11"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute right-1 top-1/2 transform -translate-y-1/2 h-9 w-9 text-gray-500 hover:text-fuchsia-600"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      disabled={isLoading}
                    >
                      {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </Button>
                  </div>
                  {errors.confirm_password && (
                    <p className="text-red-600 text-xs font-semibold">{errors.confirm_password}</p>
                  )}
                </div>
              </div>

              {isRateLimited && (
                <div className="p-4 border-2 border-amber-300 bg-amber-50 rounded-lg text-amber-800 text-sm font-semibold">
                  <p>Rate limit reached. Please wait a few minutes before trying again.</p>
                </div>
              )}

              {/* Submit Button */}
              <Button
                type="submit"
                className="w-full h-12 bg-gradient-to-r from-rose-500 via-pink-500 to-fuchsia-600 hover:from-rose-600 hover:via-pink-600 hover:to-fuchsia-700 text-white font-bold text-lg shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:scale-105 active:scale-95 rounded-lg flex items-center justify-center gap-2 border-2 border-rose-400/30"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <span className="animate-spin">⏳</span>
                    Registering...
                  </>
                ) : (
                  <>
                    Create Account
                    <ArrowRight className="h-5 w-5" />
                  </>
                )}
              </Button>
            </form>
          </CardContent>

          <CardFooter className="flex justify-center border-t-2 border-rose-100 bg-gradient-to-r from-rose-50 to-pink-50 rounded-b-xl sticky bottom-0">
            <p className="text-sm text-gray-700">
              Already have an account?{" "}
              <Link href="/employee/login" className="text-rose-600 font-bold hover:text-rose-700 hover:underline">
                Login Now
              </Link>
            </p>
          </CardFooter>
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
