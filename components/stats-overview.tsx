'use client'

import { useMemo } from 'react'
import type { Workout } from '@/lib/types'
import { muscleGroupColors, exercises as exercisesList } from '@/lib/data'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Trophy, Flame, Dumbbell, TrendingUp, Calendar, Target } from 'lucide-react'
import { cn } from '@/lib/utils'

interface StatsOverviewProps {
  workouts: Workout[]
}

interface ExerciseStats {
  exerciseId: string
  maxWeight: number
  totalSets: number
  totalReps: number
  totalVolume: number
  lastDate: string
}

export function StatsOverview({ workouts }: StatsOverviewProps) {
  const stats = useMemo(() => {
    const completedWorkouts = workouts.filter((w) => w.completed && w.exercises.length > 0)
    
    // Calculate streak
    let streak = 0
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    
    const sortedDates = completedWorkouts
      .map((w) => w.date)
      .sort((a, b) => b.localeCompare(a))
    
    const uniqueDates = [...new Set(sortedDates)]
    
    if (uniqueDates.length > 0) {
      // Check if most recent workout is today or yesterday
      const mostRecentDate = new Date(uniqueDates[0] + 'T00:00:00')
      const daysDiff = Math.floor((today.getTime() - mostRecentDate.getTime()) / (1000 * 60 * 60 * 24))
      
      // If most recent workout is more than 1 day ago, streak is 0
      if (daysDiff <= 1) {
        streak = 1
        
        // Check for consecutive days going backwards
        for (let i = 1; i < uniqueDates.length; i++) {
          const currentDate = new Date(uniqueDates[i - 1] + 'T00:00:00')
          const prevDate = new Date(uniqueDates[i] + 'T00:00:00')
          const diff = Math.floor((currentDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24))
          
          if (diff === 1) {
            streak++
          } else {
            break
          }
        }
      }
    }

    // Calculate this week's stats
    const now = new Date()
    const currentDay = now.getDay()
    const monday = new Date(now)
    monday.setDate(now.getDate() - (currentDay === 0 ? 6 : currentDay - 1))
    monday.setHours(0, 0, 0, 0)
    
    const thisWeekWorkouts = completedWorkouts.filter((w) => {
      const date = new Date(w.date + 'T00:00:00')
      return date >= monday
    })

    // Total volume
    let totalVolume = 0
    let totalSets = 0
    let totalReps = 0
    
    completedWorkouts.forEach((workout) => {
      workout.exercises.forEach((we) => {
        we.sets.forEach((set) => {
          if (set.completed) {
            totalVolume += set.weight * set.reps
            totalSets++
            totalReps += set.reps
          }
        })
      })
    })

    // Exercise personal records
    const exerciseStats: Record<string, ExerciseStats> = {}
    
    completedWorkouts.forEach((workout) => {
      workout.exercises.forEach((we) => {
        if (!exerciseStats[we.exerciseId]) {
          exerciseStats[we.exerciseId] = {
            exerciseId: we.exerciseId,
            maxWeight: 0,
            totalSets: 0,
            totalReps: 0,
            totalVolume: 0,
            lastDate: '',
          }
        }
        
        we.sets.forEach((set) => {
          if (set.completed) {
            const stats = exerciseStats[we.exerciseId]
            if (set.weight > stats.maxWeight) {
              stats.maxWeight = set.weight
            }
            stats.totalSets++
            stats.totalReps += set.reps
            stats.totalVolume += set.weight * set.reps
            if (!stats.lastDate || workout.date > stats.lastDate) {
              stats.lastDate = workout.date
            }
          }
        })
      })
    })

    // Top exercises by volume
    const topExercises = Object.values(exerciseStats)
      .sort((a, b) => b.totalVolume - a.totalVolume)
      .slice(0, 5)

    // Personal records (exercises with weight > 0)
    const personalRecords = Object.values(exerciseStats)
      .filter((s) => s.maxWeight > 0)
      .sort((a, b) => b.maxWeight - a.maxWeight)
      .slice(0, 5)

    // Muscle group distribution
    const muscleGroupVolume: Record<string, number> = {}
    completedWorkouts.forEach((workout) => {
      workout.exercises.forEach((we) => {
        const exercise = exercisesList.find((e) => e.id === we.exerciseId)
        if (exercise) {
          if (!muscleGroupVolume[exercise.muscleGroup]) {
            muscleGroupVolume[exercise.muscleGroup] = 0
          }
          we.sets.forEach((set) => {
            if (set.completed) {
              muscleGroupVolume[exercise.muscleGroup] += set.weight * set.reps
            }
          })
        }
      })
    })

    const totalMuscleVolume = Object.values(muscleGroupVolume).reduce((a, b) => a + b, 0)

    return {
      totalWorkouts: completedWorkouts.length,
      thisWeekWorkouts: thisWeekWorkouts.length,
      streak,
      totalVolume,
      totalSets,
      totalReps,
      topExercises,
      personalRecords,
      muscleGroupVolume,
      totalMuscleVolume,
    }
  }, [workouts])

  const formatVolume = (volume: number) => {
    if (volume >= 1000000) {
      return `${(volume / 1000000).toFixed(1)}M`
    }
    if (volume >= 1000) {
      return `${(volume / 1000).toFixed(1)}K`
    }
    return volume.toLocaleString()
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Progress</h2>
        <p className="text-sm text-muted-foreground mt-0.5">Track your workout history and achievements</p>
      </div>

      {/* Overview Cards */}
      <div className="grid gap-2.5 sm:gap-3 grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center gap-2.5 sm:gap-3">
              <div className="rounded-full bg-muted p-2 shrink-0">
                <Calendar className="size-4 sm:size-5" />
              </div>
              <div>
                <p className="text-xl sm:text-2xl font-bold tabular-nums">{stats.thisWeekWorkouts}</p>
                <p className="text-[10px] sm:text-xs text-muted-foreground">This Week</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center gap-2.5 sm:gap-3">
              <div className="rounded-full bg-muted p-2 shrink-0">
                <Flame className="size-4 sm:size-5" />
              </div>
              <div>
                <p className="text-xl sm:text-2xl font-bold tabular-nums">{stats.streak}</p>
                <p className="text-[10px] sm:text-xs text-muted-foreground">Day Streak</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center gap-2.5 sm:gap-3">
              <div className="rounded-full bg-muted p-2 shrink-0">
                <Dumbbell className="size-4 sm:size-5" />
              </div>
              <div>
                <p className="text-xl sm:text-2xl font-bold tabular-nums">{stats.totalWorkouts}</p>
                <p className="text-[10px] sm:text-xs text-muted-foreground">Total Workouts</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center gap-2.5 sm:gap-3">
              <div className="rounded-full bg-muted p-2 shrink-0">
                <TrendingUp className="size-4 sm:size-5" />
              </div>
              <div>
                <p className="text-xl sm:text-2xl font-bold tabular-nums">{formatVolume(stats.totalVolume)}</p>
                <p className="text-[10px] sm:text-xs text-muted-foreground">Volume (kg)</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Muscle Group Distribution */}
      <Card>
        <CardHeader className="pb-2 sm:pb-3">
          <CardTitle className="text-sm sm:text-base">Muscle Group Distribution</CardTitle>
          <CardDescription className="text-xs sm:text-sm">Volume breakdown by muscle group</CardDescription>
        </CardHeader>
        <CardContent>
          {stats.totalMuscleVolume > 0 ? (
            <div className="space-y-2.5">
              {Object.entries(stats.muscleGroupVolume)
                .sort(([, a], [, b]) => b - a)
                .map(([group, volume]) => {
                  const percentage = (volume / stats.totalMuscleVolume) * 100
                  return (
                    <div key={group} className="space-y-1">
                      <div className="flex items-center justify-between text-xs sm:text-sm">
                        <span className="capitalize font-medium">{group}</span>
                        <span className="text-muted-foreground tabular-nums">
                          {formatVolume(volume)} kg ({percentage.toFixed(0)}%)
                        </span>
                      </div>
                      <div className="h-1.5 sm:h-2 bg-muted rounded-full overflow-hidden">
                        <div
                          className={cn(
                            "h-full rounded-full transition-all",
                            muscleGroupColors[group as keyof typeof muscleGroupColors]?.split(' ')[0] || 'bg-foreground'
                          )}
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  )
                })}
            </div>
          ) : (
            <p className="text-xs sm:text-sm text-muted-foreground text-center py-4">
              Complete some workouts to see your muscle group distribution.
            </p>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-3 sm:grid-cols-2">
        {/* Personal Records */}
        <Card>
          <CardHeader className="pb-2 sm:pb-3">
            <CardTitle className="text-sm sm:text-base flex items-center gap-2">
              <Trophy className="size-4" />
              Personal Records
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm">Your heaviest lifts</CardDescription>
          </CardHeader>
          <CardContent>
            {stats.personalRecords.length > 0 ? (
              <div className="space-y-2.5">
                {stats.personalRecords.map((record, index) => {
                  const exercise = exercisesList.find((e) => e.id === record.exerciseId)
                  if (!exercise) return null
                  return (
                    <div
                      key={record.exerciseId}
                      className="flex items-center justify-between gap-2"
                    >
                      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                        <span className={cn(
                          "flex items-center justify-center size-5 sm:size-6 rounded-full text-[10px] sm:text-xs font-bold shrink-0",
                          index === 0 ? "bg-foreground text-background" : "bg-muted"
                        )}>
                          {index + 1}
                        </span>
                        <div className="min-w-0">
                          <p className="font-medium text-xs sm:text-sm truncate">{exercise.name}</p>
                          <p className={cn(
                            "text-[10px] sm:text-xs capitalize",
                            muscleGroupColors[exercise.muscleGroup]
                          )}>
                            {exercise.muscleGroup}
                          </p>
                        </div>
                      </div>
                      <p className="font-bold text-sm sm:text-base tabular-nums shrink-0">{record.maxWeight} kg</p>
                    </div>
                  )
                })}
              </div>
            ) : (
              <p className="text-xs sm:text-sm text-muted-foreground text-center py-4">
                Log some weighted exercises to see your personal records.
              </p>
            )}
          </CardContent>
        </Card>

        {/* Top Exercises by Volume */}
        <Card>
          <CardHeader className="pb-2 sm:pb-3">
            <CardTitle className="text-sm sm:text-base flex items-center gap-2">
              <Target className="size-4" />
              Most Trained
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm">Exercises by total volume</CardDescription>
          </CardHeader>
          <CardContent>
            {stats.topExercises.length > 0 ? (
              <div className="space-y-2.5">
                {stats.topExercises.map((exerciseStat, index) => {
                  const exercise = exercisesList.find((e) => e.id === exerciseStat.exerciseId)
                  if (!exercise) return null
                  return (
                    <div
                      key={exerciseStat.exerciseId}
                      className="flex items-center justify-between gap-2"
                    >
                      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                        <span className={cn(
                          "flex items-center justify-center size-5 sm:size-6 rounded-full text-[10px] sm:text-xs font-bold shrink-0",
                          index === 0 ? "bg-foreground text-background" : "bg-muted"
                        )}>
                          {index + 1}
                        </span>
                        <div className="min-w-0">
                          <p className="font-medium text-xs sm:text-sm truncate">{exercise.name}</p>
                          <p className="text-[10px] sm:text-xs text-muted-foreground">
                            {exerciseStat.totalSets} sets
                          </p>
                        </div>
                      </div>
                      <p className="text-xs sm:text-sm text-muted-foreground tabular-nums shrink-0">
                        {formatVolume(exerciseStat.totalVolume)} kg
                      </p>
                    </div>
                  )
                })}
              </div>
            ) : (
              <p className="text-xs sm:text-sm text-muted-foreground text-center py-4">
                Complete some workouts to see your most trained exercises.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader className="pb-2 sm:pb-3">
          <CardTitle className="text-sm sm:text-base">Recent Activity</CardTitle>
          <CardDescription className="text-xs sm:text-sm">Your last completed workouts</CardDescription>
        </CardHeader>
        <CardContent>
          {workouts.filter((w) => w.completed && w.exercises.length > 0).length > 0 ? (
            <div className="space-y-0">
              {workouts
                .filter((w) => w.completed && w.exercises.length > 0)
                .sort((a, b) => b.date.localeCompare(a.date))
                .slice(0, 5)
                .map((workout) => {
                  const totalSets = workout.exercises.reduce(
                    (acc, we) => acc + we.sets.filter((s) => s.completed).length,
                    0
                  )
                  const totalVolume = workout.exercises.reduce((acc, we) => {
                    return acc + we.sets.reduce((setAcc, set) => {
                      if (set.completed) {
                        return setAcc + set.weight * set.reps
                      }
                      return setAcc
                    }, 0)
                  }, 0)
                  
                  return (
                    <div
                      key={workout.id}
                      className="flex items-center justify-between py-2.5 border-b last:border-0"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-sm truncate">{workout.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(workout.date + 'T00:00:00').toLocaleDateString('en-US', {
                            weekday: 'short',
                            month: 'short',
                            day: 'numeric',
                          })}
                        </p>
                      </div>
                      <div className="text-right shrink-0 ml-3">
                        <p className="text-xs sm:text-sm font-medium tabular-nums">{totalSets} sets</p>
                        <p className="text-[10px] sm:text-xs text-muted-foreground tabular-nums">
                          {formatVolume(totalVolume)} kg
                        </p>
                      </div>
                    </div>
                  )
                })}
            </div>
          ) : (
            <p className="text-xs sm:text-sm text-muted-foreground text-center py-4">
              No completed workouts yet. Finish a workout to see your activity.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
