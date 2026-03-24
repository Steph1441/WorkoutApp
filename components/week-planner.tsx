'use client'

import { useState } from 'react'
import type { Workout, Routine } from '@/lib/types'
import { dayNames, fullDayNames, exercises as exercisesList } from '@/lib/data'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu'
import { ChevronLeft, ChevronRight, Check, Dumbbell, MoreHorizontal, Copy } from 'lucide-react'
import { cn } from '@/lib/utils'

interface WeekPlannerProps {
  workouts: Workout[]
  routines: Routine[]
  selectedDate: string
  onSelectDate: (date: string) => void
  onApplyRoutine: (routineId: string, date: string) => void
}

export function WeekPlanner({
  workouts,
  routines,
  selectedDate,
  onSelectDate,
  onApplyRoutine,
}: WeekPlannerProps) {
  const [weekOffset, setWeekOffset] = useState(0)

  // Calculate current week dates
  const getWeekDates = (offset: number) => {
    const today = new Date()
    const currentDay = today.getDay()
    const monday = new Date(today)
    monday.setDate(today.getDate() - (currentDay === 0 ? 6 : currentDay - 1) + offset * 7)

    const dates: string[] = []
    for (let i = 0; i < 7; i++) {
      const date = new Date(monday)
      date.setDate(monday.getDate() + i)
      dates.push(date.toISOString().split('T')[0])
    }
    return dates
  }

  const weekDates = getWeekDates(weekOffset)
  const todayStr = new Date().toISOString().split('T')[0]

  // Get week range for display
  const startDate = new Date(weekDates[0] + 'T00:00:00')
  const endDate = new Date(weekDates[6] + 'T00:00:00')
  const weekLabel =
    startDate.getMonth() === endDate.getMonth()
      ? `${startDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })} - ${endDate.getDate()}`
      : `${startDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${endDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`

  const getWorkoutForDate = (date: string) => workouts.find((w) => w.date === date)

  // Calculate week stats
  const weekWorkouts = weekDates
    .map(getWorkoutForDate)
    .filter((w): w is Workout => w !== undefined && w.exercises.length > 0)
  const completedWorkouts = weekWorkouts.filter((w) => w.completed).length
  const totalPlanned = weekWorkouts.length

  return (
    <div className="space-y-5">
      {/* Header with Week Navigation */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Week Planner</h2>
          <p className="text-sm text-muted-foreground mt-0.5">{weekLabel}</p>
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="size-8"
            onClick={() => setWeekOffset((prev) => prev - 1)}
          >
            <ChevronLeft className="size-4" />
          </Button>
          {weekOffset !== 0 && (
            <Button
              variant="ghost"
              size="sm"
              className="h-8 px-2.5 text-xs"
              onClick={() => setWeekOffset(0)}
            >
              Today
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon"
            className="size-8"
            onClick={() => setWeekOffset((prev) => prev + 1)}
          >
            <ChevronRight className="size-4" />
          </Button>
        </div>
      </div>

      {/* Week Stats */}
      {totalPlanned > 0 && (
        <Card>
          <CardContent className="py-3 sm:py-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">This Week</p>
                <p className="text-xl sm:text-2xl font-bold tabular-nums">
                  {completedWorkouts}/{totalPlanned}
                </p>
                <p className="text-[10px] sm:text-xs text-muted-foreground">workouts completed</p>
              </div>
              <div className="flex gap-1">
                {weekDates.map((date) => {
                  const workout = getWorkoutForDate(date)
                  const hasWorkout = workout && workout.exercises.length > 0
                  const isCompleted = workout?.completed
                  return (
                    <div
                      key={date}
                      className={cn(
                        'size-2.5 sm:size-3 rounded-full transition-colors',
                        !hasWorkout && 'bg-muted',
                        hasWorkout && !isCompleted && 'bg-foreground/30',
                        isCompleted && 'bg-foreground'
                      )}
                    />
                  )
                })}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Week Days Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 sm:gap-2.5">
        {weekDates.map((date, index) => {
          const workout = getWorkoutForDate(date)
          const isToday = date === todayStr
          const hasWorkout = workout && workout.exercises.length > 0
          const isRestDay = workout && workout.exercises.length === 0

          return (
            <Card
              key={date}
              className={cn(
                'cursor-pointer transition-all hover:bg-muted/30 active:scale-[0.98]',
                isToday && 'ring-2 ring-foreground ring-offset-2 ring-offset-background',
                workout?.completed && 'bg-muted/40'
              )}
              onClick={() => onSelectDate(date)}
            >
              <CardHeader className="p-2.5 sm:p-3 pb-1.5 sm:pb-2">
                <div className="flex items-center justify-between">
                  <div>
                    <p className={cn(
                      'text-[10px] sm:text-xs font-medium uppercase tracking-wide',
                      isToday ? 'text-foreground' : 'text-muted-foreground'
                    )}>
                      {isToday ? 'Today' : dayNames[index]}
                    </p>
                    <CardTitle className="text-base sm:text-lg tabular-nums">
                      {new Date(date + 'T00:00:00').getDate()}
                    </CardTitle>
                  </div>
                  {workout?.completed && (
                    <div className="rounded-full bg-foreground p-0.5 sm:p-1">
                      <Check className="size-2.5 sm:size-3 text-background" />
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent className="p-2.5 sm:p-3 pt-0">
                {hasWorkout ? (
                  <div>
                    <p className={cn(
                      'font-medium text-xs sm:text-sm truncate',
                      workout.completed && 'text-muted-foreground'
                    )}>
                      {workout.name}
                    </p>
                    <p className="text-[10px] sm:text-xs text-muted-foreground mt-0.5">
                      {workout.exercises.length} exercise{workout.exercises.length !== 1 ? 's' : ''}
                    </p>
                    {/* Exercise preview - hide on mobile for cleaner look */}
                    <div className="mt-1.5 space-y-0.5 hidden lg:block">
                      {workout.exercises.slice(0, 2).map((we) => {
                        const exercise = exercisesList.find((e) => e.id === we.exerciseId)
                        return exercise ? (
                          <p
                            key={we.id}
                            className={cn(
                              'text-[10px] truncate',
                              we.completed ? 'text-muted-foreground line-through' : 'text-muted-foreground'
                            )}
                          >
                            {exercise.name}
                          </p>
                        ) : null
                      })}
                      {workout.exercises.length > 2 && (
                        <p className="text-[10px] text-muted-foreground">
                          +{workout.exercises.length - 2} more
                        </p>
                      )}
                    </div>
                  </div>
                ) : isRestDay ? (
                  <p className="text-xs sm:text-sm text-muted-foreground">Rest Day</p>
                ) : (
                  <div className="flex flex-col gap-1.5">
                    <p className="text-xs text-muted-foreground">No workout</p>
                    {routines.length > 0 && (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                          <Button variant="outline" size="sm" className="w-full h-7 text-xs">
                            <Copy className="size-3 mr-1" />
                            Add
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="start">
                          <DropdownMenuLabel className="text-xs">Apply Routine</DropdownMenuLabel>
                          <DropdownMenuSeparator />
                          {routines.map((routine) => (
                            <DropdownMenuItem
                              key={routine.id}
                              onClick={(e) => {
                                e.stopPropagation()
                                onApplyRoutine(routine.id, date)
                              }}
                              className="text-sm"
                            >
                              {routine.name}
                            </DropdownMenuItem>
                          ))}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader className="pb-2 sm:pb-3">
          <CardTitle className="text-sm sm:text-base">Quick Actions</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-1.5 sm:gap-2">
          {routines.slice(0, 4).map((routine) => (
            <DropdownMenu key={routine.id}>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="h-8 text-xs sm:text-sm">
                  <Dumbbell className="size-3 mr-1.5" />
                  {routine.name}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuLabel className="text-xs">Apply to</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {weekDates.map((date, index) => {
                  const dateObj = new Date(date + 'T00:00:00')
                  return (
                    <DropdownMenuItem
                      key={date}
                      onClick={() => onApplyRoutine(routine.id, date)}
                      className="text-sm"
                    >
                      {fullDayNames[index]} ({dateObj.getDate()})
                    </DropdownMenuItem>
                  )
                })}
              </DropdownMenuContent>
            </DropdownMenu>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}
