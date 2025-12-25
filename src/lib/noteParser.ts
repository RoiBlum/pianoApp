/**
 * Note Parser - Converts user-friendly notation to ABC notation
 * 
 * Input format examples:
 *   "RH: C4q E4q G4q | LH: C3w"
 *   "RH: C4q D4q E4q F4q | G4h G4h"
 *   "LH: C3w | RH: E4q E4q E4q E4q"
 * 
 * Note format: [Note][Octave][Duration]
 *   Notes: C, D, E, F, G, A, B (and sharps: C#, Db, etc.)
 *   Octaves: 1-7 (4 is middle C)
 *   Durations: w=whole, h=half, q=quarter, e=eighth, s=sixteenth
 * 
 * Special:
 *   | = bar line
 *   r = rest (e.g., rq = quarter rest)
 *   [CEG] = chord
 */

export interface ParsedNote {
  note: string       // e.g., "C", "C#", "Db"
  octave: number     // 1-7
  duration: string   // w, h, q, e, s
  isRest: boolean
}

export interface ParsedMeasure {
  notes: ParsedNote[]
}

export interface ParsedHand {
  hand: 'RH' | 'LH'
  measures: ParsedMeasure[]
}

export interface ParseResult {
  rightHand: ParsedMeasure[]
  leftHand: ParsedMeasure[]
  errors: string[]
}

// Duration mapping: user notation -> ABC duration multiplier
// ABC default is eighth note (1), so quarter = 2, half = 4, whole = 8
const DURATION_MAP: Record<string, number> = {
  'w': 8,   // whole
  'h': 4,   // half
  'q': 2,   // quarter
  'e': 1,   // eighth
  's': 0.5, // sixteenth
}

// Convert note + octave to ABC notation
// ABC: C = C4, c = C5, C, = C3, C,, = C2, c' = C6, c'' = C7
function noteToABC(note: string, octave: number, duration: string, isRest: boolean): string {
  if (isRest) {
    const dur = DURATION_MAP[duration] || 2
    return `z${dur}`
  }

  // Handle accidentals
  let abcNote = note.charAt(0).toUpperCase()
  let accidental = ''
  
  if (note.length > 1) {
    const acc = note.slice(1).toLowerCase()
    if (acc === '#' || acc === 's') accidental = '^'  // sharp
    if (acc === 'b' || acc === 'f') accidental = '_'  // flat
  }

  // Determine case and octave modifiers
  let result = ''
  
  if (octave <= 4) {
    // Uppercase note
    result = abcNote
    // Add commas for lower octaves (4 = none, 3 = one comma, 2 = two commas, etc.)
    const commas = 4 - octave
    result += ','.repeat(commas)
  } else {
    // Lowercase note for octave 5+
    result = abcNote.toLowerCase()
    // Add apostrophes for higher octaves (5 = none, 6 = one, 7 = two)
    const apostrophes = octave - 5
    result += "'".repeat(apostrophes)
  }

  // Add duration
  const dur = DURATION_MAP[duration] || 2
  
  return accidental + result + dur
}

