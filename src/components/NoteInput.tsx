"use client"

import { useState, useCallback, useEffect } from "react"
import { notationToABC, getNotationHelp } from "@/lib/noteParser"
import { SheetMusic } from "./SheetMusic"
import { HelpCircle, X } from "lucide-react"

interface NoteInputProps {
  initialValue?: string
  title?: string
  tempo?: number
  onNotationChange?: (notation: string) => void
  onTitleChange?: (title: string) => void
  onTempoChange?: (tempo: number) => void
}

export function NoteInput({
  initialValue = "",
  title: initialTitle = "Exercise",
  tempo: initialTempo = 100,
  onNotationChange,
  onTitleChange,
  onTempoChange,
}: NoteInputProps) {
  const [notation, setNotation] = useState(initialValue)
  const [title, setTitle] = useState(initialTitle)
  const [tempo, setTempo] = useState(initialTempo)
  const [showHelp, setShowHelp] = useState(false)
  const [errors, setErrors] = useState<string[]>([])

  // Sync with external prop changes (for edit mode)
  useEffect(() => {
    setNotation(initialValue)
  }, [initialValue])

  useEffect(() => {
    setTitle(initialTitle)
  }, [initialTitle])

  useEffect(() => {
    setTempo(initialTempo)
  }, [initialTempo])

  const { abc } = notationToABC(notation, { title, tempo })

  const handleNotationChange = useCallback((value: string) => {
    setNotation(value)
    const result = notationToABC(value, { title, tempo })
    setErrors(result.errors)
    onNotationChange?.(value)
  }, [title, tempo, onNotationChange])

  const handleTitleChange = useCallback((value: string) => {
    setTitle(value)
    onTitleChange?.(value)
  }, [onTitleChange])

  const handleTempoChange = useCallback((value: number) => {
    setTempo(value)
    onTempoChange?.(value)
  }, [onTempoChange])

  return (
    <div className="space-y-4">
      {/* Title and Tempo inputs */}
      <div className="flex gap-4">
        <div className="flex-1">
          <label htmlFor="title" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Title
          </label>
          <input
            id="title"
            type="text"
            value={title}
            onChange={(e) => handleTitleChange(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Exercise title"
          />
        </div>
        <div className="w-32">
          <label htmlFor="tempo" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Tempo (BPM)
          </label>
          <input
            id="tempo"
            type="number"
            value={tempo}
            onChange={(e) => handleTempoChange(parseInt(e.target.value) || 100)}
            min={20}
            max={300}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Notation input */}
      <div>
        <div className="flex items-center justify-between mb-1">
          <label htmlFor="notation" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Notation
          </label>
          <button
            type="button"
            onClick={() => setShowHelp(!showHelp)}
            className="text-sm text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
          >
            <HelpCircle className="w-4 h-4" />
            {showHelp ? "Hide help" : "Show help"}
          </button>
        </div>
        
        <textarea
          id="notation"
          value={notation}
          onChange={(e) => handleNotationChange(e.target.value)}
          rows={6}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 font-mono text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="RH: C4q D4q E4q F4q | G4h G4h
LH: C3w | G2w"
        />
        
        {errors.length > 0 && (
          <div className="mt-2 text-sm text-amber-600 dark:text-amber-400">
            {errors.map((err, i) => (
              <div key={i}>⚠️ {err}</div>
            ))}
          </div>
        )}
      </div>

      {/* Help panel */}
      {showHelp && (
        <div className="relative bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
          <button
            type="button"
            onClick={() => setShowHelp(false)}
            className="absolute top-2 right-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="prose prose-sm dark:prose-invert max-w-none">
            <h4 className="text-blue-900 dark:text-blue-100 mt-0">Notation Guide</h4>
            <p className="text-blue-800 dark:text-blue-200">
              <strong>Format:</strong> <code>RH: [notes] | LH: [notes]</code>
            </p>
            <p className="text-blue-800 dark:text-blue-200">
              <strong>Note format:</strong> <code>[Note][Octave][Duration]</code>
            </p>
            <ul className="text-blue-800 dark:text-blue-200 text-sm">
              <li><strong>Notes:</strong> C, D, E, F, G, A, B (use # or b for sharps/flats)</li>
              <li><strong>Octaves:</strong> 1-7 (4 = middle C)</li>
              <li><strong>Durations:</strong> w=whole, h=half, q=quarter, e=eighth, s=sixteenth</li>
              <li><strong>Rests:</strong> rw, rh, rq, re, rs</li>
              <li><strong>Chords:</strong> [CEG]4q</li>
              <li><strong>Multi-line:</strong> Alternate RH/LH lines for longer pieces</li>
            </ul>
            <p className="text-blue-800 dark:text-blue-200 mb-0">
              <strong>Example (multi-line):</strong><br />
              <code className="text-xs">RH: C4q E4q G4q | C5h<br />LH: C3w | G2w<br />RH: A4q C5q | E5h<br />LH: A2w | E2w</code>
            </p>
          </div>
        </div>
      )}

      {/* Sheet music preview */}
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
        <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Preview</h3>
        <SheetMusic abc={abc} />
      </div>
    </div>
  )
}
