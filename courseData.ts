import { DayLesson, QuizQuestion } from "../types/course";
import { expandSeedToDayLesson } from "./curriculumBuilder";
import { WEEK1_SEEDS } from "./week1Seeds";
import { WEEK2_SEEDS } from "./week2SeedsPartA";
import { WEEK2_SEEDS_PART_B } from "./week2SeedsPartB";
import { WEEK3_SEEDS_PART_A } from "./week3SeedsPartA";
import { WEEK3_SEEDS_PART_B } from "./week3SeedsPartB";
import { WEEK4_SEEDS_PART_A } from "./week4SeedsPartA";
import { WEEK4_SEEDS_PART_B } from "./week4SeedsPartB";
import { WEEK4_SEEDS_PART_C } from "./week4SeedsPartC";

const ALL_SEEDS = [
  ...WEEK1_SEEDS,
  ...WEEK2_SEEDS,
  ...WEEK2_SEEDS_PART_B,
  ...WEEK3_SEEDS_PART_A,
  ...WEEK3_SEEDS_PART_B,
  ...WEEK4_SEEDS_PART_A,
  ...WEEK4_SEEDS_PART_B,
  ...WEEK4_SEEDS_PART_C,
].sort((a, b) => a.day - b.day);

export const ALL_30_DAYS: DayLesson[] = ALL_SEEDS.map(expandSeedToDayLesson);

export interface ConversationScenario {
  id: number;
  title: string;
  setting: string;
  keyPhrases: string[];
  dialogue: { speaker: string; english: string; romanUrdu: string }[];
  culturalTip: string;
}

