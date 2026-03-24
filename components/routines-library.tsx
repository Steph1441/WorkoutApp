'use client'

import { useState } from 'react'
import type { Routine, Exercise, Workout } from '@/lib/types'
import { muscleGroupColors, exercises as exercisesList } from '@/lib/data'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetFooter,
  SheetDescription,
} from '@/components/ui/sheet'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Plus, Play, MoreHorizontal, Trash2, FileText, Dumbbell } from 'lucide-react'
import { cn } from '@/lib/utils'

interface RoutinesLibraryProps {
  routines: Routine[]
  exercises: Exercise[]
  workouts: Workout[]
  onSaveAsRoutine: (workoutId: string, name: string, description: string) => void
  onDeleteRoutine: (routineId: string) => void
  onApplyRoutine: (routineId: string) => void
}

export function RoutinesLibrary({
  routines,
  workouts,
  onSaveAsRoutine,
  onDeleteRoutine,
  onApplyRoutine,
}: RoutinesLibraryProps) {
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [selectedWorkout, setSelectedWorkout] = useState<string>('')
  const [routineName, setRoutineName] = useState('')
  const [routineDescription, setRoutineDescription] = useState('')
  const [deleteRoutineId, setDeleteRoutineId] = useState<string | null>(null)
  const [expandedRoutine, setExpandedRoutine] = useState<string | null>(null)

  const workoutsWithExercises = workouts.filter((w) => w.exercises.length > 0)

  const handleCreateRoutine = () => {
    if (selectedWorkout && routineName.trim()) {
      onSaveAsRoutine(selectedWorkout, routineName.trim(), routineDescription.trim())
      setIsCreateOpen(false)
      setSelectedWorkout('')
      setRoutineName('')
      setRoutineDescription('')
    }
  }

  const handleDeleteConfirm = () => {
    if (deleteRoutineId) {
      onDeleteRoutine(deleteRoutineId)
      setDeleteRoutineId(null)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Routines</h2>
          <p className="text-muted-foreground">Save and reuse your favorite workouts</p>
        </div>
        <Sheet open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <SheetTrigger asChild>
            <Button>
              <Plus className="size-4 mr-2" />
              New Routine
            </Button>
          </SheetTrigger>
          <SheetContent>
            <SheetHeader>
              <SheetTitle>Create Routine</SheetTitle>
              <SheetDescription>
                Save a workout as a reusable routine template.
              </SheetDescription>
            </SheetHeader>
            <div className="mt-6 space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Routine Name</label>
                <Input
                  placeholder="e.g., Push Day"
                  value={routineName}
                  onChange={(e) => setRoutineName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Description (optional)</label>
                <Input
                  placeholder="e.g., Chest, shoulders, and triceps"
                  value={routineDescription}
                  onChange={(e) => setRoutineDescription(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Based on Workout</label>
                {workoutsWithExercises.length > 0 ? (
                  <div className="space-y-2">
                    {workoutsWithExercises.map((workout) => (
                      <button
                        key={workout.id}
                        onClick={() => setSelectedWorkout(workout.id)}
                        className={cn(
                          'w-full p-3 rounded-lg border text-left transition-colors',
                          selectedWorkout === workout.id
                            ? 'border-foreground bg-muted'
                            : 'border-border hover:bg-muted/50'
                        )}
                      >
                        <p className="font-medium">{workout.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {workout.exercises.length} exercises • {new Date(workout.date + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </p>
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground py-4 text-center">
                    No workouts with exercises yet. Create a workout first.
                  </p>
                )}
              </div>
            </div>
            <SheetFooter className="mt-6">
              <Button
                onClick={handleCreateRoutine}
                disabled={!selectedWorkout || !routineName.trim()}
                className="w-full"
              >
                Create Routine
              </Button>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      </div>

      {/* Routines Grid */}
      {routines.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {routines.map((routine) => {
            const isExpanded = expandedRoutine === routine.id
            
            return (
              <Card 
                key={routine.id}
                className={cn(
                  "transition-all",
                  isExpanded && "ring-1 ring-border"
                )}
              >
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-lg truncate">{routine.name}</CardTitle>
                      {routine.description && (
                        <CardDescription className="mt-1 truncate">
                          {routine.description}
                        </CardDescription>
                      )}
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="size-8 shrink-0">
                          <MoreHorizontal className="size-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => onApplyRoutine(routine.id)}>
                          <Play className="size-4 mr-2" />
                          Start Today
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          onClick={() => setDeleteRoutineId(routine.id)}
                          className="text-destructive focus:text-destructive"
                        >
                          <Trash2 className="size-4 mr-2" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
                    <Dumbbell className="size-4" />
                    <span>{routine.exercises.length} exercise{routine.exercises.length !== 1 ? 's' : ''}</span>
                  </div>

                  {/* Exercise List Preview */}
                  <div className="space-y-1.5">
                    {(isExpanded ? routine.exercises : routine.exercises.slice(0, 3)).map((re, index) => {
                      const exercise = exercisesList.find((e) => e.id === re.exerciseId)
                      if (!exercise) return null
                      return (
                        <div
                          key={index}
                          className="flex items-center justify-between text-sm py-1"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span className={cn(
                              "size-2 rounded-full shrink-0",
                              muscleGroupColors[exercise.muscleGroup].split(' ')[0]
                            )} />
                            <span className="truncate">{exercise.name}</span>
                          </div>
                          <span className="text-muted-foreground text-xs shrink-0 ml-2">
                            {re.defaultSets}x{re.defaultReps}
                          </span>
                        </div>
                      )
                    })}
                    {routine.exercises.length > 3 && (
                      <button
                        onClick={() => setExpandedRoutine(isExpanded ? null : routine.id)}
                        className="text-sm text-muted-foreground hover:text-foreground transition-colors pt-1"
                      >
                        {isExpanded ? 'Show less' : `+${routine.exercises.length - 3} more`}
                      </button>
                    )}
                  </div>

                  <Button
                    variant="outline"
                    className="w-full mt-4"
                    onClick={() => onApplyRoutine(routine.id)}
                  >
                    <Play className="size-4 mr-2" />
                    Start Today
                  </Button>
                </CardContent>
              </Card>
            )
          })}
        </div>
      ) : (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <div className="rounded-full bg-muted p-4 mb-4">
              <FileText className="size-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold mb-2">No routines yet</h3>
            <p className="text-sm text-muted-foreground mb-6 max-w-sm">
              Create routines to quickly set up your workouts. Start by saving one of your existing workouts.
            </p>
            <Button onClick={() => setIsCreateOpen(true)}>
              <Plus className="size-4 mr-2" />
              Create Your First Routine
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteRoutineId} onOpenChange={() => setDeleteRoutineId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Routine?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete this routine from your library.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteConfirm}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
