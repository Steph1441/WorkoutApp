import type { Exercise, Workout, Routine, MuscleGroup } from './types'

// Helper to get dates for the current week
function getWeekDates(): string[] {
  const today = new Date()
  const currentDay = today.getDay()
  const monday = new Date(today)
  monday.setDate(today.getDate() - (currentDay === 0 ? 6 : currentDay - 1))
  
  const dates: string[] = []
  for (let i = 0; i < 7; i++) {
    const date = new Date(monday)
    date.setDate(monday.getDate() + i)
    dates.push(date.toISOString().split('T')[0])
  }
  return dates
}

// Exercise library
export const exercises: Exercise[] = [
  // Chest
  { id: 'bench-press', name: 'Bench Press', muscleGroup: 'chest' },
  { id: 'incline-bench', name: 'Incline Bench Press', muscleGroup: 'chest' },
  { id: 'dumbbell-fly', name: 'Dumbbell Fly', muscleGroup: 'chest' },
  { id: 'push-ups', name: 'Push-ups', muscleGroup: 'chest' },
  
  // Back
  { id: 'deadlift', name: 'Deadlift', muscleGroup: 'back' },
  { id: 'barbell-row', name: 'Barbell Row', muscleGroup: 'back' },
  { id: 'lat-pulldown', name: 'Lat Pulldown', muscleGroup: 'back' },
  { id: 'pull-ups', name: 'Pull-ups', muscleGroup: 'back' },
  { id: 'seated-row', name: 'Seated Cable Row', muscleGroup: 'back' },
  
  // Shoulders
  { id: 'overhead-press', name: 'Overhead Press', muscleGroup: 'shoulders' },
  { id: 'lateral-raise', name: 'Lateral Raise', muscleGroup: 'shoulders' },
  { id: 'face-pull', name: 'Face Pull', muscleGroup: 'shoulders' },
  { id: 'front-raise', name: 'Front Raise', muscleGroup: 'shoulders' },
  
  // Arms
  { id: 'bicep-curl', name: 'Bicep Curl', muscleGroup: 'biceps' },
  { id: 'hammer-curl', name: 'Hammer Curl', muscleGroup: 'biceps' },
  { id: 'tricep-dip', name: 'Tricep Dip', muscleGroup: 'triceps' },
  { id: 'tricep-pushdown', name: 'Tricep Pushdown', muscleGroup: 'triceps' },
  { id: 'skull-crusher', name: 'Skull Crusher', muscleGroup: 'triceps' },
  
  // Legs
  { id: 'squat', name: 'Squat', muscleGroup: 'legs' },
  { id: 'leg-press', name: 'Leg Press', muscleGroup: 'legs' },
  { id: 'romanian-deadlift', name: 'Romanian Deadlift', muscleGroup: 'legs' },
  { id: 'lunges', name: 'Lunges', muscleGroup: 'legs' },
  { id: 'leg-curl', name: 'Leg Curl', muscleGroup: 'legs' },
  { id: 'leg-extension', name: 'Leg Extension', muscleGroup: 'legs' },
  { id: 'calf-raise', name: 'Calf Raise', muscleGroup: 'legs' },
  
  // Core
  { id: 'plank', name: 'Plank', muscleGroup: 'core' },
  { id: 'crunches', name: 'Crunches', muscleGroup: 'core' },
  { id: 'leg-raise', name: 'Hanging Leg Raise', muscleGroup: 'core' },
  { id: 'russian-twist', name: 'Russian Twist', muscleGroup: 'core' },
]

