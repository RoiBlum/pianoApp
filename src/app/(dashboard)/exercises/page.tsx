import Link from "next/link"
import { getSession } from "@/lib/session"
import { db } from "@/lib/db"
import { Plus, Music, Search } from "lucide-react"

export default async function ExercisesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; tag?: string }>
}) {
  const session = await getSession()
  if (!session) return null

  const params = await searchParams
  const search = params.q
  const tag = params.tag

  const exercises = await db.exercise.findMany({
    where: {
      userId: session.user.id,
      ...(search && {
        OR: [
          { title: { contains: search } },
          { notation: { contains: search } },
          { description: { contains: search } },
        ],
      }),
      ...(tag && { tags: { contains: tag } }),
    },
    orderBy: { createdAt: "desc" },
  })

  // Get unique tags
  const allExercises = await db.exercise.findMany({
    where: { userId: session.user.id },
    select: { tags: true },
  })
  const allTags = [...new Set(allExercises.flatMap(e => e.tags.split(",").filter(Boolean)))]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Exercises</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            {exercises.length} exercise{exercises.length !== 1 ? "s" : ""}
          </p>
        </div>
        <Link
          href="/exercises/new"
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Exercise
        </Link>
      </div>

      {/* Search and filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <form className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="search"
              name="q"
              defaultValue={search}
              placeholder="Search exercises..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </form>
        
        {allTags.length > 0 && (
          <div className="flex gap-2 flex-wrap">
            {tag && (
              <Link
                href="/exercises"
                className="px-3 py-1.5 text-sm bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-full hover:bg-gray-300 dark:hover:bg-gray-600"
              >
                Clear filter
              </Link>
            )}
            {allTags.slice(0, 5).map((t) => (
              <Link
                key={t}
                href={`/exercises?tag=${encodeURIComponent(t)}`}
                className={`px-3 py-1.5 text-sm rounded-full transition-colors ${
                  tag === t
                    ? "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300"
                    : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700"
                }`}
              >
                {t}
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Exercise list */}
      {exercises.length === 0 ? (
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-12 text-center">
          <Music className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            {search || tag ? "No exercises found" : "No exercises yet"}
          </h3>
          <p className="text-gray-500 dark:text-gray-400 mb-6 max-w-md mx-auto">
            {search || tag
              ? "Try adjusting your search or filters"
              : "Create your first exercise to start building your practice library"}
          </p>
          {!search && !tag && (
            <Link
              href="/exercises/new"
              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
            >
              <Plus className="w-4 h-4" />
              Create Exercise
            </Link>
          )}
        </div>
      ) : (
        <div className="grid gap-4">
          {exercises.map((exercise) => (
            <Link
              key={exercise.id}
              href={`/exercises/${exercise.id}`}
              className="block bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-5 hover:border-blue-300 dark:hover:border-blue-700 transition-colors"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-gray-900 dark:text-white">{exercise.title}</h3>
                  {exercise.description && (
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 line-clamp-2">
                      {exercise.description}
                    </p>
                  )}
                  <p className="text-sm text-gray-500 dark:text-gray-500 font-mono mt-2 truncate">
                    {exercise.notation}
                  </p>
                  {exercise.tags && (
                    <div className="flex gap-2 mt-3">
                      {exercise.tags.split(",").filter(Boolean).map((t) => (
                        <span
                          key={t}
                          className="px-2 py-0.5 text-xs bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 rounded"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <div className="text-right text-sm text-gray-400 shrink-0">
                  <div>Difficulty: {exercise.difficulty}/5</div>
                  <div>{new Date(exercise.createdAt).toLocaleDateString()}</div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
