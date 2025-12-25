import Link from "next/link"
import { getSession } from "@/lib/session"
import { db } from "@/lib/db"
import { Plus, Music, Calendar, TrendingUp } from "lucide-react"

export default async function DashboardPage() {
  const session = await getSession()
  
  if (!session) return null

  // Get recent exercises
  const recentExercises = await db.exercise.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    take: 5,
  })

  // Get recent practice sessions
  const recentSessions = await db.practiceSession.findMany({
    where: { userId: session.user.id },
    orderBy: { practicedAt: "desc" },
    take: 5,
    include: { exercise: true },
  })

  // Stats
  const totalExercises = await db.exercise.count({
    where: { userId: session.user.id },
  })

  const totalSessions = await db.practiceSession.count({
    where: { userId: session.user.id },
  })

  const thisWeekSessions = await db.practiceSession.count({
    where: {
      userId: session.user.id,
      practicedAt: {
        gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      },
    },
  })

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Welcome back, {session.user.name}!
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">
          Continue your piano journey
        </p>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-gray-900 rounded-xl p-5 border border-gray-200 dark:border-gray-800">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
              <Music className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{totalExercises}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Total Exercises</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-900 rounded-xl p-5 border border-gray-200 dark:border-gray-800">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
              <Calendar className="w-5 h-5 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{totalSessions}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Practice Sessions</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-900 rounded-xl p-5 border border-gray-200 dark:border-gray-800">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
              <TrendingUp className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{thisWeekSessions}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">This Week</p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick actions */}
      <div className="flex gap-3">
        <Link
          href="/exercises/new"
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Exercise
        </Link>
      </div>

      {/* Recent exercises */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Recent Exercises</h2>
          <Link href="/exercises" className="text-sm text-blue-600 dark:text-blue-400 hover:underline">
            View all
          </Link>
        </div>
        
        {recentExercises.length === 0 ? (
          <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-8 text-center">
            <Music className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
            <p className="text-gray-500 dark:text-gray-400 mb-4">No exercises yet</p>
            <Link
              href="/exercises/new"
              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
            >
              <Plus className="w-4 h-4" />
              Create your first exercise
            </Link>
          </div>
        ) : (
          <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 divide-y divide-gray-200 dark:divide-gray-800">
            {recentExercises.map((exercise) => (
              <Link
                key={exercise.id}
                href={`/exercises/${exercise.id}`}
                className="block p-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-medium text-gray-900 dark:text-white">{exercise.title}</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 font-mono truncate max-w-md">
                      {exercise.notation}
                    </p>
                  </div>
                  <div className="text-xs text-gray-400">
                    {new Date(exercise.createdAt).toLocaleDateString()}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Recent practice sessions */}
      {recentSessions.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Recent Practice</h2>
          <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 divide-y divide-gray-200 dark:divide-gray-800">
            {recentSessions.map((session) => (
              <div key={session.id} className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-medium text-gray-900 dark:text-white">
                      {session.exercise?.title || "General Practice"}
                    </h3>
                    {session.notes && (
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{session.notes}</p>
                    )}
                  </div>
                  <div className="text-right">
                    {session.duration && (
                      <p className="text-sm font-medium text-gray-900 dark:text-white">{session.duration} min</p>
                    )}
                    <p className="text-xs text-gray-400">
                      {new Date(session.practicedAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
