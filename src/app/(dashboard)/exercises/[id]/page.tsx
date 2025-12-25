import { notFound } from "next/navigation"
import Link from "next/link"
import { getSession } from "@/lib/session"
import { db } from "@/lib/db"
import { ExerciseView } from "@/components/ExerciseView"
import { ArrowLeft, Edit } from "lucide-react"

export default async function ExerciseDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const session = await getSession()
  if (!session) return null

  const { id } = await params

  const exercise = await db.exercise.findUnique({
    where: { id, userId: session.user.id },
    include: {
      practiceSessions: {
        orderBy: { practicedAt: "desc" },
        take: 10,
      },
    },
  })

  if (!exercise) {
    notFound()
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link
            href="/exercises"
            className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{exercise.title}</h1>
            {exercise.source && (
              <p className="text-sm text-gray-500 dark:text-gray-400">Source: {exercise.source}</p>
            )}
          </div>
        </div>
        <Link
          href={`/exercises/${exercise.id}/edit`}
          className="inline-flex items-center gap-2 px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
        >
          <Edit className="w-4 h-4" />
          Edit
        </Link>
      </div>

      {/* Exercise view component */}
      <ExerciseView exercise={exercise} />

      {/* Practice history */}
      {exercise.practiceSessions.length > 0 && (
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Practice History</h2>
          <div className="space-y-3">
            {exercise.practiceSessions.map((session) => (
              <div
                key={session.id}
                className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-gray-800 last:border-0"
              >
                <div>
                  <p className="text-sm text-gray-900 dark:text-white">
                    {new Date(session.practicedAt).toLocaleDateString("en-US", {
                      weekday: "long",
                      month: "short",
                      day: "numeric",
                    })}
                  </p>
                  {session.notes && (
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{session.notes}</p>
                  )}
                </div>
                <div className="text-right text-sm">
                  {session.duration && (
                    <p className="text-gray-900 dark:text-white">{session.duration} min</p>
                  )}
                  {session.bpm && (
                    <p className="text-gray-500 dark:text-gray-400">{session.bpm} BPM</p>
                  )}
                  {session.rating && (
                    <p className="text-yellow-500">{"★".repeat(session.rating)}{"☆".repeat(5 - session.rating)}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
