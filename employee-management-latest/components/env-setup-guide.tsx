import Link from "next/link"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"

export function EnvSetupGuide() {
  return (
    <div className="container flex items-center justify-center min-h-screen py-12">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <CardTitle>Environment Setup Required</CardTitle>
          <CardDescription>Missing Supabase configuration</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="p-4 border border-amber-300 bg-amber-50 rounded-md text-amber-800 dark:bg-amber-900/30 dark:text-amber-200 dark:border-amber-800">
            <p className="font-medium">The application requires Supabase environment variables to function properly.</p>

            <h3 className="font-semibold mt-4 mb-2">Follow these steps:</h3>
            <ol className="list-decimal ml-6 space-y-2">
              <li>
                Create a Supabase account at{" "}
                <a
                  href="https://supabase.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 dark:text-blue-400 underline"
                >
                  supabase.com
                </a>
              </li>
              <li>Create a new project</li>
              <li>Go to Project Settings &gt; API to find your project URL and anon key</li>
              <li>
                Create a <code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded">.env.local</code> file in
                your project root with the following variables:
              </li>
            </ol>

            <pre className="bg-gray-100 dark:bg-gray-800 p-3 rounded-md mt-3 overflow-x-auto">
              <code>
                NEXT_PUBLIC_SUPABASE_URL=your_project_url{"\n"}
                NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
              </code>
            </pre>

            <p className="mt-4">After adding these variables, restart your development server.</p>
          </div>
        </CardContent>
        <CardFooter className="flex justify-center">
          <p className="text-sm text-muted-foreground">
            <Link href="/" className="text-primary underline">
              Back to home
            </Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  )
}
