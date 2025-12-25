import { NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/session"
import { db } from "@/lib/db"
import { z } from "zod"

const updateExerciseSchema = z.object({
  title: z.string().min(1).max(200),
  notation: z.string().min(1),
  description: z.string().optional(),
  difficulty: z.number().min(1).max(5).optional(),
  tags: z.string().optional(),
  source: z.string().optional(),
})

// GET single exercise
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params

    const exercise = await db.exercise.findUnique({
      where: { id, userId: session.user.id },
    })

    if (!exercise) {
      return NextResponse.json({ error: "Exercise not found" }, { status: 404 })
    }

    return NextResponse.json(exercise)
  } catch (error) {
    console.error("Error fetching exercise:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// UPDATE exercise
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params

    // Verify ownership
    const existing = await db.exercise.findUnique({
      where: { id, userId: session.user.id },
    })

    if (!existing) {
      return NextResponse.json({ error: "Exercise not found" }, { status: 404 })
    }

    const body = await req.json()
    const data = updateExerciseSchema.parse(body)

    const exercise = await db.exercise.update({
      where: { id },
      data: {
        title: data.title,
        notation: data.notation,
        description: data.description || null,
        difficulty: data.difficulty || 1,
        tags: data.tags || "",
        source: data.source || null,
      },
    })

    return NextResponse.json(exercise)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 })
    }
    console.error("Error updating exercise:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// DELETE exercise
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params

    // Verify ownership
    const existing = await db.exercise.findUnique({
      where: { id, userId: session.user.id },
    })

    if (!existing) {
      return NextResponse.json({ error: "Exercise not found" }, { status: 404 })
    }

    await db.exercise.delete({
      where: { id },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error deleting exercise:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
