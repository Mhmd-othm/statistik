export type StudyGuideId =
  | 'sg1'
  | 'sg2'
  | 'sg3'
  | 'sg4'
  | 'sg5'
  | 'sg6'
  | 'sg7'
  | 'sg8';

export interface StudyGuideSummary {
  id: StudyGuideId;
  title: string;
  subtitle: string;
  chapterRef: string;
  readingRef: string;
  examRelevance: 'Obligatorisk (Alla)' | 'Endast MS1419' | 'Endast Laboration (MS1418)' | 'Högprioriterad Tenta';
  courseCode: 'Alla' | 'MS1419' | 'MS1418';
  keyFormulas: string[];
  learningGoals: string[];
}

export interface ExampleProblem {
  title: string;
  problemStatement: string;
  sourceNote?: string;
  solutionSteps: Array<{
    title: string;
    explanation: string;
    formula?: string;
  }>;
  finalAnswer: string;
  examTip?: string;
}

export interface TopicExercise {
  id: string;
  title: string;
  question: string;
  hints: string[];
  solution: string[];
  answer: string;
  tolerance?: number;
  answerType?: 'number' | 'text' | 'choice';
  options?: string[];
}

export interface StudyGuideDetail extends StudyGuideSummary {
  introduction: string;
  coreConcepts: Array<{
    title: string;
    description: string;
    formulas: string[];
    intuition: string;
    pitfall?: string;
  }>;
  workedExamples: ExampleProblem[];
  exercises: TopicExercise[];
  examChecklist: string[];
}

export interface SpotTheErrorItem {
  id: string;
  title: string;
  topic: string;
  problemStatement: string;
  studentSolution: Array<{
    stepNumber: number;
    text: string;
    math?: string;
  }>;
  erroneousStep: number;
  explanation: string;
  correctSolution: Array<{
    text: string;
    math?: string;
  }>;
  correctAnswer: string;
  examAdvice: string;
}

export type QuestionDifficulty = 'Grund' | 'Medel' | 'Tenta';

export interface GeneratedQuestion {
  id: string;
  templateId?: string;
  topicId: StudyGuideId;
  topicTitle: string;
  difficulty: QuestionDifficulty;
  question: string;
  givenValues: Record<string, number | string>;
  correctAnswer: number;
  tolerance: number;
  unit?: string;
  hints?: string[];
  steps: Array<{
    title: string;
    math: string;
    explanation: string;
  }>;
}

export interface FormulaEntry {
  id: string;
  category: string;
  name: string;
  latex: string;
  condition?: string;
  explanation: string;
  reference: string;
  courseSpecific?: 'MS1419' | 'MS1418' | 'Alla';
}
