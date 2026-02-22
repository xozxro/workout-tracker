import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { exercises, sets } from "@/lib/schema";
import { eq, desc } from "drizzle-orm";

/** Get unique exercise names with their best stats for progress tracking */
export async function GET() {
  const allExercises = await db.select().from(exercises);
  const allSets = await db.select().from(sets);

  // Build exercise history: name -> [{date, maxWeight, totalVolume}]
  const exerciseMap = new Map<string, { exerciseId: number; setData: typeof allSets }>();

  for (const ex of allExercises) {
    const name = ex.name.toLowerCase();
    if (!exerciseMap.has(name)) {
      exerciseMap.set(name, { exerciseId: ex.id, setData: [] });
    }
    const exSets = allSets.filter((s) => s.exerciseId === ex.id);
    exerciseMap.get(name)!.setData.push(...exSets);
  }

  // Get unique exercise names
  const names = Array.from(new Set(allExercises.map((e) => e.name)));

  return NextResponse.json({ names });
}
