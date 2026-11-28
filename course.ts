export interface VocabWord {
  word: string;
  meaning: string;
  romanUrdu: string;
  pronunciation: string;
  usVsUkNote?: string;
  example: string;
}

export interface SpeakingQuestion {
  question: string;
  romanUrduHint: string;
  modelAnswer: string;
  followUp: string;
}

export interface QuizQuestion {
  id: string;
  type: "mcq" | "fill" | "correction" | "ordering";
  category: "Grammar" | "Vocabulary" | "Reading" | "Listening" | "Interview";
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  romanUrduExplanation: string;
}

export interface DayLesson {
  day: number;
  week: number;
  title: string;
  excelCurriculumTitle: string;
  subtitle: string;
  difficulty: "Beginner" | "Lower-Intermediate" | "Intermediate" | "Upper-Intermediate";
  totalStudyMinutes: number;
  objectives: string[];
  minuteSchedule: { timeSlot: string; activity: string; durationMins: number; taskDetail: string }[];
  grammarLesson: {
    topic: string;
    englishExplanation: string;
    romanUrduExplanation: string;
    formulaPattern: string;
    commonMistakes: { wrong: string; right: string; why: string }[];
  };
  exampleSentences: { english: string; romanUrdu: string; patternNote: string }[];
  vocabulary: VocabWord[];
  sentenceMakingExercises: { prompt: string; targetWordOrPattern: string; sampleSolution: string }[];
  speakingQuestions: SpeakingQuestion[];
  speakingTopicCard: {
    topicPrompt: string;
    targetDurationSeconds: number;
    keyPhrasesToUse: string[];
    modelResponse: string;
  };
  conversationDialogue: {
    context: string;
    lines: { speaker: string; text: string; romanUrdu: string }[];
  };
  listeningActivity: {
    title: string;
    audioScript: string;
    questions: { q: string; options: string[]; answer: string; explanation: string }[];
  };
  pronunciationCoach: {
    focusSound: string;
    explanation: string;
    romanUrduTip: string;
    minimalPairs: { wordA: string; wordB: string; phoneticNote: string }[];
    shadowingSentences: string[];
    tongueTwister: string;
  };
  readingPassage: {
    title: string;
    passage: string;
    questions: { q: string; answer: string }[];
  };
  writingTask: {
    prompt: string;
    wordCountTarget: string;
    structureGuide: string[];
    sampleAnswer: string;
  };
  dailyQuiz: QuizQuestion[];
  selfAssessmentChecklist: string[];
  homeworkAssignment: string;
  revisionTask: string;
}

export interface VisaInterviewQuestion {
  id: number;
  category: "Personal & Academic" | "University & Major" | "Financial & Sponsor" | "Post-Graduation & Ties" | "Problem Solving & Refusal";
  difficulty: "Core" | "Moderate" | "Challenging";
  question: string;
  whatOfficerTests: string;
  romanUrduMeaning: string;
  modelAnswerExample: string;
  fillInTemplate: string;
  keyVocabulary: string[];
  followUpQuestion: string;
  evaluationChecklist: string[];
}

export interface UniversityInterviewQuestion {
  id: number;
  category:
    | "Academic Background"
    | "Why This University & Course"
    | "Transfer & Previous Studies"
    | "Strengths & Weaknesses"
    | "Teamwork & Leadership"
    | "Problem-Solving & Time Management"
    | "Career & Financial Planning"
    | "Campus Contribution & Questions for Officer";
  question: string;
  whatItAsks: string;
  romanUrduExplanation: string;
  beginnerModelAnswer: string;
  advancedModelAnswer: string;
  followUpQuestion: string;
  scoringRubric: string;
}

export interface AccountingInterviewQuestion {
  id: number;
  category:
    | "Introduction & Career"
    | "AP, AR & General Ledger"
    | "Financial Statements & Reconciliation"
    | "Accruals, Depreciation & Month-End"
    | "Excel, PivotTables & Data Cleaning"
    | "Ratios, Working Capital & Tax"
    | "Behavioral & Deadlines";
  question: string;
  technicalConceptSimpleEnglish: string;
  romanUrduExplanation: string;
  modelAnswer: string;
  excelOrAccountingFormulaTip: string;
  followUpQuestion: string;
}

export interface MistakeLogEntry {
  id: string;
  date: string;
  dayNumber: number;
  category: "Grammar" | "Pronunciation" | "Vocabulary" | "Visa Interview" | "Accounting Interview";
  originalSentence: string;
  correctedSentence: string;
  explanation: string;
  reviewDate: string;
  resolved: boolean;
}

export interface StudentProfile {
  name: string;
  targetUniversity: string;
  targetMajor: string;
  previousQualification: string;
  gpaOrPercentage: string;
  sponsorRelationship: string;
  sponsorOccupation: string;
  estimatedAnnualCostUSD: string;
  homeCountryCareerGoal: string;
  targetEmployerInHomeCountry: string;
}

export interface DayProgress {
  day: number;
  status: "Not Started" | "In Progress" | "Completed";
  studyMinutesLogged: number;
  quizScorePercent: number | null;
  quizAttempts: number;
  speakingCompleted: boolean;
  pronunciationCompleted: boolean;
  writingResponse: string;
  speakingTranscript: string;
  recordingFileName: string;
  checkedItems: boolean[];
  notes: string;
  completedAt?: string;
}

export interface FinalExamSectionScore {
  grammar: number | null; // out of 20
  vocabulary: number | null; // out of 10
  reading: number | null; // out of 10
  listening: number | null; // out of 10
  writing: number | null; // out of 15
  speaking: number | null; // out of 20
  interview: number | null; // out of 15
  completedAt?: string;
}