// Parse a single note token like "C4q", "C#4h", "rq"
function parseNoteToken(token: string): ParsedNote | null {
  const trimmed = token.trim()
  if (!trimmed) return null

  // Rest
  if (trimmed.toLowerCase().startsWith('r')) {
    const duration = trimmed.slice(1) || 'q'
    return { note: 'r', octave: 0, duration, isRest: true }
  }

  // Note pattern: [A-G][#b]?[0-7][whqes]?
  const match = trimmed.match(/^([A-Ga-g][#bsf]?)(\d)([whqes]?)$/i)
  if (!match) return null

  const [, note, octaveStr, duration] = match
  return {
    note: note.toUpperCase(),
    octave: parseInt(octaveStr),
    duration: duration || 'q',
    isRest: false,
  }
}

// Parse a chord like "[CEG]4q"
function parseChord(token: string): ParsedNote[] | null {
  const match = token.match(/^\[([A-Ga-g#bsf,]+)\](\d)([whqes]?)$/i)
  if (!match) return null

  const [, notesStr, octaveStr, duration] = match
  const octave = parseInt(octaveStr)
  const dur = duration || 'q'
  
  // Split notes (simple split, assumes single char notes or note+accidental)
  const notes: ParsedNote[] = []
  let i = 0
  while (i < notesStr.length) {
    let note = notesStr[i]
    if (i + 1 < notesStr.length && ['#', 'b', 's', 'f'].includes(notesStr[i + 1])) {
      note += notesStr[i + 1]
      i++
    }
    notes.push({ note: note.toUpperCase(), octave, duration: dur, isRest: false })
    i++
  }
  
  return notes
}

// Parse a hand section like "RH: C4q E4q G4q | C4h"
function parseHandSection(input: string): { hand: 'RH' | 'LH', measures: ParsedMeasure[] } | null {
  const match = input.match(/^(RH|LH):\s*(.+)$/i)
  if (!match) return null

  const hand = match[1].toUpperCase() as 'RH' | 'LH'
  const content = match[2]

  // Split by bar lines
  const measureStrings = content.split('|').map(s => s.trim()).filter(Boolean)
  
  const measures: ParsedMeasure[] = measureStrings.map(measureStr => {
    const tokens = measureStr.split(/\s+/).filter(Boolean)
    const notes: ParsedNote[] = []

    for (const token of tokens) {
      // Try chord first
      if (token.startsWith('[')) {
        const chordNotes = parseChord(token)
        if (chordNotes) {
          notes.push(...chordNotes)
          continue
        }
      }
      
      // Try single note
      const note = parseNoteToken(token)
      if (note) {
        notes.push(note)
      }
    }

    return { notes }
  })

  return { hand, measures }
}

// Main parse function
export function parseNotation(input: string): ParseResult {
  const result: ParseResult = {
    rightHand: [],
    leftHand: [],
    errors: [],
  }

  // Split by hand sections (look for RH: or LH:)
  // This handles multi-line input where RH and LH alternate
  const sections = input.split(/(?=(?:RH|LH):)/i).filter(Boolean)

  for (const section of sections) {
    const parsed = parseHandSection(section.trim())
    if (parsed) {
      if (parsed.hand === 'RH') {
        // Append measures instead of overwriting
        result.rightHand = [...result.rightHand, ...parsed.measures]
      } else {
        // Append measures instead of overwriting
        result.leftHand = [...result.leftHand, ...parsed.measures]
      }
    } else if (section.trim()) {
      result.errors.push(`Could not parse section: ${section.trim().slice(0, 30)}...`)
    }
  }

  return result
}

// Convert parsed result to ABC notation string
export function toABCNotation(parsed: ParseResult, options: {
  title?: string
  tempo?: number
  timeSignature?: string
  keySignature?: string
} = {}): string {
  const {
    title = 'Exercise',
    tempo = 100,
    timeSignature = '4/4',
    keySignature = 'C',
  } = options

  const lines: string[] = [
    `X:1`,
    `T:${title}`,
    `M:${timeSignature}`,
    `L:1/8`,
    `Q:1/4=${tempo}`,
    `K:${keySignature}`,
  ]

  const hasRH = parsed.rightHand.length > 0
  const hasLH = parsed.leftHand.length > 0

  if (hasRH && hasLH) {
    // Grand staff
    lines.push('%%staves {RH LH}')
    lines.push('V:RH clef=treble')
    lines.push('V:LH clef=bass')
    
    // Convert right hand
    lines.push('V:RH')
    const rhAbc = parsed.rightHand.map(measure => {
      return measure.notes.map(n => noteToABC(n.note, n.octave, n.duration, n.isRest)).join(' ')
    }).join(' | ')
    lines.push(rhAbc + ' |]')
    
    // Convert left hand
    lines.push('V:LH')
    const lhAbc = parsed.leftHand.map(measure => {
      return measure.notes.map(n => noteToABC(n.note, n.octave, n.duration, n.isRest)).join(' ')
    }).join(' | ')
    lines.push(lhAbc + ' |]')
  } else if (hasRH) {
    // Treble only
    const rhAbc = parsed.rightHand.map(measure => {
      return measure.notes.map(n => noteToABC(n.note, n.octave, n.duration, n.isRest)).join(' ')
    }).join(' | ')
    lines.push(rhAbc + ' |]')
  } else if (hasLH) {
    // Bass only
    lines.push('K:C clef=bass')
    const lhAbc = parsed.leftHand.map(measure => {
      return measure.notes.map(n => noteToABC(n.note, n.octave, n.duration, n.isRest)).join(' ')
    }).join(' | ')
    lines.push(lhAbc + ' |]')
  }

  return lines.join('\n')
}

// Convenience function to go from user input straight to ABC
export function notationToABC(input: string, options?: {
  title?: string
  tempo?: number
  timeSignature?: string
  keySignature?: string
}): { abc: string; errors: string[] } {
  const parsed = parseNotation(input)
  const abc = toABCNotation(parsed, options)
  return { abc, errors: parsed.errors }
}

// Generate a preview/help text
export function getNotationHelp(): string {
  return `
## Notation Guide

### Basic Format
\`RH: [notes] | LH: [notes]\`

### Note Format
\`[Note][Octave][Duration]\`

**Notes:** C, D, E, F, G, A, B
**Accidentals:** # for sharp, b for flat (e.g., C#4q, Bb3h)
**Octaves:** 1-7 (4 is middle C octave)
**Durations:** 
- w = whole note
- h = half note  
- q = quarter note
- e = eighth note
- s = sixteenth note

### Examples
- \`RH: C4q D4q E4q F4q | G4h G4h\` — Simple melody
- \`RH: C4q E4q G4q | LH: C3w\` — Both hands
- \`RH: [CEG]4q\` — C major chord
- \`RH: rq C4q D4q E4q\` — Quarter rest then notes

### Bar Lines
Use \`|\` to separate measures
  `.trim()
}
