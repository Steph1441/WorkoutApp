'use client'

import { useState } from 'react'
import type { Workout, Exercise, WorkoutSet, Routine } from '@/lib/types'
import { exercises as exercisesList, muscleGroupColors, fullDayNames } from '@/lib/data'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import { 
  Sheet, 
  SheetContent, 
  SheetHeader, 
  SheetTitle, 
  SheetTrigger 
} from '@/components/ui/sheet'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu'
import { 
  Plus, 
  Trash2, 
  ChevronDown, 
  ChevronUp, 
  Check, 
  MoreHorizontal,
  Search,
  FileText,
  Pencil
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface TodayWorkoutProps {
  workout: Workout | undefined
  selectedDate: string
  exercises: Exercise[]
  routines: Routine[]
  onCreateWorkout: () => void
  onAddExercise: (exerciseId: string) => void
  onRemoveExercise: (exerciseId: string) => void
  onUpdateSet: (exerciseId: string, setId: string, updates: Partial<WorkoutSet>) => void
  onAddSet: (exerciseId: string) => void
  onRemoveSet: (exerciseId: string, setId: string) => void
  onToggleExerciseComplete: (exerciseId: string) => void
  onUpdateNotes: (exerciseId: string, notes: string) => void
  onMarkComplete: () => void
  onUpdateName: (name: string) => void
  onApplyRoutine: (routineId: string) => void
}

export function TodayWorkout({
  workout,
  selectedDate,
  routines,
  onCreateWorkout,
  onAddExercise,
  onRemoveExercise,
  onUpdateSet,
  onAddSet,
  onRemoveSet,
  onToggleExerciseComplete,
  onUpdateNotes,
  onMarkComplete,
  onUpdateName,
  onApplyRoutine,
}: TodayWorkoutProps) {
  const [expandedExercises, setExpandedExercises] = useState<Set<string>>(new Set())
  const [searchQuery, setSearchQuery] = useState('')
  const [isAddExerciseOpen, setIsAddExerciseOpen] = useState(false)
  const [editingName, setEditingName] = useState(false)
  const [tempName, setTempName] = useState('')

  const date = new Date(selectedDate + 'T00:00:00')
  const dayOfWeek = date.getDay()
  const dayName = fullDayNames[dayOfWeek === 0 ? 6 : dayOfWeek - 1]
  const isToday = selectedDate === new Date().toISOString().split('T')[0]

  const toggleExpanded = (id: string) => {
    setExpandedExercises((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  const filteredExercises = exercisesList.filter(
    (e) =>
      e.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.muscleGroup.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const groupedExercises = filteredExercises.reduce((acc, exercise) => {
    const group = exercise.muscleGroup
    if (!acc[group]) acc[group] = []
    acc[group].push(exercise)
    return acc
  }, {} as Record<string, Exercise[]>)

  const completedCount = workout?.exercises.filter((e) => e.completed).length || 0
  const totalCount = workout?.exercises.length || 0
  const progress = totalCount > 0 ? (completedCount / totalCount) * 100 : 0

  const handleStartEditing = () => {
    setTempName(workout?.name || '')
    setEditingName(true)
  }

  const handleSaveName = () => {
    if (tempName.trim()) {
      onUpdateName(tempName.trim())
    }
    setEditingName(false)
  }

  if (!workout) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">
            {isToday ? 'Today' : dayName}
          </h2>
          <p className="text-muted-foreground">
            {date.toLocaleDateString('en-US', { 
              weekday: isToday ? 'long' : undefined, 
              month: 'long', 
              day: 'numeric' 
            })}
          </p>
        </div>

        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <div className="rounded-full bg-muted p-4 mb-4">
              <FileText className="size-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold mb-2">No workout planned</h3>
            <p className="text-sm text-muted-foreground mb-6 max-w-sm">
              Start from scratch or use one of your saved routines to quickly set up your workout.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <Button onClick={onCreateWorkout}>
                <Plus className="size-4 mr-2" />
                New Workout
              </Button>
              {routines.length > 0 && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline">
                      Use Routine
                      <ChevronDown className="size-4 ml-2" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="center">
                    {routines.map((routine) => (
                      <DropdownMenuItem
                        key={routine.id}
                        onClick={() => onApplyRoutine(routine.id)}
                      >
                        <span className="font-medium">{routine.name}</span>
                        <span className="ml-2 text-muted-foreground text-xs">
                          {routine.exercises.length} exercises
                        </span>
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-muted-foreground mb-1">
            {date.toLocaleDateString('en-US', { 
              weekday: 'long', 
              month: 'long', 
              day: 'numeric' 
            })}
          </p>
          {editingName ? (
            <div className="flex items-center gap-2">
              <Input
                value={tempName}
                onChange={(e) => setTempName(e.target.value)}
                onBlur={handleSaveName}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSaveName()
                  if (e.key === 'Escape') setEditingName(false)
                }}
                className="h-9 text-xl font-bold w-48"
                autoFocus
              />
            </div>
          ) : (
            <button
              onClick={handleStartEditing}
              className="flex items-center gap-2 group"
            >
              <h2 className="text-2xl font-bold tracking-tight">{workout.name}</h2>
              <Pencil className="size-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
            </button>
          )}
        </div>
        {totalCount > 0 && (
          <div className="text-right">
            <p className="text-sm font-medium">{completedCount}/{totalCount}</p>
            <p className="text-xs text-muted-foreground">completed</p>
          </div>
        )}
      </div>

      {/* Progress Bar */}
      {totalCount > 0 && (
        <div className="h-2 bg-muted rounded-full overflow-hidden">
          <div
            className="h-full bg-foreground transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}

      {/* Exercises */}
      <div className="space-y-3">
        {workout.exercises.map((workoutExercise) => {
          const exercise = exercisesList.find((e) => e.id === workoutExercise.exerciseId)
          if (!exercise) return null

          const isExpanded = expandedExercises.has(workoutExercise.id)
          const completedSets = workoutExercise.sets.filter((s) => s.completed).length

          return (
            <Card key={workoutExercise.id} className={cn(
              "transition-colors",
              workoutExercise.completed && "bg-muted/50"
            )}>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Checkbox
                      checked={workoutExercise.completed}
                      onCheckedChange={() => onToggleExerciseComplete(workoutExercise.id)}
                    />
                    <div>
                      <CardTitle className={cn(
                        "text-base font-semibold",
                        workoutExercise.completed && "line-through text-muted-foreground"
                      )}>
                        {exercise.name}
                      </CardTitle>
                      <div className="flex items-center gap-2 mt-1">
                        <span className={cn(
                          "text-xs px-2 py-0.5 rounded-full font-medium capitalize",
                          muscleGroupColors[exercise.muscleGroup]
                        )}>
                          {exercise.muscleGroup}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {completedSets}/{workoutExercise.sets.length} sets
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-8"
                      onClick={() => toggleExpanded(workoutExercise.id)}
                    >
                      {isExpanded ? (
                        <ChevronUp className="size-4" />
                      ) : (
                        <ChevronDown className="size-4" />
                      )}
                    </Button>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="size-8">
                          <MoreHorizontal className="size-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => onAddSet(workoutExercise.id)}>
                          <Plus className="size-4 mr-2" />
                          Add Set
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem 
                          onClick={() => onRemoveExercise(workoutExercise.id)}
                          className="text-destructive focus:text-destructive"
                        >
                          <Trash2 className="size-4 mr-2" />
                          Remove Exercise
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              </CardHeader>

              {isExpanded && (
                <CardContent className="pt-2">
                  {/* Sets */}
                  <div className="space-y-2">
                    <div className="grid grid-cols-[auto_1fr_1fr_auto] gap-2 text-xs font-medium text-muted-foreground px-1">
                      <span className="w-6"></span>
                      <span>Reps</span>
                      <span>Weight (lbs)</span>
                      <span className="w-8"></span>
                    </div>
                    {workoutExercise.sets.map((set, index) => (
                      <div
                        key={set.id}
                        className="grid grid-cols-[auto_1fr_1fr_auto] gap-2 items-center"
                      >
                        <span className="w-6 text-xs text-muted-foreground text-center">
                          {index + 1}
                        </span>
                        <Input
                          type="number"
                          value={set.reps}
                          onChange={(e) =>
                            onUpdateSet(workoutExercise.id, set.id, {
                              reps: parseInt(e.target.value) || 0,
                            })
                          }
                          className="h-9"
                        />
                        <Input
                          type="number"
                          value={set.weight}
                          onChange={(e) =>
                            onUpdateSet(workoutExercise.id, set.id, {
                              weight: parseInt(e.target.value) || 0,
                            })
                          }
                          className="h-9"
                        />
                        <div className="flex items-center gap-1">
                          <Checkbox
                            checked={set.completed}
                            onCheckedChange={(checked) =>
                              onUpdateSet(workoutExercise.id, set.id, {
                                completed: !!checked,
                              })
                            }
                          />
                          {workoutExercise.sets.length > 1 && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="size-7 text-muted-foreground hover:text-destructive"
                              onClick={() => onRemoveSet(workoutExercise.id, set.id)}
                            >
                              <Trash2 className="size-3" />
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-full mt-2"
                      onClick={() => onAddSet(workoutExercise.id)}
                    >
                      <Plus className="size-4 mr-2" />
                      Add Set
                    </Button>
                  </div>

                  {/* Notes */}
                  <div className="mt-4 pt-4 border-t">
                    <Input
                      placeholder="Add notes..."
                      value={workoutExercise.notes}
                      onChange={(e) => onUpdateNotes(workoutExercise.id, e.target.value)}
                      className="text-sm"
                    />
                  </div>
                </CardContent>
              )}
            </Card>
          )
        })}
      </div>

      {/* Add Exercise */}
      <Sheet open={isAddExerciseOpen} onOpenChange={setIsAddExerciseOpen}>
        <SheetTrigger asChild>
          <Button variant="outline" className="w-full">
            <Plus className="size-4 mr-2" />
            Add Exercise
          </Button>
        </SheetTrigger>
        <SheetContent side="bottom" className="h-[80vh]">
          <SheetHeader>
            <SheetTitle>Add Exercise</SheetTitle>
          </SheetHeader>
          <div className="mt-4 space-y-4 overflow-auto h-[calc(100%-4rem)]">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input
                placeholder="Search exercises..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <div className="space-y-4 pr-2">
              {Object.entries(groupedExercises).map(([group, exercises]) => (
                <div key={group}>
                  <h4 className="text-sm font-semibold capitalize mb-2 text-muted-foreground">
                    {group}
                  </h4>
                  <div className="space-y-1">
                    {exercises.map((exercise) => {
                      const isAdded = workout.exercises.some(
                        (we) => we.exerciseId === exercise.id
                      )
                      return (
                        <button
                          key={exercise.id}
                          onClick={() => {
                            if (!isAdded) {
                              onAddExercise(exercise.id)
                            }
                          }}
                          disabled={isAdded}
                          className={cn(
                            "w-full flex items-center justify-between p-3 rounded-lg text-left transition-colors",
                            isAdded
                              ? "bg-muted text-muted-foreground cursor-not-allowed"
                              : "hover:bg-muted"
                          )}
                        >
                          <span className="font-medium">{exercise.name}</span>
                          {isAdded && (
                            <Check className="size-4 text-muted-foreground" />
                          )}
                        </button>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </SheetContent>
      </Sheet>

      {/* Complete Workout */}
      {totalCount > 0 && !workout.completed && (
        <Button
          onClick={onMarkComplete}
          className="w-full"
          size="lg"
        >
          <Check className="size-4 mr-2" />
          Complete Workout
        </Button>
      )}

      {workout.completed && (
        <Card className="bg-muted/50 border-dashed">
          <CardContent className="py-6 text-center">
            <div className="inline-flex items-center justify-center size-12 rounded-full bg-foreground text-background mb-3">
              <Check className="size-6" />
            </div>
            <h3 className="font-semibold">Workout Complete!</h3>
            <p className="text-sm text-muted-foreground">Great job finishing your workout.</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
