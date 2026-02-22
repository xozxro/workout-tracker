"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { Plus, Trash2, X, Dumbbell } from "lucide-react";

interface SetInput {
  reps: number;
  weight: number;
}

interface ExerciseInput {
  name: string;
  sets: SetInput[];
}

interface LogWorkoutFormProps {
  onSave: () => void;
  onClose: () => void;
}

export function LogWorkoutForm({ onSave, onClose }: LogWorkoutFormProps) {
  const today = new Date().toISOString().split("T")[0];
  const [name, setName] = useState("");
  const [date, setDate] = useState(today);
  const [duration, setDuration] = useState("");
  const [notes, setNotes] = useState("");
  const [exercises, setExercises] = useState<ExerciseInput[]>([
    { name: "", sets: [{ reps: 10, weight: 0 }] },
  ]);
  const [loading, setLoading] = useState(false);

  function addExercise() {
    setExercises([...exercises, { name: "", sets: [{ reps: 10, weight: 0 }] }]);
  }

  function removeExercise(idx: number) {
    setExercises(exercises.filter((_, i) => i !== idx));
  }

  function updateExerciseName(idx: number, name: string) {
    const updated = [...exercises];
    updated[idx].name = name;
    setExercises(updated);
  }

  function addSet(exIdx: number) {
    const updated = [...exercises];
    const lastSet = updated[exIdx].sets[updated[exIdx].sets.length - 1];
    updated[exIdx].sets.push({ reps: lastSet?.reps || 10, weight: lastSet?.weight || 0 });
    setExercises(updated);
  }

  function removeSet(exIdx: number, setIdx: number) {
    const updated = [...exercises];
    updated[exIdx].sets = updated[exIdx].sets.filter((_, i) => i !== setIdx);
    setExercises(updated);
  }

  function updateSet(exIdx: number, setIdx: number, field: "reps" | "weight", value: number) {
    const updated = [...exercises];
    updated[exIdx].sets[setIdx][field] = value;
    setExercises(updated);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || loading) return;

    const validExercises = exercises
      .filter((ex) => ex.name.trim() && ex.sets.length > 0)
      .map((ex) => ({
        name: ex.name.trim(),
        sets: ex.sets.filter((s) => s.reps > 0),
      }));

    setLoading(true);
    try {
      const res = await fetch("/api/workouts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          date,
          duration: duration ? parseInt(duration) : null,
          notes: notes.trim() || null,
          exercises: validExercises,
        }),
      });
      if (res.ok) {
        onSave();
        onClose();
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 backdrop-blur-sm overflow-y-auto py-10">
      <form
        onSubmit={handleSubmit}
        className="bg-card border border-glass-border rounded-2xl p-6 w-full max-w-xl space-y-5 shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Dumbbell className="w-5 h-5 text-accent" />
            <h2 className="text-lg font-semibold text-white">Log Workout</h2>
          </div>
          <button type="button" onClick={onClose} className="text-slate-500 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Workout meta */}
        <div className="grid grid-cols-2 gap-3">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Workout name (e.g. Push Day)"
            className="glass-input col-span-2 px-4 py-2.5 text-sm"
            autoFocus
            required
          />
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="glass-input px-4 py-2.5 text-sm"
          />
          <input
            type="number"
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            placeholder="Duration (min)"
            className="glass-input px-4 py-2.5 text-sm"
            min={1}
          />
        </div>

        {/* Exercises */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Exercises</span>
          </div>

          {exercises.map((ex, exIdx) => (
            <div key={exIdx} className="bg-glass rounded-xl p-4 space-y-3 border border-glass-border">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={ex.name}
                  onChange={(e) => updateExerciseName(exIdx, e.target.value)}
                  placeholder="Exercise name (e.g. Bench Press)"
                  className="glass-input flex-1 px-3 py-2 text-sm"
                />
                {exercises.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeExercise(exIdx)}
                    className="p-2 text-slate-600 hover:text-danger transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Sets table */}
              <div className="space-y-1.5">
                <div className="grid grid-cols-[2rem_1fr_1fr_2rem] gap-2 text-[10px] text-slate-500 uppercase tracking-wider px-1">
                  <span>Set</span>
                  <span>Weight</span>
                  <span>Reps</span>
                  <span />
                </div>
                {ex.sets.map((s, setIdx) => (
                  <div key={setIdx} className="grid grid-cols-[2rem_1fr_1fr_2rem] gap-2 items-center">
                    <span className="text-xs text-slate-500 text-center">{setIdx + 1}</span>
                    <input
                      type="number"
                      value={s.weight || ""}
                      onChange={(e) => updateSet(exIdx, setIdx, "weight", parseFloat(e.target.value) || 0)}
                      placeholder="lbs"
                      className="glass-input px-3 py-1.5 text-sm text-center"
                      min={0}
                      step={2.5}
                    />
                    <input
                      type="number"
                      value={s.reps || ""}
                      onChange={(e) => updateSet(exIdx, setIdx, "reps", parseInt(e.target.value) || 0)}
                      placeholder="reps"
                      className="glass-input px-3 py-1.5 text-sm text-center"
                      min={0}
                    />
                    {ex.sets.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeSet(exIdx, setIdx)}
                        className="text-slate-700 hover:text-danger transition-colors"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => addSet(exIdx)}
                  className="text-xs text-slate-500 hover:text-accent transition-colors flex items-center gap-1 mt-1"
                >
                  <Plus className="w-3 h-3" /> Add Set
                </button>
              </div>
            </div>
          ))}

          <button
            type="button"
            onClick={addExercise}
            className="w-full py-2.5 rounded-xl border border-dashed border-glass-border text-sm text-slate-500 hover:text-accent hover:border-accent/30 transition-all flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" /> Add Exercise
          </button>
        </div>

        {/* Notes */}
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Notes (optional)"
          rows={2}
          className="glass-input w-full px-4 py-2.5 text-sm resize-none"
        />

        {/* Actions */}
        <div className="flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-4 py-2.5 rounded-lg text-sm text-slate-400 border border-glass-border hover:bg-glass transition-all"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!name.trim() || loading}
            className={cn(
              "flex-1 px-4 py-2.5 rounded-lg text-sm font-medium transition-all",
              "bg-accent hover:bg-accent-hover text-white",
              "disabled:opacity-40 disabled:cursor-not-allowed"
            )}
          >
            {loading ? "Saving..." : "Save Workout"}
          </button>
        </div>
      </form>
    </div>
  );
}