export const EVERYDAY_CONVERSATION_SCENARIOS: ConversationScenario[] = [
  {
    id: 1,
    title: "At the International Airport & US Port of Entry (CBP Officer)",
    setting: "Arriving at a US airport on an F-1 Student Visa",
    keyPhrases: [
      "Here are my passport, Form I-20, and SEVIS fee receipt.",
      "I am arriving to begin my Master's in Accounting at UT Dallas.",
      "I will be staying at the university on-campus housing.",
    ],
    dialogue: [
      { speaker: "CBP Officer", english: "Good afternoon. Passport and I-20, please. What is the purpose of your trip?", romanUrdu: "Good afternoon. Passport aur I-20 dikhayein. Aap ke safar ka maqsad kya hai?" },
      { speaker: "Student", english: "Good afternoon, Officer. Here are my passport and signed I-20. I am arriving to start my Master's degree in Accounting at the University of Texas at Dallas.", romanUrdu: "Good afternoon, Officer. Yeh mera passport aur signed I-20 hai. Main UT Dallas mein MS Accounting shuru karne aaya hoon." },
      { speaker: "CBP Officer", english: "Are you carrying more than $10,000 in cash or any restricted food items?", romanUrdu: "Kya aap ke paas $10,000 se zyada cash ya koi mamnoo khane ki cheez hai?" },
      { speaker: "Student", english: "No, Officer. I am carrying $1,800 in cash and my international debit card, and I have declared all packaged spices on my customs form.", romanUrdu: "Nahi Officer. Mere paas $1,800 cash aur debit card hai, aur maine tamam band masalay customs form par declare kiye hain." },
    ],
    culturalTip: "Keep your I-20 and financial documents in your carry-on bag (never in checked luggage) and answer CBP officers briefly and politely.",
  },
  {
    id: 2,
    title: "Opening a US Student Bank Account",
    setting: "Visiting a local branch of Chase or Bank of America near campus",
    keyPhrases: [
      "I would like to open a student checking and savings account.",
      "Does this account have a monthly maintenance fee waiver for students?",
      "Could you help me set up wire transfers for international tuition payments?",
    ],
    dialogue: [
      { speaker: "Banker", english: "Welcome! How can I help you today?", romanUrdu: "Khush aamdeed! Aaj main aap ki kya madad kar sakta hoon?" },
      { speaker: "Student", english: "Hi! I'm a new international graduate student, and I'd like to open a checking account with no monthly maintenance fee.", romanUrdu: "Hi! Main naya international graduate student hoon aur baghair mahana fee ke checking account kholna chahta hoon." },
      { speaker: "Banker", english: "Certainly. Do you have your passport, I-20, and proof of your campus address?", romanUrdu: "Bilkul. Kya aap ke paas passport, I-20 aur campus address ka saboot hai?" },
      { speaker: "Student", english: "Yes, I have all three right here. Could you also provide the SWIFT code so my father can wire my living expenses?", romanUrdu: "Ji, teeno cheezein mere paas hain. Kya aap SWIFT code bhi de sakte hain taake mere walid kharcha bhej sakein?" },
    ],
    culturalTip: "In the US, a 'checking account' is used for daily debit card spending and bill payments, while a 'savings account' holds emergency funds.",
  },
  {
    id: 3,
    title: "Meeting Your University Academic Advisor",
    setting: "First-semester course registration office hour",
    keyPhrases: [
      "I scheduled an appointment to review my first-semester course load.",
      "Which prerequisites do I need before taking Advanced Audit Analytics?",
      "To maintain my F-1 status, I need at least nine graduate credit hours.",
    ],
    dialogue: [
      { speaker: "Advisor", english: "Come on in! Have you looked at the Fall course catalog yet?", romanUrdu: "Andar aa jayein! Kya aap ne Fall course catalog dekh liya hai?" },
      { speaker: "Student", english: "Yes, Professor. I selected Corporate Reporting, ERP Systems, and Financial Modeling for a total of nine credit hours.", romanUrdu: "Ji Professor. Maine 9 credit hours ke liye Corporate Reporting, ERP Systems aur Financial Modeling chune hain." },
      { speaker: "Advisor", english: "That's a well-balanced schedule. Make sure you complete the SQL lab orientation next Tuesday.", romanUrdu: "Yeh aik mutawazin schedule hai. Yaqeen karein ke aap agle Mangal ko SQL lab orientation mukammal kar lein." },
    ],
    culturalTip: "Address professors as 'Professor [Last Name]' or 'Dr. [Last Name]' unless they explicitly invite you to use their first name.",
  },
  {
    id: 4,
    title: "First Day at an Accounting Office / Internship",
    setting: "Introducing yourself to the Finance Controller and team",
    keyPhrases: [
      "I'm excited to join the General Ledger team.",
      "Could you walk me through our standard chart of accounts?",
      "Who should I contact for ERP read-only access?",
    ],
    dialogue: [
      { speaker: "Controller", english: "Welcome aboard! We're glad to have you on the accounting team.", romanUrdu: "Khush aamdeed! Humein khushi hai ke aap hamari accounting team mein shamil huay." },
      { speaker: "New Hire", english: "Thank you! I'm eager to get started. Could you let me know which reconciliations you'd like me to prioritize this week?", romanUrdu: "Shukriya! Main shuru karne ke liye pur-josh hoon. Kya aap bata sakte hain ke is hafte main kin reconciliations ko tarjeeh doon?" },
      { speaker: "Controller", english: "Let's start with the operating bank account and the aged payables report.", romanUrdu: "Chalein operating bank account aur aged payables report se shuru karte hain." },
    ],
    culturalTip: "Taking written notes during your onboarding week shows professionalism and prevents asking the same procedural question twice.",
  },
  {
    id: 5,
    title: "Calling a Vendor About an Invoice Discrepancy",
    setting: "Accounts Payable phone call to resolve a billing overcharge",
    keyPhrases: [
      "I'm calling regarding Invoice #4092 dated October 3rd.",
      "There appears to be a $450 discrepancy between the purchase order and the invoice.",
      "Could you issue a revised invoice or a credit memo today?",
    ],
    dialogue: [
      { speaker: "Accountant", english: "Good morning, this is Bilal from Apex Finance. I'm calling regarding Invoice #4092.", romanUrdu: "Good morning, main Apex Finance se Bilal bol raha hoon. Main Invoice #4092 ke silsile mein call kar raha hoon." },
      { speaker: "Vendor", english: "Let me pull that up. What seems to be the issue?", romanUrdu: "Main abhi nikalta hoon. Kya masla nazar aa raha hai?" },
      { speaker: "Accountant", english: "Our Purchase Order #881 approved 50 units at $20 each, but the invoice billed us at $29 per unit. Could you please send a corrected invoice so we can release payment on Friday?", romanUrdu: "Hamare PO #881 mein $20 fi unit ke hisab se 50 units منظور thay, lekin invoice mein $29 lagaya gaya hai. Kya aap corrected invoice bhej sakte hain taake hum Jummah ko payment jari kar sakein?" },
    ],
    culturalTip: "Always state the exact invoice number, PO number, and dollar difference calmly—blame the document ('the invoice billed us'), not the person.",
  },
  {
    id: 6,
    title: "Presenting Financial Variances in a Weekly Team Meeting",
    setting: "Conference room or Zoom meeting with department managers",
    keyPhrases: [
      "Looking at Q3 operating expenses, we are 4% under budget overall.",
      "The primary driver of the logistics variance was higher freight volume.",
      "I recommend locking our vendor rates before next quarter.",
    ],
    dialogue: [
      { speaker: "Finance Manager", english: "Can you give us a quick update on October's marketing spend?", romanUrdu: "Kya aap humein October ke marketing kharchay par mukhtasir update de sakte hain?" },
      { speaker: "Analyst", english: "Certainly. October marketing spend totaled $42,000 against a budget of $40,000. That $2,000 unfavourable variance was driven by an early trade-show deposit, which will normalize in November.", romanUrdu: "Bilkul. October ka marketing kharcha $40,000 budget ke muqable mein $42,000 raha. Yeh $2,000 ka farq trade-show ki advance payment ki wajah se aaya jo November mein barabar ho jayega." },
    ],
    culturalTip: "Executives want three things in a variance update: the number, the root cause ('driven by...'), and whether action is needed.",
  },
  {
    id: 7,
    title: "Doctor's Clinic / University Health Center Visit",
    setting: "Checking in at the campus health clinic with student insurance",
    keyPhrases: [
      "I have a 10:30 appointment with Dr. Miller.",
      "Here is my university health insurance card.",
      "I've had a sore throat and mild fever for two days.",
    ],
    dialogue: [
      { speaker: "Receptionist", english: "Hi there. Do you have an appointment today?", romanUrdu: "Assalam-o-Alaikum / Hi. Kya aaj aap ki appointment hai?" },
      { speaker: "Student", english: "Yes, I have a 10:30 appointment. I've been experiencing a persistent cough and mild fever since Tuesday.", romanUrdu: "Ji, meri 10:30 ki appointment hai. Mujhe Mangal se musalsal khansi aur halka bukhar hai." },
    ],
    culturalTip: "Use Present Perfect Continuous ('I have been experiencing...') to describe symptoms that started in the past and continue now.",
  },
  {
    id: 8,
    title: "Renting an Apartment & Discussing Lease Terms",
    setting: "Speaking with a property manager near the university",
    keyPhrases: [
      "Are utilities such as water and internet included in the monthly rent?",
      "How much is the refundable security deposit?",
      "Is the apartment within walking distance of the campus shuttle stop?",
    ],
    dialogue: [
      { speaker: "Leasing Agent", english: "This two-bedroom unit is $1,350 a month and available starting August 15th.", romanUrdu: "Yeh 2-bedroom flat $1,350 mahana ka hai aur 15 August se dastiyab hai." },
      { speaker: "Student", english: "That fits our budget. Are water and high-speed internet included in the rent, and what is the security deposit?", romanUrdu: "Yeh hamare budget ke mutabiq hai. Kya pani aur internet kiraye mein shamil hain, aur security deposit kitna hai?" },
    ],
    culturalTip: "Always read the lease notice period (usually 60 days) before signing any US apartment contract.",
  },
];

