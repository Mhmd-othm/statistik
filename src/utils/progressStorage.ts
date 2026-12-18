export interface UserProgress {
  completedTopics: string[];
  solvedExercises: Record<string, boolean>;
  solvedSpotErrors: Record<string, boolean>;
  quizScores: {
    totalAnswered: number;
    correctAnswers: number;
  };
  filterCourse: 'Alla' | 'MS1418' | 'MS1419';
}

const STORAGE_KEY = 'matstat_bth_progress_v1';

const defaultProgress: UserProgress = {
  completedTopics: [],
  solvedExercises: {},
  solvedSpotErrors: {},
  quizScores: {
    totalAnswered: 0,
    correctAnswers: 0,
  },
  filterCourse: 'Alla',
};

export function loadProgress(): UserProgress {
  if (typeof window === 'undefined') return defaultProgress;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultProgress;
    return { ...defaultProgress, ...JSON.parse(raw) };
  } catch {
    return defaultProgress;
  }
}

export function saveProgress(progress: UserProgress): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage errors
  }
}

export function markTopicComplete(topicId: string): void {
  const p = loadProgress();
  if (!p.completedTopics.includes(topicId)) {
    p.completedTopics.push(topicId);
    saveProgress(p);
  }
}

export function markExerciseSolved(exId: string, isCorrect: boolean): void {
  const p = loadProgress();
  p.solvedExercises[exId] = isCorrect;
  p.quizScores.totalAnswered += 1;
  if (isCorrect) p.quizScores.correctAnswers += 1;
  saveProgress(p);
}

export function markSpotErrorSolved(spotId: string, isCorrect: boolean): void {
  const p = loadProgress();
  p.solvedSpotErrors[spotId] = isCorrect;
  saveProgress(p);
}