// Sample routines
export const defaultRoutines: Routine[] = [
  {
    id: 'push-day',
    name: 'Push Day',
    description: 'Chest, shoulders, and triceps',
    exercises: [
      { exerciseId: 'bench-press', defaultSets: 4, defaultReps: 8, defaultWeight: 135 },
      { exerciseId: 'incline-bench', defaultSets: 3, defaultReps: 10, defaultWeight: 95 },
      { exerciseId: 'overhead-press', defaultSets: 3, defaultReps: 10, defaultWeight: 65 },
      { exerciseId: 'lateral-raise', defaultSets: 3, defaultReps: 12, defaultWeight: 15 },
      { exerciseId: 'tricep-pushdown', defaultSets: 3, defaultReps: 12, defaultWeight: 40 },
    ],
  },
  {
    id: 'pull-day',
    name: 'Pull Day',
    description: 'Back and biceps',
    exercises: [
      { exerciseId: 'deadlift', defaultSets: 4, defaultReps: 5, defaultWeight: 185 },
      { exerciseId: 'barbell-row', defaultSets: 4, defaultReps: 8, defaultWeight: 115 },
      { exerciseId: 'lat-pulldown', defaultSets: 3, defaultReps: 10, defaultWeight: 100 },
      { exerciseId: 'face-pull', defaultSets: 3, defaultReps: 15, defaultWeight: 30 },
      { exerciseId: 'bicep-curl', defaultSets: 3, defaultReps: 12, defaultWeight: 25 },
    ],
  },
  {
    id: 'leg-day',
    name: 'Leg Day',
    description: 'Quads, hamstrings, and calves',
    exercises: [
      { exerciseId: 'squat', defaultSets: 4, defaultReps: 6, defaultWeight: 185 },
      { exerciseId: 'leg-press', defaultSets: 3, defaultReps: 10, defaultWeight: 270 },
      { exerciseId: 'romanian-deadlift', defaultSets: 3, defaultReps: 10, defaultWeight: 135 },
      { exerciseId: 'leg-curl', defaultSets: 3, defaultReps: 12, defaultWeight: 60 },
      { exerciseId: 'calf-raise', defaultSets: 4, defaultReps: 15, defaultWeight: 90 },
    ],
  },
  {
    id: 'full-body',
    name: 'Full Body',
    description: 'All major muscle groups',
    exercises: [
      { exerciseId: 'squat', defaultSets: 3, defaultReps: 8, defaultWeight: 155 },
      { exerciseId: 'bench-press', defaultSets: 3, defaultReps: 8, defaultWeight: 115 },
      { exerciseId: 'barbell-row', defaultSets: 3, defaultReps: 8, defaultWeight: 95 },
      { exerciseId: 'overhead-press', defaultSets: 3, defaultReps: 10, defaultWeight: 55 },
      { exerciseId: 'bicep-curl', defaultSets: 2, defaultReps: 12, defaultWeight: 20 },
    ],
  },
]

