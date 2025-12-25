import { redirect } from "next/navigation"
import Link from "next/link"
import { getSession } from "@/lib/session"
import { Music, ArrowRight, FileMusic, History, Camera } from "lucide-react"

export default async function HomePage() {
  const session = await getSession()
  
  if (session) {
    redirect("/dashboard")
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white dark:from-gray-900 dark:to-gray-950">
      {/* Header */}
      <header className="max-w-6xl mx-auto px-4 py-6 flex items-center justify-between">
        <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400">
          <Music className="w-8 h-8" />
          <span className="font-bold text-xl">Piano Practice</span>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
          >
            Sign in
          </Link>
          <Link
            href="/register"
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
          >
            Get started
          </Link>
        </div>
      </header>

      {/* Hero */}
      <main className="max-w-6xl mx-auto px-4 py-20">
        <div className="text-center max-w-3xl mx-auto">
          <h1 className="text-5xl font-bold text-gray-900 dark:text-white mb-6">
            Your personal piano practice companion
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-400 mb-8">
            Create sheet music from simple notation, track your practice sessions, 
            and monitor your progress over time.
          </p>
          <Link
            href="/register"
            className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white text-lg rounded-xl font-medium transition-colors"
          >
            Start practicing
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-8 mt-24">
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-8 border border-gray-200 dark:border-gray-800">
            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center mb-4">
              <FileMusic className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              Text to Sheet Music
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              Type simple notation like "RH: C4q E4q G4q" and instantly see it rendered as proper sheet music.
            </p>
          </div>

          <div className="bg-white dark:bg-gray-900 rounded-2xl p-8 border border-gray-200 dark:border-gray-800">
            <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-xl flex items-center justify-center mb-4">
              <History className="w-6 h-6 text-green-600 dark:text-green-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              Practice History
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              Log your practice sessions, track your progress, and see how you're improving over time.
            </p>
          </div>

          <div className="bg-white dark:bg-gray-900 rounded-2xl p-8 border border-gray-200 dark:border-gray-800">
            <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-xl flex items-center justify-center mb-4">
              <Camera className="w-6 h-6 text-purple-600 dark:text-purple-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              Image Recognition
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              <span className="text-sm text-purple-600 dark:text-purple-400">(Coming soon)</span> Take a photo of sheet music and convert it to editable notation.
            </p>
          </div>
        </div>

        {/* Example */}
        <div className="mt-24 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-8">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 text-center">
            Simple notation, beautiful results
          </h2>
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">You type:</p>
              <code className="block bg-gray-100 dark:bg-gray-800 p-4 rounded-lg font-mono text-sm text-gray-900 dark:text-gray-100">
                RH: C4q E4q G4q C5q | G4h E4h<br />
                LH: C3w | G2w
              </code>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">You get:</p>
              <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg text-center">
                <span className="text-4xl">🎼</span>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                  Rendered sheet music with treble &amp; bass clef
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-6xl mx-auto px-4 py-8 mt-12 border-t border-gray-200 dark:border-gray-800">
        <p className="text-center text-gray-500 dark:text-gray-400 text-sm">
          Built for piano learners, by piano learners
        </p>
      </footer>
    </div>
  )
}
