import * as XLSX from "xlsx";
import {
  ALL_30_DAYS,
  EVERYDAY_CONVERSATION_SCENARIOS,
  FINAL_ENGLISH_EXAM,
  IELTS_DUOLINGO_PRACTICE,
  WEEKLY_ASSESSMENTS,
} from "../data/courseData";
import { VISA_INTERVIEW_QUESTIONS } from "../data/visaQuestions";
import { UNIVERSITY_INTERVIEW_QUESTIONS } from "../data/universityQuestions";
import { ACCOUNTING_INTERVIEW_QUESTIONS } from "../data/accountingQuestions";
import {
  DayProgress,
  FinalExamSectionScore,
  MistakeLogEntry,
  StudentProfile,
} from "../types/course";

export interface WorkbookExportInput {
  profile: StudentProfile;
  progress: Record<number, DayProgress>;
  mistakes: MistakeLogEntry[];
  finalExam: FinalExamSectionScore;
}

function setColWidths(ws: XLSX.WorkSheet, widths: number[]) {
  ws["!cols"] = widths.map((wch) => ({ wch }));
}

export function generateCompleteCourseWorkbook(input: WorkbookExportInput): void {
  const wb = XLSX.utils.book_new();
  const { profile, progress, mistakes, finalExam } = input;

  // =========================================================================
  // 1. DASHBOARD
  // =========================================================================
  const dashboardRows: any[][] = [
    ["FLUENTPATH AI — COMPLETE 30-DAY ENGLISH FLUENCY, VISA & ACCOUNTING INTERVIEW COURSE"],
    ["Interactive Self-Study Workbook | Simple English + Roman Urdu Explanations | Live Formula Dashboard"],
    [],
    ["LEARNER PROFILE & TARGET INTERVIEW DETAILS", "", "LIVE COURSE KPI METRICS (FORMULA-DRIVEN)", ""],
    ["Learner Full Name:", profile.name || "Bilal Ahmed", "Completed Days (out of 30):", { f: 'COUNTIF(\'Progress Tracker\'!C5:C34,"Completed")' }],
    ["Target US University:", profile.targetUniversity || "University of Texas at Dallas", "In-Progress Days:", { f: 'COUNTIF(\'Progress Tracker\'!C5:C34,"In Progress")' }],
    ["Target Degree / Major:", profile.targetMajor || "MS in Accounting & Analytics", "Overall Course Completion %:", { f: 'ROUND((COUNTIF(\'Progress Tracker\'!C5:C34,"Completed")/30)*100,1)' }],
    ["Previous Qualification & GPA:", `${profile.previousQualification || "Bachelor of Commerce (B.Com)"} (${profile.gpaOrPercentage || "3.4/4.0 GPA"})`, "Total Study Minutes Logged:", { f: "SUM('Progress Tracker'!D5:D34)" }],
    ["Sponsor & Occupation:", `${profile.sponsorRelationship || "Father"} — ${profile.sponsorOccupation || "Registered Export Business Owner"}`, "Average Daily Quiz Score (%):", { f: "IFERROR(ROUND(AVERAGE('Progress Tracker'!E5:E34),1),0)" }],
    ["Estimated First-Year I-20 Cost:", profile.estimatedAnnualCostUSD || "$37,500 USD", "Final Exam Total Score (out of 100):", { f: "SUM('Final English Exam'!C6:C12)" }],
    ["Post-Graduation Career Goal:", `${profile.homeCountryCareerGoal || "Senior Financial Controller"} at ${profile.targetEmployerInHomeCountry || "Packages Limited / Big 4 Advisory"}`, "Estimated CEFR Readiness Level:", { f: 'IF(SUM(\'Final English Exam\'!C6:C12)>=85,"C1 Advanced / Interview Ready",IF(SUM(\'Final English Exam\'!C6:C12)>=70,"B2 Upper-Intermediate",IF(AVERAGE(\'Progress Tracker\'!E5:E34)>=65,"B1 Intermediate","A2 Foundation — Keep Practicing")))' }],
    [],
    ["HOW TO USE THIS 18-WORKSHEET EXCEL COURSE EVERY DAY"],
    ["Step 1", "Open Sheet 2 ('30-Day Master Schedule') to see today's theme, grammar focus, pronunciation target, and interview goal."],
    ["Step 2", "Go to Sheet 3 ('Day 1 to Day 30 Lessons') and filter by your current Day number. Study the 90-minute schedule, grammar pattern, 10 example sentences, and 15 vocabulary words."],
    ["Step 3", "Practice aloud using Sheet 6 ('Daily Speaking Practice') and Sheet 7 ('Listening and Pronunciation'). Never study silently—speak every sentence out loud!"],
    ["Step 4", "Practice specialized interviews in Sheet 9 ('US Student Visa Interview' - 50 Qs), Sheet 10 ('University Admission' - 40 Qs), and Sheet 11 ('Job & Accounting' - 40 Qs)."],
    ["Step 5", "Take your daily 10-question quiz in Sheet 13 ('Daily Tests and Answer Keys'), log your score in Sheet 16 ('Progress Tracker'), and record any errors in Sheet 17 ('Mistake Correction Log')."],
    ["Step 6", "On Days 7, 14, 21, and 28 complete Sheet 14 ('Weekly Assessments'). On Day 30 complete Sheet 15 ('Final English Exam') and print Sheet 18 ('Certificate and Final Results')."],
    [],
    ["COMPLETE 18-WORKSHEET INDEX & CONTENT SUMMARY"],
    ["Sheet #", "Worksheet Tab Name", "Total Items / Scope", "What You Will Master in This Tab"],
    [1, "Dashboard", "Executive Command Center", "Live formula KPIs, learner profile, CEFR estimator, and 6-step daily study guide"],
    [2, "30-Day Master Schedule", "30 Days (Weeks 1–4)", "Day-by-day curriculum roadmap, minute-by-minute breakdown, and completion status"],
    [3, "Day 1 to Day 30 Lessons", "30 Complete Daily Modules", "Objectives, grammar, 300 example sentences, 300 sentence exercises, reading, writing, homework & revision"],
    [4, "Grammar Course", "30 Complete Grammar Lessons", "Simple English + Roman Urdu explanations, formulas, and 90 common South Asian error corrections"],
    [5, "Vocabulary Builder", "450 Essential Words (15/day)", "Meanings, Roman Urdu, phonetic pronunciation, US vs UK notes, and 450 natural example sentences"],
    [6, "Daily Speaking Practice", "300 Q&As + 30 Monologues", "10 speaking questions per day with model answers, follow-ups, and 30 90-second recording topics"],
    [7, "Listening and Pronunciation", "30 Scripts + 30 Sound Drills", "30 audio scripts with comprehension questions, minimal pairs, stress rules, and tongue twisters"],
    [8, "Everyday Conversation", "30 Day Dialogues + 8 Scenarios", "Airport/CBP entry, US bank account, academic advisor, accounting office, vendor calls, and meetings"],
    [9, "US Student Visa Interview", "50 Distinct F-1 Visa Questions", "What the officer tests, Roman Urdu hints, natural model answers, fill-in templates, vocab & follow-ups"],
    [10, "University Admission", "40 Distinct Admission Questions", "Beginner & advanced model answers, academic history explanations, follow-ups & scoring rubrics"],
    [11, "Job and Accounting", "40 Distinct Accounting Questions", "AP/AR, GL, reconciliations, accruals, financial statements, Excel PivotTables/XLOOKUP & STAR behavioral"],
    [12, "IELTS and Duolingo", "Full Speaking & Writing Bank", "Clearly labeled original practice tasks for IELTS Speaking Parts 1-3, Writing Task 2 & Duolingo DET"],
    [13, "Daily Tests and Answer Keys", "300 Quiz Questions (10/day)", "Objective MCQs, fill-in-the-blanks, and error corrections with full English + Roman Urdu answer keys"],
    [14, "Weekly Assessments", "4 Formal Weekly Exams", "End-of-week grammar, vocabulary, speaking, and writing evaluations for Days 7, 14, 21, and 28"],
    [15, "Final English Exam", "100-Mark Capstone Exam", "7-section comprehensive test (Grammar, Vocab, Reading, Listening, Writing, Speaking, Interview)"],
    [16, "Progress Tracker", "30-Day Formula Log", "Track daily completion, study minutes, quiz scores, speaking recordings, and weekly averages"],
    [17, "Mistake Correction Log", "Personal Error Repair Bank", "Log your spoken/written slips, corrected sentences, rules, and spaced-repetition review status"],
    [18, "Certificate and Final Results", "Official Graduation Report", "Auto-calculated final percentage, CEFR band, skill breakdown, and personalized 90-day study plan"],
  ];
  const wsDashboard = XLSX.utils.aoa_to_sheet(dashboardRows);
  setColWidths(wsDashboard, [28, 48, 34, 42]);
  XLSX.utils.book_append_sheet(wb, wsDashboard, "Dashboard");

  // =========================================================================
  // 2. 30-DAY MASTER SCHEDULE
  // =========================================================================
  const scheduleRows: any[][] = [
    ["30-DAY MASTER CURRICULUM SCHEDULE & HOUR-BY-HOUR STUDY TIMETABLE"],
    ["Standard Daily Study Block (90 Minutes): 00:00-00:15 Grammar | 00:15-00:30 Vocabulary & Pronunciation | 00:30-00:50 Active Speaking | 00:50-01:05 Listening & Reading | 01:05-01:20 Sentence & Writing | 01:20-01:30 Daily Quiz"],
    [],
    [
      "Day #",
      "Week #",
      "Official Curriculum Lesson Title",
      "Difficulty Level",
      "Study Time (Mins)",
      "Grammar Focus Topic",
      "Pronunciation Focus",
      "Speaking Monologue Prompt",
      "Homework Assignment",
      "Revision Task",
      "Current Status (Linked)",
      "Quiz Score % (Linked)",
    ],
  ];

  ALL_30_DAYS.forEach((d, idx) => {
    const trackerRow = idx + 5;
    scheduleRows.push([
      `Day ${d.day}`,
      `Week ${d.week}`,
      d.excelCurriculumTitle,
      d.difficulty,
      d.totalStudyMinutes,
      d.grammarLesson.topic,
      d.pronunciationCoach.focusSound,
      d.speakingTopicCard.topicPrompt,
      d.homeworkAssignment,
      d.revisionTask,
      { f: `'Progress Tracker'!C${trackerRow}` },
      { f: `'Progress Tracker'!E${trackerRow}` },
    ]);
  });

  const wsSchedule = XLSX.utils.aoa_to_sheet(scheduleRows);
  setColWidths(wsSchedule, [10, 10, 48, 18, 16, 38, 32, 48, 45, 40, 18, 16]);
  XLSX.utils.book_append_sheet(wb, wsSchedule, "30-Day Master Schedule");

  // =========================================================================
  // 3. DAY 1 TO DAY 30 DETAILED LESSONS
  // =========================================================================
  const detailedRows: any[][] = [
    ["DAY 1 TO DAY 30 COMPLETE LESSON CONTENT (EVERY SINGLE DAY FULLY POPULATED)"],
    ["Use Excel's Filter on 'Day #' (Column A) to focus on today's lesson. Every day includes schedule, grammar, 10 example sentences, 10 sentence-making exercises, reading passage, writing exercise, checklist, homework, and revision."],
    [],
    [
      "Day #",
      "Week #",
      "Lesson Title",
      "Content Section",
      "Item # / Time Slot",
      "English Content / Prompt / Sentence",
      "Roman Urdu Explanation / Support",
      "Formula / Sample Solution / Answer / Notes",
    ],
  ];

  ALL_30_DAYS.forEach((d) => {
    const dayLabel = `Day ${d.day}`;
    const weekLabel = `Week ${d.week}`;

    // Objectives
    d.objectives.forEach((obj, i) => {
      detailedRows.push([
        dayLabel,
        weekLabel,
        d.title,
        "1. Learning Objective",
        `Objective ${i + 1}`,
        obj,
        "Aaj ke sabaq ka aham maqsad",
        `Total Study Time: ${d.totalStudyMinutes} mins (${d.difficulty})`,
      ]);
    });

    // Minute-by-Minute Schedule
    d.minuteSchedule.forEach((slot) => {
      detailedRows.push([
        dayLabel,
        weekLabel,
        d.title,
        "2. 90-Minute Schedule",
        slot.timeSlot,
        `${slot.activity} (${slot.durationMins} mins)`,
        "Waqt ki pabandi ke sath yeh hissa mukammal karein",
        slot.taskDetail,
      ]);
    });

    // Grammar Lesson
    detailedRows.push([
      dayLabel,
      weekLabel,
      d.title,
      "3. Grammar Lesson",
      d.grammarLesson.topic,
      d.grammarLesson.englishExplanation,
      d.grammarLesson.romanUrduExplanation,
      `Formula: ${d.grammarLesson.formulaPattern}`,
    ]);

    // 10 Example Sentences
    d.exampleSentences.forEach((ex, i) => {
      detailedRows.push([
        dayLabel,
        weekLabel,
        d.title,
        "4. 10 Example Sentences",
        `Sentence ${i + 1}`,
        ex.english,
        ex.romanUrdu,
        ex.patternNote,
      ]);
    });

    // 10 Sentence-Making Exercises
    d.sentenceMakingExercises.forEach((ex, i) => {
      detailedRows.push([
        dayLabel,
        weekLabel,
        d.title,
        "5. 10 Sentence-Making Exercises",
        `Exercise ${i + 1} (${ex.targetWordOrPattern})`,
        ex.prompt,
        `Lafz "${ex.targetWordOrPattern}" ko aaj ke grammar rule ke mutabiq jumle mein istemal karein`,
        `Model Solution: ${ex.sampleSolution}`,
      ]);
    });

    // Reading Passage & Questions
    detailedRows.push([
      dayLabel,
      weekLabel,
      d.title,
      "6. Reading Passage",
      d.readingPassage.title,
      d.readingPassage.passage,
      "Is passage ko buland aawaz se parhein aur neeche diye gaye sawalat ke jawab dein",
      `Questions: ${d.readingPassage.questions.map((q, idx) => `Q${idx + 1}: ${q.q} -> Ans: ${q.answer}`).join(" | ")}`,
    ]);

    // Writing Exercise
    detailedRows.push([
      dayLabel,
      weekLabel,
      d.title,
      "7. Writing Exercise",
      `Target: ${d.writingTask.wordCountTarget}`,
      d.writingTask.prompt,
      "Pehle khud likhein, phir model answer se apni grammar milayein",
      `Model Paragraph: ${d.writingTask.sampleAnswer}`,
    ]);

    // Self-Assessment, Homework & Revision
    detailedRows.push([
      dayLabel,
      weekLabel,
      d.title,
      "8. Checklist, Homework & Revision",
      "End-of-Day Wrap-Up",
      `Homework: ${d.homeworkAssignment}`,
      `Revision: ${d.revisionTask}`,
      `Self-Checklist: ${d.selfAssessmentChecklist.join(" / ")}`,
    ]);
  });

  const wsDetailed = XLSX.utils.aoa_to_sheet(detailedRows);
  setColWidths(wsDetailed, [10, 10, 34, 26, 22, 65, 52, 55]);
  XLSX.utils.book_append_sheet(wb, wsDetailed, "Day 1 to Day 30 Lessons");

  // =========================================================================
  // 4. GRAMMAR COURSE
  // =========================================================================
  const grammarRows: any[][] = [
    ["COMPLETE 30-DAY ENGLISH GRAMMAR COURSE (SIMPLE ENGLISH + ROMAN URDU + ERROR CORRECTION)"],
    ["Every grammar rule is explained in plain English and Roman Urdu with exact sentence formulas and common South Asian English mistakes to avoid."],
    [],
    [
      "Day #",
      "Week #",
      "Grammar Topic",
      "Sentence Formula / Pattern",
      "Simple English Explanation",
      "Roman Urdu Explanation",
      "Common Mistake #1 (Wrong -> Right)",
      "Common Mistake #2 (Wrong -> Right)",
      "Common Mistake #3 (Wrong -> Right)",
      "Key Example Sentences",
    ],
  ];

  ALL_30_DAYS.forEach((d) => {
    const m = d.grammarLesson.commonMistakes;
    grammarRows.push([
      `Day ${d.day}`,
      `Week ${d.week}`,
      d.grammarLesson.topic,
      d.grammarLesson.formulaPattern,
      d.grammarLesson.englishExplanation,
      d.grammarLesson.romanUrduExplanation,
      m[0] ? `WRONG: "${m[0].wrong}" -> RIGHT: "${m[0].right}" (${m[0].why})` : "",
      m[1] ? `WRONG: "${m[1].wrong}" -> RIGHT: "${m[1].right}" (${m[1].why})` : "",
      m[2] ? `WRONG: "${m[2].wrong}" -> RIGHT: "${m[2].right}" (${m[2].why})` : "",
      d.exampleSentences.slice(0, 3).map((s) => s.english).join(" | "),
    ]);
  });

  const wsGrammar = XLSX.utils.aoa_to_sheet(grammarRows);
  setColWidths(wsGrammar, [10, 10, 36, 38, 55, 52, 48, 48, 48, 55]);
  XLSX.utils.book_append_sheet(wb, wsGrammar, "Grammar Course");

  // =========================================================================
  // 5. VOCABULARY BUILDER (450 WORDS — 15 PER DAY)
  // =========================================================================
  const vocabRows: any[][] = [
    ["COMPLETE 450-WORD VOCABULARY BUILDER (15 ESSENTIAL WORDS PER DAY FOR 30 DAYS)"],
    ["Includes everyday, academic, US student visa, university admission, and accounting/finance vocabulary with pronunciation and Roman Urdu meanings."],
    [],
    [
      "Word #",
      "Day #",
      "Vocabulary Word / Phrase",
      "Simple English Meaning",
      "Roman Urdu Meaning",
      "Pronunciation Guide (Stress in CAPS)",
      "Natural Example Sentence",
      "US vs UK / Usage Note",
      "Mastered? (Yes/No)",
    ],
  ];

  let wordCounter = 1;
  ALL_30_DAYS.forEach((d) => {
    d.vocabulary.forEach((v) => {
      vocabRows.push([
        wordCounter++,
        `Day ${d.day}`,
        v.word,
        v.meaning,
        v.romanUrdu,
        v.pronunciation,
        v.example,
        v.usVsUkNote || "Standard International & US Professional English",
        progress[d.day]?.status === "Completed" ? "Yes" : "In Review",
      ]);
    });
  });

  const wsVocab = XLSX.utils.aoa_to_sheet(vocabRows);
  setColWidths(wsVocab, [10, 10, 26, 42, 34, 28, 56, 34, 16]);
  XLSX.utils.book_append_sheet(wb, wsVocab, "Vocabulary Builder");

  // =========================================================================
  // 6. DAILY SPEAKING PRACTICE (300 QUESTIONS + 30 RECORDING TOPICS)
  // =========================================================================
  const speakingRows: any[][] = [
    ["DAILY SPEAKING PRACTICE — 300 STRUCTURED QUESTIONS & 30 90-SECOND RECORDING TOPICS"],
    ["Instructions: Speak every answer out loud 3 times—first reading the model, second adapting with your own details, and third answering without looking at the screen."],
    [],
    [
      "Day #",
      "Item Type",
      "Question # / Target Duration",
      "Speaking Question / Monologue Topic",
      "Roman Urdu Hint / Key Phrases to Use",
      "Natural English Model Answer",
      "Follow-Up Question for Extra Fluency",
    ],
  ];

  ALL_30_DAYS.forEach((d) => {
    d.speakingQuestions.forEach((sq, idx) => {
      speakingRows.push([
        `Day ${d.day}`,
        "Daily Speaking Question",
        `Q${idx + 1} (30-45 secs)`,
        sq.question,
        sq.romanUrduHint,
        sq.modelAnswer,
        sq.followUp,
      ]);
    });
    speakingRows.push([
      `Day ${d.day}`,
      "90-Second Recording Topic",
      `${d.speakingTopicCard.targetDurationSeconds} Seconds Target`,
      d.speakingTopicCard.topicPrompt,
      `Use these words: ${d.speakingTopicCard.keyPhrasesToUse.join(", ")}`,
      d.speakingTopicCard.modelResponse,
      "Record your voice on your phone or in the FluentPath web app and check for smooth pacing.",
    ]);
  });

  const wsSpeaking = XLSX.utils.aoa_to_sheet(speakingRows);
  setColWidths(wsSpeaking, [10, 24, 20, 50, 42, 68, 45]);
  XLSX.utils.book_append_sheet(wb, wsSpeaking, "Daily Speaking Practice");

  // =========================================================================
  // 7. LISTENING AND PRONUNCIATION
  // =========================================================================
  const listenPronRows: any[][] = [
    ["30-DAY LISTENING COMPREHENSION SCRIPTS & AMERICAN/INTERNATIONAL PRONUNCIATION COACH"],
    ["Includes 30 realistic listening scripts with comprehension questions, plus 30 pronunciation modules (minimal pairs, stress rules, shadowing sentences & tongue twisters)."],
    [],
    [
      "Day #",
      "Listening Activity Title",
      "Full Audio Script (Read Aloud or Play in App TTS)",
      "Listening Question 1 + Answer",
      "Listening Question 2 + Answer",
      "Pronunciation Focus Sound / Rule",
      "Simple English & Roman Urdu Pronunciation Tip",
      "Minimal Pairs Drill",
      "Tongue Twister & Shadowing Drill",
    ],
  ];

  ALL_30_DAYS.forEach((d) => {
    const lq1 = d.listeningActivity.questions[0];
    const lq2 = d.listeningActivity.questions[1];
    listenPronRows.push([
      `Day ${d.day}`,
      d.listeningActivity.title,
      d.listeningActivity.audioScript,
      lq1 ? `Q1: ${lq1.q} | ANS: ${lq1.answer} (${lq1.explanation})` : "",
      lq2 ? `Q2: ${lq2.q} | ANS: ${lq2.answer} (${lq2.explanation})` : "",
      d.pronunciationCoach.focusSound,
      `${d.pronunciationCoach.explanation} | Roman Urdu: ${d.pronunciationCoach.romanUrduTip}`,
      d.pronunciationCoach.minimalPairs.map((mp) => `${mp.wordA} vs ${mp.wordB} (${mp.phoneticNote})`).join(" ; "),
      `Tongue Twister: "${d.pronunciationCoach.tongueTwister}" | Shadow: ${d.pronunciationCoach.shadowingSentences.slice(0, 2).join(" / ")}`,
    ]);
  });

  const wsListenPron = XLSX.utils.aoa_to_sheet(listenPronRows);
  setColWidths(wsListenPron, [10, 32, 65, 45, 45, 32, 55, 45, 50]);
  XLSX.utils.book_append_sheet(wb, wsListenPron, "Listening and Pronunciation");

  // =========================================================================
  // 8. EVERYDAY CONVERSATION
  // =========================================================================
  const convRows: any[][] = [
    ["EVERYDAY & PROFESSIONAL CONVERSATION DIALOGUES (AIRPORT, BANK, UNIVERSITY, ACCOUNTING OFFICE & 30 DAILY DIALOGUES)"],
    ["Part A features 8 high-priority real-world situational scripts; Part B includes all 30 daily conversation dialogues from Day 1 to Day 30."],
    [],
    ["Section", "Scenario / Day", "Context / Setting", "Speaker / Key Phrases", "Natural English Dialogue Line", "Roman Urdu Meaning & Cultural Tip"],
  ];

  EVERYDAY_CONVERSATION_SCENARIOS.forEach((sc) => {
    sc.dialogue.forEach((line, idx) => {
      convRows.push([
        "Part A: Situational Playbook",
        `Scenario ${sc.id}: ${sc.title}`,
        sc.setting,
        `${line.speaker} (Key phrase: ${sc.keyPhrases[idx % sc.keyPhrases.length]})`,
        line.english,
        `${line.romanUrdu} | Tip: ${sc.culturalTip}`,
      ]);
    });
  });

  ALL_30_DAYS.forEach((d) => {
    d.conversationDialogue.lines.forEach((line) => {
      convRows.push([
        "Part B: 30-Day Curriculum Dialogues",
        `Day ${d.day}: ${d.title}`,
        d.conversationDialogue.context,
        line.speaker,
        line.english,
        line.romanUrdu,
      ]);
    });
  });

  const wsConv = XLSX.utils.aoa_to_sheet(convRows);
  setColWidths(wsConv, [26, 32, 36, 28, 62, 55]);
  XLSX.utils.book_append_sheet(wb, wsConv, "Everyday Conversation");

  // =========================================================================
  // 9. US STUDENT VISA INTERVIEW (50 DISTINCT QUESTIONS)
  // =========================================================================
  const visaRows: any[][] = [
    ["US STUDENT VISA (F-1) INTERVIEW PREPARATION — 50 DISTINCT CONSULAR QUESTIONS & MODEL ANSWERS"],
    ["Important Ethical & Consular Rule: Never memorize robotic scripts or fabricate facts. Use the Fill-In Template to customize every answer with your true I-20 figures, university details, and sponsor documents."],
    [],
    [
      "Q #",
      "Category",
      "Difficulty",
      "Consular Officer Question",
      "What the Officer Is Really Testing (Simple English)",
      "Roman Urdu Explanation",
      "Model Answer in Natural Spoken English",
      "Customizable Fill-In Template for Your Profile",
      "Important Vocabulary",
      "Likely Follow-Up Question",
      "Self-Evaluation Checklist",
    ],
  ];

  VISA_INTERVIEW_QUESTIONS.forEach((vq) => {
    visaRows.push([
      vq.id,
      vq.category,
      vq.difficulty,
      vq.question,
      vq.whatOfficerTests,
      vq.romanUrduMeaning,
      vq.modelAnswerExample,
      vq.fillInTemplate,
      vq.keyVocabulary.join(", "),
      vq.followUpQuestion,
      vq.evaluationChecklist.join(" | "),
    ]);
  });

  const wsVisa = XLSX.utils.aoa_to_sheet(visaRows);
  setColWidths(wsVisa, [8, 24, 14, 44, 45, 45, 65, 60, 32, 42, 45]);
  XLSX.utils.book_append_sheet(wb, wsVisa, "US Student Visa Interview");

  // =========================================================================
  // 10. UNIVERSITY ADMISSION INTERVIEW (40 DISTINCT QUESTIONS)
  // =========================================================================
  const uniRows: any[][] = [
    ["UNIVERSITY ADMISSION INTERVIEW TRAINER — 40 DISTINCT QUESTIONS (BEGINNER & ADVANCED MODEL ANSWERS)"],
    ["Covers Academic Background, Why This University & Course, Study Gaps/Transfers, Strengths/Weaknesses, Teamwork, Problem Solving, Career Goals & Questions for the Admissions Officer."],
    [],
    [
      "Q #",
      "Category",
      "Admissions Interview Question",
      "What the Interviewer Wants to Know",
      "Roman Urdu Explanation",
      "Beginner-Friendly Clear Model Answer",
      "Advanced / Polished Graduate Model Answer",
      "Follow-Up Question",
      "Interview Scoring Rubric (1–5 Scale)",
    ],
  ];

  UNIVERSITY_INTERVIEW_QUESTIONS.forEach((uq) => {
    uniRows.push([
      uq.id,
      uq.category,
      uq.question,
      uq.whatItAsks,
      uq.romanUrduExplanation,
      uq.beginnerModelAnswer,
      uq.advancedModelAnswer,
      uq.followUpQuestion,
      uq.scoringRubric,
    ]);
  });

  const wsUni = XLSX.utils.aoa_to_sheet(uniRows);
  setColWidths(wsUni, [8, 28, 44, 42, 42, 58, 64, 42, 44]);
  XLSX.utils.book_append_sheet(wb, wsUni, "University Admission");

  // =========================================================================
  // 11. JOB AND ACCOUNTING INTERVIEW (40 DISTINCT QUESTIONS)
  // =========================================================================
  const accRows: any[][] = [
    ["JOB & ACCOUNTING / FINANCE INTERVIEW TRAINER — 40 TECHNICAL, EXCEL & BEHAVIORAL QUESTIONS"],
    ["Covers Introduction, Accounts Payable (AP), Accounts Receivable (AR), General Ledger, Financial Statements, Bank Reconciliations, Accruals, Depreciation, Month-End Close, Excel (XLOOKUP/PivotTables), Ratios, Tax & Deadlines."],
    [],
    [
      "Q #",
      "Accounting / Interview Category",
      "Hiring Manager Question",
      "Technical Concept in Simple English",
      "Roman Urdu Technical Explanation",
      "Professional Spoken Model Answer",
      "Excel Formula / Accounting Journal Entry Tip",
      "Follow-Up Technical Question",
    ],
  ];

  ACCOUNTING_INTERVIEW_QUESTIONS.forEach((aq) => {
    accRows.push([
      aq.id,
      aq.category,
      aq.question,
      aq.technicalConceptSimpleEnglish,
      aq.romanUrduExplanation,
      aq.modelAnswer,
      aq.excelOrAccountingFormulaTip,
      aq.followUpQuestion,
    ]);
  });

  const wsAcc = XLSX.utils.aoa_to_sheet(accRows);
  setColWidths(wsAcc, [8, 28, 44, 46, 46, 65, 48, 44]);
  XLSX.utils.book_append_sheet(wb, wsAcc, "Job and Accounting");

  // =========================================================================
  // 12. IELTS AND DUOLINGO-STYLE PRACTICE
  // =========================================================================
  const ieltsRows: any[][] = [
    ["IELTS & DUOLINGO ENGLISH TEST (DET) STYLE PRACTICE BANK"],
    ["DISCLAIMER: All prompts below are original practice questions created specifically for this course to simulate international English proficiency test formats (not official copyrighted exam items)."],
    [],
    [
      "Task ID",
      "Test Format",
      "Section / Task Type",
      "Original Practice Disclaimer",
      "Practice Prompt / Cue Card",
      "Time Limit",
      "Target Score / Band",
      "High-Score Strategy Tips",
      "Band 7.5–8.0 / DET 135+ Model Response",
      "Key Academic Vocabulary",
    ],
  ];

  IELTS_DUOLINGO_PRACTICE.forEach((task) => {
    ieltsRows.push([
      task.id,
      task.examType,
      task.section,
      task.disclaimerNote,
      task.prompt,
      task.timeLimit,
      task.targetScoreBand,
      task.strategyTips.join(" | "),
      task.modelAnswer,
      task.keyVocabulary.join(", "),
    ]);
  });

  const wsIelts = XLSX.utils.aoa_to_sheet(ieltsRows);
  setColWidths(wsIelts, [12, 22, 34, 42, 55, 18, 16, 48, 70, 36]);
  XLSX.utils.book_append_sheet(wb, wsIelts, "IELTS and Duolingo");

  // =========================================================================
  // 13. DAILY TESTS AND ANSWER KEYS (300 QUESTIONS — 10 PER DAY)
  // =========================================================================
  const dailyQuizRows: any[][] = [
    ["DAILY TESTS & COMPLETE ANSWER KEYS — 300 OBJECTIVE QUESTIONS (10 QUESTIONS PER DAY FOR 30 DAYS)"],
    ["Test yourself at the end of every day's lesson. Compare your choice with the Correct Answer column and read the English and Roman Urdu explanations."],
    [],
    [
      "Question ID",
      "Day #",
      "Skill Category",
      "Question Type",
      "Difficulty",
      "Question Prompt",
      "Option A",
      "Option B",
      "Option C",
      "Option D",
      "Correct Answer Key",
      "English Explanation",
      "Roman Urdu Explanation",
    ],
  ];

  ALL_30_DAYS.forEach((d) => {
    d.dailyQuiz.forEach((q) => {
      dailyQuizRows.push([
        q.id,
        `Day ${d.day}`,
        q.category,
        q.type.toUpperCase(),
        q.difficulty,
        q.question,
        q.options[0] || "",
        q.options[1] || "",
        q.options[2] || "",
        q.options[3] || "",
        q.correctAnswer,
        q.explanation,
        q.romanUrduExplanation,
      ]);
    });
  });

  const wsDailyTests = XLSX.utils.aoa_to_sheet(dailyQuizRows);
  setColWidths(wsDailyTests, [12, 10, 16, 14, 14, 52, 28, 28, 28, 28, 30, 48, 48]);
  XLSX.utils.book_append_sheet(wb, wsDailyTests, "Daily Tests and Answer Keys");

  // =========================================================================
  // 14. WEEKLY ASSESSMENTS (WEEKS 1, 2, 3, 4)
  // =========================================================================
  const weeklyRows: any[][] = [
    ["WEEKLY FORMAL ASSESSMENTS (DAYS 7, 14, 21 & 28) — GRAMMAR, VOCABULARY, SPEAKING & WRITING"],
    ["Take each assessment at the end of the week. Minimum passing score is 75% (Weeks 1–2) and 80% (Weeks 3–4)."],
    [],
    [
      "Week #",
      "Assessment Title",
      "Topics Covered",
      "Question # / Task Type",
      "Question / Task Prompt",
      "Options (if MCQ)",
      "Official Answer Key / Scoring Criterion",
      "Explanation",
    ],
  ];

  WEEKLY_ASSESSMENTS.forEach((wa) => {
    weeklyRows.push([
      `Week ${wa.week}`,
      wa.title,
      wa.focusTopics,
      "Speaking Assessment (25 Marks)",
      wa.speakingPrompt,
      "Recorded 90–120 sec response",
      "Fluency (10) + Grammar (5) + Pronunciation (5) + Vocabulary (5)",
      "Speak without reading word-for-word from notes.",
    ]);
    weeklyRows.push([
      `Week ${wa.week}`,
      wa.title,
      wa.focusTopics,
      "Writing Assessment (25 Marks)",
      wa.writingPrompt,
      "80–120 word formal response",
      "Structure (10) + Grammar Accuracy (10) + Vocabulary (5)",
      "Use at least 3 linking words and 4 vocabulary words from the week.",
    ]);
    wa.questions.forEach((q, idx) => {
      weeklyRows.push([
        `Week ${wa.week}`,
        wa.title,
        wa.focusTopics,
        `Objective Q${idx + 1} (5 Marks)`,
        q.question,
        q.options.join(" | "),
        q.correctAnswer,
        `${q.explanation} (${q.romanUrduExplanation})`,
      ]);
    });
  });

  const wsWeekly = XLSX.utils.aoa_to_sheet(weeklyRows);
  setColWidths(wsWeekly, [10, 38, 42, 24, 54, 48, 38, 50]);
  XLSX.utils.book_append_sheet(wb, wsWeekly, "Weekly Assessments");

  // =========================================================================
  // 15. FINAL ENGLISH EXAM (100 MARKS)
  // =========================================================================
  const fe = FINAL_ENGLISH_EXAM;
  const finalExamRows: any[][] = [
    ["DAY 30 FINAL COMPREHENSIVE ENGLISH EXAM (100 MARKS TOTAL)"],
    ["Enter your earned marks in Column C (Rows 6 to 12) to automatically calculate your Final Exam Total, Percentage, and CEFR Level."],
    [],
    ["Section Code", "Exam Section Name", "Your Score", "Maximum Marks", "Percentage (%)", "Skill Evaluated"],
    ["Section A", "Grammar Mastery (10 Questions × 2 Marks)", finalExam.grammar ?? 18, 20, { f: "ROUND((C6/D6)*100,1)" }, "Tenses, Modals, Conditionals, Inversion, Concord"],
    ["Section B", "Academic & Financial Vocabulary (5 Questions × 2 Marks)", finalExam.vocabulary ?? 10, 10, { f: "ROUND((C7/D7)*100,1)" }, "Visa, University & Accounting Terminology"],
    ["Section C", "Reading Comprehension (5 Questions × 2 Marks)", finalExam.reading ?? 10, 10, { f: "ROUND((C8/D8)*100,1)" }, "Corporate ERP & Graduate Education Passage"],
    ["Section D", "Listening Comprehension (5 Questions × 2 Marks)", finalExam.listening ?? 8, 10, { f: "ROUND((C9/D9)*100,1)" }, "Consular I-20 & Month-End Close Briefing"],
    ["Section E", "Academic & Professional Writing Task", finalExam.writing ?? 13, 15, { f: "ROUND((C10/D10)*100,1)" }, "120–150 Word Statement of Purpose & Process Essay"],
    ["Section F", "Recorded 2-Minute Speaking Test", finalExam.speaking ?? 17, 20, { f: "ROUND((C11/D11)*100,1)" }, "Fluency, Pronunciation, Stress & STAR Storytelling"],
    ["Section G", "Mock Interview Assessment (Visa + Uni + Accounting)", finalExam.interview ?? 14, 15, { f: "ROUND((C12/D12)*100,1)" }, "3 High-Stakes Interview Responses with Numbers"],
    ["TOTAL", "FINAL COMPREHENSIVE EXAM SCORE", { f: "SUM(C6:C12)" }, { f: "SUM(D6:D12)" }, { f: "ROUND((C13/D13)*100,1)" }, { f: 'IF(C13>=85,"DISTINCTION (C1 / Band 7.5-8.0)",IF(C13>=70,"MERIT (B2 / Band 6.5-7.0)","PASS / REVIEW NEEDED (B1)"))' }],
    [],
    ["COMPLETE FINAL EXAM QUESTION PAPER, PASSAGES, RUBRICS & ANSWER KEYS"],
    ["Section", "Q #", "Question / Passage / Task Prompt", "Options / Rubric", "Official Answer Key / Model Answer", "Explanation"],
  ];

  fe.sections.grammar.questions.forEach((q, i) => {
    finalExamRows.push(["Section A: Grammar", `A${i + 1}`, q.question, q.options.join(" | "), q.correctAnswer, `${q.explanation} (${q.romanUrduExplanation})`]);
  });
  fe.sections.vocabulary.questions.forEach((q, i) => {
    finalExamRows.push(["Section B: Vocabulary", `B${i + 1}`, q.question, q.options.join(" | "), q.correctAnswer, `${q.explanation} (${q.romanUrduExplanation})`]);
  });
  finalExamRows.push(["Section C: Reading Passage", "Passage", fe.sections.reading.passageTitle, fe.sections.reading.passage, "Read carefully before answering C1–C5", "Academic & Accounting Reading"]);
  fe.sections.reading.questions.forEach((q, i) => {
    finalExamRows.push(["Section C: Reading", `C${i + 1}`, q.question, q.options.join(" | "), q.correctAnswer, q.explanation]);
  });
  finalExamRows.push(["Section D: Listening Script", "Audio Script", fe.sections.listening.audioTitle, fe.sections.listening.audioScript, "Listen/read before answering D1–D5", "Consular & Finance Briefing"]);
  fe.sections.listening.questions.forEach((q, i) => {
    finalExamRows.push(["Section D: Listening", `D${i + 1}`, q.question, q.options.join(" | "), q.correctAnswer, q.explanation]);
  });
  finalExamRows.push(["Section E: Writing (15 Marks)", "E1", fe.sections.writing.prompt, fe.sections.writing.rubric.join(" | "), fe.sections.writing.modelAnswer, "Compare your essay against the 4 rubric criteria"]);
  finalExamRows.push(["Section F: Speaking (20 Marks)", "F1", fe.sections.speaking.prompt, fe.sections.speaking.rubric.join(" | "), fe.sections.speaking.modelAnswer, "Record 2 minutes continuously without reading"]);
  fe.sections.interview.questions.forEach((iq, i) => {
    finalExamRows.push(["Section G: Interview (15 Marks)", `G${i + 1} (${iq.role})`, iq.q, fe.sections.interview.rubric.join(" | "), iq.modelAnswer, "5 marks per interview question"]);
  });

  const wsFinalExam = XLSX.utils.aoa_to_sheet(finalExamRows);
  setColWidths(wsFinalExam, [24, 38, 55, 48, 58, 48]);
  XLSX.utils.book_append_sheet(wb, wsFinalExam, "Final English Exam");

  // =========================================================================
  // 16. PROGRESS TRACKER (DYNAMIC EXCEL FORMULAS)
  // =========================================================================
  const trackerRows: any[][] = [
    ["30-DAY PROGRESS TRACKER & FORMULA SCOREBOOK"],
    ["Update Column C ('Completed' / 'In Progress' / 'Not Started'), Column D (Study Minutes), and Column E (Quiz Score %) every day. Summary formulas in Rows 36–41 calculate automatically."],
    [],
    [
      "Day #",
      "Week #",
      "Completion Status",
      "Study Minutes Logged",
      "Daily Quiz Score (%)",
      "Quiz Attempts",
      "Speaking Recorded?",
      "Pronunciation Drill Done?",
      "Recording File / Reference",
      "Learner Daily Reflection & Notes",
    ],
  ];

  ALL_30_DAYS.forEach((d) => {
    const p = progress[d.day];
    trackerRows.push([
      `Day ${d.day}`,
      `Week ${d.week}`,
      p?.status || (d.day === 1 ? "In Progress" : "Not Started"),
      p?.studyMinutesLogged ?? (p?.status === "Completed" ? 90 : 0),
      p?.quizScorePercent ?? (p?.status === "Completed" ? 80 : ""),
      p?.quizAttempts ?? (p?.quizScorePercent != null ? 1 : 0),
      p?.speakingCompleted ? "Yes" : "No",
      p?.pronunciationCompleted ? "Yes" : "No",
      p?.recordingFileName || `Day_${d.day}_Speaking_Audio.webm`,
      p?.notes || `Focus: ${d.grammarLesson.topic}`,
    ]);
  });

  // Rows 5 to 34 are Days 1 to 30
  trackerRows.push([]);
  trackerRows.push([
    "SUMMARY",
    "All 4 Weeks",
    { f: 'COUNTIF(C5:C34,"Completed")&" / 30 Completed"' },
    { f: "SUM(D5:D34)" },
    { f: "IFERROR(ROUND(AVERAGE(E5:E34),1),0)" },
    { f: "SUM(F5:F34)" },
    { f: 'COUNTIF(G5:G34,"Yes")&" / 30"' },
    { f: 'COUNTIF(H5:H34,"Yes")&" / 30"' },
    "Auto-Calculated Totals",
    { f: 'IF(COUNTIF(C5:C34,"Completed")=30,"COURSE COMPLETED — CLAIM CERTIFICATE!","Keep going daily!")' },
  ]);
  trackerRows.push(["Week 1 Avg", "Days 1–7", { f: 'COUNTIF(C5:C11,"Completed")&" / 7"' }, { f: "SUM(D5:D11)" }, { f: "IFERROR(ROUND(AVERAGE(E5:E11),1),0)" }, "", "", "", "", "Beginner Foundations"]);
  trackerRows.push(["Week 2 Avg", "Days 8–14", { f: 'COUNTIF(C12:C18,"Completed")&" / 7"' }, { f: "SUM(D12:D18)" }, { f: "IFERROR(ROUND(AVERAGE(E12:E18),1),0)" }, "", "", "", "", "Conversation Skills"]);
  trackerRows.push(["Week 3 Avg", "Days 15–21", { f: 'COUNTIF(C19:C25,"Completed")&" / 7"' }, { f: "SUM(D19:D25)" }, { f: "IFERROR(ROUND(AVERAGE(E19:E25),1),0)" }, "", "", "", "", "Fluency & Workplace English"]);
  trackerRows.push(["Week 4 Avg", "Days 22–30", { f: 'COUNTIF(C26:C34,"Completed")&" / 9"' }, { f: "SUM(D26:D34)" }, { f: "IFERROR(ROUND(AVERAGE(E26:E34),1),0)" }, "", "", "", "", "Visa, University & Accounting Mastery"]);

  const wsTracker = XLSX.utils.aoa_to_sheet(trackerRows);
  setColWidths(wsTracker, [12, 12, 22, 20, 20, 16, 18, 22, 28, 48]);
  XLSX.utils.book_append_sheet(wb, wsTracker, "Progress Tracker");

  // =========================================================================
  // 17. MISTAKE CORRECTION LOG
  // =========================================================================
  const mistakeRows: any[][] = [
    ["PERSONAL MISTAKE CORRECTION & SPACED-REPETITION LOG"],
    ["Every time you make a grammar, pronunciation, vocabulary, or interview mistake, write the exact sentence you said in Column E and the corrected natural sentence in Column F."],
    [],
    [
      "Entry #",
      "Date Logged",
      "Day #",
      "Skill Category",
      "What I Said / Wrote (Original Mistake)",
      "Corrected Natural English Sentence",
      "Grammar / Pronunciation Rule Explanation",
      "Next Review Date",
      "Mastered & Resolved?",
    ],
  ];

  mistakes.forEach((m, idx) => {
    mistakeRows.push([
      idx + 1,
      m.date,
      `Day ${m.dayNumber}`,
      m.category,
      m.originalSentence,
      m.correctedSentence,
      m.explanation,
      m.reviewDate,
      m.resolved ? "Yes — Mastered" : "Needs Review",
    ]);
  });

  const wsMistakes = XLSX.utils.aoa_to_sheet(mistakeRows);
  setColWidths(wsMistakes, [10, 14, 10, 22, 48, 52, 54, 16, 18]);
  XLSX.utils.book_append_sheet(wb, wsMistakes, "Mistake Correction Log");

  // =========================================================================
  // 18. CERTIFICATE AND FINAL RESULTS
  // =========================================================================
  const certRows: any[][] = [
    ["===================================================================================================="],
    ["                  CERTIFICATE OF COMPLETION & OFFICIAL FLUENCY TRANSCRIPT                           "],
    ["          FLUENTPATH AI — 30-DAY ENGLISH FLUENCY, VISA & ACCOUNTING INTERVIEW ACADEMY               "],
    ["===================================================================================================="],
    [],
    ["This is to certify that (Edit Name in Cell B6):", profile.name || "Bilal Ahmed", "<-- Type your name in Cell B6 (or Dashboard B5) to update Certificate"],
    ["Target University & Degree (Edit in Cell B7):", `${profile.targetUniversity || "University of Texas at Dallas"} — ${profile.targetMajor || "MS in Accounting & Analytics"}`, "<-- Editable University & Degree Title"],
    ["Certificate Statement:", { f: '"This certifies that "&B6&" has successfully completed the 30-Day Intensive English Fluency, US Student Visa, University Admission, and Accounting Interview Curriculum ("&B7&")."' }],
    [],
    ["OFFICIAL PERFORMANCE TRANSCRIPT (LINKED VIA LIVE EXCEL FORMULAS)", "VALUE / SCORE", "BENCHMARK / STATUS"],
    ["1. Total Course Days Completed (out of 30):", { f: 'COUNTIF(\'Progress Tracker\'!C5:C34,"Completed")' }, { f: 'IF(B11>=25,"Qualified for Graduation","Complete at least 25 days")' }],
    ["2. Total Active Study Time Logged (Minutes):", { f: "SUM('Progress Tracker'!D5:D34)" }, "Target: 2,700 Mins (45 Hours)"],
    ["3. 30-Day Daily Quiz Average (%):", { f: "IFERROR(ROUND(AVERAGE('Progress Tracker'!E5:E34),1),0)" }, { f: 'IF(B13>=75,"Strong Daily Mastery","Review weak daily quizzes")' }],
    ["4. Final Comprehensive Exam Score (out of 100):", { f: "'Final English Exam'!C13" }, { f: "'Final English Exam'!F13" }],
    ["5. Combined Course Weighted Score (%):", { f: "ROUND((B13*0.4)+(B14*0.6),1)" }, "40% Daily Quizzes + 60% Final Exam"],
    ["6. Estimated CEFR & IELTS/DET Equivalency:", { f: 'IF(B15>=85,"CEFR C1 (IELTS 7.5–8.0 / DET 135–145)",IF(B15>=75,"CEFR B2+ (IELTS 6.5–7.0 / DET 120–130)",IF(B15>=65,"CEFR B1/B2 (IELTS 6.0 / DET 105–115)","CEFR A2/B1 (Foundation Building)")))' }, "International Proficiency Alignment"],
    [],
    ["PERSONALIZED 90-DAY NEXT-STEP STUDY PLAN"],
    ["Score Tier", "Recommended Daily Routine (25 Minutes/Day) for the Next 90 Days"],
    ["85% – 100% (Advanced / Distinction)", "10 mins timed random-question mock interviews (Sheet 9, 10, 11) + 10 mins shadowing financial podcasts (WSJ/FT) + 5 mins ERP/accounting case summaries."],
    ["70% – 84% (Upper-Intermediate / Merit)", "10 mins revising Week 3 & Week 4 connectors and conditionals + 10 mins recording 90-sec impromptu speaking topics + 5 mins reviewing Mistake Correction Log."],
    ["Below 70% (Foundation Review)", "Repeat your 10 lowest-scoring grammar days from Weeks 1 & 2, speak all 10 daily sentences aloud 3 times, and retake the daily quizzes until scoring 80%+."],
    [],
    ["Date of Issue:", new Date().toISOString().split("T")[0], "Verification Code:", "FPAI-30DAY-2026-VERIFIED"],
  ];

  const wsCert = XLSX.utils.aoa_to_sheet(certRows);
  setColWidths(wsCert, [46, 52, 48, 28]);
  XLSX.utils.book_append_sheet(wb, wsCert, "Certificate and Final Results");

  // Trigger download in browser
  XLSX.writeFile(wb, "Complete_30_Day_English_Fluency_Visa_Accounting_Course.xlsx");
}
