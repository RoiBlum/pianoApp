"use client"

import { useEffect, useRef, useId, useState } from "react"

interface SheetMusicProps {
  abc: string
  className?: string
}

export function SheetMusic({ abc, className = "" }: SheetMusicProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const uniqueId = useId()
  const divId = `sheet-music-${uniqueId.replace(/:/g, '-')}`
  const [selectedNote, setSelectedNote] = useState<string | null>(null)

  useEffect(() => {
    if (!containerRef.current || !abc) return

    import("abcjs").then((ABCJS) => {
      if (containerRef.current) {
        const visualObj = ABCJS.renderAbc(divId, abc, {
          responsive: "resize",
          add_classes: true,
          staffwidth: 600,
          clickListener: (abcElem: any) => {
            if (abcElem && abcElem.pitches && abcElem.pitches.length > 0) {
              const pitch = abcElem.pitches[0]
              const noteName = pitchToNoteName(pitch.pitch)
              const duration = durationToSymbol(abcElem.duration)
              setSelectedNote(`${noteName}${duration}`)
            }
          },
        })
      }
    })
  }, [abc, divId])

  if (!abc) {
    return (
      <div className={`text-gray-400 italic p-4 ${className}`}>
        No notation to display
      </div>
    )
  }

  return (
    <div className={`${className}`}>
      <div className="abcjs-container" id={divId} ref={containerRef} />
      {selectedNote && (
        <div className="mt-3 inline-flex items-center gap-2 px-3 py-1.5 bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 rounded-lg text-sm font-mono">
          <span className="text-orange-500">♪</span>
          Selected: <strong>{selectedNote}</strong>
          <button 
            onClick={() => setSelectedNote(null)}
            className="ml-1 text-orange-400 hover:text-orange-600"
          >
            ✕
          </button>
        </div>
      )}
    </div>
  )
}

// Convert abcjs pitch number to note name
// In abcjs: 0 = C4 (middle C), positive = higher, negative = lower
function pitchToNoteName(pitch: number): string {
  const noteNames = ['C', 'D', 'E', 'F', 'G', 'A', 'B']
  
  // pitch 0 = C4, pitch 7 = C5, pitch -7 = C3, etc.
  const octave = Math.floor(pitch / 7) + 4
  let noteIndex = pitch % 7
  if (noteIndex < 0) noteIndex += 7
  
  return `${noteNames[noteIndex]}${octave}`
}

// Convert abcjs duration to our symbol
function durationToSymbol(duration: number): string {
  // abcjs duration is in fractions of a whole note
  if (duration >= 1) return 'w'
  if (duration >= 0.5) return 'h'
  if (duration >= 0.25) return 'q'
  if (duration >= 0.125) return 'e'
  return 's'
}