export interface IeltsDuolingoTask {
  id: string;
  examType: "IELTS Speaking" | "IELTS Writing" | "Duolingo English Test";
  section: string;
  disclaimerNote: string;
  prompt: string;
  timeLimit: string;
  targetScoreBand: string;
  strategyTips: string[];
  modelAnswer: string;
  keyVocabulary: string[];
}

export const IELTS_DUOLINGO_PRACTICE: IeltsDuolingoTask[] = [
  {
    id: "ielts-sp-1",
    examType: "IELTS Speaking",
    section: "Part 1: Introduction & Familiar Topics (Work, Studies & Hometown)",
    disclaimerNote: "Original practice question created for FluentPath AI (modeled on official IELTS Part 1 format).",
    prompt: "Do you currently work or are you a student? What do you enjoy most about your field of study or work?",
    timeLimit: "30–45 seconds",
    targetScoreBand: "Band 7.5+",
    strategyTips: [
      "Never give a one-word answer; use the 3-step formula: Direct Answer + Specific Detail + Personal Feeling.",
      "Paraphrase the examiner's words instead of repeating them mechanically.",
    ],
    modelAnswer:
      "I have been working as a General Ledger Accountant at a manufacturing firm in Lahore for the past two years, after completing my Bachelor's in Commerce. What I find most rewarding about my role is investigating financial discrepancies during the month-end close—it feels like solving a complex puzzle that directly helps management make informed decisions.",
    keyVocabulary: ["Rewarding", "Discrepancies", "Month-end close", "Informed decisions"],
  },
  {
    id: "ielts-sp-2",
    examType: "IELTS Speaking",
    section: "Part 2: Individual Long Turn (2-Minute Cue Card)",
    disclaimerNote: "Original practice cue card created for FluentPath AI (modeled on official IELTS Part 2 format).",
    prompt:
      "Describe a challenging academic project or workplace problem you solved successfully. You should say: (1) what the challenge was, (2) why it was difficult, (3) what steps you took to solve it, and (4) how you felt when it was resolved.",
    timeLimit: "1 minute prep / 2 minutes speaking",
    targetScoreBand: "Band 7.5+",
    strategyTips: [
      "Use your 1-minute prep to write 6–8 keyword triggers, not full sentences.",
      "Use chronological signposting: 'Initially...', 'The main bottleneck was...', 'To address this...', 'Ultimately...'",
    ],
    modelAnswer:
      "I'd like to talk about a challenging bank reconciliation backlog I resolved during my first year as an audit associate. When I joined the project, one of our client's multi-currency accounts had not been properly reconciled for four months, resulting in a $14,000 unexplained variance. It was particularly difficult because over two thousand vendor transactions had been entered manually with inconsistent reference codes. To tackle this, I exported the raw ERP ledger into Excel, standardized the transaction IDs using text functions, and built a PivotTable to match bank clearings against sub-ledger entries. Within forty-eight hours, I identified three duplicate wire transfers and an unrecorded foreign-exchange fee that accounted for the entire difference. Resolving that backlog ahead of the external audit deadline gave me immense confidence in my analytical skills.",
    keyVocabulary: ["Backlog", "Unexplained variance", "Inconsistent", "Standardized", "Immense confidence"],
  },
  {
    id: "ielts-sp-3",
    examType: "IELTS Speaking",
    section: "Part 3: Two-Way Abstract Discussion (Technology & Global Business)",
    disclaimerNote: "Original practice discussion prompt created for FluentPath AI (modeled on official IELTS Part 3 format).",
    prompt: "How has automation changed the skills that universities should teach business and finance students today?",
    timeLimit: "45–60 seconds",
    targetScoreBand: "Band 8.0",
    strategyTips: [
      "Speak about general trends in society rather than just your personal life.",
      "Use concession and contrast ('While traditional bookkeeping remains foundational, modern curricula must prioritize...').",
    ],
    modelAnswer:
      "Automation has fundamentally shifted the role of finance professionals from data entry to strategic interpretation. While foundational accounting principles like accrual compliance remain essential, universities can no longer rely solely on textbook calculations. Instead, modern curricula must integrate SQL, ERP data analytics, and ethical governance so graduates can audit automated algorithms and advise executives on forward-looking risks.",
    keyVocabulary: ["Fundamentally shifted", "Strategic interpretation", "Foundational", "Ethical governance"],
  },
  {
    id: "ielts-wr-2",
    examType: "IELTS Writing",
    section: "Academic Writing Task 2: Opinion Essay (250+ Words)",
    disclaimerNote: "Original practice essay prompt created for FluentPath AI (modeled on official IELTS Writing Task 2 format).",
    prompt:
      "Some people believe that university education should focus strictly on practical job skills, while others argue that theoretical knowledge is equally important. Discuss both views and give your own opinion.",
    timeLimit: "40 minutes",
    targetScoreBand: "Band 7.5+",
    strategyTips: [
      "Follow a 4-paragraph structure: Introduction (Paraphrase + Thesis), Body 1 (Practical skills), Body 2 (Theoretical foundation), Conclusion.",
      "Avoid informal contractions ('don't', 'can't') in academic writing.",
    ],
    modelAnswer:
      "In an increasingly competitive global economy, educators frequently debate whether higher education should prioritize immediate vocational training or deep theoretical foundations. In my view, while hands-on technical proficiency is vital for initial employability, rigorous theoretical understanding is indispensable for long-term leadership.\n\nOn the one hand, equipping graduates with practical workplace tools accelerates their transition into industry. In fields such as accounting and financial analytics, employers expect entry-level hires to navigate ERP software, construct Excel models, and execute audit testing from day one. Without applied laboratory coursework, graduates often struggle to bridge the gap between classroom exams and corporate deadlines.\n\nOn the other hand, software platforms evolve rapidly, whereas underlying principles endure. An accountant who only memorizes which button to click in a software package cannot evaluate complex ethical dilemmas, interpret new international tax treaties, or design internal controls during a corporate merger. Theoretical frameworks cultivate critical thinking and adaptability.\n\nIn conclusion, practical training and academic theory are complementary rather than mutually exclusive. Universities should therefore integrate applied enterprise laboratories within a strong conceptual curriculum.",
    keyVocabulary: ["Vocational", "Indispensable", "Employability", "Complementary", "Mutually exclusive"],
  },
  {
    id: "det-1",
    examType: "Duolingo English Test",
    section: "Speak About the Photo (90 Seconds)",
    disclaimerNote: "Original practice task created for FluentPath AI (modeled on the Duolingo English Test format).",
    prompt:
      "Scenario Description: An image showing a diverse team of four financial analysts in a modern glass-walled conference room pointing at a laptop spreadsheet and a large wall monitor displaying quarterly revenue bar charts.",
    timeLimit: "20 seconds prep / 90 seconds speaking",
    targetScoreBand: "DET 130–145",
    strategyTips: [
      "Go beyond listing objects: (1) General overview, (2) Foreground action & expressions, (3) Background details, (4) Speculation ('They appear to be...', 'It is likely that...').",
    ],
    modelAnswer:
      "This photograph captures a collaborative business meeting taking place inside a bright, modern corporate conference room. In the foreground, four professionals wearing smart business-casual attire are gathered around a wooden table. A woman in a navy blazer is pointing at a laptop spreadsheet while explaining a calculation to her colleagues, who are listening attentively. In the background, a large digital screen displays colourful bar charts and upward-trending financial metrics, suggesting that the team is reviewing quarterly revenue performance or preparing an audit presentation. The atmosphere looks focused, engaged, and productive.",
    keyVocabulary: ["Collaborative", "Foreground", "Attentively", "Upward-trending", "Atmosphere"],
  },
  {
    id: "det-2",
    examType: "Duolingo English Test",
    section: "Interactive Writing (5-Minute Prompt + 3-Minute Follow-Up)",
    disclaimerNote: "Original practice task created for FluentPath AI (modeled on the Duolingo English Test format).",
    prompt:
      "Step 1 (5 mins): Write about the advantages of studying abroad for a graduate degree. Step 2 (3 mins Follow-Up): What challenges might international students face during their first semester, and how can they overcome them?",
    timeLimit: "8 minutes total",
    targetScoreBand: "DET 130–145",
    strategyTips: [
      "In Step 1, state 2 clear advantages with concrete examples.",
      "In Step 2, directly address the follow-up prompt using transition markers ('Regarding first-semester challenges...', 'To mitigate this...').",
    ],
    modelAnswer:
      "Step 1 Response: Pursuing a graduate degree abroad offers transformative academic and professional advantages. First, students gain access to specialized research laboratories and enterprise software—such as SAP and forensic analytics suites—that may not be widely available in their home countries. Second, collaborating in multicultural project teams sharpens cross-cultural communication and global business awareness.\n\nStep 2 Follow-Up Response: Regarding first-semester challenges, international students often experience academic culture shock, fast-paced seminar discussions, and strict time-management demands. To overcome these hurdles, students should proactively attend professors' office hours, join campus peer-study groups, and maintain a structured daily schedule from the very first week.",
    keyVocabulary: ["Transformative", "Cross-cultural", "Culture shock", "Proactively", "Mitigate"],
  },
];

