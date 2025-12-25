import { NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/session"
import { db } from "@/lib/db"
import { z } from "zod"

const logPracticeSchema = z.object({
  duration: z.number().min(1).max(480).nullable(),
  bpm: z.number().min(20).max(300).nullable(),
  rating: z.number().min(1).max(5).nullable(),
  notes: z.string().max(1000).nullable(),
})

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params

    // Verify the exercise belongs to the user
    const exercise = await db.exercise.findUnique({
      where: { id, userId: session.user.id },
    })

    if (!exercise) {
      return NextResponse.json({ error: "Exercise not found" }, { status: 404 })
    }

    const body = await req.json()
    const data = logPracticeSchema.parse(body)

    const practiceSession = await db.practiceSession.create({
      data: {
        exerciseId: id,
        userId: session.user.id,
        duration: data.duration,
        bpm: data.bpm,
        rating: data.rating,
        notes: data.notes,
      },
    })

    return NextResponse.json(practiceSession)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 })
    }
    console.error("Error logging practice:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
