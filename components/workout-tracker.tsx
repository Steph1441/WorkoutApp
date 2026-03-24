'use client'

import { useState, useEffect, useCallback } from 'react'
import type { Workout, Routine, Exercise, ViewType, WorkoutExercise, WorkoutSet } from '@/lib/types'
import { exercises, defaultRoutines, generateSampleWorkouts, generateId } from '@/lib/data'
import { TodayWorkout } from './today-workout'
import { WeekPlanner } from './week-planner'
import { RoutinesLibrary } from './routines-library'
import { StatsOverview } from './stats-overview'
import { Calendar, Dumbbell, LayoutGrid, BarChart3 } from 'lucide-react'
import { cn } from '@/lib/utils'

const STORAGE_KEY = 'workout-tracker-data'

interface StoredData {
  workouts: Workout[]
  routines: Routine[]
  lastUpdated: string
}

export function WorkoutTracker() {
  const [view, setView] = useState<ViewType>('today')
  const [workouts, setWorkouts] = useState<Workout[]>([])
  const [routines, setRoutines] = useState<Routine[]>([])
  const [selectedDate, setSelectedDate] = useState<string>(() => {
    return new Date().toISOString().split('T')[0]
  })
  const [isLoaded, setIsLoaded] = useState(false)

  // Load data from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      try {
        const data: StoredData = JSON.parse(stored)
        setWorkouts(data.workouts)
        setRoutines(data.routines)
      } catch {
        // If parsing fails, use default data
        setWorkouts(generateSampleWorkouts())
        setRoutines(defaultRoutines)
      }
    } else {
      // First time - use sample data
      setWorkouts(generateSampleWorkouts())
      setRoutines(defaultRoutines)
    }
    setIsLoaded(true)
  }, [])

  // Save to localStorage whenever data changes
  useEffect(() => {
    if (isLoaded) {
      const data: StoredData = {
        workouts,
        routines,
        lastUpdated: new Date().toISOString(),
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    }
  }, [workouts, routines, isLoaded])

  const todayWorkout = workouts.find((w) => w.date === selectedDate)

  const updateWorkout = useCallback((updatedWorkout: Workout) => {
    setWorkouts((prev) =>
      prev.map((w) => (w.id === updatedWorkout.id ? updatedWorkout : w))
    )
  }, [])

  const createWorkoutForDate = useCallback((date: string, name: string = 'New Workout') => {
    const existing = workouts.find((w) => w.date === date)
    if (existing) return existing

    const newWorkout: Workout = {
      id: generateId(),
      date,
      name,
      exercises: [],
      completed: false,
    }
    setWorkouts((prev) => [...prev, newWorkout])
    return newWorkout
  }, [workouts])

  const addExerciseToWorkout = useCallback((workoutId: string, exerciseId: string) => {
    const exercise = exercises.find((e) => e.id === exerciseId)
    if (!exercise) return

    const newWorkoutExercise: WorkoutExercise = {
      id: generateId(),
      exerciseId,
      sets: [
        { id: generateId(), reps: 10, weight: 0, completed: false },
        { id: generateId(), reps: 10, weight: 0, completed: false },
        { id: generateId(), reps: 10, weight: 0, completed: false },
      ],
      notes: '',
      completed: false,
    }

    setWorkouts((prev) =>
      prev.map((w) => {
        if (w.id === workoutId) {
          return {
            ...w,
            exercises: [...w.exercises, newWorkoutExercise],
          }
        }
        return w
      })
    )
  }, [])

  const removeExerciseFromWorkout = useCallback((workoutId: string, exerciseId: string) => {
    setWorkouts((prev) =>
      prev.map((w) => {
        if (w.id === workoutId) {
          return {
            ...w,
            exercises: w.exercises.filter((e) => e.id !== exerciseId),
          }
        }
        return w
      })
    )
  }, [])

  const updateSet = useCallback(
    (workoutId: string, exerciseId: string, setId: string, updates: Partial<WorkoutSet>) => {
      setWorkouts((prev) =>
        prev.map((w) => {
          if (w.id !== workoutId) return w
          return {
            ...w,
            exercises: w.exercises.map((ex) => {
              if (ex.id !== exerciseId) return ex
              const updatedSets = ex.sets.map((s) =>
                s.id === setId ? { ...s, ...updates } : s
              )
              const allSetsCompleted = updatedSets.every((s) => s.completed)
              return {
                ...ex,
                sets: updatedSets,
                completed: allSetsCompleted,
              }
            }),
          }
        })
      )
    },
    []
  )

  const addSet = useCallback((workoutId: string, exerciseId: string) => {
    setWorkouts((prev) =>
      prev.map((w) => {
        if (w.id !== workoutId) return w
        return {
          ...w,
          exercises: w.exercises.map((ex) => {
            if (ex.id !== exerciseId) return ex
            const lastSet = ex.sets[ex.sets.length - 1]
            return {
              ...ex,
              sets: [
                ...ex.sets,
                {
                  id: generateId(),
                  reps: lastSet?.reps || 10,
                  weight: lastSet?.weight || 0,
                  completed: false,
                },
              ],
              completed: false,
            }
          }),
        }
      })
    )
  }, [])

  const removeSet = useCallback((workoutId: string, exerciseId: string, setId: string) => {
    setWorkouts((prev) =>
      prev.map((w) => {
        if (w.id !== workoutId) return w
        return {
          ...w,
          exercises: w.exercises.map((ex) => {
            if (ex.id !== exerciseId) return ex
            const filteredSets = ex.sets.filter((s) => s.id !== setId)
            return {
              ...ex,
              sets: filteredSets,
              completed: filteredSets.length > 0 && filteredSets.every((s) => s.completed),
            }
          }),
        }
      })
    )
  }, [])

  const toggleExerciseComplete = useCallback((workoutId: string, exerciseId: string) => {
    setWorkouts((prev) =>
      prev.map((w) => {
        if (w.id !== workoutId) return w
        return {
          ...w,
          exercises: w.exercises.map((ex) => {
            if (ex.id !== exerciseId) return ex
            const newCompleted = !ex.completed
            return {
              ...ex,
              completed: newCompleted,
              sets: ex.sets.map((s) => ({ ...s, completed: newCompleted })),
            }
          }),
        }
      })
    )
  }, [])

  const updateExerciseNotes = useCallback(
    (workoutId: string, exerciseId: string, notes: string) => {
      setWorkouts((prev) =>
        prev.map((w) => {
          if (w.id !== workoutId) return w
          return {
            ...w,
            exercises: w.exercises.map((ex) => {
              if (ex.id !== exerciseId) return ex
              return { ...ex, notes }
            }),
          }
        })
      )
    },
    []
  )

  const applyRoutineToDate = useCallback(
    (routineId: string, date: string) => {
      const routine = routines.find((r) => r.id === routineId)
      if (!routine) return

      const workoutExercises: WorkoutExercise[] = routine.exercises.map((re) => ({
        id: generateId(),
        exerciseId: re.exerciseId,
        sets: Array.from({ length: re.defaultSets }, () => ({
          id: generateId(),
          reps: re.defaultReps,
          weight: re.defaultWeight,
          completed: false,
        })),
        notes: '',
        completed: false,
      }))

      const existingWorkout = workouts.find((w) => w.date === date)
      if (existingWorkout) {
        setWorkouts((prev) =>
          prev.map((w) => {
            if (w.id === existingWorkout.id) {
              return {
                ...w,
                name: routine.name,
                exercises: workoutExercises,
                completed: false,
              }
            }
            return w
          })
        )
      } else {
        const newWorkout: Workout = {
          id: generateId(),
          date,
          name: routine.name,
          exercises: workoutExercises,
          completed: false,
        }
        setWorkouts((prev) => [...prev, newWorkout])
      }
    },
    [routines, workouts]
  )

  const saveWorkoutAsRoutine = useCallback(
    (workoutId: string, name: string, description: string) => {
      const workout = workouts.find((w) => w.id === workoutId)
      if (!workout) return

      const newRoutine: Routine = {
        id: generateId(),
        name,
        description,
        exercises: workout.exercises.map((we) => ({
          exerciseId: we.exerciseId,
          defaultSets: we.sets.length,
          defaultReps: we.sets[0]?.reps || 10,
          defaultWeight: we.sets[0]?.weight || 0,
        })),
      }
      setRoutines((prev) => [...prev, newRoutine])
    },
    [workouts]
  )

  const deleteRoutine = useCallback((routineId: string) => {
    setRoutines((prev) => prev.filter((r) => r.id !== routineId))
  }, [])

  const markWorkoutComplete = useCallback((workoutId: string) => {
    setWorkouts((prev) =>
      prev.map((w) => {
        if (w.id !== workoutId) return w
        return {
          ...w,
          completed: true,
          exercises: w.exercises.map((ex) => ({
            ...ex,
            completed: true,
            sets: ex.sets.map((s) => ({ ...s, completed: true })),
          })),
        }
      })
    )
  }, [])

  const updateWorkoutName = useCallback((workoutId: string, name: string) => {
    setWorkouts((prev) =>
      prev.map((w) => (w.id === workoutId ? { ...w, name } : w))
    )
  }, [])

  if (!isLoaded) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    )
  }

  const navItems: { id: ViewType; label: string; icon: React.ReactNode }[] = [
    { id: 'today', label: 'Today', icon: <Dumbbell className="size-5" /> },
    { id: 'week', label: 'Week', icon: <Calendar className="size-5" /> },
    { id: 'routines', label: 'Routines', icon: <LayoutGrid className="size-5" /> },
    { id: 'stats', label: 'Stats', icon: <BarChart3 className="size-5" /> },
  ]

  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between px-4 sm:px-6">
          <h1 className="text-lg font-semibold tracking-tight">Workout Tracker</h1>
          <nav className="hidden sm:flex items-center gap-0.5">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setView(item.id)}
                className={cn(
                  'flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  view === item.id
                    ? 'bg-muted text-foreground'
                    : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground'
                )}
              >
                {item.icon}
                {item.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 pb-24 sm:pb-10">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 py-6 sm:py-8">
          {view === 'today' && (
            <TodayWorkout
              workout={todayWorkout}
              selectedDate={selectedDate}
              exercises={exercises}
              onCreateWorkout={() => createWorkoutForDate(selectedDate)}
              onAddExercise={(exerciseId) =>
                todayWorkout && addExerciseToWorkout(todayWorkout.id, exerciseId)
              }
              onRemoveExercise={(exerciseId) =>
                todayWorkout && removeExerciseFromWorkout(todayWorkout.id, exerciseId)
              }
              onUpdateSet={(exerciseId, setId, updates) =>
                todayWorkout && updateSet(todayWorkout.id, exerciseId, setId, updates)
              }
              onAddSet={(exerciseId) => todayWorkout && addSet(todayWorkout.id, exerciseId)}
              onRemoveSet={(exerciseId, setId) =>
                todayWorkout && removeSet(todayWorkout.id, exerciseId, setId)
              }
              onToggleExerciseComplete={(exerciseId) =>
                todayWorkout && toggleExerciseComplete(todayWorkout.id, exerciseId)
              }
              onUpdateNotes={(exerciseId, notes) =>
                todayWorkout && updateExerciseNotes(todayWorkout.id, exerciseId, notes)
              }
              onMarkComplete={() => todayWorkout && markWorkoutComplete(todayWorkout.id)}
              onUpdateName={(name) => todayWorkout && updateWorkoutName(todayWorkout.id, name)}
              onApplyRoutine={(routineId) => applyRoutineToDate(routineId, selectedDate)}
              routines={routines}
            />
          )}
          {view === 'week' && (
            <WeekPlanner
              workouts={workouts}
              routines={routines}
              selectedDate={selectedDate}
              onSelectDate={(date) => {
                setSelectedDate(date)
                setView('today')
              }}
              onApplyRoutine={applyRoutineToDate}
            />
          )}
          {view === 'routines' && (
            <RoutinesLibrary
              routines={routines}
              exercises={exercises}
              workouts={workouts}
              onSaveAsRoutine={saveWorkoutAsRoutine}
              onDeleteRoutine={deleteRoutine}
              onApplyRoutine={(routineId) => {
                applyRoutineToDate(routineId, selectedDate)
                setView('today')
              }}
            />
          )}
          {view === 'stats' && (
            <StatsOverview workouts={workouts} exercises={exercises} />
          )}
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="fixed bottom-0 inset-x-0 z-40 border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 sm:hidden">
        <div className="flex items-center justify-around h-16 pb-[env(safe-area-inset-bottom)]">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setView(item.id)}
              className={cn(
                'flex flex-col items-center justify-center gap-0.5 flex-1 h-full transition-colors',
                view === item.id
                  ? 'text-foreground'
                  : 'text-muted-foreground active:text-foreground'
              )}
            >
              {item.icon}
              <span className="text-[11px] font-medium">{item.label}</span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  )
}
