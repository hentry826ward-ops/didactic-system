export interface TestAnswer {
  questionId: string;
  answer: string | string[];
  timeSpent: number;
}

export interface TestSession {
  id: string;
  userId: string;
  status: 'pending' | 'in_progress' | 'completed';
  currentSection: 'reading' | 'listening' | 'writing' | 'speaking';
  currentQuestionIndex: number;
  answers: Record<string, TestAnswer>;
  startTime: Date;
  timeRemaining: number; // in seconds
  sectionProgress: Record<string, number>;
}

export interface TestResults {
  overallScore: number;
  proficiencyLevel: string;
  sectionScores: {
    reading: number;
    listening: number;
    writing: number;
    speaking: number;
  };
  certificateId: string;
  completedAt: Date;
}
