"use client";

import { cn } from "@/lib/cn";
import { Trash2, Clock, Calendar, ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";

interface SetData {
  id: number;
  reps: number;
  weight: number;
}

interface ExerciseData {
  id: number;
  name: string;
  sets: SetData[];
}

interface WorkoutData {
  id: number;
  name: string;
  date: string;
  duration: number | null;
  notes: string | null;
  exercises: ExerciseData[];
}

interface WorkoutCardProps {
  workout: WorkoutData;
  onDelete: (id: number) => void;
}

export function WorkoutCard({ workout, onDelete }: WorkoutCardProps) {
  const [expanded, setExpanded] = useState(false);

  const totalSets = workout.exercises.reduce((acc, ex) => acc + ex.sets.length, 0);
  const totalVolume = workout.exercises.reduce(
    (acc, ex) => acc + ex.sets.reduce((a, s) => a + s.reps * s.weight, 0),
    0
  );

  const dateFormatted = new Date(workout.date + "T12:00:00").toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });

  return (
    <div className="bg-card border border-glass-border rounded-xl overflow-hidden transition-all hover:border-glass-border">
      {/* Header */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full p-4 flex items-center justify-between text-left"
      >
        <div className="flex-1">
          <h3 className="text-sm font-semibold text-white">{workout.name}</h3>
          <div className="flex items-center gap-3 mt-1 text-xs text-slate-500">
            <span className="flex items-center gap-1">
              <Calendar className="w-3 h-3" /> {dateFormatted}
            </span>
            {workout.duration && (
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" /> {workout.duration}min
              </span>
            )}
            <span>{workout.exercises.length} exercises</span>
            <span>{totalSets} sets</span>
            {totalVolume > 0 && (
              <span className="text-accent font-medium">{totalVolume.toLocaleString()} lbs</span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(workout.id); }}
            className="p-1.5 text-slate-700 hover:text-danger transition-colors rounded-lg"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
          {expanded ? (
            <ChevronUp className="w-4 h-4 text-slate-500" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-500" />
          )}
        </div>
      </button>

      {/* Expanded details */}
      {expanded && (
        <div className="px-4 pb-4 space-y-3 border-t border-glass-border pt-3">
          {workout.exercises.map((ex) => (
            <div key={ex.id}>
              <p className="text-xs font-semibold text-slate-300 mb-1.5">{ex.name}</p>
              <div className="space-y-1">
                {ex.sets.map((s, i) => (
                  <div key={s.id} className="flex items-center gap-3 text-xs text-slate-400">
                    <span className="w-6 text-slate-600">#{i + 1}</span>
                    <span className="font-medium text-white">{s.weight} lbs</span>
                    <span>×</span>
                    <span className="font-medium text-white">{s.reps} reps</span>
                    <span className="text-slate-600 ml-auto">{(s.weight * s.reps).toLocaleString()} vol</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
          {workout.notes && (
            <p className="text-xs text-slate-500 italic pt-2 border-t border-glass-border">{workout.notes}</p>
          )}
        </div>
      )}
    </div>
  );
}
