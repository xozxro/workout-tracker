"use client";

import { useState, useEffect, useCallback } from "react";
import { WorkoutCard } from "./WorkoutCard";
import { LogWorkoutForm } from "./LogWorkoutForm";
import { ProgressChart } from "./ProgressChart";
import { Dumbbell, Plus, TrendingUp, Calendar, Flame } from "lucide-react";
import { cn } from "@/lib/cn";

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

type Tab = "workouts" | "progress";

export function WorkoutTracker() {
  const [mounted, setMounted] = useState(false);
  const [workouts, setWorkouts] = useState<WorkoutData[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [tab, setTab] = useState<Tab>("workouts");

  const fetchWorkouts = useCallback(async () => {
    const res = await fetch("/api/workouts");
    setWorkouts(await res.json());
  }, []);

  useEffect(() => { setMounted(true); }, []);
  useEffect(() => { if (mounted) fetchWorkouts(); }, [mounted, fetchWorkouts]);

  async function handleDelete(id: number) {
    setWorkouts((prev) => prev.filter((w) => w.id !== id));
    await fetch(`/api/workouts/${id}`, { method: "DELETE" });
  }

  if (!mounted) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Stats
  const totalWorkouts = workouts.length;
  const thisWeek = workouts.filter((w) => {
    const d = new Date(w.date);
    const now = new Date();
    const weekAgo = new Date(now);
    weekAgo.setDate(weekAgo.getDate() - 7);
    return d >= weekAgo;
  }).length;
  const totalVolume = workouts.reduce(
    (acc, w) =>
      acc +
      w.exercises.reduce(
        (a, ex) => a + ex.sets.reduce((s, set) => s + set.reps * set.weight, 0),
        0
      ),
    0
  );

  return (
    <main className="min-h-screen py-10 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <Dumbbell className="w-6 h-6 text-accent" />
            <h1 className="text-2xl font-bold text-white tracking-tight">Workouts</h1>
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-accent hover:bg-accent-hover text-white transition-all"
          >
            <Plus className="w-4 h-4" /> Log Workout
          </button>
        </div>

        {/* Stats cards */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          <div className="bg-card border border-glass-border rounded-xl p-4">
            <div className="flex items-center gap-2 text-slate-500 mb-1">
              <Calendar className="w-3.5 h-3.5" />
              <span className="text-[10px] uppercase tracking-wider">Total</span>
            </div>
            <p className="text-xl font-bold text-white">{totalWorkouts}</p>
          </div>
          <div className="bg-card border border-glass-border rounded-xl p-4">
            <div className="flex items-center gap-2 text-slate-500 mb-1">
              <Flame className="w-3.5 h-3.5" />
              <span className="text-[10px] uppercase tracking-wider">This Week</span>
            </div>
            <p className="text-xl font-bold text-accent">{thisWeek}</p>
          </div>
          <div className="bg-card border border-glass-border rounded-xl p-4">
            <div className="flex items-center gap-2 text-slate-500 mb-1">
              <TrendingUp className="w-3.5 h-3.5" />
              <span className="text-[10px] uppercase tracking-wider">Volume</span>
            </div>
            <p className="text-xl font-bold text-success">{(totalVolume / 1000).toFixed(1)}k</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-glass rounded-lg p-1 border border-glass-border mb-6">
          {(["workouts", "progress"] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={cn(
                "flex-1 py-2 rounded-md text-sm font-medium transition-all capitalize",
                tab === t ? "bg-glass-strong text-white" : "text-slate-500 hover:text-slate-300"
              )}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Content */}
        {tab === "workouts" ? (
          <div className="space-y-2">
            {workouts.length === 0 ? (
              <div className="text-center py-20">
                <Dumbbell className="w-10 h-10 text-slate-700 mx-auto mb-3" />
                <p className="text-slate-500 text-sm">No workouts logged yet. Hit that button!</p>
              </div>
            ) : (
              workouts.map((w) => (
                <WorkoutCard key={w.id} workout={w} onDelete={handleDelete} />
              ))
            )}
          </div>
        ) : (
          <ProgressChart workouts={workouts} />
        )}

        <div className="mt-12 text-center">
          <p className="text-xs text-slate-700">Built with ♥ by Cipher</p>
        </div>
      </div>

      {showForm && (
        <LogWorkoutForm onSave={fetchWorkouts} onClose={() => setShowForm(false)} />
      )}
    </main>
  );
}
