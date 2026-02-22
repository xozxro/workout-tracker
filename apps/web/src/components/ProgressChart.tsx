"use client";

import { useMemo } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

interface SetData {
  reps: number;
  weight: number;
}

interface ExerciseData {
  name: string;
  sets: SetData[];
}

interface WorkoutData {
  date: string;
  exercises: ExerciseData[];
}

interface ProgressChartProps {
  workouts: WorkoutData[];
}

const COLORS = ["#6366f1", "#22c55e", "#3b82f6", "#f59e0b", "#ec4899", "#8b5cf6"];

export function ProgressChart({ workouts }: ProgressChartProps) {
  const { chartData, exerciseNames } = useMemo(() => {
    // Find all unique exercise names
    const nameSet = new Set<string>();
    for (const w of workouts) {
      for (const ex of w.exercises) {
        nameSet.add(ex.name);
      }
    }
    const exerciseNames = Array.from(nameSet).slice(0, 6); // Max 6 lines

    // Build chart data: one point per workout date, max weight per exercise
    const sorted = [...workouts].sort((a, b) => a.date.localeCompare(b.date));
    const chartData = sorted.map((w) => {
      const point: Record<string, string | number> = {
        date: new Date(w.date + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      };
      for (const ex of w.exercises) {
        if (exerciseNames.includes(ex.name) && ex.sets.length > 0) {
          point[ex.name] = Math.max(...ex.sets.map((s) => s.weight));
        }
      }
      return point;
    });

    return { chartData, exerciseNames };
  }, [workouts]);

  if (chartData.length < 2 || exerciseNames.length === 0) {
    return (
      <div className="bg-card border border-glass-border rounded-xl p-6 text-center">
        <p className="text-slate-500 text-sm">Log more workouts to see progress charts</p>
      </div>
    );
  }

  return (
    <div className="bg-card border border-glass-border rounded-xl p-5">
      <h3 className="text-sm font-semibold text-white mb-4">Weight Progress</h3>
      <ResponsiveContainer width="100%" height={250}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
          <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#64748b" }} />
          <YAxis tick={{ fontSize: 11, fill: "#64748b" }} />
          <Tooltip
            contentStyle={{
              background: "#111118",
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: "0.5rem",
              fontSize: 12,
            }}
            labelStyle={{ color: "#e2e8f0" }}
          />
          {exerciseNames.map((name, i) => (
            <Line
              key={name}
              type="monotone"
              dataKey={name}
              stroke={COLORS[i % COLORS.length]}
              strokeWidth={2}
              dot={{ r: 3 }}
              connectNulls
            />
          ))}
        </LineChart>
      </ResponsiveContainer>

      {/* Legend */}
      <div className="flex flex-wrap gap-3 mt-3">
        {exerciseNames.map((name, i) => (
          <div key={name} className="flex items-center gap-1.5 text-xs text-slate-400">
            <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
            {name}
          </div>
        ))}
      </div>
    </div>
  );
}
