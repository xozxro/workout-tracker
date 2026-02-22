import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { workouts, exercises, sets } from "@/lib/schema";
import { desc, eq } from "drizzle-orm";

export async function GET() {
  const allWorkouts = await db
    .select()
    .from(workouts)
    .orderBy(desc(workouts.date));

  // Get exercises and sets for each workout
  const result = await Promise.all(
    allWorkouts.map(async (w) => {
      const exs = await db
        .select()
        .from(exercises)
        .where(eq(exercises.workoutId, w.id))
        .orderBy(exercises.orderIndex);

      const exsWithSets = await Promise.all(
        exs.map(async (ex) => {
          const s = await db
            .select()
            .from(sets)
            .where(eq(sets.exerciseId, ex.id))
            .orderBy(sets.orderIndex);
          return { ...ex, sets: s };
        })
      );

      return { ...w, exercises: exsWithSets };
    })
  );

  return NextResponse.json(result);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { name, date, duration, notes, exercises: exData } = body;

  if (!name?.trim() || !date) {
    return NextResponse.json({ error: "Name and date required" }, { status: 400 });
  }

  // Insert workout
  const [workout] = await db
    .insert(workouts)
    .values({ name: name.trim(), date, duration: duration || null, notes: notes || null })
    .returning();

  // Insert exercises and sets
  if (exData && Array.isArray(exData)) {
    for (let i = 0; i < exData.length; i++) {
      const ex = exData[i];
      const [exercise] = await db
        .insert(exercises)
        .values({ workoutId: workout.id, name: ex.name, orderIndex: i })
        .returning();

      if (ex.sets && Array.isArray(ex.sets)) {
        for (let j = 0; j < ex.sets.length; j++) {
          const s = ex.sets[j];
          await db.insert(sets).values({
            exerciseId: exercise.id,
            reps: s.reps,
            weight: s.weight,
            orderIndex: j,
          });
        }
      }
    }
  }

  return NextResponse.json(workout, { status: 201 });
}