export interface WeeklyAssessmentData {
  week: number;
  title: string;
  focusTopics: string;
  passingScorePercent: number;
  speakingPrompt: string;
  writingPrompt: string;
  questions: QuizQuestion[];
}

export const WEEKLY_ASSESSMENTS: WeeklyAssessmentData[] = [
  {
    week: 1,
    title: "Week 1 Formal Assessment: Beginner Foundations (Days 1–7)",
    focusTopics: "Be/Have verbs, Present Simple, Present Continuous, Past Simple, Future (will/going to), and Questions/Negatives",
    passingScorePercent: 75,
    speakingPrompt: "Record a 90-second talk introducing yourself, your daily routine, a project you completed last month, and your study plans for next year.",
    writingPrompt: "Write an 80-word email to a university coordinator introducing your academic background and asking two questions about the program.",
    questions: ALL_30_DAYS.slice(0, 7).flatMap((d) => d.dailyQuiz.slice(0, 2)).slice(0, 10),
  },
  {
    week: 2,
    title: "Week 2 Formal Assessment: Conversation & Grammar Building (Days 8–14)",
    focusTopics: "Present Perfect (have/has), Modals (can/could/should/must), WH Follow-Ups, Prepositions/Articles, and Connectors (although/therefore)",
    passingScorePercent: 75,
    speakingPrompt: "Record a 90-second response explaining your professional experience using Present Perfect, giving advice to a junior student, and comparing two universities.",
    writingPrompt: "Write a 100-word paragraph explaining why you chose your target major using 'because', 'although', 'furthermore', and 'consequently'.",
    questions: ALL_30_DAYS.slice(7, 14).flatMap((d) => d.dailyQuiz.slice(0, 2)).slice(0, 10),
  },
  {
    week: 3,
    title: "Week 3 Formal Assessment: Fluency, Pronunciation & Workplace English (Days 15–21)",
    focusTopics: "Thinking in English, Word/Sentence Stress, Connected Speech, STAR Storytelling, Expressing Opinions, Phone Etiquette & Workplace Emails",
    passingScorePercent: 80,
    speakingPrompt: "Tell a 2-minute STAR story about a time you solved a difficult problem or met a tight deadline at work or university.",
    writingPrompt: "Write a formal 100-word business email to a Finance Controller summarizing a monthly variance and proposing a solution.",
    questions: ALL_30_DAYS.slice(14, 21).flatMap((d) => d.dailyQuiz.slice(0, 2)).slice(0, 10),
  },
  {
    week: 4,
    title: "Week 4 Formal Assessment: Visa, University, Accounting & Exam Mastery (Days 22–30)",
    focusTopics: "US F-1 Visa Interview, University Admission Interview, Accounting & Excel Technical Interview, IELTS/Duolingo Tasks, and Error Correction",
    passingScorePercent: 80,
    speakingPrompt: "Deliver a 2-minute simulated interview answer covering 'Why this US university?', 'How will you fund your studies?', and 'Walk me through your month-end close process.'",
    writingPrompt: "Write a 120-word Statement of Purpose summary connecting your past degree, your US Master's program, and your home-country career plan.",
    questions: ALL_30_DAYS.slice(21, 30).flatMap((d) => d.dailyQuiz.slice(0, 2)).slice(0, 10),
  },
];

