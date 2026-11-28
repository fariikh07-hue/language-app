import { DayLesson } from "../types/course";

export interface CoreDaySeed {
  day: number;
  week: number;
  title: string;
  excelCurriculumTitle: string;
  subtitle: string;
  difficulty: "Beginner" | "Lower-Intermediate" | "Intermediate" | "Upper-Intermediate";
  objectives: string[];
  grammarTopic: string;
  grammarEnglish: string;
  grammarRomanUrdu: string;
  formulaPattern: string;
  mistakes: [string, string, string][]; // [wrong, right, why]
  sentences: [string, string, string][]; // 10 items: [english, romanUrdu, patternNote]
  vocab: [string, string, string, string, string, string?][]; // 15 items: [word, meaning, romanUrdu, pron, example, usVsUk?]
  speakingQuestions: [string, string, string, string][]; // 10 items: [q, romanUrdu, model, followUp]
  speakingTopicPrompt: string;
  speakingModelResponse: string;
  dialogueContext: string;
  dialogueLines: [string, string, string][]; // [speaker, text, romanUrdu]
  listeningTitle: string;
  listeningScript: string;
  listeningQs: [string, string[], string, string][]; // [q, options, answer, explanation]
  pronFocus: string;
  pronExplanation: string;
  pronRomanUrdu: string;
  minimalPairs: [string, string, string][];
  tongueTwister: string;
  readingTitle: string;
  readingPassage: string;
  readingQs: [string, string][];
  writingPrompt: string;
  writingSample: string;
  quizItems: [string, string[], string, string, string][]; // 10 items: [q, options, correct, exp, romanExp]
  homework: string;
  revision: string;
}

export function expandSeedToDayLesson(seed: CoreDaySeed): DayLesson {
  return {
    day: seed.day,
    week: seed.week,
    title: seed.title,
    excelCurriculumTitle: seed.excelCurriculumTitle,
    subtitle: seed.subtitle,
    difficulty: seed.difficulty,
    totalStudyMinutes: 90,
    objectives: seed.objectives,
    minuteSchedule: [
      { timeSlot: "00:00 - 00:15", activity: "Grammar & Pattern Study", durationMins: 15, taskDetail: `Master ${seed.grammarTopic} and read 10 example sentences aloud.` },
      { timeSlot: "00:15 - 00:30", activity: "Vocabulary & Pronunciation Drill", durationMins: 15, taskDetail: `Learn 15 new words and practice ${seed.pronFocus} minimal pairs.` },
      { timeSlot: "00:30 - 00:50", activity: "Active Speaking & Shadowing", durationMins: 20, taskDetail: "Answer 10 speaking questions aloud and record your 2-minute topic talk." },
      { timeSlot: "00:50 - 01:05", activity: "Listening & Reading Comprehension", durationMins: 15, taskDetail: `Listen to '${seed.listeningTitle}' and read '${seed.readingTitle}'.` },
      { timeSlot: "01:05 - 01:20", activity: "Sentence Making & Writing Task", durationMins: 15, taskDetail: "Complete 10 sentence-making exercises and write your daily paragraph." },
      { timeSlot: "01:20 - 01:30", activity: "Daily 10-Question Quiz & Review", durationMins: 10, taskDetail: "Score at least 70% on today's objective test and log any mistakes." },
    ],
    grammarLesson: {
      topic: seed.grammarTopic,
      englishExplanation: seed.grammarEnglish,
      romanUrduExplanation: seed.grammarRomanUrdu,
      formulaPattern: seed.formulaPattern,
      commonMistakes: seed.mistakes.map(([wrong, right, why]) => ({ wrong, right, why })),
    },
    exampleSentences: seed.sentences.map(([english, romanUrdu, patternNote]) => ({
      english,
      romanUrdu,
      patternNote,
    })),
    vocabulary: seed.vocab.map(([word, meaning, romanUrdu, pronunciation, example, usVsUkNote]) => ({
      word,
      meaning,
      romanUrdu,
      pronunciation,
      example,
      usVsUkNote,
    })),
    sentenceMakingExercises: seed.vocab.slice(0, 10).map(([word, meaning], idx) => ({
      prompt: `Exercise ${idx + 1}: Create your own natural English sentence using the word "${word}" (${meaning}) applying today's grammar pattern (${seed.grammarTopic}).`,
      targetWordOrPattern: word,
      sampleSolution: seed.vocab[idx][4],
    })),
    speakingQuestions: seed.speakingQuestions.map(([question, romanUrduHint, modelAnswer, followUp]) => ({
      question,
      romanUrduHint,
      modelAnswer,
      followUp,
    })),
    speakingTopicCard: {
      topicPrompt: seed.speakingTopicPrompt,
      targetDurationSeconds: 90,
      keyPhrasesToUse: seed.vocab.slice(0, 5).map((v) => v[0]),
      modelResponse: seed.speakingModelResponse,
    },
    conversationDialogue: {
      context: seed.dialogueContext,
      lines: seed.dialogueLines.map(([speaker, text, romanUrdu]) => ({ speaker, text, romanUrdu })),
    },
    listeningActivity: {
      title: seed.listeningTitle,
      audioScript: seed.listeningScript,
      questions: seed.listeningQs.map(([q, options, answer, explanation]) => ({
        q,
        options,
        answer,
        explanation,
      })),
    },
    pronunciationCoach: {
      focusSound: seed.pronFocus,
      explanation: seed.pronExplanation,
      romanUrduTip: seed.pronRomanUrdu,
      minimalPairs: seed.minimalPairs.map(([wordA, wordB, phoneticNote]) => ({
        wordA,
        wordB,
        phoneticNote,
      })),
      shadowingSentences: seed.sentences.slice(0, 5).map((s) => s[0]),
      tongueTwister: seed.tongueTwister,
    },
    readingPassage: {
      title: seed.readingTitle,
      passage: seed.readingPassage,
      questions: seed.readingQs.map(([q, answer]) => ({ q, answer })),
    },
    writingTask: {
      prompt: seed.writingPrompt,
      wordCountTarget: "80–120 words",
      structureGuide: [
        "Opening sentence: State your main idea clearly.",
        "Body sentences (3–4 sentences): Give specific details or examples using today's grammar and 4 vocabulary words.",
        "Closing sentence: Summarize your thought naturally.",
      ],
      sampleAnswer: seed.writingSample,
    },
    dailyQuiz: seed.quizItems.map(([question, options, correctAnswer, explanation, romanUrduExplanation], idx) => ({
      id: `d${seed.day}-q${idx + 1}`,
      type: idx < 5 ? "mcq" : idx < 8 ? "fill" : "correction",
      category: idx < 4 ? "Grammar" : idx < 7 ? "Vocabulary" : idx === 7 ? "Reading" : idx === 8 ? "Listening" : "Interview",
      difficulty: seed.difficulty === "Beginner" ? "Beginner" : seed.difficulty === "Lower-Intermediate" ? "Intermediate" : "Advanced",
      question,
      options,
      correctAnswer,
      explanation,
      romanUrduExplanation,
    })),
    selfAssessmentChecklist: [
      `I understood today's lesson on ${seed.grammarTopic} without translating word-for-word.`,
      "I spoke all 10 example sentences and 10 speaking answers aloud in a clear voice.",
      "I mastered the pronunciation and meaning of today's 15 vocabulary words.",
      "I recorded my 90-second speaking monologue and reviewed my transcript.",
      "I scored at least 70% on today's 10-question quiz and logged any mistakes.",
    ],
    homeworkAssignment: seed.homework,
    revisionTask: seed.revision,
  };
}
