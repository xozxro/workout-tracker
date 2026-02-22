import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { workouts, exercises, sets } from "@/lib/schema";
import { eq } from "drizzle-orm";

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const numId = parseInt(id);

  // Delete sets for all exercises in this workout
  const exs = await db.select().from(exercises).where(eq(exercises.workoutId, numId));
  for (const ex of exs) {
    await db.delete(sets).where(eq(sets.exerciseId, ex.id));
  }
  // Delete exercises
  await db.delete(exercises).where(eq(exercises.workoutId, numId));
  // Delete workout
  const result = await db.delete(workouts).where(eq(workouts.id, numId)).returning();

  if (result.length === 0) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ deleted: true });
}