export interface FinalExamData {
  totalMarks: 100;
  sections: {
    grammar: { title: string; maxMarks: 20; questions: QuizQuestion[] };
    vocabulary: { title: string; maxMarks: 10; questions: QuizQuestion[] };
    reading: {
      title: string;
      maxMarks: 10;
      passageTitle: string;
      passage: string;
      questions: QuizQuestion[];
    };
    listening: {
      title: string;
      maxMarks: 10;
      audioTitle: string;
      audioScript: string;
      questions: QuizQuestion[];
    };
    writing: {
      title: string;
      maxMarks: 15;
      prompt: string;
      rubric: string[];
      modelAnswer: string;
    };
    speaking: {
      title: string;
      maxMarks: 20;
      prompt: string;
      rubric: string[];
      modelAnswer: string;
    };
    interview: {
      title: string;
      maxMarks: 15;
      questions: { role: string; q: string; modelAnswer: string }[];
      rubric: string[];
    };
  };
}

export const FINAL_ENGLISH_EXAM: FinalExamData = {
  totalMarks: 100,
  sections: {
    grammar: {
      title: "Section A: Comprehensive Grammar (20 Marks — 10 Questions × 2 Marks)",
      maxMarks: 20,
      questions: [
        {
          id: "fe-g1",
          type: "mcq",
          category: "Grammar",
          difficulty: "Beginner",
          question: "My father ___ a registered export business in Sialkot since 2010.",
          options: ["is owning", "owns", "has owned", "owned"],
          correctAnswer: "has owned",
          explanation: "Use Present Perfect ('has owned') for a state that started in the past ('since 2010') and continues now; 'own' is a stative verb.",
          romanUrduExplanation: "'Since 2010' ke sath Present Perfect ('has owned') aata hai.",
        },
        {
          id: "fe-g2",
          type: "mcq",
          category: "Grammar",
          difficulty: "Intermediate",
          question: "Yesterday, our audit team ___ a $3,500 discrepancy in the Accounts Payable sub-ledger.",
          options: ["discover", "discovered", "has discovered", "was discover"],
          correctAnswer: "discovered",
          explanation: "With a finished past time marker ('Yesterday'), use Past Simple ('discovered').",
          romanUrduExplanation: "'Yesterday' ke sath Past Simple (2nd form 'discovered') lagti hai.",
        },
        {
          id: "fe-g3",
          type: "mcq",
          category: "Grammar",
          difficulty: "Intermediate",
          question: "___ the curriculum is rigorous, my two years of audit experience have prepared me well.",
          options: ["Despite", "Although", "However", "Because"],
          correctAnswer: "Although",
          explanation: "'Although' is followed by a full Subject + Verb clause ('the curriculum is rigorous').",
          romanUrduExplanation: "Poore clause (Subject + Verb) se pehle 'Although' aata hai.",
        },
        {
          id: "fe-g4",
          type: "mcq",
          category: "Grammar",
          difficulty: "Intermediate",
          question: "Could you please clarify when ___ be released?",
          options: ["will the I-20", "the I-20 will", "does the I-20", "is the I-20"],
          correctAnswer: "the I-20 will",
          explanation: "Indirect/embedded questions use statement word order (Subject + Auxiliary: 'the I-20 will').",
          romanUrduExplanation: "Indirect question mein Subject pehle aur 'will' baad mein aata hai.",
        },
        {
          id: "fe-g5",
          type: "mcq",
          category: "Grammar",
          difficulty: "Intermediate",
          question: "One of the main reasons I chose this university ___ its STEM-designated ERP lab.",
          options: ["are", "is", "were", "have"],
          correctAnswer: "is",
          explanation: "The subject head is 'One' (singular), so the verb must be singular ('is').",
          romanUrduExplanation: "'One of the reasons' ka asal subject 'One' hai, is liye singular verb 'is' aayega.",
        },
        {
          id: "fe-g6",
          type: "mcq",
          category: "Grammar",
          difficulty: "Advanced",
          question: "During yesterday's board meeting, the CFO ___ the importance of strict three-way invoice matching.",
          options: ["emphasized on", "emphasized about", "emphasized", "was emphasize"],
          correctAnswer: "emphasized",
          explanation: "'Emphasize' is a transitive verb and does not take 'on' or 'about'.",
          romanUrduExplanation: "'Emphasize' ke baad 'on' ya 'about' nahi lagta.",
        },
        {
          id: "fe-g7",
          type: "mcq",
          category: "Grammar",
          difficulty: "Advanced",
          question: "I look forward to ___ my research skills to the university's accounting department.",
          options: ["contribute", "contributing", "contributed", "be contribute"],
          correctAnswer: "contributing",
          explanation: "In 'look forward to', 'to' is a preposition and must be followed by a gerund (Verb-ing).",
          romanUrduExplanation: "'Look forward to' ke baad hamesha Verb-ing ('contributing') aata hai.",
        },
        {
          id: "fe-g8",
          type: "mcq",
          category: "Grammar",
          difficulty: "Advanced",
          question: "If I ___ noticed the duplicate vendor invoice earlier, I would have placed the payment on hold.",
          options: ["have", "had", "would have", "did"],
          correctAnswer: "had",
          explanation: "Third Conditional 'if' clause uses Past Perfect ('If I had noticed...').",
          romanUrduExplanation: "Third Conditional ke 'if' hisse mein 'had + 3rd form' aati hai.",
        },
        {
          id: "fe-g9",
          type: "mcq",
          category: "Grammar",
          difficulty: "Advanced",
          question: "Not only ___ the monthly close ahead of schedule, but we also eliminated manual entry errors.",
          options: ["we completed", "did we complete", "completed we", "we did complete"],
          correctAnswer: "did we complete",
          explanation: "Starting a sentence with 'Not only' requires auxiliary inversion ('did we complete').",
          romanUrduExplanation: "Jumla 'Not only' se shuru ho to 'did we complete' inversion lagta hai.",
        },
        {
          id: "fe-g10",
          type: "mcq",
          category: "Grammar",
          difficulty: "Advanced",
          question: "Neither the bank statement nor the sub-ledger schedules ___ any unrecorded liabilities.",
          options: ["shows", "show", "is showing", "has shown"],
          correctAnswer: "show",
          explanation: "With 'Neither...nor', the verb agrees with the closer subject ('schedules' -> plural 'show').",
          romanUrduExplanation: "'Neither...nor' mein verb qareebi plural subject ('schedules') ke mutabiq 'show' aayega.",
        },
      ],
    },
    vocabulary: {
      title: "Section B: Academic, Financial & Interview Vocabulary (10 Marks — 5 Questions × 2 Marks)",
      maxMarks: 10,
      questions: [
        {
          id: "fe-v1",
          type: "mcq",
          category: "Vocabulary",
          difficulty: "Intermediate",
          question: "What does it mean to 'reconcile' two financial accounts?",
          options: [
            "To close both bank accounts permanently",
            "To compare and ensure that two sets of financial records are in agreement",
            "To estimate next year's marketing budget",
            "To delay vendor payments",
          ],
          correctAnswer: "To compare and ensure that two sets of financial records are in agreement",
          explanation: "Reconciliation ensures the general ledger matches external statements (such as bank statements).",
          romanUrduExplanation: "Reconcile ka matlab do hisab kitab ke records ko mila kar barabar karna hai.",
        },
        {
          id: "fe-v2",
          type: "mcq",
          category: "Vocabulary",
          difficulty: "Intermediate",
          question: "Which term refers to cash or savings that can be accessed immediately without selling real estate?",
          options: ["Fixed assets", "Goodwill", "Liquid funds / Liquid assets", "Deferred tax"],
          correctAnswer: "Liquid funds / Liquid assets",
          explanation: "Visa officers require liquid funds (bank cash/savings) to cover first-year I-20 expenses.",
          romanUrduExplanation: "Fori istemal ke qabil bank balance ko Liquid funds kehte hain.",
        },
        {
          id: "fe-v3",
          type: "mcq",
          category: "Vocabulary",
          difficulty: "Advanced",
          question: "In accounting, how do you classify cash received from a client today for a service you will deliver next quarter?",
          options: ["Accrued revenue (Asset)", "Deferred / Unearned revenue (Liability)", "Prepaid expense (Asset)", "Retained earnings"],
          correctAnswer: "Deferred / Unearned revenue (Liability)",
          explanation: "Cash received before delivering the service is a liability called Deferred (or Unearned) Revenue.",
          romanUrduExplanation: "Kaam karne se pehle milne wali peshgi रकम Deferred Revenue (Liability) hoti hai.",
        },
        {
          id: "fe-v4",
          type: "mcq",
          category: "Vocabulary",
          difficulty: "Advanced",
          question: "If your tax returns 'corroborate' your sponsor's bank statement, what do they do?",
          options: [
            "Contradict the bank statement",
            "Confirm and support the bank statement with official evidence",
            "Replace the bank statement",
            "Cancel the bank statement",
          ],
          correctAnswer: "Confirm and support the bank statement with official evidence",
          explanation: "To corroborate means to confirm or give support to a statement or finding.",
          romanUrduExplanation: "Corroborate ka matlab saboot ke sath tasdeeq karna hai.",
        },
        {
          id: "fe-v5",
          type: "mcq",
          category: "Vocabulary",
          difficulty: "Advanced",
          question: "What does 'career trajectory' mean in a visa or university interview?",
          options: [
            "Your childhood hobbies",
            "The structured path and upward progression of your professional life",
            "Your flight ticket itinerary",
            "Your university dormitory address",
          ],
          correctAnswer: "The structured path and upward progression of your professional life",
          explanation: "Career trajectory refers to your long-term professional path and growth.",
          romanUrduExplanation: "Career trajectory ka matlab mustaqbil mein aap ke career ke agay barhne ka rasta hai.",
        },
      ],
    },
    reading: {
      title: "Section C: Academic & Financial Reading Comprehension (10 Marks — 5 Questions × 2 Marks)",
      maxMarks: 10,
      passageTitle: "Digital Transformation in Modern Corporate Accounting & Global Education",
      passage:
        "Over the past decade, the global accounting profession has undergone a profound structural transformation. Historically, junior accountants spent nearly seventy percent of their working hours manually keying vendor invoices, matching paper receipts, and formatting basic spreadsheets. Today, Enterprise Resource Planning (ERP) platforms and optical character recognition automate routine data capture. However, this shift has increased—rather than decreased—the demand for skilled financial professionals who can interpret complex variances, design internal controls, and communicate findings clearly in English to international stakeholders. Consequently, leading universities in the United States have redesigned their Master of Science in Accounting curricula to combine traditional GAAP and IFRS compliance with SQL database querying, forensic audit analytics, and executive communication. Graduates who return to emerging markets with both technical ERP mastery and fluent spoken English are uniquely positioned to lead multinational finance teams.",
      questions: [
        {
          id: "fe-r1",
          type: "mcq",
          category: "Reading",
          difficulty: "Intermediate",
          question: "According to the passage, how did junior accountants historically spend nearly 70% of their time?",
          options: [
            "Designing AI algorithms",
            "Manually keying invoices, matching paper receipts, and formatting spreadsheets",
            "Traveling to international conferences",
            "Teaching university seminars",
          ],
          correctAnswer: "Manually keying invoices, matching paper receipts, and formatting spreadsheets",
          explanation: "The passage states they spent nearly 70% of their hours on manual invoice entry and basic spreadsheets.",
          romanUrduExplanation: "Passage ke mutabiq woh 70% waqt manual invoice entry aur spreadsheets mein lagate thay.",
        },
        {
          id: "fe-r2",
          type: "mcq",
          category: "Reading",
          difficulty: "Intermediate",
          question: "How has ERP automation affected the demand for skilled financial professionals?",
          options: [
            "It has eliminated all accounting jobs",
            "It has increased demand for professionals who can interpret variances, design controls, and communicate clearly",
            "It has made English communication unnecessary",
            "It has replaced GAAP and IFRS rules",
          ],
          correctAnswer: "It has increased demand for professionals who can interpret variances, design controls, and communicate clearly",
          explanation: "Automation increased demand for analytical and communicative accountants.",
          romanUrduExplanation: "Is se variances samajhne aur behtar communication karne wale accountants ki mang barh gayi hai.",
        },
        {
          id: "fe-r3",
          type: "mcq",
          category: "Reading",
          difficulty: "Intermediate",
          question: "What have leading US universities added to their MS in Accounting curricula?",
          options: [
            "Only manual bookkeeping",
            "SQL database querying, forensic audit analytics, and executive communication alongside GAAP/IFRS",
            "Graphic design courses",
            "Mechanical engineering labs",
          ],
          correctAnswer: "SQL database querying, forensic audit analytics, and executive communication alongside GAAP/IFRS",
          explanation: "Universities combined GAAP/IFRS with SQL, forensic analytics, and executive communication.",
          romanUrduExplanation: "US universities ne GAAP/IFRS ke sath SQL, forensic analytics aur communication shamil kiye hain.",
        },
        {
          id: "fe-r4",
          type: "mcq",
          category: "Reading",
          difficulty: "Advanced",
          question: "What does the word 'profound' in the first sentence most nearly mean?",
          options: ["Superficial and minor", "Deep, significant, and far-reaching", "Temporary", "Accidental"],
          correctAnswer: "Deep, significant, and far-reaching",
          explanation: "'Profound' means deep and far-reaching.",
          romanUrduExplanation: "'Profound' ka matlab gehra aur bohot aham hai.",
        },
        {
          id: "fe-r5",
          type: "mcq",
          category: "Reading",
          difficulty: "Advanced",
          question: "Why are graduates who return to emerging markets uniquely positioned for leadership?",
          options: [
            "Because they combine technical ERP mastery with fluent spoken English",
            "Because they avoid using computers",
            "Because they only know local tax rules",
            "Because they never work in teams",
          ],
          correctAnswer: "Because they combine technical ERP mastery with fluent spoken English",
          explanation: "The final sentence highlights the combination of technical ERP mastery and fluent spoken English.",
          romanUrduExplanation: "Kyunkeh un ke paas ERP maharat aur fluent English dono hoti hain.",
        },
      ],
    },
    listening: {
      title: "Section D: Listening Comprehension (10 Marks — 5 Questions × 2 Marks)",
      maxMarks: 10,
      audioTitle: "Consular & Finance Briefing: Verifying Financial Readiness and Audit Controls",
      audioScript:
        "Good morning. In this briefing, we will review two real-world scenarios. First, for F-1 student visa applicants: remember that your Form I-20 lists your twelve-month estimated tuition and living expenses. If your I-20 total is thirty-six thousand dollars and you received an eight-thousand-dollar university scholarship, your sponsor must demonstrate at least twenty-eight thousand dollars in immediately accessible liquid bank funds for Year One, backed by six months of consistent bank statements and official tax returns. Second, for accounting candidates interviewing for our Senior General Ledger role: during our five-day month-end close, we require a strict three-way match on all vendor invoices exceeding five thousand dollars and weekly reconciliations of our multi-currency operating accounts.",
      questions: [
        {
          id: "fe-l1",
          type: "mcq",
          category: "Listening",
          difficulty: "Intermediate",
          question: "In the listening briefing, if the I-20 total is $36,000 and the scholarship is $8,000, how much net funding must the sponsor show for Year One?",
          options: ["$44,000", "$28,000", "$36,000", "$8,000"],
          correctAnswer: "$28,000",
          explanation: "$36,000 total minus $8,000 scholarship equals $28,000 net sponsor requirement.",
          romanUrduExplanation: "$36,000 mein se $8,000 scholarship nikal kar $28,000 bachta hai.",
        },
        {
          id: "fe-l2",
          type: "mcq",
          category: "Listening",
          difficulty: "Intermediate",
          question: "How many months of consistent bank statements does the speaker recommend to back up liquid funds?",
          options: ["One month", "Six months", "Ten years", "Two days"],
          correctAnswer: "Six months",
          explanation: "The speaker specifies six months of consistent bank statements and tax returns.",
          romanUrduExplanation: "Speaker ne 6 mahine ki consistent bank statements ka zikr kiya hai.",
        },
        {
          id: "fe-l3",
          type: "mcq",
          category: "Listening",
          difficulty: "Intermediate",
          question: "How long is the company's month-end close cycle mentioned in the second scenario?",
          options: ["Five days", "Fifteen days", "Thirty days", "One day"],
          correctAnswer: "Five days",
          explanation: "The speaker mentions 'during our five-day month-end close'.",
          romanUrduExplanation: "Company ka month-end close cycle 5 din ka hai.",
        },
        {
          id: "fe-l4",
          type: "mcq",
          category: "Listening",
          difficulty: "Advanced",
          question: "Above what dollar threshold is a strict three-way match required on vendor invoices?",
          options: ["$500", "$5,000", "$50,000", "$100"],
          correctAnswer: "$5,000",
          explanation: "The script states 'on all vendor invoices exceeding five thousand dollars'.",
          romanUrduExplanation: "$5,000 se zyada ke tamam vendor invoices par three-way match lazmi hai.",
        },
        {
          id: "fe-l5",
          type: "mcq",
          category: "Listening",
          difficulty: "Advanced",
          question: "How often does the company reconcile its multi-currency operating accounts?",
          options: ["Annually", "Weekly", "Every five years", "Never"],
          correctAnswer: "Weekly",
          explanation: "The script specifies 'weekly reconciliations of our multi-currency operating accounts'.",
          romanUrduExplanation: "Multi-currency operating accounts ki har hafte (weekly) reconciliation ki jati hai.",
        },
      ],
    },
    writing: {
      title: "Section E: Integrated Academic & Professional Writing Task (15 Marks)",
      maxMarks: 15,
      prompt:
        "Write a well-structured 120–150 word formal response addressing BOTH parts: (1) Explain to a university admissions/visa officer why your chosen degree aligns with your previous experience and post-graduation career plan in your home country, and (2) Describe one concrete accounting or analytical process you have improved (or plan to master).",
      rubric: [
        "Task Fulfillment & Specific Numbers/Facts (0–4 marks)",
        "Grammatical Accuracy & Complex Sentence Variety (0–4 marks)",
        "Academic & Financial Vocabulary Precision (0–4 marks)",
        "Cohesion, Transition Connectors & Professional Tone (0–3 marks)",
      ],
      modelAnswer:
        "My decision to pursue the STEM-designated Master of Science in Accounting and Analytics at the University of Texas at Dallas builds directly upon my Bachelor of Commerce degree and two years of experience as a General Ledger Accountant in Lahore. While working in external audit and monthly financial reporting, I automated our recurring bank reconciliation templates using Excel PivotTables and XLOOKUP, which reduced our closing cycle from six days to four days. However, multinational manufacturers in Pakistan increasingly require enterprise SAP S/4HANA audit controls and US GAAP compliance. By mastering advanced audit analytics and ERP systems at UT Dallas, I will be equipped to return to Pakistan in 2028 as a Senior Financial Controller, where I will lead digital finance transformation and strengthen corporate governance.",
    },
    speaking: {
      title: "Section F: Recorded 2-Minute Fluency & Pronunciation Test (20 Marks)",
      maxMarks: 20,
      prompt:
        "Record a continuous 2-minute spoken presentation: (1) Introduce your academic and work profile, (2) Explain a challenging problem you solved using the STAR method, and (3) Share your 5-year career vision.",
      rubric: [
        "Fluency, Pacing & Absence of Translation Hesitation (0–5 marks)",
        "Pronunciation, Word Stress & Crisp Final Consonants (0–5 marks)",
        "Grammatical Range (Past Simple, Present Perfect, Conditionals) (0–5 marks)",
        "Vocabulary Richness & Natural Connectors (0–5 marks)",
      ],
      modelAnswer:
        "Good morning. My name is Bilal Ahmed, and I have worked for two years as a General Ledger Accountant after earning my Bachelor of Commerce with a 3.4 GPA. Last quarter, our finance department faced a major challenge when a software migration caused a $9,500 discrepancy between our Accounts Payable sub-ledger and the general ledger two days before the quarterly audit. To resolve this, I exported the transaction logs, built a comparative PivotTable, and discovered that credit memos from foreign vendors had been posted without currency conversion rates. I immediately posted the correcting journal entries and implemented a validation rule that prevented future errors. Over the next five years, after completing my MS in Accounting in the United States, I plan to return to Pakistan and lead an enterprise financial advisory team.",
    },
    interview: {
      title: "Section G: Live Mock Interview Assessment (Visa + University + Accounting) (15 Marks)",
      maxMarks: 15,
      questions: [
        {
          role: "US Consular Officer (F-1 Visa)",
          q: "Why did you choose this specific university in the US, how will you pay for it, and why will you return to your home country?",
          modelAnswer:
            "I chose UT Dallas for its STEM-designated MS in Accounting and Analytics because its SAP ERP lab directly matches the skill gap in Pakistan's export sector, and the university awarded me a $6,000 scholarship. My net first-year cost of $31,500 is sponsored by my father's surgical export business, supported by $86,000 in liquid bank funds. After graduation, I will return to Pakistan to assume the role of Senior Finance Manager at our family enterprise.",
        },
        {
          role: "University Admissions Director",
          q: "How has your previous academic and work experience prepared you for the rigor of our graduate classroom?",
          modelAnswer:
            "During the final two years of my Bachelor's degree, I maintained a 3.45 GPA in quantitative finance courses, and for the past two years I have managed real-world monthly closings and audit schedules. This combination of quantitative discipline and practical accounting experience prepares me to contribute actively to graduate case discussions from day one.",
        },
        {
          role: "Hiring Manager / Finance Controller",
          q: "Explain how an increase in Accounts Receivable affects the Cash Flow Statement under the indirect method, and how you monitor overdue receivables.",
          modelAnswer:
            "Under the indirect method, an increase in Accounts Receivable is deducted from Net Income in the Operating Activities section because revenue was recognized on the income statement, but the cash has not yet been collected. To monitor overdue receivables, I maintain a weekly Aged Receivables report bucketed into 30, 60, and 90+ days and follow up proactively with clients before invoices cross 30 days.",
        },
      ],
      rubric: [
        "Directness in the First Sentence & Zero Memorized Robotic Tone (0–5 marks)",
        "Specificity of Numbers, Dates, I-20 Figures & Technical Accounting Accuracy (0–5 marks)",
        "Composure, Conciseness (25–45 seconds per answer) & Follow-Up Readiness (0–5 marks)",
      ],
    },
  },
};
