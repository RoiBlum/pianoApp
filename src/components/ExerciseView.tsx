"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { SheetMusic } from "./SheetMusic"
import { notationToABC } from "@/lib/noteParser"
import { Play, Clock, Star, Loader2 } from "lucide-react"

interface Exercise {
  id: string
  title: string
  notation: string
  description: string | null
  difficulty: number
  tags: string
  source: string | null
}

interface ExerciseViewProps {
  exercise: Exercise
}

export function ExerciseView({ exercise }: ExerciseViewProps) {
  const router = useRouter()
  const [showLogForm, setShowLogForm] = useState(false)
  const [logging, setLogging] = useState(false)
  
  // Practice log form state
  const [duration, setDuration] = useState("")
  const [bpm, setBpm] = useState("")
  const [rating, setRating] = useState(0)
  const [notes, setNotes] = useState("")

  const { abc } = notationToABC(exercise.notation, { title: exercise.title })

  const handleLogPractice = async (e: React.FormEvent) => {
    e.preventDefault()
    setLogging(true)

    try {
      const res = await fetch(`/api/exercises/${exercise.id}/practice`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          duration: duration ? parseInt(duration) : null,
          bpm: bpm ? parseInt(bpm) : null,
          rating: rating || null,
          notes: notes || null,
        }),
      })

      if (res.ok) {
        setShowLogForm(false)
        setDuration("")
        setBpm("")
        setRating(0)
        setNotes("")
        router.refresh()
      }
    } finally {
      setLogging(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Sheet music */}
      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-6">
        <SheetMusic abc={abc} />
      </div>

      {/* Info and actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Details */}
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-6 space-y-4">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Details</h2>
          
          {exercise.description && (
            <p className="text-gray-600 dark:text-gray-400">{exercise.description}</p>
          )}

          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500 dark:text-gray-400">Notation:</span>
              <code className="text-gray-900 dark:text-gray-100 font-mono text-xs bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded max-w-[200px] truncate">
                {exercise.notation}
              </code>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500 dark:text-gray-400">Difficulty:</span>
              <span className="text-gray-900 dark:text-gray-100">{exercise.difficulty}/5</span>
            </div>
            {exercise.tags && (
              <div className="flex justify-between items-start">
                <span className="text-gray-500 dark:text-gray-400">Tags:</span>
                <div className="flex gap-1 flex-wrap justify-end">
                  {exercise.tags.split(",").filter(Boolean).map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-0.5 text-xs bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 rounded"
                    >
                      {tag.trim()}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Log practice */}
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Log Practice</h2>
          
          {!showLogForm ? (
            <button
              onClick={() => setShowLogForm(true)}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors"
            >
              <Play className="w-5 h-5" />
              I practiced this!
            </button>
          ) : (
            <form onSubmit={handleLogPractice} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">
                    <Clock className="w-3 h-3 inline mr-1" />
                    Duration (min)
                  </label>
                  <input
                    type="number"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    placeholder="15"
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">
                    BPM
                  </label>
                  <input
                    type="number"
                    value={bpm}
                    onChange={(e) => setBpm(e.target.value)}
                    placeholder="80"
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">
                  <Star className="w-3 h-3 inline mr-1" />
                  How did it go?
                </label>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setRating(n)}
                      className={`text-2xl transition-colors ${
                        n <= rating ? "text-yellow-400" : "text-gray-300 dark:text-gray-600"
                      }`}
                    >
                      ★
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">
                  Notes (optional)
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={2}
                  placeholder="Any observations..."
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-sm"
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowLogForm(false)}
                  className="flex-1 px-3 py-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg text-sm transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={logging}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-3 py-2 bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white rounded-lg text-sm font-medium transition-colors"
                >
                  {logging && <Loader2 className="w-4 h-4 animate-spin" />}
                  Save
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
