// Core workout tracker types

export interface Exercise {
  id: string
  name: string
  muscleGroup: MuscleGroup
}

export type MuscleGroup = 
  | 'chest'
  | 'back'
  | 'shoulders'
  | 'biceps'
  | 'triceps'
  | 'legs'
  | 'core'
  | 'full-body'

export interface WorkoutSet {
  id: string
  reps: number
  weight: number
  completed: boolean
}

export interface WorkoutExercise {
  id: string
  exerciseId: string
  sets: WorkoutSet[]
  notes: string
  completed: boolean
}

export interface Workout {
  id: string
  date: string // ISO date string YYYY-MM-DD
  name: string
  exercises: WorkoutExercise[]
  completed: boolean
}

export interface Routine {
  id: string
  name: string
  description: string
  exercises: RoutineExercise[]
}

export interface RoutineExercise {
  exerciseId: string
  defaultSets: number
  defaultReps: number
  defaultWeight: number
}

export interface WorkoutStats {
  totalWorkouts: number
  totalVolume: number
  currentStreak: number
  exerciseRecords: Record<string, number> // exerciseId -> max weight
}

export type ViewType = 'today' | 'week' | 'routines' | 'stats'
