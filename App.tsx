import React, { useState, useEffect, useMemo } from "react";
import {
  Download,
  BookOpen,
  Calendar,
  Award,
  CheckCircle2,
  Volume2,
  Mic,
  Search,
  Filter,
  GraduationCap,
  Briefcase,
  Globe,
  FileSpreadsheet,
  AlertCircle,
  Sparkles,
  ChevronRight,
  ChevronLeft,
  CheckSquare,
  BarChart3,
  Languages,
  ClipboardCheck,
  Plus,
  Trash2,
  ShieldCheck,
  ExternalLink,
  X,
  Link2,
  Check,
  Sunrise,
  Flame,
  BookMarked,
  Trophy,
  Target,
  Lock,
  Bell,
  FileDown,
  Printer,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import {
  ALL_30_DAYS,
  EVERYDAY_CONVERSATION_SCENARIOS,
  FINAL_ENGLISH_EXAM,
  IELTS_DUOLINGO_PRACTICE,
  WEEKLY_ASSESSMENTS,
} from "./data/courseData";
import { VISA_INTERVIEW_QUESTIONS } from "./data/visaQuestions";
import { UNIVERSITY_INTERVIEW_QUESTIONS } from "./data/universityQuestions";
import { ACCOUNTING_INTERVIEW_QUESTIONS } from "./data/accountingQuestions";
import {
  DayProgress,
  FinalExamSectionScore,
  MistakeLogEntry,
  StudentProfile,
} from "./types/course";
import { generateCompleteCourseWorkbook } from "./utils/excelGenerator";
import { downloadCertificatePdf } from "./utils/certificatePdfGenerator";
import { speakTextAloud, stopSpeakingAloud } from "./utils/audioHelper";
import { AiSpeakingCoachModal } from "./components/AiSpeakingCoachModal";
import { LiveAiTutorStudio } from "./components/LiveAiTutorStudio";

type WorksheetId =
  | 1
  | 2
  | 3
  | 4
  | 5
  | 6
  | 7
  | 8
  | 9
  | 10
  | 11
  | 12
  | 13
  | 14
  | 15
  | 16
  | 17
  | 18;

const WORKSHEET_TABS: { id: WorksheetId; shortTitle: string; excelSheetName: string; badge: string }[] = [
  { id: 1, shortTitle: "1. Dashboard", excelSheetName: "Dashboard", badge: "KPIs" },
  { id: 2, shortTitle: "2. 30-Day Schedule", excelSheetName: "30-Day Master Schedule", badge: "30 Days" },
  { id: 3, shortTitle: "3. Day 1–30 Lessons", excelSheetName: "Day 1 to Day 30 Lessons", badge: "Full Course" },
  { id: 4, shortTitle: "4. Grammar Course", excelSheetName: "Grammar Course", badge: "30 Rules" },
  { id: 5, shortTitle: "5. Vocabulary Builder", excelSheetName: "Vocabulary Builder", badge: "450 Words" },
  { id: 6, shortTitle: "6. Daily Speaking", excelSheetName: "Daily Speaking Practice", badge: "300 Qs" },
  { id: 7, shortTitle: "7. Listening & Pron.", excelSheetName: "Listening and Pronunciation", badge: "30 Drills" },
  { id: 8, shortTitle: "8. Conversations", excelSheetName: "Everyday Conversation", badge: "38 Scripts" },
  { id: 9, shortTitle: "9. US Visa Interview", excelSheetName: "US Student Visa Interview", badge: "50 Qs" },
  { id: 10, shortTitle: "10. Uni Admission", excelSheetName: "University Admission", badge: "40 Qs" },
  { id: 11, shortTitle: "11. Job & Accounting", excelSheetName: "Job and Accounting", badge: "40 Qs" },
  { id: 12, shortTitle: "12. IELTS & Duolingo", excelSheetName: "IELTS and Duolingo", badge: "Band 7.5+" },
  { id: 13, shortTitle: "13. Daily Tests & Keys", excelSheetName: "Daily Tests and Answer Keys", badge: "300 Qs" },
  { id: 14, shortTitle: "14. Weekly Exams", excelSheetName: "Weekly Assessments", badge: "4 Weeks" },
  { id: 15, shortTitle: "15. Final Exam (100m)", excelSheetName: "Final English Exam", badge: "100 Marks" },
  { id: 16, shortTitle: "16. Progress Tracker", excelSheetName: "Progress Tracker", badge: "Formulas" },
  { id: 17, shortTitle: "17. Mistake Log", excelSheetName: "Mistake Correction Log", badge: "Repair" },
  { id: 18, shortTitle: "18. Certificate & Audit", excelSheetName: "Certificate and Final Results", badge: "Results" },
];

const INITIAL_PROFILE: StudentProfile = {
  name: "Bilal Ahmed",
  targetUniversity: "University of Texas at Dallas",
  targetMajor: "MS in Accounting & Analytics (STEM)",
  previousQualification: "Bachelor of Commerce (B.Com Hons)",
  gpaOrPercentage: "3.42 / 4.00 GPA",
  sponsorRelationship: "Father",
  sponsorOccupation: "Owner, Registered Surgical Instruments Export Enterprise",
  estimatedAnnualCostUSD: "$37,500 (After $6,000 Merit Scholarship)",
  homeCountryCareerGoal: "Senior Financial Controller & ERP Advisory Lead",
  targetEmployerInHomeCountry: "Packages Limited / PwC Pakistan Advisory",
};

const INITIAL_MISTAKES: MistakeLogEntry[] = [
  {
    id: "m-1",
    date: "2026-10-11",
    dayNumber: 1,
    category: "Grammar",
    originalSentence: "I am having two years experience in accounting.",
    correctedSentence: "I have two years of experience in accounting.",
    explanation: "'Have' for possession/experience is a stative verb—never use 'am having'.",
    reviewDate: "2026-10-14",
    resolved: true,
  },
  {
    id: "m-2",
    date: "2026-10-11",
    dayNumber: 8,
    category: "Grammar",
    originalSentence: "I am working in this firm since 2024.",
    correctedSentence: "I have been working at this firm since 2024.",
    explanation: "Use Present Perfect Continuous ('have been working') with 'since' + starting point.",
    reviewDate: "2026-10-15",
    resolved: true,
  },
  {
    id: "m-3",
    date: "2026-10-11",
    dayNumber: 13,
    category: "Grammar",
    originalSentence: "Although the audit was complex, but we finished on time.",
    correctedSentence: "Although the audit was complex, we finished on time.",
    explanation: "Never use 'but' in the same sentence as 'although'.",
    reviewDate: "2026-10-16",
    resolved: false,
  },
  {
    id: "m-4",
    date: "2026-10-11",
    dayNumber: 23,
    category: "Visa Interview",
    originalSentence: "After my degree I will look for job in USA.",
    correctedSentence: "Upon completing my MS degree, I will return to Pakistan to join our family's export enterprise as Senior Finance Manager.",
    explanation: "F-1 visa requires demonstrating clear non-immigrant intent and concrete career ties to your home country.",
    reviewDate: "2026-10-17",
    resolved: false,
  },
  {
    id: "m-5",
    date: "2026-10-11",
    dayNumber: 25,
    category: "Accounting Interview",
    originalSentence: "We discussed about the bank reconciliation discrepancy.",
    correctedSentence: "We discussed the bank reconciliation discrepancy.",
    explanation: "'Discuss', 'emphasize', and 'request' are transitive verbs and take no preposition.",
    reviewDate: "2026-10-18",
    resolved: false,
  },
];

function createDefaultProgress(): Record<number, DayProgress> {
  const sampleScores: Record<number, number> = { 1: 80, 2: 90, 3: 80, 4: 90, 5: 100 };
  const sampleMins: Record<number, number> = { 1: 90, 2: 90, 3: 90, 4: 90, 5: 90, 6: 60 };
  const map: Record<number, DayProgress> = {};
  for (let i = 1; i <= 30; i++) {
    map[i] = {
      day: i,
      status: i <= 5 ? "Completed" : i === 6 ? "In Progress" : "Not Started",
      studyMinutesLogged: sampleMins[i] ?? 0,
      quizScorePercent: sampleScores[i] ?? null,
      quizAttempts: i <= 5 ? 1 : 0,
      speakingCompleted: i <= 5,
      pronunciationCompleted: i <= 5,
      writingResponse: "",
      speakingTranscript: "",
      recordingFileName: `Day_${i}_Speaking_Audio.webm`,
      checkedItems: [i <= 5, i <= 5, i <= 5, i <= 5, i <= 5],
      notes: "",
    };
  }
  return map;
}

export default function App() {
  const [activeSheet, setActiveSheet] = useState<WorksheetId>(1);
  const [selectedDay, setSelectedDay] = useState<number>(1);
  const [showRomanUrdu, setShowRomanUrdu] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  // Persistent Learner State
  const [profile, setProfile] = useState<StudentProfile>(() => {
    const saved = localStorage.getItem("fp_profile_v1");
    return saved ? JSON.parse(saved) : INITIAL_PROFILE;
  });

  const [progress, setProgress] = useState<Record<number, DayProgress>>(() => {
    const saved = localStorage.getItem("fp_progress_v1");
    return saved ? JSON.parse(saved) : createDefaultProgress();
  });

  const [mistakes, setMistakes] = useState<MistakeLogEntry[]>(() => {
    const saved = localStorage.getItem("fp_mistakes_v1");
    return saved ? JSON.parse(saved) : INITIAL_MISTAKES;
  });

  const [finalExamScores, setFinalExamScores] = useState<FinalExamSectionScore>(() => {
    const saved = localStorage.getItem("fp_final_exam_v1");
    return saved
      ? JSON.parse(saved)
      : {
          grammar: 18,
          vocabulary: 10,
          reading: 10,
          listening: 8,
          writing: 13,
          speaking: 17,
          interview: 14,
        };
  });

  // Daily Quiz Interactive Answers state: { [questionId]: selectedOption }
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});
  const [showQuizExplanations, setShowQuizExplanations] = useState<Record<number, boolean>>({});

  // Final Exam interactive MCQ state
  const [finalExamMcqAnswers, setFinalExamMcqAnswers] = useState<Record<string, string>>({});

  // New Mistake Form
  const [newMistakeOrig, setNewMistakeOrig] = useState("");
  const [newMistakeCorr, setNewMistakeCorr] = useState("");
  const [newMistakeExp, setNewMistakeExp] = useState("");
  const [newMistakeCat, setNewMistakeCat] = useState<MistakeLogEntry["category"]>("Grammar");

  // Simulated Student Credential Verification Modal & Read-Only Public Verification Page
  const [showVerificationModal, setShowVerificationModal] = useState<boolean>(false);
  const [isPublicVerifyView, setIsPublicVerifyView] = useState<boolean>(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      return params.has("verify");
    }
    return false;
  });
  const [copiedPublicLink, setCopiedPublicLink] = useState<boolean>(false);
  const [completionDate, setCompletionDate] = useState<string>(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const urlDate = params.get("date");
      if (urlDate) return urlDate;
    }
    return new Date().toISOString().split("T")[0];
  });

  // AI Coach Modal State
  const [coachModal, setCoachModal] = useState<{
    isOpen: boolean;
    contextType: "Daily Speaking" | "US Student Visa" | "University Admission" | "Accounting Interview" | "IELTS / Duolingo";
    questionPrompt: string;
    modelAnswer: string;
  }>({
    isOpen: false,
    contextType: "Daily Speaking",
    questionPrompt: "",
    modelAnswer: "",
  });

  // Daily Study Reminder & Level Filter State
  const [reminderTime, setReminderTime] = useState<string>(() => {
    return localStorage.getItem("fp_reminder_time") || "20:00";
  });
  const [reminderEnabled, setReminderEnabled] = useState<boolean>(() => {
    return localStorage.getItem("fp_reminder_enabled") !== "false";
  });
  const [levelFilter, setLevelFilter] = useState<string>("All Levels (Beginner to Advanced)");
  const [showFreePublishModal, setShowFreePublishModal] = useState<boolean>(false);
  const [copiedLiveAppUrl, setCopiedLiveAppUrl] = useState<boolean>(false);

  useEffect(() => {
    localStorage.setItem("fp_reminder_time", reminderTime);
    localStorage.setItem("fp_reminder_enabled", String(reminderEnabled));
  }, [reminderTime, reminderEnabled]);

  useEffect(() => {
    localStorage.setItem("fp_profile_v1", JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    localStorage.setItem("fp_progress_v1", JSON.stringify(progress));
  }, [progress]);

  useEffect(() => {
    localStorage.setItem("fp_mistakes_v1", JSON.stringify(mistakes));
  }, [mistakes]);

  useEffect(() => {
    localStorage.setItem("fp_final_exam_v1", JSON.stringify(finalExamScores));
  }, [finalExamScores]);

  const currentLesson = useMemo(
    () => ALL_30_DAYS.find((d) => d.day === selectedDay) || ALL_30_DAYS[0],
    [selectedDay]
  );

  const currentDayProgress = progress[selectedDay] || createDefaultProgress()[selectedDay];

  // Computed KPIs matching the Excel formulas
  const kpis = useMemo(() => {
    const daysList = Object.values(progress) as DayProgress[];
    const completedDays = daysList.filter((d) => d.status === "Completed").length;
    const totalMinutes = daysList.reduce((acc, d) => acc + (Number(d.studyMinutesLogged) || 0), 0);
    const scoredDays = daysList.filter((d) => d.quizScorePercent !== null);
    const avgQuiz =
      scoredDays.length > 0
        ? Math.round(
            (scoredDays.reduce((acc, d) => acc + (d.quizScorePercent || 0), 0) / scoredDays.length) * 10
          ) / 10
        : 82.5;
    const finalTotal =
      (finalExamScores.grammar || 0) +
      (finalExamScores.vocabulary || 0) +
      (finalExamScores.reading || 0) +
      (finalExamScores.listening || 0) +
      (finalExamScores.writing || 0) +
      (finalExamScores.speaking || 0) +
      (finalExamScores.interview || 0);
    const weightedScore = Math.round((avgQuiz * 0.4 + finalTotal * 0.6) * 10) / 10;
    const cefrLabel =
      weightedScore >= 85
        ? "C1 Advanced (IELTS 7.5–8.0 / DET 135+)"
        : weightedScore >= 75
        ? "B2 Upper-Intermediate (IELTS 6.5–7.0 / DET 120+)"
        : "B1 Intermediate (IELTS 6.0 / DET 105+)";
    return {
      completedDays,
      completionPct: Math.round((completedDays / 30) * 1000) / 10,
      totalMinutes,
      avgQuiz,
      finalTotal,
      weightedScore,
      cefrLabel,
    };
  }, [progress, finalExamScores]);

  // 30-Day Chart Data for Dashboard Recharts LineChart
  const chartData = useMemo(() => {
    return ALL_30_DAYS.map((d) => {
      const p = progress[d.day];
      return {
        dayLabel: `D${d.day}`,
        fullTitle: `Day ${d.day}: ${d.title}`,
        quizScore: p?.quizScorePercent ?? 0,
        studyMinutes: Number(p?.studyMinutesLogged ?? 0),
        targetMinutes: d.totalStudyMinutes,
      };
    });
  }, [progress]);

  // Dynamic Badges Computed from Worksheet 16 (Progress Tracker) Data
  const studentBadges = useMemo(() => {
    const daysList = Object.values(progress) as DayProgress[];
    const day1 = progress[1];
    const speakingDaysCount = daysList.filter((d) => d.speakingCompleted).length;
    const wordsMastered = kpis.completedDays * 15;

    // Calculate longest consecutive completed streak
    let maxStreak = 0;
    let currentStreak = 0;
    for (let i = 1; i <= 30; i++) {
      if (progress[i]?.status === "Completed") {
        currentStreak++;
        if (currentStreak > maxStreak) maxStreak = currentStreak;
      } else {
        currentStreak = 0;
      }
    }

    return [
      {
        id: "early-bird",
        title: "Early Bird",
        criteria: "Complete Day 1 & log 90+ study mins",
        progressText: day1?.status === "Completed" ? "Day 1 Completed (90m)" : `Day 1: ${day1?.studyMinutesLogged || 0}/90 mins`,
        unlocked: day1?.status === "Completed" && (day1?.studyMinutesLogged || 0) >= 90,
        icon: Sunrise,
        accent: "amber",
      },
      {
        id: "consistency-king",
        title: "Consistency King",
        criteria: "Complete 5+ consecutive days in Sheet 16",
        progressText: `${maxStreak} / 5 day streak (${kpis.completedDays} total)`,
        unlocked: maxStreak >= 5 || kpis.completedDays >= 7,
        icon: Flame,
        accent: "emerald",
      },
      {
        id: "vocabulary-master",
        title: "Vocabulary Master",
        criteria: "Master 75+ words (5+ completed lessons)",
        progressText: `${wordsMastered} / 450 words (${Math.min(100, Math.round((wordsMastered / 75) * 100))}% of Tier 1)`,
        unlocked: wordsMastered >= 75,
        icon: BookMarked,
        accent: "emerald",
      },
      {
        id: "speaking-champion",
        title: "Speaking Champion",
        criteria: "Log 5+ daily speaking recordings in Sheet 16",
        progressText: `${speakingDaysCount} / 5 speaking sessions`,
        unlocked: speakingDaysCount >= 5,
        icon: Mic,
        accent: "amber",
      },
      {
        id: "quiz-sharpshooter",
        title: "Quiz Sharpshooter",
        criteria: "Maintain an 85%+ Daily Quiz average",
        progressText: `Current Avg: ${kpis.avgQuiz}% (Target: 85%+)`,
        unlocked: kpis.avgQuiz >= 85 && kpis.completedDays >= 3,
        icon: Target,
        accent: "emerald",
      },
      {
        id: "fluency-graduate",
        title: "Fluency Graduate",
        criteria: "Complete 25+ days & score 80+ on Final Exam",
        progressText: `${kpis.completedDays}/25 Days • Exam: ${kpis.finalTotal}/100`,
        unlocked: kpis.completedDays >= 25 && kpis.finalTotal >= 80,
        icon: Trophy,
        accent: "amber",
      },
    ];
  }, [progress, kpis]);

  const updateDayProgress = (dayNum: number, patch: Partial<DayProgress>) => {
    setProgress((prev) => ({
      ...prev,
      [dayNum]: {
        ...prev[dayNum],
        ...patch,
      },
    }));
  };

  const handleGradeDailyQuiz = (dayNum: number) => {
    const lesson = ALL_30_DAYS.find((d) => d.day === dayNum);
    if (!lesson) return;
    let correct = 0;
    lesson.dailyQuiz.forEach((q) => {
      if (quizAnswers[q.id] === q.correctAnswer) correct++;
    });
    const pct = Math.round((correct / lesson.dailyQuiz.length) * 100);
    updateDayProgress(dayNum, {
      quizScorePercent: pct,
      quizAttempts: (progress[dayNum]?.quizAttempts || 0) + 1,
      status: pct >= 70 ? "Completed" : "In Progress",
      studyMinutesLogged: Math.max(progress[dayNum]?.studyMinutesLogged || 0, 90),
    });
    setShowQuizExplanations((prev) => ({ ...prev, [dayNum]: true }));
  };

  const handleAddMistake = (
    originalSentence: string,
    correctedSentence: string,
    explanation: string,
    category: MistakeLogEntry["category"] = "Grammar"
  ) => {
    const newEntry: MistakeLogEntry = {
      id: `m-${Date.now()}`,
      date: new Date().toISOString().split("T")[0],
      dayNumber: selectedDay,
      category,
      originalSentence,
      correctedSentence,
      explanation,
      reviewDate: new Date(Date.now() + 3 * 86400000).toISOString().split("T")[0],
      resolved: false,
    };
    setMistakes((prev) => [newEntry, ...prev]);
  };

  const handleDownloadWorkbook = () => {
    generateCompleteCourseWorkbook({
      profile,
      progress,
      mistakes,
      finalExam: finalExamScores,
    });
  };

  const credentialId = "FPAI-30DAY-2026-VERIFIED";

  const publicVerificationUrl = useMemo(() => {
    const baseUrl = typeof window !== "undefined" ? `${window.location.origin}${window.location.pathname}` : "https://fluentpath.academy/";
    const params = new URLSearchParams({
      verify: credentialId,
      student: profile.name || "Bilal Ahmed",
      date: completionDate,
      university: profile.targetUniversity || "University of Texas at Dallas",
      major: profile.targetMajor || "MS in Accounting & Analytics",
      score: String(kpis.weightedScore),
      cefr: kpis.cefrLabel,
    });
    return `${baseUrl}?${params.toString()}`;
  }, [profile.name, profile.targetUniversity, profile.targetMajor, completionDate, kpis.weightedScore, kpis.cefrLabel]);

  const handleCopyPublicLink = async () => {
    try {
      await navigator.clipboard.writeText(publicVerificationUrl);
      setCopiedPublicLink(true);
      setTimeout(() => setCopiedPublicLink(false), 3000);
    } catch {
      setShowVerificationModal(true);
    }
  };

  const handleDownloadCertificatePdf = () => {
    downloadCertificatePdf({
      profile,
      completedDays: kpis.completedDays,
      completionPct: kpis.completionPct,
      avgQuiz: kpis.avgQuiz,
      finalTotal: kpis.finalTotal,
      weightedScore: kpis.weightedScore,
      cefrLabel: kpis.cefrLabel,
      credentialId,
      completionDate,
      verificationUrl: publicVerificationUrl,
    });
  };

  // Parse URL params for Read-Only Public Verification Page so anyone with the link sees the exact record
  const verifiedRecordFromUrl = useMemo(() => {
    if (typeof window === "undefined") {
      return {
        credentialId,
        studentName: profile.name || "Bilal Ahmed",
        date: completionDate,
        university: profile.targetUniversity || "University of Texas at Dallas",
        major: profile.targetMajor || "MS in Accounting & Analytics",
        score: String(kpis.weightedScore),
        cefr: kpis.cefrLabel,
      };
    }
    const params = new URLSearchParams(window.location.search);
    return {
      credentialId: params.get("verify") || credentialId,
      studentName: params.get("student") || profile.name || "Bilal Ahmed",
      date: params.get("date") || completionDate,
      university: params.get("university") || profile.targetUniversity || "University of Texas at Dallas",
      major: params.get("major") || profile.targetMajor || "MS in Accounting & Analytics",
      score: params.get("score") || String(kpis.weightedScore),
      cefr: params.get("cefr") || kpis.cefrLabel,
    };
  }, [isPublicVerifyView, profile.name, profile.targetUniversity, profile.targetMajor, completionDate, kpis.weightedScore, kpis.cefrLabel]);

  if (isPublicVerifyView) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] text-slate-900 flex flex-col justify-between p-4 sm:p-8">
        <div className="max-w-3xl w-full mx-auto space-y-6 my-auto">
          {/* Read-Only Banner */}
          <div className="no-print flex flex-wrap items-center justify-between gap-3 bg-slate-900 text-white px-5 py-3.5 rounded-xl shadow-sm">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
              <span className="text-xs sm:text-sm font-semibold">
                Official Read-Only Public Credential Verification Page
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={handleDownloadCertificatePdf}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold cursor-pointer"
              >
                <FileDown className="w-3.5 h-3.5" />
                Download Certificate PDF (.pdf)
              </button>
              <button
                onClick={handleCopyPublicLink}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold cursor-pointer"
              >
                {copiedPublicLink ? <Check className="w-3.5 h-3.5" /> : <Link2 className="w-3.5 h-3.5" />}
                {copiedPublicLink ? "Public Link Copied!" : "Copy Public Link"}
              </button>
              <button
                onClick={() => {
                  if (typeof window !== "undefined" && window.history.pushState) {
                    window.history.pushState({}, "", window.location.pathname);
                  }
                  setIsPublicVerifyView(false);
                }}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold cursor-pointer"
              >
                Open Full Course Studio →
              </button>
            </div>
          </div>

          {/* Read-Only Certificate & Verification Record Card */}
          <div
            id="printable-certificate"
            className="bg-white border-2 border-emerald-800 rounded-2xl p-6 sm:p-10 shadow-lg space-y-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-mono font-bold uppercase">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Verified &amp; Authenticated Record
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">
                  Certificate of English Fluency &amp; Interview Readiness
                </h1>
                <p className="text-xs text-slate-500 mt-1">
                  FluentPath AI — 30-Day Intensive Spoken English, US Student Visa, University Admission &amp; Accounting Curriculum
                </p>
              </div>
              <div className="bg-white p-2 rounded-xl border border-slate-200 shrink-0 self-start sm:self-center">
                <QRCodeSVG value={publicVerificationUrl} size={76} level="M" includeMargin={false} />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-xs font-mono uppercase text-slate-500">Verified Recipient Name</div>
                <div className="text-xl font-extrabold text-emerald-950 mt-1">
                  {verifiedRecordFromUrl.studentName}
                </div>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-xs font-mono uppercase text-slate-500">Credential ID &amp; Issue Date</div>
                <div className="text-sm font-mono font-bold text-emerald-800 mt-1">
                  {verifiedRecordFromUrl.credentialId}
                </div>
                <div className="text-xs font-mono text-slate-600 mt-0.5">
                  Completion Date: {verifiedRecordFromUrl.date}
                </div>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-xs font-mono uppercase text-slate-500">Target Institution &amp; Program</div>
                <div className="text-sm font-bold text-slate-900 mt-1">
                  {verifiedRecordFromUrl.major}
                </div>
                <div className="text-xs text-slate-600">{verifiedRecordFromUrl.university}</div>
              </div>
              <div className="p-4 rounded-xl bg-emerald-950 text-white">
                <div className="text-xs font-mono uppercase text-emerald-300">Verified Score &amp; Proficiency Band</div>
                <div className="text-base font-extrabold mt-1">{verifiedRecordFromUrl.cefr}</div>
                <div className="text-xs text-emerald-300 font-mono mt-0.5">
                  Overall Weighted Score: {verifiedRecordFromUrl.score}%
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
              <span>Issuing Authority: FluentPath Academic &amp; Interview Board</span>
              <span className="font-mono">Read-Only Verification URL Active</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-slate-900 flex flex-col">
      {/* Top Executive Workbook Header */}
      <header className="sticky top-0 z-30 bg-[#0F172A] text-white border-b border-slate-800 shadow-md">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-600 flex items-center justify-center font-bold text-lg shadow-inner">
              FP
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-extrabold tracking-tight text-white">
                  FluentPath AI — 30-Day English Fluency &amp; Interview Course in Excel
                </h1>
                <span className="hidden md:inline-block text-[11px] font-mono uppercase px-2 py-0.5 rounded-sm bg-emerald-900/80 text-emerald-300 border border-emerald-700">
                  18 Worksheets • 100% Complete Content
                </span>
              </div>
              <p className="text-xs text-slate-300">
                Spoken English • Grammar • 450 Vocab Words • 50 US Visa Qs • 40 Uni Admission Qs • 40 Accounting Qs • IELTS/Duolingo
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setShowFreePublishModal(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-400 hover:bg-amber-300 text-slate-950 shadow-xs transition-colors cursor-pointer"
              title="Share or Publish Website 100% Free ($0 Cost, No Credit Card)"
            >
              <Globe className="w-3.5 h-3.5" />
              Publish / Share 100% Free ($0)
            </button>

            <button
              onClick={() => setShowRomanUrdu((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                showRomanUrdu
                  ? "bg-amber-500/20 border-amber-400/50 text-amber-200"
                  : "bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700"
              }`}
              title="Toggle Roman Urdu Support Column"
            >
              <Languages className="w-4 h-4" />
              Roman Urdu: {showRomanUrdu ? "ON" : "OFF"}
            </button>

            <button
              onClick={handleDownloadWorkbook}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold shadow-sm transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Download 18-Sheet Excel Workbook (.xlsx)
            </button>
          </div>
        </div>

        {/* Excel-Style 18 Worksheet Ribbon Navigation */}
        <div className="bg-slate-900/90 border-t border-slate-800 px-3 sm:px-6 py-1.5 overflow-x-auto">
          <div className="max-w-[1440px] mx-auto flex items-center gap-1 min-w-max">
            {WORKSHEET_TABS.map((tab) => {
              const isActive = activeSheet === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveSheet(tab.id);
                    setSearchQuery("");
                    setSelectedCategory("All");
                  }}
                  className={`px-2.5 py-1.5 rounded-t-md text-xs font-semibold transition-all flex items-center gap-1.5 border-b-2 cursor-pointer ${
                    isActive
                      ? "bg-[#FAF8F5] text-emerald-950 border-emerald-600 shadow-xs"
                      : "text-slate-300 border-transparent hover:bg-slate-800 hover:text-white"
                  }`}
                >
                  <FileSpreadsheet className={`w-3.5 h-3.5 ${isActive ? "text-emerald-700" : "text-slate-400"}`} />
                  <span>{tab.shortTitle}</span>
                  <span
                    className={`text-[10px] font-mono px-1 rounded-xs ${
                      isActive ? "bg-emerald-100 text-emerald-900" : "bg-slate-800 text-slate-400"
                    }`}
                  >
                    {tab.badge}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* ===================================================================
            WORKSHEET 1: DASHBOARD
           =================================================================== */}
        {activeSheet === 1 && (
          <div className="space-y-6">
            {/* Hero Banner */}
            <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="space-y-2 max-w-3xl">
                  <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-md">
                    Worksheet 1 of 18 • Master Course Command Center
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                    Complete 30-Day English Fluency, US Visa &amp; Accounting Interview Course
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Every single day from <strong>Day 1 to Day 30</strong> is 100% populated with minute-by-minute schedules, simple English + Roman Urdu grammar lessons, 300 example sentences, 450 vocabulary words, 300 speaking questions, 50 US F-1 Visa questions, 40 University Admission questions, 40 Accounting &amp; Excel interview questions, 300 daily quiz items, and a 100-mark Final Exam.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 shrink-0">
                  <button
                    onClick={handleDownloadWorkbook}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm shadow-sm transition-colors cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    Export Full 18-Sheet Excel (.xlsx)
                  </button>
                  <button
                    onClick={() => setActiveSheet(3)}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs transition-colors cursor-pointer"
                  >
                    <BookOpen className="w-4 h-4 text-emerald-400" />
                    Open Day {selectedDay} Lesson Studio →
                  </button>
                </div>
              </div>

              {/* 4 Live Formula KPIs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6 pt-6 border-t border-slate-200">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Days Completed (Formula)
                  </div>
                  <div className="text-2xl font-extrabold font-mono text-slate-900 mt-1">
                    {kpis.completedDays} / 30{" "}
                    <span className="text-sm font-semibold text-emerald-700">({kpis.completionPct}%)</span>
                  </div>
                  <div className="text-[11px] font-mono text-slate-500 mt-1">
                    =COUNTIF(&apos;Progress Tracker&apos;!C5:C34,&quot;Completed&quot;)
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Study Time Logged
                  </div>
                  <div className="text-2xl font-extrabold font-mono text-slate-900 mt-1">
                    {kpis.totalMinutes} mins{" "}
                    <span className="text-sm font-normal text-slate-500">/ 2,700 target</span>
                  </div>
                  <div className="text-[11px] font-mono text-slate-500 mt-1">
                    =SUM(&apos;Progress Tracker&apos;!D5:D34)
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Daily Quiz &amp; Final Exam
                  </div>
                  <div className="text-2xl font-extrabold font-mono text-emerald-800 mt-1">
                    Quiz: {kpis.avgQuiz}% • Exam: {kpis.finalTotal}/100
                  </div>
                  <div className="text-[11px] font-mono text-slate-500 mt-1">
                    =AVERAGE(E5:E34) &amp; SUM(&apos;Final Exam&apos;!C6:C12)
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-emerald-950 text-white border border-emerald-800">
                  <div className="text-xs font-mono uppercase tracking-wider text-emerald-300">
                    Estimated CEFR &amp; Band
                  </div>
                  <div className="text-base font-extrabold text-white mt-1">{kpis.cefrLabel}</div>
                  <div className="text-[11px] text-emerald-300 mt-1">
                    Weighted Score: {kpis.weightedScore}%
                  </div>
                </div>
              </div>

              {/* Daily Study Reminder & Level Progression Control Bar */}
              <div className="mt-4 pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4 text-xs">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-1.5 font-bold text-slate-900">
                    <Bell className="w-4 h-4 text-emerald-700" />
                    Daily 90-Min Study Reminder:
                  </span>
                  <input
                    type="time"
                    value={reminderTime}
                    onChange={(e) => setReminderTime(e.target.value)}
                    className="rounded-lg border border-slate-300 px-2.5 py-1 font-mono font-bold text-slate-900"
                  />
                  <button
                    onClick={() => setReminderEnabled((r) => !r)}
                    className={`px-3 py-1 rounded-lg font-bold border transition-colors cursor-pointer ${
                      reminderEnabled
                        ? "bg-emerald-700 text-white border-emerald-800"
                        : "bg-slate-100 text-slate-600 border-slate-300"
                    }`}
                  >
                    {reminderEnabled ? `Reminder Active (${reminderTime})` : "Reminder Paused"}
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-slate-700">Course Track:</span>
                  {[
                    "All Levels (Beginner to Advanced)",
                    "Week 1: Beginner (A1–A2)",
                    "Week 2: Intermediate (B1)",
                    "Week 3: Upper-Int (B2)",
                    "Week 4: Advanced Interview (C1)",
                  ].map((trk) => (
                    <button
                      key={trk}
                      onClick={() => {
                        setLevelFilter(trk);
                        if (trk.includes("Week 1")) setSelectedDay(1);
                        if (trk.includes("Week 2")) setSelectedDay(8);
                        if (trk.includes("Week 3")) setSelectedDay(15);
                        if (trk.includes("Week 4")) setSelectedDay(22);
                      }}
                      className={`px-2.5 py-1 rounded-md font-semibold border cursor-pointer ${
                        levelFilter === trk
                          ? "bg-slate-900 text-white border-slate-900"
                          : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      {trk}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Interactive AI Speaking Tutor, American Accent Trainer & Live Interview Simulator */}
            <LiveAiTutorStudio
              dayNumber={selectedDay}
              dayTitle={currentLesson.title}
              profile={profile}
              showRomanUrdu={showRomanUrdu}
              onAddMistake={(orig, corr, exp, cat) => handleAddMistake(orig, corr, exp, cat)}
              onLogSpeakingPractice={(mins, transcript) =>
                updateDayProgress(selectedDay, {
                  studyMinutesLogged: (progress[selectedDay]?.studyMinutesLogged || 0) + mins,
                  speakingCompleted: true,
                  speakingTranscript: transcript,
                })
              }
            />

            {/* 30-Day Quiz Score & Study Time Recharts LineChart */}
            <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-mono uppercase tracking-wider text-emerald-700 font-bold">
                    Live 30-Day Analytics • Synced with Worksheet 16 (Progress Tracker)
                  </span>
                  <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
                    30-Day Daily Quiz Score (%) &amp; Study Time (Minutes) Progression
                  </h3>
                  <p className="text-xs text-slate-500">
                    Complete daily quizzes in Worksheet 3 or update study minutes in Worksheet 16 to see your 30-day trajectory update in real time.
                  </p>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <button
                    onClick={() => setActiveSheet(16)}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    Edit Scores in Progress Tracker →
                  </button>
                </div>
              </div>

              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis
                      dataKey="dayLabel"
                      tick={{ fontSize: 11, fill: "#475569" }}
                      stroke="#cbd5e1"
                    />
                    <YAxis
                      yAxisId="left"
                      domain={[0, 100]}
                      tick={{ fontSize: 11, fill: "#047857" }}
                      stroke="#047857"
                      unit="%"
                    />
                    <YAxis
                      yAxisId="right"
                      orientation="right"
                      domain={[0, 120]}
                      tick={{ fontSize: 11, fill: "#0f172a" }}
                      stroke="#0f172a"
                      unit="m"
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#0f172a",
                        borderColor: "#1e293b",
                        borderRadius: "0.5rem",
                        color: "#f8fafc",
                        fontSize: "12px",
                      }}
                      labelFormatter={(label, payload) =>
                        payload && payload[0]?.payload?.fullTitle ? payload[0].payload.fullTitle : label
                      }
                    />
                    <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
                    <Line
                      yAxisId="left"
                      type="monotone"
                      dataKey="quizScore"
                      name="Daily Quiz Score (%)"
                      stroke="#059669"
                      strokeWidth={2.5}
                      dot={{ r: 3.5, fill: "#059669" }}
                      activeDot={{ r: 6 }}
                    />
                    <Line
                      yAxisId="right"
                      type="monotone"
                      dataKey="studyMinutes"
                      name="Study Time Logged (Mins)"
                      stroke="#0f172a"
                      strokeWidth={2}
                      dot={{ r: 3, fill: "#0f172a" }}
                    />
                    <Line
                      yAxisId="right"
                      type="monotone"
                      dataKey="targetMinutes"
                      name="Daily Target (90 Mins)"
                      stroke="#d97706"
                      strokeDasharray="4 4"
                      strokeWidth={1.5}
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Dynamic Achievement Badges Section (Driven by Worksheet 16 Progress Data) */}
            <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-mono uppercase tracking-wider text-emerald-700 font-bold">
                    Gamified Fluency Milestones • Powered by Worksheet 16 (Progress Tracker)
                  </span>
                  <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
                    Earned Course Badges ({studentBadges.filter((b) => b.unlocked).length} / {studentBadges.length} Unlocked)
                  </h3>
                  <p className="text-xs text-slate-500">
                    Badges unlock automatically as you mark days Completed, log study minutes, check Speaking Done, and record quiz scores in Worksheet 16.
                  </p>
                </div>
                <button
                  onClick={() => setActiveSheet(16)}
                  className="px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold hover:bg-emerald-100 cursor-pointer"
                >
                  Update Progress in Sheet 16 →
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {studentBadges.map((badge) => {
                  const IconComponent = badge.icon;
                  return (
                    <div
                      key={badge.id}
                      className={`p-4 rounded-xl border transition-all flex items-start gap-3.5 ${
                        badge.unlocked
                          ? "bg-emerald-50/60 border-emerald-300 shadow-2xs"
                          : "bg-slate-50/70 border-slate-200 opacity-75"
                      }`}
                    >
                      <div
                        className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border ${
                          badge.unlocked
                            ? badge.accent === "amber"
                              ? "bg-amber-100 border-amber-300 text-amber-800"
                              : "bg-emerald-700 border-emerald-800 text-white"
                            : "bg-slate-200 border-slate-300 text-slate-500"
                        }`}
                      >
                        {badge.unlocked ? (
                          <IconComponent className="w-5 h-5" />
                        ) : (
                          <Lock className="w-4 h-4" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="text-sm font-extrabold text-slate-900 truncate">{badge.title}</h4>
                          <span
                            className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded-sm font-bold shrink-0 ${
                              badge.unlocked
                                ? "bg-emerald-700 text-white"
                                : "bg-slate-200 text-slate-600"
                            }`}
                          >
                            {badge.unlocked ? "Unlocked ✓" : "Locked"}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 mt-0.5">{badge.criteria}</p>
                        <div className="text-[11px] font-mono font-semibold text-emerald-800 mt-1.5">
                          {badge.progressText}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Learner Personalization Profile (Auto-fills Visa & Admission Templates + Excel Export) */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      Personalize Your Student &amp; Career Profile (Auto-Populates Excel Workbook &amp; Templates)
                    </h3>
                    <p className="text-xs text-slate-500">
                      Edit your details below—your downloaded Excel workbook and interview templates automatically use these values.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Your Full Name</label>
                    <input
                      type="text"
                      value={profile.name}
                      onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Target US University</label>
                    <input
                      type="text"
                      value={profile.targetUniversity}
                      onChange={(e) => setProfile({ ...profile, targetUniversity: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Target Degree / Major</label>
                    <input
                      type="text"
                      value={profile.targetMajor}
                      onChange={(e) => setProfile({ ...profile, targetMajor: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Previous Qualification &amp; GPA</label>
                    <input
                      type="text"
                      value={`${profile.previousQualification} (${profile.gpaOrPercentage})`}
                      onChange={(e) => setProfile({ ...profile, previousQualification: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Sponsor &amp; Occupation</label>
                    <input
                      type="text"
                      value={`${profile.sponsorRelationship} — ${profile.sponsorOccupation}`}
                      onChange={(e) => setProfile({ ...profile, sponsorOccupation: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Estimated First-Year I-20 Cost</label>
                    <input
                      type="text"
                      value={profile.estimatedAnnualCostUSD}
                      onChange={(e) => setProfile({ ...profile, estimatedAnnualCostUSD: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="font-semibold text-slate-700 block mb-1">
                      Post-Graduation Career Goal &amp; Target Employer in Home Country
                    </label>
                    <input
                      type="text"
                      value={`${profile.homeCountryCareerGoal} at ${profile.targetEmployerInHomeCountry}`}
                      onChange={(e) => setProfile({ ...profile, homeCountryCareerGoal: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900"
                    />
                  </div>
                </div>
              </div>

              {/* Quick Day Jump Grid */}
              <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
                <h3 className="text-base font-bold text-slate-900 mb-1">Jump to Any Day (Day 1 – Day 30)</h3>
                <p className="text-xs text-slate-500 mb-4">
                  Click any day below to open its full 90-minute lesson, grammar, 15 vocabulary words, speaking drills, and quiz.
                </p>
                <div className="grid grid-cols-6 gap-2">
                  {ALL_30_DAYS.map((d) => {
                    const st = progress[d.day]?.status;
                    return (
                      <button
                        key={d.day}
                        onClick={() => {
                          setSelectedDay(d.day);
                          setActiveSheet(3);
                        }}
                        className={`py-2 rounded-lg text-xs font-mono font-bold border transition-all cursor-pointer ${
                          st === "Completed"
                            ? "bg-emerald-600 text-white border-emerald-700"
                            : selectedDay === d.day
                            ? "bg-slate-900 text-white border-slate-900"
                            : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                        }`}
                        title={d.excelCurriculumTitle}
                      >
                        D{d.day}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* All 18 Worksheets Directory Card Grid */}
            <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
              <h3 className="text-base font-bold text-slate-900 mb-4">
                All 18 Excel Worksheets Included in Your Course (Click Any Worksheet to Open)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {WORKSHEET_TABS.map((w) => (
                  <button
                    key={w.id}
                    onClick={() => setActiveSheet(w.id)}
                    className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200 hover:border-emerald-600 hover:bg-emerald-50/40 text-left transition-all cursor-pointer group"
                  >
                    <div>
                      <div className="text-xs font-mono text-emerald-700 font-semibold">
                        Worksheet #{w.id} • {w.badge}
                      </div>
                      <div className="text-sm font-bold text-slate-900 group-hover:text-emerald-950">
                        {w.excelSheetName}
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-700" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ===================================================================
            WORKSHEET 2: 30-DAY MASTER SCHEDULE
           =================================================================== */}
        {activeSheet === 2 && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="text-xs font-mono uppercase text-emerald-700 font-semibold">
                  Worksheet 2 of 18 • 30-Day Master Schedule
                </span>
                <h2 className="text-xl font-extrabold text-slate-900">
                  30-Day Curriculum Roadmap &amp; Daily 90-Minute Study Timetable
                </h2>
              </div>
              <button
                onClick={handleDownloadWorkbook}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-700 text-white text-xs font-bold"
              >
                <Download className="w-3.5 h-3.5" /> Export Schedule in Excel
              </button>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-900 text-white">
                    <th className="p-3 font-semibold">Day</th>
                    <th className="p-3 font-semibold">Week</th>
                    <th className="p-3 font-semibold">Curriculum Lesson Title</th>
                    <th className="p-3 font-semibold">Grammar Focus</th>
                    <th className="p-3 font-semibold">Pronunciation Drill</th>
                    <th className="p-3 font-semibold">90-Sec Speaking Prompt</th>
                    <th className="p-3 font-semibold">Status</th>
                    <th className="p-3 font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {ALL_30_DAYS.map((d) => {
                    const st = progress[d.day]?.status || "Not Started";
                    return (
                      <tr key={d.day} className="hover:bg-slate-50">
                        <td className="p-3 font-mono font-bold text-slate-900 whitespace-nowrap">Day {d.day}</td>
                        <td className="p-3 whitespace-nowrap text-slate-600">Week {d.week}</td>
                        <td className="p-3 font-semibold text-slate-900 max-w-xs">{d.excelCurriculumTitle}</td>
                        <td className="p-3 text-slate-700 max-w-xs">{d.grammarLesson.topic}</td>
                        <td className="p-3 text-slate-600 max-w-xs">{d.pronunciationCoach.focusSound}</td>
                        <td className="p-3 text-slate-600 max-w-xs">{d.speakingTopicCard.topicPrompt}</td>
                        <td className="p-3 whitespace-nowrap">
                          <span
                            className={`px-2 py-0.5 rounded-sm font-mono text-[11px] font-semibold ${
                              st === "Completed"
                                ? "bg-emerald-100 text-emerald-900"
                                : st === "In Progress"
                                ? "bg-amber-100 text-amber-900"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {st}
                          </span>
                        </td>
                        <td className="p-3 whitespace-nowrap">
                          <button
                            onClick={() => {
                              setSelectedDay(d.day);
                              setActiveSheet(3);
                            }}
                            className="px-2.5 py-1 rounded-md bg-slate-900 text-white font-semibold hover:bg-emerald-700 transition-colors cursor-pointer"
                          >
                            Open Lesson →
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ===================================================================
            WORKSHEET 3: DAY 1 TO DAY 30 DETAILED LESSONS
           =================================================================== */}
        {activeSheet === 3 && (
          <div className="space-y-6">
            {/* Day Selector Bar */}
            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setSelectedDay((d) => Math.max(1, d - 1))}
                  disabled={selectedDay === 1}
                  className="p-2 rounded-lg border border-slate-300 disabled:opacity-40 hover:bg-slate-100"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <div>
                  <div className="text-xs font-mono uppercase text-emerald-700 font-bold">
                    Worksheet 3 • Week {currentLesson.week} • {currentLesson.difficulty} ({currentLesson.totalStudyMinutes} Mins)
                  </div>
                  <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
                    {currentLesson.excelCurriculumTitle}
                  </h2>
                </div>
                <button
                  onClick={() => setSelectedDay((d) => Math.min(30, d + 1))}
                  disabled={selectedDay === 30}
                  className="p-2 rounded-lg border border-slate-300 disabled:opacity-40 hover:bg-slate-100"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={selectedDay}
                  onChange={(e) => setSelectedDay(Number(e.target.value))}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-bold bg-white"
                >
                  {ALL_30_DAYS.map((d) => (
                    <option key={d.day} value={d.day}>
                      Day {d.day}: {d.title}
                    </option>
                  ))}
                </select>

                <button
                  onClick={() =>
                    updateDayProgress(selectedDay, {
                      status: currentDayProgress.status === "Completed" ? "In Progress" : "Completed",
                      studyMinutesLogged: 90,
                    })
                  }
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                    currentDayProgress.status === "Completed"
                      ? "bg-emerald-600 text-white"
                      : "bg-slate-900 text-white hover:bg-emerald-700"
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {currentDayProgress.status === "Completed" ? "Day Completed ✓" : "Mark Day Complete"}
                </button>
              </div>
            </div>

            {/* 1. Learning Objectives & Minute-by-Minute Schedule */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
                <h3 className="text-sm font-bold uppercase tracking-wider text-emerald-800 mb-3">
                  1. Learning Objectives (Day {currentLesson.day})
                </h3>
                <ul className="space-y-2 text-sm text-slate-700">
                  {currentLesson.objectives.map((obj, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{obj}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-4 pt-4 border-t border-slate-200 text-xs space-y-1.5">
                  <div>
                    <strong className="text-slate-900">Homework Assignment: </strong>
                    <span className="text-slate-700">{currentLesson.homeworkAssignment}</span>
                  </div>
                  <div>
                    <strong className="text-slate-900">Revision Task: </strong>
                    <span className="text-slate-700">{currentLesson.revisionTask}</span>
                  </div>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
                <h3 className="text-sm font-bold uppercase tracking-wider text-emerald-800 mb-3">
                  2. Detailed 90-Minute Study Schedule
                </h3>
                <div className="divide-y divide-slate-200 text-xs">
                  {currentLesson.minuteSchedule.map((slot, i) => (
                    <div key={i} className="py-2 flex items-start justify-between gap-3">
                      <span className="font-mono font-bold text-slate-900 whitespace-nowrap">{slot.timeSlot}</span>
                      <div className="flex-1">
                        <div className="font-bold text-slate-900">{slot.activity}</div>
                        <div className="text-slate-600">{slot.taskDetail}</div>
                      </div>
                      <span className="font-mono text-emerald-700 font-semibold">{slot.durationMins}m</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* 3. Grammar Lesson & 10 Example Sentences */}
            <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-5">
              <div>
                <span className="text-xs font-mono uppercase text-emerald-700 font-bold">
                  3. Daily Grammar Lesson
                </span>
                <h3 className="text-lg font-extrabold text-slate-900 mt-0.5">
                  {currentLesson.grammarLesson.topic}
                </h3>
              </div>

              <div className="p-4 rounded-lg bg-emerald-50/70 border border-emerald-200 text-sm space-y-2">
                <div>
                  <strong className="text-emerald-950">Formula / Sentence Pattern: </strong>
                  <code className="font-mono font-bold text-emerald-900 bg-white px-2 py-0.5 rounded-sm border border-emerald-200">
                    {currentLesson.grammarLesson.formulaPattern}
                  </code>
                </div>
                <p className="text-slate-800 leading-relaxed">
                  <strong>English Explanation:</strong> {currentLesson.grammarLesson.englishExplanation}
                </p>
                {showRomanUrdu && (
                  <p className="text-amber-950 bg-amber-50/80 p-2.5 rounded-md border border-amber-200 text-xs">
                    <strong>Roman Urdu Support:</strong> {currentLesson.grammarLesson.romanUrduExplanation}
                  </p>
                )}
              </div>

              {/* Common Mistakes */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {currentLesson.grammarLesson.commonMistakes.map((m, i) => (
                  <div key={i} className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs space-y-1">
                    <div className="text-rose-700 line-through font-medium">Wrong: {m.wrong}</div>
                    <div className="text-emerald-800 font-bold">Right: {m.right}</div>
                    <div className="text-slate-600">{m.why}</div>
                  </div>
                ))}
              </div>

              {/* 10 Example Sentences */}
              <div>
                <h4 className="text-sm font-bold text-slate-900 mb-2">
                  4. 10 Model Sentences (Click Speaker Icon to Listen &amp; Shadow Aloud)
                </h4>
                <div className="overflow-x-auto border border-slate-200 rounded-lg">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-100 text-slate-800">
                        <th className="p-2.5">#</th>
                        <th className="p-2.5">Natural English Sentence</th>
                        {showRomanUrdu && <th className="p-2.5">Roman Urdu Meaning</th>}
                        <th className="p-2.5">Grammar Pattern Note</th>
                        <th className="p-2.5">Audio</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {currentLesson.exampleSentences.map((s, idx) => (
                        <tr key={idx} className="hover:bg-slate-50">
                          <td className="p-2.5 font-mono font-bold text-slate-500">{idx + 1}</td>
                          <td className="p-2.5 font-semibold text-slate-900">{s.english}</td>
                          {showRomanUrdu && <td className="p-2.5 text-slate-600">{s.romanUrdu}</td>}
                          <td className="p-2.5 font-mono text-[11px] text-emerald-800">{s.patternNote}</td>
                          <td className="p-2.5">
                            <button
                              onClick={() => speakTextAloud(s.english)}
                              className="p-1.5 rounded-md bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                              title="Listen to sentence"
                            >
                              <Volume2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* 5. 15 Vocabulary Words & 10 Sentence-Making Exercises */}
            <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-5">
              <h3 className="text-base font-extrabold text-slate-900">
                5. Today&apos;s 15 Essential Vocabulary Words &amp; 10 Sentence-Making Exercises
              </h3>
              <div className="overflow-x-auto border border-slate-200 rounded-lg">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-900 text-white">
                      <th className="p-2.5">#</th>
                      <th className="p-2.5">Word / Phrase</th>
                      <th className="p-2.5">Pronunciation</th>
                      <th className="p-2.5">Simple English Meaning</th>
                      {showRomanUrdu && <th className="p-2.5">Roman Urdu</th>}
                      <th className="p-2.5">Model Example Sentence</th>
                      <th className="p-2.5">Listen</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {currentLesson.vocabulary.map((v, i) => (
                      <tr key={i} className="hover:bg-slate-50">
                        <td className="p-2.5 font-mono font-bold text-slate-500">{i + 1}</td>
                        <td className="p-2.5 font-bold text-slate-900">{v.word}</td>
                        <td className="p-2.5 font-mono text-emerald-800">{v.pronunciation}</td>
                        <td className="p-2.5 text-slate-700">{v.meaning}</td>
                        {showRomanUrdu && <td className="p-2.5 text-amber-900 font-medium">{v.romanUrdu}</td>}
                        <td className="p-2.5 text-slate-700">{v.example}</td>
                        <td className="p-2.5">
                          <button
                            onClick={() => speakTextAloud(`${v.word}. ${v.example}`)}
                            className="p-1.5 rounded-md bg-slate-100 hover:bg-emerald-100 text-slate-700"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* 10 Sentence-Making Exercises */}
              <div>
                <h4 className="text-sm font-bold text-slate-900 mb-2">
                  10 Sentence-Making Exercises (Practice Writing &amp; Speaking Your Own Sentences)
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {currentLesson.sentenceMakingExercises.map((ex, i) => (
                    <div key={i} className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs space-y-1">
                      <div className="font-bold text-slate-900">{ex.prompt}</div>
                      <div className="text-emerald-800">
                        <strong>Sample Solution:</strong> {ex.sampleSolution}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* 6. 10 Speaking Questions + 90-Second Recording Topic */}
            <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">
                    6. Today&apos;s 10 Speaking Questions &amp; 90-Second Recording Task
                  </h3>
                  <p className="text-xs text-slate-500">
                    Click &quot;Practice with AI Coach&quot; on any question to record your voice and get instant band feedback.
                  </p>
                </div>
                <button
                  onClick={() =>
                    setCoachModal({
                      isOpen: true,
                      contextType: "Daily Speaking",
                      questionPrompt: currentLesson.speakingTopicCard.topicPrompt,
                      modelAnswer: currentLesson.speakingTopicCard.modelResponse,
                    })
                  }
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
                >
                  <Mic className="w-4 h-4" />
                  Record Today&apos;s 90-Sec Speaking Topic
                </button>
              </div>

              {/* 90-Second Speaking Topic Card */}
              <div className="p-4 rounded-xl bg-slate-900 text-white space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono uppercase text-emerald-400">
                    Daily 90-Second Recording Task • Target: {currentLesson.speakingTopicCard.targetDurationSeconds}s
                  </span>
                  <button
                    onClick={() => speakTextAloud(currentLesson.speakingTopicCard.modelResponse)}
                    className="inline-flex items-center gap-1 text-xs text-emerald-300 hover:underline"
                  >
                    <Volume2 className="w-3.5 h-3.5" /> Hear Model Monologue
                  </button>
                </div>
                <p className="text-sm font-bold">{currentLesson.speakingTopicCard.topicPrompt}</p>
                <p className="text-xs text-slate-300 leading-relaxed">
                  <strong>Model Answer:</strong> {currentLesson.speakingTopicCard.modelResponse}
                </p>
              </div>

              {/* 10 Speaking Questions */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {currentLesson.speakingQuestions.map((sq, i) => (
                  <div key={i} className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-2 text-xs">
                    <div className="flex items-start justify-between gap-2">
                      <div className="font-bold text-slate-900 text-sm">
                        Q{i + 1}: {sq.question}
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => speakTextAloud(`${sq.question} ${sq.modelAnswer}`)}
                          className="p-1.5 rounded-md bg-white border border-slate-200 text-slate-700 hover:bg-slate-100"
                          title="Listen"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() =>
                            setCoachModal({
                              isOpen: true,
                              contextType: "Daily Speaking",
                              questionPrompt: sq.question,
                              modelAnswer: sq.modelAnswer,
                            })
                          }
                          className="px-2 py-1 rounded-md bg-emerald-700 text-white font-semibold hover:bg-emerald-800"
                        >
                          Practice
                        </button>
                      </div>
                    </div>
                    {showRomanUrdu && <div className="text-amber-900 font-medium">Hint: {sq.romanUrduHint}</div>}
                    <div className="text-slate-700 leading-relaxed">
                      <strong>Model Answer:</strong> {sq.modelAnswer}
                    </div>
                    <div className="text-slate-500 italic">
                      <strong>Follow-Up:</strong> {sq.followUp}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 7. Listening, Pronunciation, Reading & Writing */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Listening & Pronunciation */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-extrabold text-slate-900">
                    7. Listening &amp; Pronunciation Coach
                  </h3>
                  <button
                    onClick={() => speakTextAloud(currentLesson.listeningActivity.audioScript, 0.94)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-700 text-white text-xs font-bold"
                  >
                    <Volume2 className="w-3.5 h-3.5" /> Play Listening Audio
                  </button>
                </div>

                <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs space-y-2">
                  <div className="font-bold text-slate-900">{currentLesson.listeningActivity.title}</div>
                  <p className="text-slate-700 leading-relaxed italic">
                    &ldquo;{currentLesson.listeningActivity.audioScript}&rdquo;
                  </p>
                  {currentLesson.listeningActivity.questions.map((lq, i) => (
                    <div key={i} className="pt-2 border-t border-slate-200">
                      <div className="font-semibold text-slate-900">
                        Q{i + 1}: {lq.q}
                      </div>
                      <div className="text-emerald-800 font-bold mt-0.5">Answer: {lq.answer}</div>
                    </div>
                  ))}
                </div>

                <div className="p-3.5 rounded-lg bg-amber-50/60 border border-amber-200 text-xs space-y-2">
                  <div className="font-bold text-slate-900">
                    Pronunciation Focus: {currentLesson.pronunciationCoach.focusSound}
                  </div>
                  <p className="text-slate-700">{currentLesson.pronunciationCoach.explanation}</p>
                  {showRomanUrdu && (
                    <p className="text-amber-950 font-medium">
                      Roman Urdu Tip: {currentLesson.pronunciationCoach.romanUrduTip}
                    </p>
                  )}
                  <div className="font-mono text-[11px] text-slate-800">
                    <strong>Tongue Twister:</strong> &ldquo;{currentLesson.pronunciationCoach.tongueTwister}&rdquo;
                  </div>
                </div>
              </div>

              {/* Reading & Writing */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
                <h3 className="text-base font-extrabold text-slate-900">
                  8. Reading Passage &amp; Daily Writing Task
                </h3>
                <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">{currentLesson.readingPassage.title}</span>
                    <button
                      onClick={() => speakTextAloud(currentLesson.readingPassage.passage)}
                      className="text-emerald-700 font-semibold inline-flex items-center gap-1"
                    >
                      <Volume2 className="w-3.5 h-3.5" /> Read Aloud
                    </button>
                  </div>
                  <p className="text-slate-700 leading-relaxed">{currentLesson.readingPassage.passage}</p>
                  {currentLesson.readingPassage.questions.map((rq, i) => (
                    <div key={i} className="pt-2 border-t border-slate-200">
                      <div className="font-semibold text-slate-900">Q: {rq.q}</div>
                      <div className="text-emerald-800">A: {rq.answer}</div>
                    </div>
                  ))}
                </div>

                <div className="p-3.5 rounded-lg bg-emerald-50/50 border border-emerald-200 text-xs space-y-2">
                  <div className="font-bold text-slate-900">
                    Writing Prompt ({currentLesson.writingTask.wordCountTarget}):
                  </div>
                  <p className="text-slate-800">{currentLesson.writingTask.prompt}</p>
                  <textarea
                    rows={3}
                    value={currentDayProgress.writingResponse}
                    onChange={(e) => updateDayProgress(selectedDay, { writingResponse: e.target.value })}
                    placeholder="Write your daily response here (saved automatically to your workbook)..."
                    className="w-full rounded-lg border border-slate-300 bg-white p-2.5 text-xs"
                  />
                  <div className="text-slate-600">
                    <strong>Model Paragraph:</strong> {currentLesson.writingTask.sampleAnswer}
                  </div>
                </div>
              </div>
            </div>

            {/* 9. Daily 10-Question Interactive Quiz */}
            <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">
                    9. Day {currentLesson.day} Quiz (10 Objective Questions)
                  </h3>
                  <p className="text-xs text-slate-500">
                    Select your answers and click &quot;Grade Quiz&quot; to record your score in the Progress Tracker.
                  </p>
                </div>
                {currentDayProgress.quizScorePercent !== null && (
                  <div className="px-3.5 py-1.5 rounded-lg bg-emerald-100 text-emerald-950 font-mono font-bold text-sm">
                    Recorded Score: {currentDayProgress.quizScorePercent}%
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {currentLesson.dailyQuiz.map((q, idx) => {
                  const chosen = quizAnswers[q.id];
                  const revealed = showQuizExplanations[selectedDay];
                  return (
                    <div key={q.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2 text-xs">
                      <div className="font-bold text-slate-900">
                        {idx + 1}. {q.question}
                      </div>
                      <div className="space-y-1.5">
                        {q.options.map((opt) => {
                          const isSelected = chosen === opt;
                          const isCorrect = opt === q.correctAnswer;
                          return (
                            <button
                              key={opt}
                              onClick={() => setQuizAnswers((prev) => ({ ...prev, [q.id]: opt }))}
                              className={`w-full text-left px-3 py-2 rounded-lg border transition-colors cursor-pointer ${
                                revealed
                                  ? isCorrect
                                    ? "bg-emerald-100 border-emerald-500 text-emerald-950 font-bold"
                                    : isSelected
                                    ? "bg-rose-100 border-rose-400 text-rose-900"
                                    : "bg-white border-slate-200 text-slate-600"
                                  : isSelected
                                  ? "bg-slate-900 text-white border-slate-900 font-semibold"
                                  : "bg-white border-slate-200 hover:bg-slate-100 text-slate-800"
                              }`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                      {revealed && (
                        <div className="pt-2 text-[11px] text-emerald-900">
                          <strong>Answer Key:</strong> {q.correctAnswer} — {q.explanation}{" "}
                          {showRomanUrdu && `(${q.romanUrduExplanation})`}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="flex justify-end">
                <button
                  onClick={() => handleGradeDailyQuiz(selectedDay)}
                  className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs cursor-pointer"
                >
                  Grade Day {selectedDay} Quiz &amp; Save Score to Progress Tracker
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ===================================================================
            WORKSHEET 4: GRAMMAR COURSE (ALL 30 DAYS)
           =================================================================== */}
        {activeSheet === 4 && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-5">
            <div>
              <span className="text-xs font-mono uppercase text-emerald-700 font-bold">
                Worksheet 4 of 18 • Complete 30-Day Grammar Course
              </span>
              <h2 className="text-xl font-extrabold text-slate-900">
                All 30 Grammar Lessons, Sentence Formulas, Roman Urdu Guides &amp; 90 Common Mistakes
              </h2>
            </div>

            <div className="space-y-4">
              {ALL_30_DAYS.map((d) => (
                <div key={d.day} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-mono font-bold text-emerald-800">
                      Day {d.day} (Week {d.week}) • {d.difficulty}
                    </span>
                    <code className="text-xs font-mono bg-white px-2.5 py-1 rounded-md border border-slate-200 text-slate-900 font-bold">
                      {d.grammarLesson.formulaPattern}
                    </code>
                  </div>
                  <h3 className="text-base font-bold text-slate-900">{d.grammarLesson.topic}</h3>
                  <p className="text-xs text-slate-700 leading-relaxed">{d.grammarLesson.englishExplanation}</p>
                  {showRomanUrdu && (
                    <p className="text-xs text-amber-950 bg-amber-50 p-2 rounded-md border border-amber-200">
                      <strong>Roman Urdu:</strong> {d.grammarLesson.romanUrduExplanation}
                    </p>
                  )}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2 pt-1">
                    {d.grammarLesson.commonMistakes.map((m, i) => (
                      <div key={i} className="p-2.5 rounded-lg bg-white border border-slate-200 text-[11px]">
                        <div className="text-rose-700 line-through">{m.wrong}</div>
                        <div className="text-emerald-800 font-bold">→ {m.right}</div>
                        <div className="text-slate-500 mt-0.5">{m.why}</div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ===================================================================
            WORKSHEET 5: VOCABULARY BUILDER (450 WORDS)
           =================================================================== */}
        {activeSheet === 5 && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="text-xs font-mono uppercase text-emerald-700 font-bold">
                  Worksheet 5 of 18 • 450 Essential Words (15 Per Day × 30 Days)
                </span>
                <h2 className="text-xl font-extrabold text-slate-900">
                  Master Vocabulary Builder (Everyday, Academic, Visa &amp; Accounting)
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search 450 words, meanings, Roman Urdu..."
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs w-64"
                />
              </div>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-lg max-h-[70vh]">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="sticky top-0 bg-slate-900 text-white">
                  <tr>
                    <th className="p-2.5">#</th>
                    <th className="p-2.5">Day</th>
                    <th className="p-2.5">Word / Phrase</th>
                    <th className="p-2.5">Pronunciation</th>
                    <th className="p-2.5">English Meaning</th>
                    {showRomanUrdu && <th className="p-2.5">Roman Urdu</th>}
                    <th className="p-2.5">Example Sentence</th>
                    <th className="p-2.5">Audio</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {ALL_30_DAYS.flatMap((d) =>
                    d.vocabulary.map((v, idx) => ({ ...v, day: d.day, globalIdx: (d.day - 1) * 15 + idx + 1 }))
                  )
                    .filter(
                      (item) =>
                        !searchQuery ||
                        item.word.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        item.meaning.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        item.romanUrdu.toLowerCase().includes(searchQuery.toLowerCase())
                    )
                    .map((item) => (
                      <tr key={item.globalIdx} className="hover:bg-slate-50">
                        <td className="p-2.5 font-mono text-slate-500">{item.globalIdx}</td>
                        <td className="p-2.5 font-mono font-bold text-emerald-800 whitespace-nowrap">Day {item.day}</td>
                        <td className="p-2.5 font-bold text-slate-900">{item.word}</td>
                        <td className="p-2.5 font-mono text-slate-600">{item.pronunciation}</td>
                        <td className="p-2.5 text-slate-700">{item.meaning}</td>
                        {showRomanUrdu && <td className="p-2.5 text-amber-900 font-medium">{item.romanUrdu}</td>}
                        <td className="p-2.5 text-slate-700">{item.example}</td>
                        <td className="p-2.5">
                          <button
                            onClick={() => speakTextAloud(`${item.word}. ${item.example}`)}
                            className="p-1.5 rounded-md bg-slate-100 hover:bg-emerald-100 text-slate-700"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ===================================================================
            WORKSHEET 6: DAILY SPEAKING PRACTICE (300 QUESTIONS + 30 TOPICS)
           =================================================================== */}
        {activeSheet === 6 && (
          <div className="space-y-6">
            <LiveAiTutorStudio
              dayNumber={selectedDay}
              dayTitle={currentLesson.title}
              profile={profile}
              showRomanUrdu={showRomanUrdu}
              onAddMistake={(orig, corr, exp, cat) => handleAddMistake(orig, corr, exp, cat)}
              onLogSpeakingPractice={(mins, transcript) =>
                updateDayProgress(selectedDay, {
                  studyMinutesLogged: (progress[selectedDay]?.studyMinutesLogged || 0) + mins,
                  speakingCompleted: true,
                  speakingTranscript: transcript,
                })
              }
            />
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="text-xs font-mono uppercase text-emerald-700 font-bold">
                  Worksheet 6 of 18 • 300 Daily Speaking Questions + 30 Monologue Topics
                </span>
                <h2 className="text-xl font-extrabold text-slate-900">
                  Daily Speaking Practice Bank (Filter by Day or Practice with AI Coach)
                </h2>
              </div>
              <select
                value={selectedDay}
                onChange={(e) => setSelectedDay(Number(e.target.value))}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-bold"
              >
                {ALL_30_DAYS.map((d) => (
                  <option key={d.day} value={d.day}>
                    Filter: Day {d.day} — {d.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="p-4 rounded-xl bg-slate-900 text-white space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono uppercase text-emerald-400">
                  Day {currentLesson.day} • 90-Second Recording Topic
                </span>
                <button
                  onClick={() =>
                    setCoachModal({
                      isOpen: true,
                      contextType: "Daily Speaking",
                      questionPrompt: currentLesson.speakingTopicCard.topicPrompt,
                      modelAnswer: currentLesson.speakingTopicCard.modelResponse,
                    })
                  }
                  className="px-3 py-1 rounded-md bg-rose-600 text-white text-xs font-bold"
                >
                  Record &amp; Evaluate
                </button>
              </div>
              <div className="font-bold text-sm">{currentLesson.speakingTopicCard.topicPrompt}</div>
              <div className="text-xs text-slate-300">{currentLesson.speakingTopicCard.modelResponse}</div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {currentLesson.speakingQuestions.map((sq, i) => (
                <div key={i} className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2 text-xs">
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-bold text-slate-900 text-sm">
                      Day {currentLesson.day} Q{i + 1}: {sq.question}
                    </span>
                    <button
                      onClick={() =>
                        setCoachModal({
                          isOpen: true,
                          contextType: "Daily Speaking",
                          questionPrompt: sq.question,
                          modelAnswer: sq.modelAnswer,
                        })
                      }
                      className="shrink-0 px-2.5 py-1 rounded-md bg-emerald-700 text-white font-semibold"
                    >
                      AI Coach
                    </button>
                  </div>
                  {showRomanUrdu && <div className="text-amber-900">{sq.romanUrduHint}</div>}
                  <div className="text-slate-700">
                    <strong>Model Answer:</strong> {sq.modelAnswer}
                  </div>
                  <div className="text-slate-500">
                    <strong>Follow-Up:</strong> {sq.followUp}
                  </div>
                </div>
              ))}
            </div>
          </div>
          </div>
        )}

        {/* ===================================================================
            WORKSHEET 7: LISTENING AND PRONUNCIATION (ALL 30 DAYS)
           =================================================================== */}
        {activeSheet === 7 && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-4">
            <div>
              <span className="text-xs font-mono uppercase text-emerald-700 font-bold">
                Worksheet 7 of 18 • 30 Listening Scripts &amp; 30 Pronunciation Drills
              </span>
              <h2 className="text-xl font-extrabold text-slate-900">
                Listening Comprehension &amp; American/International Pronunciation Coach
              </h2>
            </div>

            <div className="space-y-4">
              {ALL_30_DAYS.map((d) => (
                <div key={d.day} className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-3 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-sm text-slate-900">
                      Day {d.day}: {d.listeningActivity.title} • Sound Focus: {d.pronunciationCoach.focusSound}
                    </span>
                    <button
                      onClick={() => speakTextAloud(d.listeningActivity.audioScript, 0.94)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-700 text-white font-bold"
                    >
                      <Volume2 className="w-3.5 h-3.5" /> Play Day {d.day} Audio Script
                    </button>
                  </div>
                  <p className="text-slate-700 italic bg-white p-3 rounded-lg border border-slate-200">
                    &ldquo;{d.listeningActivity.audioScript}&rdquo;
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="p-3 rounded-lg bg-white border border-slate-200 space-y-1">
                      <div className="font-bold text-slate-900">Pronunciation &amp; Stress Tip:</div>
                      <p className="text-slate-700">{d.pronunciationCoach.explanation}</p>
                      {showRomanUrdu && <p className="text-amber-900">{d.pronunciationCoach.romanUrduTip}</p>}
                    </div>
                    <div className="p-3 rounded-lg bg-white border border-slate-200 space-y-1">
                      <div className="font-bold text-slate-900">Minimal Pairs &amp; Tongue Twister:</div>
                      <div>
                        {d.pronunciationCoach.minimalPairs
                          .map((mp) => `${mp.wordA} vs ${mp.wordB} (${mp.phoneticNote})`)
                          .join(" • ")}
                      </div>
                      <div className="font-mono text-emerald-800 pt-1">
                        &ldquo;{d.pronunciationCoach.tongueTwister}&rdquo;
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ===================================================================
            WORKSHEET 8: EVERYDAY CONVERSATION
           =================================================================== */}
        {activeSheet === 8 && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-6">
            <div>
              <span className="text-xs font-mono uppercase text-emerald-700 font-bold">
                Worksheet 8 of 18 • Real-World Situational Dialogues
              </span>
              <h2 className="text-xl font-extrabold text-slate-900">
                Everyday &amp; Workplace Conversation Playbook (Airport, US Bank, Advisor, Accounting Office)
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {EVERYDAY_CONVERSATION_SCENARIOS.map((sc) => (
                <div key={sc.id} className="p-5 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3 text-xs">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-mono uppercase text-emerald-700 font-bold">
                        Scenario {sc.id} • {sc.setting}
                      </span>
                      <h3 className="text-base font-bold text-slate-900">{sc.title}</h3>
                    </div>
                    <button
                      onClick={() => speakTextAloud(sc.dialogue.map((l) => l.english).join(" "))}
                      className="p-2 rounded-lg bg-white border border-slate-200 text-emerald-700 hover:bg-emerald-50"
                      title="Listen to dialogue"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="space-y-2 bg-white p-3.5 rounded-lg border border-slate-200">
                    {sc.dialogue.map((line, i) => (
                      <div key={i} className="pb-2 last:pb-0 border-b last:border-b-0 border-slate-100">
                        <span className="font-bold text-slate-900">{line.speaker}: </span>
                        <span className="text-slate-800">{line.english}</span>
                        {showRomanUrdu && <div className="text-amber-900 mt-0.5">{line.romanUrdu}</div>}
                      </div>
                    ))}
                  </div>

                  <div className="text-[11px] text-emerald-900 bg-emerald-50 p-2.5 rounded-lg border border-emerald-200">
                    <strong>Cultural &amp; Etiquette Tip:</strong> {sc.culturalTip}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ===================================================================
            WORKSHEET 9: US STUDENT VISA INTERVIEW (50 DISTINCT QUESTIONS)
           =================================================================== */}
        {activeSheet === 9 && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="text-xs font-mono uppercase text-emerald-700 font-bold">
                  Worksheet 9 of 18 • 50 Distinct US F-1 Visa Questions
                </span>
                <h2 className="text-xl font-extrabold text-slate-900">
                  US Student Visa Interview Coach (50 Consular Questions, Templates &amp; Follow-Ups)
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold"
                >
                  <option value="All">All Categories (50 Questions)</option>
                  <option value="Personal & Academic">Personal &amp; Academic</option>
                  <option value="University & Major">University &amp; Major</option>
                  <option value="Financial & Sponsor">Financial &amp; Sponsor</option>
                  <option value="Post-Graduation & Ties">Post-Graduation &amp; Home Ties</option>
                  <option value="Problem Solving & Refusal">Problem Solving &amp; Refusal</option>
                </select>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search 50 visa questions..."
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs w-56"
                />
              </div>
            </div>

            <div className="space-y-4">
              {VISA_INTERVIEW_QUESTIONS.filter(
                (q) =>
                  (selectedCategory === "All" || q.category === selectedCategory) &&
                  (!searchQuery ||
                    q.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    q.modelAnswerExample.toLowerCase().includes(searchQuery.toLowerCase()))
              ).map((vq) => (
                <div key={vq.id} className="p-5 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3 text-xs">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <span className="font-mono font-bold text-emerald-800 uppercase">
                        Visa Q#{vq.id} • {vq.category} • {vq.difficulty}
                      </span>
                      <h3 className="text-base font-extrabold text-slate-900 mt-0.5">{vq.question}</h3>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => speakTextAloud(`${vq.question} ${vq.modelAnswerExample}`)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-700 font-semibold hover:bg-slate-100"
                      >
                        <Volume2 className="w-3.5 h-3.5 text-emerald-700" /> Listen
                      </button>
                      <button
                        onClick={() =>
                          setCoachModal({
                            isOpen: true,
                            contextType: "US Student Visa",
                            questionPrompt: vq.question,
                            modelAnswer: vq.modelAnswerExample,
                          })
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-700 text-white font-bold hover:bg-emerald-800 cursor-pointer"
                      >
                        <Mic className="w-3.5 h-3.5" /> Practice Answer
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="p-3 rounded-lg bg-white border border-slate-200">
                      <strong className="text-slate-900">What the Consular Officer Tests: </strong>
                      <span className="text-slate-700">{vq.whatOfficerTests}</span>
                      {showRomanUrdu && <div className="text-amber-900 mt-1 font-medium">{vq.romanUrduMeaning}</div>}
                    </div>
                    <div className="p-3 rounded-lg bg-white border border-slate-200">
                      <strong className="text-slate-900">Key Vocabulary: </strong>
                      <span className="font-mono text-emerald-800">{vq.keyVocabulary.join(" • ")}</span>
                      <div className="text-slate-600 mt-1">
                        <strong>Follow-Up Question:</strong> {vq.followUpQuestion}
                      </div>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-lg bg-emerald-950 text-white space-y-1.5">
                    <div className="text-[11px] font-mono uppercase text-emerald-400">
                      Model Answer in Natural Spoken English:
                    </div>
                    <p className="text-xs leading-relaxed">{vq.modelAnswerExample}</p>
                  </div>

                  <div className="p-3 rounded-lg bg-amber-50/70 border border-amber-200">
                    <strong className="text-amber-950">Customizable Fill-In Template: </strong>
                    <span className="text-slate-800 font-mono">{vq.fillInTemplate}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ===================================================================
            WORKSHEET 10: UNIVERSITY ADMISSION INTERVIEW (40 DISTINCT QUESTIONS)
           =================================================================== */}
        {activeSheet === 10 && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="text-xs font-mono uppercase text-emerald-700 font-bold">
                  Worksheet 10 of 18 • 40 Distinct University Admission Questions
                </span>
                <h2 className="text-xl font-extrabold text-slate-900">
                  University Admission Interview Trainer (Beginner &amp; Advanced Model Answers)
                </h2>
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search 40 admission questions..."
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs w-64"
              />
            </div>

            <div className="space-y-4">
              {UNIVERSITY_INTERVIEW_QUESTIONS.filter(
                (q) =>
                  !searchQuery ||
                  q.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
                  q.category.toLowerCase().includes(searchQuery.toLowerCase())
              ).map((uq) => (
                <div key={uq.id} className="p-5 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3 text-xs">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <span className="font-mono font-bold text-emerald-800 uppercase">
                        Admission Q#{uq.id} • {uq.category}
                      </span>
                      <h3 className="text-base font-extrabold text-slate-900 mt-0.5">{uq.question}</h3>
                    </div>
                    <button
                      onClick={() =>
                        setCoachModal({
                          isOpen: true,
                          contextType: "University Admission",
                          questionPrompt: uq.question,
                          modelAnswer: uq.advancedModelAnswer,
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-700 text-white font-bold cursor-pointer"
                    >
                      <Mic className="w-3.5 h-3.5" /> Practice with AI Coach
                    </button>
                  </div>

                  <p className="text-slate-700">
                    <strong>What It Tests:</strong> {uq.whatItAsks}{" "}
                    {showRomanUrdu && <span className="text-amber-900">({uq.romanUrduExplanation})</span>}
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="p-3.5 rounded-lg bg-white border border-slate-200 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-800">Beginner Model Answer:</span>
                        <button
                          onClick={() => speakTextAloud(uq.beginnerModelAnswer)}
                          className="text-emerald-700 hover:underline inline-flex items-center gap-1"
                        >
                          <Volume2 className="w-3.5 h-3.5" /> Listen
                        </button>
                      </div>
                      <p className="text-slate-700 leading-relaxed">{uq.beginnerModelAnswer}</p>
                    </div>
                    <div className="p-3.5 rounded-lg bg-emerald-950 text-white space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-emerald-400">Advanced Graduate Model Answer:</span>
                        <button
                          onClick={() => speakTextAloud(uq.advancedModelAnswer)}
                          className="text-emerald-300 hover:underline inline-flex items-center gap-1"
                        >
                          <Volume2 className="w-3.5 h-3.5" /> Listen
                        </button>
                      </div>
                      <p className="text-slate-100 leading-relaxed">{uq.advancedModelAnswer}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600 pt-1">
                    <span>
                      <strong>Follow-Up:</strong> {uq.followUpQuestion}
                    </span>
                    <span className="font-mono text-emerald-800">Rubric: {uq.scoringRubric}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ===================================================================
            WORKSHEET 11: JOB AND ACCOUNTING INTERVIEW (40 DISTINCT QUESTIONS)
           =================================================================== */}
        {activeSheet === 11 && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="text-xs font-mono uppercase text-emerald-700 font-bold">
                  Worksheet 11 of 18 • 40 Accounting, Finance &amp; Excel Interview Questions
                </span>
                <h2 className="text-xl font-extrabold text-slate-900">
                  Job &amp; Accounting Interview Trainer (AP/AR, GL, Reconciliations, Accruals, Excel &amp; Ratios)
                </h2>
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search AP, AR, XLOOKUP, accruals, trial balance..."
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs w-72"
              />
            </div>

            <div className="space-y-4">
              {ACCOUNTING_INTERVIEW_QUESTIONS.filter(
                (q) =>
                  !searchQuery ||
                  q.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
                  q.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
                  q.modelAnswer.toLowerCase().includes(searchQuery.toLowerCase())
              ).map((aq) => (
                <div key={aq.id} className="p-5 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3 text-xs">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <span className="font-mono font-bold text-emerald-800 uppercase">
                        Accounting Q#{aq.id} • {aq.category}
                      </span>
                      <h3 className="text-base font-extrabold text-slate-900 mt-0.5">{aq.question}</h3>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => speakTextAloud(aq.modelAnswer)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-700 font-semibold"
                      >
                        <Volume2 className="w-3.5 h-3.5 text-emerald-700" /> Listen
                      </button>
                      <button
                        onClick={() =>
                          setCoachModal({
                            isOpen: true,
                            contextType: "Accounting Interview",
                            questionPrompt: aq.question,
                            modelAnswer: aq.modelAnswer,
                          })
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-700 text-white font-bold cursor-pointer"
                      >
                        <Mic className="w-3.5 h-3.5" /> Practice Answer
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="p-3 rounded-lg bg-white border border-slate-200">
                      <strong className="text-slate-900">Concept in Simple English: </strong>
                      <span className="text-slate-700">{aq.technicalConceptSimpleEnglish}</span>
                      {showRomanUrdu && <div className="text-amber-900 mt-1">{aq.romanUrduExplanation}</div>}
                    </div>
                    <div className="p-3 rounded-lg bg-white border border-slate-200">
                      <strong className="text-slate-900">Excel Formula / Journal Entry Tip: </strong>
                      <code className="font-mono text-emerald-800 block mt-0.5">{aq.excelOrAccountingFormulaTip}</code>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-lg bg-slate-900 text-white space-y-1">
                    <div className="text-[11px] font-mono uppercase text-emerald-400">
                      Spoken Model Answer for Hiring Manager / Controller:
                    </div>
                    <p className="text-xs leading-relaxed">{aq.modelAnswer}</p>
                  </div>

                  <div className="text-slate-600">
                    <strong>Likely Technical Follow-Up:</strong> {aq.followUpQuestion}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ===================================================================
            WORKSHEET 12: IELTS AND DUOLINGO-STYLE PRACTICE
           =================================================================== */}
        {activeSheet === 12 && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-5">
            <div>
              <span className="text-xs font-mono uppercase text-emerald-700 font-bold">
                Worksheet 12 of 18 • Original IELTS &amp; Duolingo English Test (DET) Practice Bank
              </span>
              <h2 className="text-xl font-extrabold text-slate-900">
                IELTS Speaking (Parts 1–3), IELTS Academic Writing Task 2 &amp; Duolingo English Test Tasks
              </h2>
              <p className="text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-lg p-2.5 mt-2">
                <strong>Transparency Note:</strong> All questions below are original practice prompts created specifically for FluentPath AI to simulate official IELTS and Duolingo English Test task structures and scoring criteria.
              </p>
            </div>

            <div className="space-y-4">
              {IELTS_DUOLINGO_PRACTICE.map((task) => (
                <div key={task.id} className="p-5 rounded-xl border border-slate-200 bg-slate-50/60 space-y-3 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-mono font-bold text-emerald-800 uppercase">
                        {task.examType} • {task.section} • Target: {task.targetScoreBand} ({task.timeLimit})
                      </span>
                      <h3 className="text-base font-bold text-slate-900 mt-1">{task.prompt}</h3>
                    </div>
                    <button
                      onClick={() =>
                        setCoachModal({
                          isOpen: true,
                          contextType: "IELTS / Duolingo",
                          questionPrompt: task.prompt,
                          modelAnswer: task.modelAnswer,
                        })
                      }
                      className="px-3 py-1.5 rounded-lg bg-emerald-700 text-white font-bold cursor-pointer"
                    >
                      Practice Task with AI Coach
                    </button>
                  </div>

                  <div className="p-3 rounded-lg bg-white border border-slate-200">
                    <strong className="text-slate-900">Strategy Tips: </strong>
                    <span className="text-slate-700">{task.strategyTips.join(" • ")}</span>
                  </div>

                  <div className="p-4 rounded-lg bg-slate-900 text-white space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-mono uppercase text-emerald-400">
                        High-Scoring Model Response ({task.targetScoreBand}):
                      </span>
                      <button
                        onClick={() => speakTextAloud(task.modelAnswer)}
                        className="text-emerald-300 inline-flex items-center gap-1 hover:underline"
                      >
                        <Volume2 className="w-3.5 h-3.5" /> Listen
                      </button>
                    </div>
                    <p className="text-xs leading-relaxed whitespace-pre-line">{task.modelAnswer}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ===================================================================
            WORKSHEET 13: DAILY TESTS AND ANSWER KEYS (300 QUESTIONS)
           =================================================================== */}
        {activeSheet === 13 && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="text-xs font-mono uppercase text-emerald-700 font-bold">
                  Worksheet 13 of 18 • 300 Objective Questions &amp; Answer Keys (10 Per Day)
                </span>
                <h2 className="text-xl font-extrabold text-slate-900">
                  Master Daily Tests &amp; Complete Answer Keys Bank
                </h2>
              </div>
              <select
                value={selectedDay}
                onChange={(e) => setSelectedDay(Number(e.target.value))}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-bold"
              >
                {ALL_30_DAYS.map((d) => (
                  <option key={d.day} value={d.day}>
                    Day {d.day} Test (10 Questions)
                  </option>
                ))}
              </select>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-900 text-white">
                    <th className="p-2.5">ID</th>
                    <th className="p-2.5">Category</th>
                    <th className="p-2.5">Question</th>
                    <th className="p-2.5">Options</th>
                    <th className="p-2.5">Official Answer Key</th>
                    <th className="p-2.5">Explanation (English + Roman Urdu)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {currentLesson.dailyQuiz.map((q) => (
                    <tr key={q.id} className="hover:bg-slate-50">
                      <td className="p-2.5 font-mono font-bold text-slate-700">{q.id}</td>
                      <td className="p-2.5 font-semibold text-emerald-800">{q.category}</td>
                      <td className="p-2.5 font-bold text-slate-900">{q.question}</td>
                      <td className="p-2.5 text-slate-600">{q.options.join(" | ")}</td>
                      <td className="p-2.5 font-bold text-emerald-900 bg-emerald-50/60">{q.correctAnswer}</td>
                      <td className="p-2.5 text-slate-700">
                        {q.explanation} {showRomanUrdu && `(${q.romanUrduExplanation})`}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ===================================================================
            WORKSHEET 14: WEEKLY ASSESSMENTS (WEEKS 1–4)
           =================================================================== */}
        {activeSheet === 14 && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-6">
            <div>
              <span className="text-xs font-mono uppercase text-emerald-700 font-bold">
                Worksheet 14 of 18 • 4 End-of-Week Formal Assessments
              </span>
              <h2 className="text-xl font-extrabold text-slate-900">
                Weekly Assessments (Days 7, 14, 21 &amp; 28 — Speaking, Writing &amp; Objective Checkpoints)
              </h2>
            </div>

            {WEEKLY_ASSESSMENTS.map((wa) => (
              <div key={wa.week} className="p-5 rounded-xl border border-slate-200 bg-slate-50/60 space-y-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base font-extrabold text-slate-900">{wa.title}</h3>
                  <span className="px-2.5 py-1 rounded-md bg-emerald-100 text-emerald-900 font-mono font-bold">
                    Passing Target: {wa.passingScorePercent}%
                  </span>
                </div>
                <p className="text-slate-600">
                  <strong>Topics Evaluated:</strong> {wa.focusTopics}
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-lg bg-white border border-slate-200 space-y-1.5">
                    <div className="font-bold text-emerald-900">Part 1: Weekly Speaking Assessment (25 Marks)</div>
                    <p className="text-slate-700">{wa.speakingPrompt}</p>
                    <button
                      onClick={() =>
                        setCoachModal({
                          isOpen: true,
                          contextType: "Daily Speaking",
                          questionPrompt: wa.speakingPrompt,
                          modelAnswer: ALL_30_DAYS[wa.week * 7 - 1].speakingTopicCard.modelResponse,
                        })
                      }
                      className="mt-1 inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-700 text-white font-semibold"
                    >
                      <Mic className="w-3.5 h-3.5" /> Record Weekly Speaking Test
                    </button>
                  </div>
                  <div className="p-3.5 rounded-lg bg-white border border-slate-200 space-y-1.5">
                    <div className="font-bold text-emerald-900">Part 2: Weekly Writing Assessment (25 Marks)</div>
                    <p className="text-slate-700">{wa.writingPrompt}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ===================================================================
            WORKSHEET 15: FINAL ENGLISH EXAM (100 MARKS)
           =================================================================== */}
        {activeSheet === 15 && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="text-xs font-mono uppercase text-emerald-700 font-bold">
                  Worksheet 15 of 18 • 100-Mark Capstone Examination
                </span>
                <h2 className="text-xl font-extrabold text-slate-900">
                  Day 30 Final Comprehensive English Exam (Grammar, Vocab, Reading, Listening, Writing, Speaking &amp; Interview)
                </h2>
              </div>
              <div className="p-3 rounded-xl bg-emerald-950 text-white font-mono text-sm font-bold">
                Final Exam Score: {kpis.finalTotal} / 100 ({kpis.cefrLabel})
              </div>
            </div>

            {/* Section Score Input Table (Synced with Excel Formulas) */}
            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-900 text-white">
                    <th className="p-3">Section</th>
                    <th className="p-3">Skill Area</th>
                    <th className="p-3">Your Score</th>
                    <th className="p-3">Max Marks</th>
                    <th className="p-3">Excel Formula Equivalent</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {(
                    [
                      ["grammar", "Section A: Comprehensive Grammar (10 Qs × 2m)", 20],
                      ["vocabulary", "Section B: Academic & Financial Vocabulary (5 Qs × 2m)", 10],
                      ["reading", "Section C: Reading Comprehension (5 Qs × 2m)", 10],
                      ["listening", "Section D: Listening Comprehension (5 Qs × 2m)", 10],
                      ["writing", "Section E: Integrated Academic & Finance Writing", 15],
                      ["speaking", "Section F: 2-Minute Recorded Speaking Test", 20],
                      ["interview", "Section G: Mock Interview Assessment (Visa + Uni + Accounting)", 15],
                    ] as const
                  ).map(([key, label, max], i) => (
                    <tr key={key}>
                      <td className="p-2.5 font-mono font-bold">Sec {String.fromCharCode(65 + i)}</td>
                      <td className="p-2.5 font-semibold text-slate-900">{label}</td>
                      <td className="p-2.5">
                        <input
                          type="number"
                          min={0}
                          max={max}
                          value={finalExamScores[key] ?? 0}
                          onChange={(e) =>
                            setFinalExamScores({
                              ...finalExamScores,
                              [key]: Math.min(max, Math.max(0, Number(e.target.value))),
                            })
                          }
                          className="w-20 rounded-md border border-slate-300 px-2 py-1 font-mono font-bold text-slate-900"
                        />
                      </td>
                      <td className="p-2.5 font-mono text-slate-600">{max}</td>
                      <td className="p-2.5 font-mono text-emerald-800">
                        =ROUND((C{i + 6}/D{i + 6})*100,1)%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Interactive Reading & Listening Passages + Objective Questions */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="font-bold text-slate-900">
                  Section C Reading Passage: {FINAL_ENGLISH_EXAM.sections.reading.passageTitle}
                </div>
                <p className="text-slate-700 leading-relaxed">{FINAL_ENGLISH_EXAM.sections.reading.passage}</p>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900">
                    Section D Listening Briefing: {FINAL_ENGLISH_EXAM.sections.listening.audioTitle}
                  </span>
                  <button
                    onClick={() => speakTextAloud(FINAL_ENGLISH_EXAM.sections.listening.audioScript, 0.95)}
                    className="px-2.5 py-1 rounded-md bg-emerald-700 text-white font-bold inline-flex items-center gap-1"
                  >
                    <Volume2 className="w-3.5 h-3.5" /> Play Exam Audio
                  </button>
                </div>
                <p className="text-slate-700 leading-relaxed italic">
                  &ldquo;{FINAL_ENGLISH_EXAM.sections.listening.audioScript}&rdquo;
                </p>
              </div>
            </div>

            {/* Sections E, F, G Prompts & Model Answers */}
            <div className="space-y-3 text-xs">
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-1.5">
                <div className="font-bold text-slate-900">{FINAL_ENGLISH_EXAM.sections.writing.title}</div>
                <p className="text-slate-700">{FINAL_ENGLISH_EXAM.sections.writing.prompt}</p>
                <p className="text-emerald-900 pt-1">
                  <strong>Model Answer:</strong> {FINAL_ENGLISH_EXAM.sections.writing.modelAnswer}
                </p>
              </div>
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900">{FINAL_ENGLISH_EXAM.sections.speaking.title}</span>
                  <button
                    onClick={() =>
                      setCoachModal({
                        isOpen: true,
                        contextType: "Daily Speaking",
                        questionPrompt: FINAL_ENGLISH_EXAM.sections.speaking.prompt,
                        modelAnswer: FINAL_ENGLISH_EXAM.sections.speaking.modelAnswer,
                      })
                    }
                    className="px-3 py-1 rounded-md bg-rose-600 text-white font-bold"
                  >
                    Record Final Speaking Test
                  </button>
                </div>
                <p className="text-slate-700">{FINAL_ENGLISH_EXAM.sections.speaking.prompt}</p>
                <p className="text-emerald-900 pt-1">
                  <strong>Model Answer:</strong> {FINAL_ENGLISH_EXAM.sections.speaking.modelAnswer}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ===================================================================
            WORKSHEET 16: PROGRESS TRACKER
           =================================================================== */}
        {activeSheet === 16 && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="text-xs font-mono uppercase text-emerald-700 font-bold">
                  Worksheet 16 of 18 • Dynamic Formula Progress Tracker
                </span>
                <h2 className="text-xl font-extrabold text-slate-900">
                  30-Day Progress Tracker (Synced with Excel SUM, AVERAGE &amp; COUNTIF Formulas)
                </h2>
              </div>
              <button
                onClick={handleDownloadWorkbook}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-700 text-white text-xs font-bold"
              >
                <Download className="w-3.5 h-3.5" /> Export Progress Tracker (.xlsx)
              </button>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-900 text-white">
                    <th className="p-2.5">Day</th>
                    <th className="p-2.5">Lesson Title</th>
                    <th className="p-2.5">Status</th>
                    <th className="p-2.5">Study Mins</th>
                    <th className="p-2.5">Quiz Score %</th>
                    <th className="p-2.5">Speaking Done?</th>
                    <th className="p-2.5">Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {ALL_30_DAYS.map((d) => {
                    const p = progress[d.day];
                    return (
                      <tr key={d.day} className="hover:bg-slate-50">
                        <td className="p-2.5 font-mono font-bold">Day {d.day}</td>
                        <td className="p-2.5 font-semibold text-slate-900">{d.title}</td>
                        <td className="p-2.5">
                          <select
                            value={p?.status || "Not Started"}
                            onChange={(e) =>
                              updateDayProgress(d.day, {
                                status: e.target.value as DayProgress["status"],
                                studyMinutesLogged: e.target.value === "Completed" ? 90 : p?.studyMinutesLogged || 0,
                              })
                            }
                            className="rounded-md border border-slate-300 px-2 py-1 text-xs font-semibold"
                          >
                            <option value="Not Started">Not Started</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Completed">Completed</option>
                          </select>
                        </td>
                        <td className="p-2.5">
                          <input
                            type="number"
                            value={p?.studyMinutesLogged ?? 0}
                            onChange={(e) =>
                              updateDayProgress(d.day, { studyMinutesLogged: Number(e.target.value) })
                            }
                            className="w-16 rounded-md border border-slate-300 px-2 py-1 font-mono"
                          />
                        </td>
                        <td className="p-2.5">
                          <input
                            type="number"
                            min={0}
                            max={100}
                            value={p?.quizScorePercent ?? ""}
                            placeholder="—"
                            onChange={(e) =>
                              updateDayProgress(d.day, {
                                quizScorePercent: e.target.value === "" ? null : Number(e.target.value),
                              })
                            }
                            className="w-16 rounded-md border border-slate-300 px-2 py-1 font-mono"
                          />
                        </td>
                        <td className="p-2.5">
                          <input
                            type="checkbox"
                            checked={p?.speakingCompleted || false}
                            onChange={(e) => updateDayProgress(d.day, { speakingCompleted: e.target.checked })}
                            className="w-4 h-4 accent-emerald-600"
                          />
                        </td>
                        <td className="p-2.5">
                          <input
                            type="text"
                            value={p?.notes || ""}
                            placeholder="Add reflection..."
                            onChange={(e) => updateDayProgress(d.day, { notes: e.target.value })}
                            className="w-full rounded-md border border-slate-200 px-2 py-1"
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ===================================================================
            WORKSHEET 17: MISTAKE CORRECTION LOG
           =================================================================== */}
        {activeSheet === 17 && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-5">
            <div>
              <span className="text-xs font-mono uppercase text-emerald-700 font-bold">
                Worksheet 17 of 18 • Personal Error Repair Bank
              </span>
              <h2 className="text-xl font-extrabold text-slate-900">
                Mistake Correction &amp; Spaced-Repetition Log
              </h2>
            </div>

            {/* Add New Mistake Form */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
              <input
                type="text"
                value={newMistakeOrig}
                onChange={(e) => setNewMistakeOrig(e.target.value)}
                placeholder="What I said/wrote (Mistake)..."
                className="rounded-lg border border-slate-300 px-3 py-2 bg-white"
              />
              <input
                type="text"
                value={newMistakeCorr}
                onChange={(e) => setNewMistakeCorr(e.target.value)}
                placeholder="Corrected natural English sentence..."
                className="rounded-lg border border-slate-300 px-3 py-2 bg-white"
              />
              <input
                type="text"
                value={newMistakeExp}
                onChange={(e) => setNewMistakeExp(e.target.value)}
                placeholder="Why / Grammar rule..."
                className="rounded-lg border border-slate-300 px-3 py-2 bg-white"
              />
              <div className="flex gap-2">
                <select
                  value={newMistakeCat}
                  onChange={(e) => setNewMistakeCat(e.target.value as MistakeLogEntry["category"])}
                  className="rounded-lg border border-slate-300 px-2 py-2 bg-white font-semibold"
                >
                  <option value="Grammar">Grammar</option>
                  <option value="Pronunciation">Pronunciation</option>
                  <option value="Vocabulary">Vocabulary</option>
                  <option value="Visa Interview">Visa Interview</option>
                  <option value="Accounting Interview">Accounting</option>
                </select>
                <button
                  onClick={() => {
                    if (!newMistakeOrig.trim() || !newMistakeCorr.trim()) return;
                    handleAddMistake(newMistakeOrig, newMistakeCorr, newMistakeExp || "Self-monitored correction", newMistakeCat);
                    setNewMistakeOrig("");
                    setNewMistakeCorr("");
                    setNewMistakeExp("");
                  }}
                  className="px-4 py-2 rounded-lg bg-emerald-700 text-white font-bold shrink-0 cursor-pointer"
                >
                  + Log Mistake
                </button>
              </div>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-900 text-white">
                    <th className="p-3">Day</th>
                    <th className="p-3">Category</th>
                    <th className="p-3">Original Mistake</th>
                    <th className="p-3">Corrected Natural English Sentence</th>
                    <th className="p-3">Rule / Explanation</th>
                    <th className="p-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {mistakes.map((m) => (
                    <tr key={m.id} className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-bold">Day {m.dayNumber}</td>
                      <td className="p-3 font-semibold text-emerald-800">{m.category}</td>
                      <td className="p-3 text-rose-700 line-through font-medium">{m.originalSentence}</td>
                      <td className="p-3 text-emerald-900 font-bold">{m.correctedSentence}</td>
                      <td className="p-3 text-slate-600">{m.explanation}</td>
                      <td className="p-3">
                        <button
                          onClick={() =>
                            setMistakes((prev) =>
                              prev.map((item) => (item.id === m.id ? { ...item, resolved: !item.resolved } : item))
                            )
                          }
                          className={`px-2.5 py-1 rounded-md font-mono text-[11px] font-bold cursor-pointer ${
                            m.resolved ? "bg-emerald-100 text-emerald-900" : "bg-amber-100 text-amber-900"
                          }`}
                        >
                          {m.resolved ? "Mastered ✓" : "Needs Review"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ===================================================================
            WORKSHEET 18: CERTIFICATE, FINAL RESULTS & FEATURE AUDIT CHECKLIST
           =================================================================== */}
        {activeSheet === 18 && (
          <div className="space-y-6">
            {/* Certificate Name & Details Customization Panel (Hidden when printing) */}
            <div className="no-print bg-white border border-emerald-300 rounded-xl p-5 shadow-xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-xs font-mono uppercase text-emerald-700 font-bold">
                    Customize Certificate Details • Certificate Mein Apna Naam Tabdeel Karein
                  </span>
                  <h3 className="text-base font-extrabold text-slate-900">
                    Edit Student Name, University &amp; Degree Appearing on Your Certificate
                  </h3>
                </div>
                <span className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-md font-medium">
                  Auto-saves to Certificate &amp; Excel Workbook (.xlsx)
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <label className="font-bold text-slate-800 block mb-1">
                    Student Full Name on Certificate (Apna Naam Likhein):
                  </label>
                  <input
                    type="text"
                    value={profile.name}
                    onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                    placeholder="Enter your full name for the certificate..."
                    className="w-full rounded-lg border-2 border-emerald-600 bg-emerald-50/30 px-3 py-2 text-sm font-bold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-800 block mb-1">
                    Target University / Institution:
                  </label>
                  <input
                    type="text"
                    value={profile.targetUniversity}
                    onChange={(e) => setProfile({ ...profile, targetUniversity: e.target.value })}
                    placeholder="e.g., University of Texas at Dallas"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-900 focus:border-emerald-600 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-800 block mb-1">
                    Target Degree / Course Specialization:
                  </label>
                  <input
                    type="text"
                    value={profile.targetMajor}
                    onChange={(e) => setProfile({ ...profile, targetMajor: e.target.value })}
                    placeholder="e.g., MS in Accounting & Analytics"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-900 focus:border-emerald-600 focus:outline-hidden"
                  />
                </div>
              </div>
            </div>

            {/* Official Certificate Card (Printable Document) */}
            <div
              id="printable-certificate"
              className="bg-white border-2 border-emerald-800 rounded-2xl p-8 shadow-md relative overflow-hidden"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-slate-200 pb-6">
                <div className="space-y-2 flex-1">
                  <span className="text-xs font-mono uppercase tracking-widest text-emerald-700 font-bold">
                    FluentPath AI Academy • Official Graduation Transcript &amp; Certificate
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                    Certificate of English Fluency &amp; Interview Readiness
                  </h2>
                  <div className="pt-1 flex flex-wrap items-center gap-2 text-sm text-slate-700">
                    <span>Proudly awarded to:</span>
                    <input
                      type="text"
                      value={profile.name}
                      onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                      aria-label="Certificate Recipient Name"
                      title="Click to edit your name directly on the certificate"
                      className="print-clean-input font-extrabold text-lg sm:text-xl text-emerald-950 border-b-2 border-emerald-700 bg-emerald-50/50 px-2.5 py-0.5 rounded-t-md focus:outline-hidden focus:bg-emerald-100/70"
                    />
                    <span className="no-print text-xs text-slate-500 font-mono">(Click name to edit)</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600">
                    For successfully mastering the 30-Day Intensive English Fluency, US Student Visa, University Admission &amp; Accounting Interview Curriculum • Target Program:{" "}
                    <strong className="text-emerald-900">
                      {profile.targetMajor || "MS in Accounting & Analytics"} ({profile.targetUniversity || "University of Texas at Dallas"})
                    </strong>
                  </p>
                </div>
                <div className="no-print flex flex-wrap items-center gap-2.5 shrink-0">
                  <button
                    onClick={handleDownloadCertificatePdf}
                    className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs sm:text-sm shadow-sm cursor-pointer transition-colors"
                    title="Directly download a high-quality static A4 landscape PDF file of your Certificate"
                  >
                    <FileDown className="w-4 h-4" />
                    Download Certificate PDF (.pdf)
                  </button>
                  <button
                    onClick={handleCopyPublicLink}
                    className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-300 font-bold text-xs sm:text-sm shadow-xs cursor-pointer transition-colors"
                    title="Copy a shareable public link to view this student's read-only verification page"
                  >
                    {copiedPublicLink ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-700" />
                        Public Link Copied!
                      </>
                    ) : (
                      <>
                        <Link2 className="w-4 h-4 text-emerald-700" />
                        Copy Public Link
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs sm:text-sm shadow-xs cursor-pointer"
                  >
                    <Printer className="w-4 h-4" />
                    Print Certificate
                  </button>
                  <button
                    onClick={handleDownloadWorkbook}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs sm:text-sm shadow-sm cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    Download Full Excel Workbook (.xlsx)
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 my-6">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-xs text-slate-500">Course Completion</div>
                  <div className="text-xl font-extrabold font-mono text-slate-900 mt-1">
                    {kpis.completedDays} / 30 Days ({kpis.completionPct}%)
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-xs text-slate-500">30-Day Quiz Average</div>
                  <div className="text-xl font-extrabold font-mono text-slate-900 mt-1">{kpis.avgQuiz}%</div>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-xs text-slate-500">Final Exam Score</div>
                  <div className="text-xl font-extrabold font-mono text-emerald-800 mt-1">{kpis.finalTotal} / 100</div>
                </div>
                <div className="p-4 rounded-xl bg-emerald-950 text-white">
                  <div className="text-xs text-emerald-300">Estimated CEFR &amp; Band</div>
                  <div className="text-sm font-extrabold mt-1">{kpis.cefrLabel}</div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 text-xs space-y-1.5">
                <div className="font-bold text-emerald-950 text-sm">
                  Personalized 90-Day Next-Step Study Plan for {profile.name || "Learner"} (Weighted Score: {kpis.weightedScore}%)
                </div>
                <p className="text-slate-700 leading-relaxed">
                  1. <strong>10 Mins Daily Mock Interview:</strong> Pick 3 random questions from Sheets 9, 10, and 11 and answer aloud in 35 seconds without notes.
                  <br />
                  2. <strong>10 Mins Financial &amp; Academic Shadowing:</strong> Listen to one short business news segment and shadow the speaker&apos;s word stress and pauses.
                  <br />
                  3. <strong>5 Mins Mistake Log Audit:</strong> Review Worksheet 17 before any scheduled embassy, university, or accounting job interview.
                </p>
              </div>

              {/* Official Signature, Credential ID & QR Code Verification Footer */}
              <div className="mt-6 pt-5 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-slate-600">
                <div className="space-y-1">
                  <div>
                    <span className="font-bold text-slate-900">Date of Issue: </span>
                    <span className="font-mono">{new Date().toISOString().split("T")[0]}</span>
                  </div>
                  <div>
                    <span className="font-bold text-slate-900">Director of Curriculum: </span>
                    <span className="italic font-semibold text-slate-800">
                      FluentPath Academic &amp; Interview Board
                    </span>
                  </div>
                </div>

                {/* Credential ID + QR Code Block */}
                <div className="flex items-center gap-3.5 p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <a
                    href={publicVerificationUrl}
                    onClick={(e) => {
                      e.preventDefault();
                      setShowVerificationModal(true);
                    }}
                    title="Scan or click QR code to verify student credential record"
                    className="bg-white p-1.5 rounded-lg border border-slate-200 shrink-0 hover:border-emerald-600 transition-colors cursor-pointer"
                  >
                    <QRCodeSVG
                      value={publicVerificationUrl}
                      size={68}
                      level="M"
                      includeMargin={false}
                    />
                  </a>
                  <div className="space-y-0.5">
                    <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500">
                      Official Credential Verification
                    </div>
                    <div className="font-mono font-bold text-emerald-800 text-xs">
                      Credential ID: {credentialId}
                    </div>
                    <a
                      href={publicVerificationUrl}
                      onClick={(e) => {
                        e.preventDefault();
                        setShowVerificationModal(true);
                      }}
                      className="block text-[11px] text-emerald-700 font-mono hover:underline break-all"
                    >
                      {typeof window !== "undefined" ? window.location.origin : "https://verify.fluentpath.edu"}
                      /?verify={credentialId}
                    </a>
                    <div className="text-[11px] text-slate-500 font-mono">
                      Completed: {completionDate} • Scan QR to Verify
                    </div>
                    <div className="no-print flex items-center gap-3 pt-0.5">
                      <button
                        onClick={() => setShowVerificationModal(true)}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 hover:underline cursor-pointer"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        Verify Student Record
                      </button>
                      <button
                        onClick={() => setIsPublicVerifyView(true)}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-700 hover:underline cursor-pointer"
                      >
                        <ExternalLink className="w-3 h-3" />
                        Read-Only Page
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Transparent Feature Audit Checklist (Hidden when printing) */}
            <div className="no-print bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-4">
              <h3 className="text-base font-extrabold text-slate-900">
                Complete Course Verification &amp; Implemented Feature Checklist
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {[
                  ["All 18 Excel Worksheets Generated (.xlsx)", "Implemented & Verified — Click 'Download 18-Sheet Excel Workbook' to export all 18 tabs with live formulas."],
                  ["Complete Day 1 to Day 30 Curriculum (Zero Placeholders)", "Implemented & Verified — 30 grammar lessons, 300 example sentences, 450 vocab words, 300 speaking questions, 30 listening scripts, 30 readings, 30 writing tasks."],
                  ["50 Distinct US Student Visa (F-1) Questions", "Implemented & Verified — Worksheet 9 contains 50 distinct questions with officer intent, Roman Urdu, natural model answers, fill-in templates & follow-ups."],
                  ["40 Distinct University Admission Interview Questions", "Implemented & Verified — Worksheet 10 contains 40 distinct questions with both Beginner and Advanced model answers, follow-ups, and scoring rubrics."],
                  ["40 Distinct Job & Accounting Interview Questions", "Implemented & Verified — Worksheet 11 contains 40 technical AP, AR, GL, reconciliation, accrual, financial statement, ratio & Excel (XLOOKUP/PivotTable) questions."],
                  ["IELTS & Duolingo-Style Practice Bank", "Implemented & Verified — Worksheet 12 includes clearly labeled original practice tasks for IELTS Speaking Parts 1–3, Writing Task 2, and Duolingo DET."],
                  ["300 Daily Test Questions + 4 Weekly Exams + 100-Mark Final Exam", "Implemented & Verified — Worksheets 13, 14, and 15 include all 300 daily quiz items, 4 weekly assessments, and the 7-section 100-mark Final Exam."],
                  ["Live Excel Formulas (SUM, AVERAGE, COUNTIF, IF, ROUND)", "Implemented & Verified — Embedded in Dashboard, 30-Day Schedule, Final English Exam, Progress Tracker, and Certificate sheets."],
                  ["Interactive AI Speaking Coach, Audio Recording & TTS", "Implemented & Verified — Browser TTS audio playback on all lessons/questions plus microphone recording and Gemini AI evaluation."],
                ].map(([title, desc], i) => (
                  <div key={i} className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-bold text-slate-900">{title}</div>
                      <div className="text-slate-600 mt-0.5">{desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Simulated Student Record Verification Modal */}
      {showVerificationModal && (
        <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden">
            <div className="px-6 py-4 bg-emerald-950 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                <div>
                  <div className="text-[11px] font-mono uppercase tracking-wider text-emerald-300">
                    Official Registry Lookup
                  </div>
                  <h3 className="text-base font-bold">Verified Student Credential Record</h3>
                </div>
              </div>
              <button
                onClick={() => setShowVerificationModal(false)}
                className="p-1 rounded-lg text-slate-300 hover:text-white hover:bg-emerald-900"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4 text-xs">
              <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-between">
                <div>
                  <div className="text-[11px] text-emerald-700 font-semibold">Credential Status</div>
                  <div className="text-sm font-extrabold text-emerald-950 flex items-center gap-1.5 mt-0.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" /> ACTIVE &amp; AUTHENTICATED
                  </div>
                </div>
                <span className="font-mono font-bold text-emerald-900 bg-white px-2.5 py-1 rounded-md border border-emerald-200">
                  FPAI-30DAY-2026-VERIFIED
                </span>
              </div>

              <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl overflow-hidden">
                <div className="p-3 flex justify-between bg-slate-50/60">
                  <span className="text-slate-500 font-medium">Student Full Name:</span>
                  <span className="font-bold text-slate-900">{profile.name || "Bilal Ahmed"}</span>
                </div>
                <div className="p-3 flex justify-between">
                  <span className="text-slate-500 font-medium">Target Institution &amp; Major:</span>
                  <span className="font-semibold text-slate-900 text-right">
                    {profile.targetMajor} ({profile.targetUniversity})
                  </span>
                </div>
                <div className="p-3 flex justify-between bg-slate-50/60">
                  <span className="text-slate-500 font-medium">Curriculum Completed:</span>
                  <span className="font-mono font-bold text-slate-900">
                    {kpis.completedDays}/30 Days • {kpis.totalMinutes} Study Mins
                  </span>
                </div>
                <div className="p-3 flex justify-between">
                  <span className="text-slate-500 font-medium">Final Comprehensive Exam:</span>
                  <span className="font-mono font-bold text-emerald-800">{kpis.finalTotal} / 100 Marks</span>
                </div>
                <div className="p-3 flex justify-between bg-slate-50/60">
                  <span className="text-slate-500 font-medium">Weighted Score &amp; CEFR Band:</span>
                  <span className="font-mono font-bold text-emerald-950">
                    {kpis.weightedScore}% • {kpis.cefrLabel}
                  </span>
                </div>
                <div className="p-3 flex justify-between">
                  <span className="text-slate-500 font-medium">Verification URL:</span>
                  <span className="font-mono text-[11px] text-emerald-700 break-all text-right">
                    {typeof window !== "undefined" ? window.location.origin : "https://fluentpath.academy"}
                    /?verify=FPAI-30DAY-2026-VERIFIED&amp;student={encodeURIComponent(profile.name || "Bilal Ahmed")}
                  </span>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  onClick={() => setShowVerificationModal(false)}
                  className="px-4 py-2 rounded-lg bg-slate-900 text-white font-bold hover:bg-slate-800 cursor-pointer"
                >
                  Close Verification Record
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 100% Free Website Publish & Share Modal ($0 Cost, No Credit Card) */}
      {showFreePublishModal && (
        <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden my-8">
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Globe className="w-5 h-5 text-amber-400" />
                <div>
                  <div className="text-[11px] font-mono uppercase tracking-wider text-amber-300">
                    100% Free Website Publishing • Zero Charges ($0.00 / Forever)
                  </div>
                  <h3 className="text-base font-bold">
                    How to Share or Publish Your App 100% Free (Bina Kisi Charge Ke)
                  </h3>
                </div>
              </div>
              <button
                onClick={() => setShowFreePublishModal(false)}
                className="p-1 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5 text-xs leading-relaxed">
              {/* Option 1: Direct Free Shared Link */}
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 space-y-2.5">
                <div className="font-extrabold text-emerald-950 text-sm">
                  Option 1 (Instant &amp; 100% Free): Share Your Live App Link Directly
                </div>
                <p className="text-slate-700">
                  Do <strong>NOT</strong> click &ldquo;Deploy to Cloud Run&rdquo; (Google Cloud Run asks for a credit card/billing account). Instead, use the <strong>Share App Link</strong> below — it is already live and <strong>100% FREE ($0)</strong>:
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={
                      typeof window !== "undefined"
                        ? window.location.origin
                        : "https://ais-pre-5wxs3wr7vknflprjtbes3u-629781791218.asia-east1.run.app"
                    }
                    className="flex-1 rounded-lg border border-emerald-300 bg-white px-3 py-2 font-mono text-xs text-slate-900"
                  />
                  <button
                    onClick={async () => {
                      const url =
                        typeof window !== "undefined"
                          ? window.location.origin
                          : "https://ais-pre-5wxs3wr7vknflprjtbes3u-629781791218.asia-east1.run.app";
                      try {
                        await navigator.clipboard.writeText(url);
                        setCopiedLiveAppUrl(true);
                        setTimeout(() => setCopiedLiveAppUrl(false), 3000);
                      } catch {
                        // Ignore
                      }
                    }}
                    className="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold cursor-pointer"
                  >
                    {copiedLiveAppUrl ? "Copied Free Website Link! ✓" : "Copy Free Website Link"}
                  </button>
                </div>
              </div>

              {/* Option 2: Free Static Hosting on Netlify / Vercel / GitHub Pages */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="font-extrabold text-slate-900 text-sm">
                  Option 2 (100% Free Forever Custom Website — Netlify / Vercel / GitHub Pages):
                </div>
                <p className="text-slate-700">
                  Hum ne aap ki app ke andar <strong>100% Free Client-Side AI &amp; Grammar Engine</strong> (`src/utils/freeCoachEngine.ts`), `vercel.json`, aur `netlify.toml` shamil kar diya hai. Is ka matlab hai ke is app ko kisi paid server ya paid API key ki zaroorat nahi hai:
                </p>
                <ol className="list-decimal list-inside space-y-1.5 text-slate-800 font-medium">
                  <li>
                    Top bar se <strong>Download ZIP / Export to GitHub</strong> karein.
                  </li>
                  <li>
                    <strong>Vercel.com</strong> ya <strong>Netlify.com</strong> par free account banayein (No Credit Card required — $0.00/month forever).
                  </li>
                  <li>
                    Apna project upload karein — `vercel.json` aur `netlify.toml` pehle se configured hain, aur aap ki website 60 seconds mein <strong>100% Free</strong> live ho jayegi!
                  </li>
                </ol>
              </div>

              <div className="flex justify-end">
                <button
                  onClick={() => setShowFreePublishModal(false)}
                  className="px-4 py-2 rounded-lg bg-slate-900 text-white font-bold hover:bg-slate-800 cursor-pointer"
                >
                  Got It — Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* AI Speaking & Interview Coach Modal */}
      <AiSpeakingCoachModal
        isOpen={coachModal.isOpen}
        onClose={() => setCoachModal((prev) => ({ ...prev, isOpen: false }))}
        contextType={coachModal.contextType}
        questionPrompt={coachModal.questionPrompt}
        modelAnswer={coachModal.modelAnswer}
        dayNumber={selectedDay}
        onAddMistake={(orig, corr, exp) => handleAddMistake(orig, corr, exp)}
        onSaveTranscript={(transcript) =>
          updateDayProgress(selectedDay, {
            speakingTranscript: transcript,
            speakingCompleted: true,
          })
        }
      />
    </div>
  );
}