// Generate sample workouts for the current week
export function generateSampleWorkouts(): Workout[] {
  const weekDates = getWeekDates()
  const today = new Date().toISOString().split('T')[0]
  
  const workouts: Workout[] = [
    // Monday - Push Day
    {
      id: 'workout-mon',
      date: weekDates[0],
      name: 'Push Day',
      completed: weekDates[0] < today,
      exercises: [
        {
          id: 'we-1',
          exerciseId: 'bench-press',
          notes: '',
          completed: weekDates[0] < today,
          sets: [
            { id: 's1', reps: 8, weight: 135, completed: weekDates[0] < today },
            { id: 's2', reps: 8, weight: 135, completed: weekDates[0] < today },
            { id: 's3', reps: 7, weight: 135, completed: weekDates[0] < today },
            { id: 's4', reps: 6, weight: 135, completed: weekDates[0] < today },
          ],
        },
        {
          id: 'we-2',
          exerciseId: 'overhead-press',
          notes: '',
          completed: weekDates[0] < today,
          sets: [
            { id: 's5', reps: 10, weight: 65, completed: weekDates[0] < today },
            { id: 's6', reps: 10, weight: 65, completed: weekDates[0] < today },
            { id: 's7', reps: 8, weight: 65, completed: weekDates[0] < today },
          ],
        },
        {
          id: 'we-3',
          exerciseId: 'lateral-raise',
          notes: 'Keep controlled',
          completed: weekDates[0] < today,
          sets: [
            { id: 's8', reps: 12, weight: 15, completed: weekDates[0] < today },
            { id: 's9', reps: 12, weight: 15, completed: weekDates[0] < today },
            { id: 's10', reps: 10, weight: 15, completed: weekDates[0] < today },
          ],
        },
        {
          id: 'we-4',
          exerciseId: 'tricep-pushdown',
          notes: '',
          completed: weekDates[0] < today,
          sets: [
            { id: 's11', reps: 12, weight: 40, completed: weekDates[0] < today },
            { id: 's12', reps: 12, weight: 40, completed: weekDates[0] < today },
            { id: 's13', reps: 10, weight: 40, completed: weekDates[0] < today },
          ],
        },
      ],
    },
    // Tuesday - Pull Day
    {
      id: 'workout-tue',
      date: weekDates[1],
      name: 'Pull Day',
      completed: weekDates[1] < today,
      exercises: [
        {
          id: 'we-5',
          exerciseId: 'deadlift',
          notes: 'Focus on form',
          completed: weekDates[1] < today,
          sets: [
            { id: 's14', reps: 5, weight: 185, completed: weekDates[1] < today },
            { id: 's15', reps: 5, weight: 205, completed: weekDates[1] < today },
            { id: 's16', reps: 5, weight: 225, completed: weekDates[1] < today },
            { id: 's17', reps: 3, weight: 245, completed: weekDates[1] < today },
          ],
        },
        {
          id: 'we-6',
          exerciseId: 'barbell-row',
          notes: '',
          completed: weekDates[1] < today,
          sets: [
            { id: 's18', reps: 8, weight: 115, completed: weekDates[1] < today },
            { id: 's19', reps: 8, weight: 115, completed: weekDates[1] < today },
            { id: 's20', reps: 8, weight: 115, completed: weekDates[1] < today },
          ],
        },
        {
          id: 'we-7',
          exerciseId: 'lat-pulldown',
          notes: '',
          completed: weekDates[1] < today,
          sets: [
            { id: 's21', reps: 10, weight: 100, completed: weekDates[1] < today },
            { id: 's22', reps: 10, weight: 100, completed: weekDates[1] < today },
            { id: 's23', reps: 8, weight: 100, completed: weekDates[1] < today },
          ],
        },
        {
          id: 'we-8',
          exerciseId: 'bicep-curl',
          notes: '',
          completed: weekDates[1] < today,
          sets: [
            { id: 's24', reps: 12, weight: 25, completed: weekDates[1] < today },
            { id: 's25', reps: 10, weight: 25, completed: weekDates[1] < today },
            { id: 's26', reps: 10, weight: 25, completed: weekDates[1] < today },
          ],
        },
      ],
    },
    // Wednesday - Rest
    {
      id: 'workout-wed',
      date: weekDates[2],
      name: 'Rest Day',
      completed: weekDates[2] < today,
      exercises: [],
    },
    // Thursday - Legs
    {
      id: 'workout-thu',
      date: weekDates[3],
      name: 'Leg Day',
      completed: weekDates[3] < today,
      exercises: [
        {
          id: 'we-9',
          exerciseId: 'squat',
          notes: 'Warm up well',
          completed: weekDates[3] < today,
          sets: [
            { id: 's27', reps: 6, weight: 155, completed: weekDates[3] < today },
            { id: 's28', reps: 6, weight: 175, completed: weekDates[3] < today },
            { id: 's29', reps: 6, weight: 185, completed: weekDates[3] < today },
            { id: 's30', reps: 4, weight: 195, completed: weekDates[3] < today },
          ],
        },
        {
          id: 'we-10',
          exerciseId: 'leg-press',
          notes: '',
          completed: weekDates[3] < today,
          sets: [
            { id: 's31', reps: 10, weight: 270, completed: weekDates[3] < today },
            { id: 's32', reps: 10, weight: 270, completed: weekDates[3] < today },
            { id: 's33', reps: 8, weight: 270, completed: weekDates[3] < today },
          ],
        },
        {
          id: 'we-11',
          exerciseId: 'romanian-deadlift',
          notes: '',
          completed: weekDates[3] < today,
          sets: [
            { id: 's34', reps: 10, weight: 135, completed: weekDates[3] < today },
            { id: 's35', reps: 10, weight: 135, completed: weekDates[3] < today },
            { id: 's36', reps: 10, weight: 135, completed: weekDates[3] < today },
          ],
        },
        {
          id: 'we-12',
          exerciseId: 'calf-raise',
          notes: '',
          completed: weekDates[3] < today,
          sets: [
            { id: 's37', reps: 15, weight: 90, completed: weekDates[3] < today },
            { id: 's38', reps: 15, weight: 90, completed: weekDates[3] < today },
            { id: 's39', reps: 12, weight: 90, completed: weekDates[3] < today },
          ],
        },
      ],
    },
    // Friday - Upper Body
    {
      id: 'workout-fri',
      date: weekDates[4],
      name: 'Upper Body',
      completed: false,
      exercises: [
        {
          id: 'we-13',
          exerciseId: 'incline-bench',
          notes: '',
          completed: false,
          sets: [
            { id: 's40', reps: 10, weight: 95, completed: false },
            { id: 's41', reps: 10, weight: 95, completed: false },
            { id: 's42', reps: 8, weight: 95, completed: false },
          ],
        },
        {
          id: 'we-14',
          exerciseId: 'seated-row',
          notes: '',
          completed: false,
          sets: [
            { id: 's43', reps: 10, weight: 90, completed: false },
            { id: 's44', reps: 10, weight: 90, completed: false },
            { id: 's45', reps: 10, weight: 90, completed: false },
          ],
        },
        {
          id: 'we-15',
          exerciseId: 'face-pull',
          notes: '',
          completed: false,
          sets: [
            { id: 's46', reps: 15, weight: 30, completed: false },
            { id: 's47', reps: 15, weight: 30, completed: false },
            { id: 's48', reps: 12, weight: 30, completed: false },
          ],
        },
        {
          id: 'we-16',
          exerciseId: 'hammer-curl',
          notes: '',
          completed: false,
          sets: [
            { id: 's49', reps: 12, weight: 20, completed: false },
            { id: 's50', reps: 12, weight: 20, completed: false },
            { id: 's51', reps: 10, weight: 20, completed: false },
          ],
        },
      ],
    },
    // Saturday - Active Recovery
    {
      id: 'workout-sat',
      date: weekDates[5],
      name: 'Active Recovery',
      completed: false,
      exercises: [
        {
          id: 'we-17',
          exerciseId: 'plank',
          notes: '60 seconds hold',
          completed: false,
          sets: [
            { id: 's52', reps: 1, weight: 0, completed: false },
            { id: 's53', reps: 1, weight: 0, completed: false },
            { id: 's54', reps: 1, weight: 0, completed: false },
          ],
        },
        {
          id: 'we-18',
          exerciseId: 'russian-twist',
          notes: '',
          completed: false,
          sets: [
            { id: 's55', reps: 20, weight: 10, completed: false },
            { id: 's56', reps: 20, weight: 10, completed: false },
          ],
        },
      ],
    },
    // Sunday - Rest
    {
      id: 'workout-sun',
      date: weekDates[6],
      name: 'Rest Day',
      completed: false,
      exercises: [],
    },
  ]
  
  return workouts
}

// Day names for display
export const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
export const fullDayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

// Muscle group colors for tags
export const muscleGroupColors: Record<MuscleGroup, string> = {
  'chest': 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  'back': 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  'shoulders': 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  'biceps': 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
  'triceps': 'bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-400',
  'legs': 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
  'core': 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
  'full-body': 'bg-slate-100 text-slate-700 dark:bg-slate-900/30 dark:text-slate-400',
}

// Generate unique ID
export function generateId(): string {
  return Math.random().toString(36).substring(2, 9)
}
