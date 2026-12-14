export const APP_NAME = 'BODYMETRIX'
export const SCHEMA_VERSION = 1
export const STORAGE_PREFIX = 'bodymetrix:v1:'
export const STORAGE_LIMIT_BYTES = 5 * 1024 * 1024
export const MAX_PHOTOS = 12
export const PHOTO_BUDGET_CHARS = 2200000

export const ACTIVITY_LEVELS = [
  { id: 'sedentary', label: 'Sedentary', hint: 'Desk job, little exercise', factor: 1.2, water: 0 },
  { id: 'light', label: 'Lightly active', hint: 'Exercise 1 to 3 days a week', factor: 1.375, water: 200 },
  { id: 'moderate', label: 'Moderately active', hint: 'Exercise 3 to 5 days a week', factor: 1.55, water: 400 },
  { id: 'active', label: 'Very active', hint: 'Hard exercise 6 to 7 days a week', factor: 1.725, water: 600 },
  { id: 'athlete', label: 'Athlete', hint: 'Intense training or physical job', factor: 1.9, water: 800 }
]
export const SEX_OPTIONS = [
  { id: 'female', label: 'Female' },
  { id: 'male', label: 'Male' },
  { id: 'other', label: 'Other' }
]
export const AVATARS = ['user', 'dumbbell', 'heart', 'flame', 'zap', 'mountain', 'bike', 'leaf', 'star', 'sun', 'moon', 'smile']
export const MOODS = [
  { id: 'great', label: 'Great' },
  { id: 'good', label: 'Good' },
  { id: 'okay', label: 'Okay' },
  { id: 'low', label: 'Low' },
  { id: 'bad', label: 'Rough' }
]
export const TIMES_OF_DAY = [
  { id: 'morning', label: 'Morning' },
  { id: 'afternoon', label: 'Afternoon' },
  { id: 'evening', label: 'Evening' },
  { id: 'night', label: 'Night' }
]
export const MEASURE_FIELDS = [
  { id: 'neck', label: 'Neck' },
  { id: 'shoulders', label: 'Shoulders' },
  { id: 'chest', label: 'Chest' },
  { id: 'waist', label: 'Waist' },
  { id: 'hips', label: 'Hips' },
  { id: 'arm', label: 'Arms' },
  { id: 'thigh', label: 'Thighs' },
  { id: 'calf', label: 'Calves' }
]
export const RANGES = [
  { id: '7d', label: '7D', days: 7 },
  { id: '30d', label: '30D', days: 30 },
  { id: '90d', label: '90D', days: 90 },
  { id: '1y', label: '1Y', days: 365 },
  { id: 'all', label: 'All', days: null }
]
export const DATE_FORMATS = [
  { id: 'DMY', label: 'Day Month Year', hint: '14 Dec 2026' },
  { id: 'MDY', label: 'Month Day, Year', hint: 'Dec 14, 2026' },
  { id: 'ISO', label: 'Year-Month-Day', hint: '2026-12-14' }
]
export const WIDGETS = [
  { id: 'quick', label: 'Quick log' },
  { id: 'weight', label: 'Current weight' },
  { id: 'bmi', label: 'BMI' },
  { id: 'goal', label: 'Goal progress' },
  { id: 'streak', label: 'Logging streak' },
  { id: 'averages', label: 'Averages and change' },
  { id: 'measurements', label: 'Latest measurements' },
  { id: 'habits', label: 'Habit checklist' },
  { id: 'achievements', label: 'Achievements' }
]
export const DEFAULT_HABITS = [
  { id: 'h-water', label: 'Drink enough water' },
  { id: 'h-steps', label: 'Walk 8,000 steps' },
  { id: 'h-sleep', label: 'Sleep 7 hours' },
  { id: 'h-protein', label: 'Protein with every meal' }
]
export const ACHIEVEMENTS = [
  { id: 'first_log', title: 'First step', desc: 'Log your first weight' },
  { id: 'logs_10', title: 'Getting going', desc: 'Log 10 weigh-ins' },
  { id: 'logs_50', title: 'Dedicated', desc: 'Log 50 weigh-ins' },
  { id: 'streak_3', title: 'Three in a row', desc: 'Log 3 days in a row' },
  { id: 'streak_7', title: 'Full week', desc: 'Reach a 7 day streak' },
  { id: 'streak_30', title: 'Habit formed', desc: 'Reach a 30 day streak' },
  { id: 'first_measure', title: 'Measured up', desc: 'Save your first body measurements' },
  { id: 'first_photo', title: 'Picture progress', desc: 'Add a progress photo' },
  { id: 'goal_set', title: 'Aiming high', desc: 'Set a goal' },
  { id: 'halfway', title: 'Halfway there', desc: 'Reach 50 percent of a healthy goal' },
  { id: 'goal_reached', title: 'Goal reached', desc: 'Reach a healthy goal' }
]
export const DEFAULT_SETTINGS = {
  units: 'metric',
  dateFormat: 'DMY',
  weekStart: 1,
  fontSize: 'md',
  density: 'comfortable',
  corners: 'rounded',
  animation: 'full',
  chartRange: '30d',
  haptics: true,
  dailyBackup: true
}
