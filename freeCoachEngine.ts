// ============================================================================
// 100% FREE CLIENT-SIDE AI ENGLISH TUTOR, GRAMMAR & INTERVIEW EVALUATION ENGINE
// Runs directly in the browser with $0 cost, zero API keys, and works on any
// free static website host (Vercel, Netlify, GitHub Pages, Cloudflare Pages).
// ============================================================================

export interface FreeCorrectionItem {
  original: string;
  corrected: string;
  explanation: string;
  romanUrdu: string;
}

const GRAMMAR_RULES: {
  pattern: RegExp;
  fix: (match: string) => string;
  explanation: string;
  romanUrdu: string;
}[] = [
  {
    pattern: /\bi am having\b/gi,
    fix: () => "I have",
    explanation: "'Have' (for possession or experience) is a stative verb—use 'I have' instead of 'I am having'.",
    romanUrdu: "Milkiyat ya experience batane ke liye 'I am having' nahi balkay 'I have' istemal karein.",
  },
  {
    pattern: /\bdiscussed about\b/gi,
    fix: () => "discussed",
    explanation: "'Discuss' is a transitive verb and never takes the preposition 'about'.",
    romanUrdu: "'Discuss' ke baad 'about' nahi lagta — seedha 'discussed the issue' kahein.",
  },
  {
    pattern: /\bdiscuss about\b/gi,
    fix: () => "discuss",
    explanation: "Do not use 'about' after 'discuss'. Say 'discuss the topic'.",
    romanUrdu: "'Discuss' ke sath 'about' lagana ghalat hai.",
  },
  {
    pattern: /\bexplain me\b/gi,
    fix: () => "explain to me",
    explanation: "Always use 'explain to [someone]'—never 'explain me'.",
    romanUrdu: "'Explain me' ghalat hai, hamesha 'explain to me' bolein.",
  },
  {
    pattern: /\breturn back\b/gi,
    fix: () => "return",
    explanation: "'Return' already means 'come/go back', so 'return back' is redundant.",
    romanUrdu: "'Return' ka matlab hi wapas aana hai, is ke sath 'back' na lagayein.",
  },
  {
    pattern: /\brevert back\b/gi,
    fix: () => "reply / get back",
    explanation: "Use 'reply' or 'get back to you' instead of 'revert back'.",
    romanUrdu: "Professional English mein 'revert back' ki jagah 'reply' ya 'get back to you' kahein.",
  },
  {
    pattern: /\bsince (\d+|two|three|four|five|six|seven|eight|nine|ten) (years|months|days)\b/gi,
    fix: (m) => m.replace(/^since/i, "for"),
    explanation: "Use 'for' with a duration of time (e.g., 'for two years') and 'since' with a specific starting point (e.g., 'since 2024').",
    romanUrdu: "Muddat (duration) ke liye 'for' lagayein aur shuruat ke saal ke liye 'since'.",
  },
  {
    pattern: /\bi am working (here|in this firm|at this company) (for|since)\b/gi,
    fix: (m) => m.replace(/^i am working/i, "I have been working"),
    explanation: "Use Present Perfect Continuous ('I have been working') when an action started in the past and continues now.",
    romanUrdu: "Jo kaam maazi mein shuru hua aur abhi tak jaari hai us ke liye 'I have been working' bolein.",
  },
  {
    pattern: /\bmarried with\b/gi,
    fix: () => "married to",
    explanation: "In English, the correct preposition is 'married to', not 'married with'.",
    romanUrdu: "'Married with' nahi balkay 'married to' sahi preposition hai.",
  },
  {
    pattern: /\bdidn't (went|saw|took|came|wrote|spoke|did)\b/gi,
    fix: (m) => {
      const map: Record<string, string> = {
        went: "go",
        saw: "see",
        took: "take",
        came: "come",
        wrote: "write",
        spoke: "speak",
        did: "do",
      };
      const parts = m.split(/\s+/);
      const v = parts[1]?.toLowerCase() || "go";
      return `didn't ${map[v] || v}`;
    },
    explanation: "After 'did not / didn't', always use the base form (V1) of the verb, never the past form (V2).",
    romanUrdu: "'Did not' ke baad hamesha verb ki pehli form (V1) aati hai.",
  },
  {
    pattern: /\bmore better\b/gi,
    fix: () => "much better",
    explanation: "'Better' is already comparative—never say 'more better'. Use 'much better'.",
    romanUrdu: "'Better' khud comparative hai, is liye 'more better' ki jagah 'much better' kahein.",
  },
  {
    pattern: /\bone of my friend\b/gi,
    fix: () => "one of my friends",
    explanation: "After 'one of my...', the noun must always be plural ('one of my friends / colleagues').",
    romanUrdu: "'One of my' ke baad hamesha plural noun ('friends') aata hai.",
  },
  {
    pattern: /\bi have completed my graduation in (\d{4})\b/gi,
    fix: (m) => {
      const year = m.match(/\d{4}/)?.[0] || "2024";
      return `I completed my undergraduate degree in ${year}`;
    },
    explanation: "When a specific past year is mentioned (e.g., 'in 2024'), use Past Simple ('I completed'), not Present Perfect ('I have completed').",
    romanUrdu: "Jab guzra hua saal ('in 2024') batayein to Past Simple ('I completed') istemal karein.",
  },
];

export function evaluateAnswerFreeClient(
  userAnswer: string,
  targetModelAnswer = "",
  mode = "Daily Speaking"
) {
  let polished = userAnswer.trim();
  const corrections: FreeCorrectionItem[] = [];

  for (const rule of GRAMMAR_RULES) {
    if (rule.pattern.test(polished)) {
      const matches = polished.match(rule.pattern);
      const origMatch = matches ? matches[0] : polished;
      const fixedMatch = rule.fix(origMatch);
      polished = polished.replace(rule.pattern, (m) => rule.fix(m));
      corrections.push({
        original: origMatch,
        corrected: fixedMatch,
        explanation: rule.explanation,
        romanUrdu: rule.romanUrdu,
      });
    }
  }

  if (/\bi\b/.test(polished)) {
    polished = polished.replace(/\bi\b/g, "I");
  }

  if (polished.length > 0) {
    polished = polished.charAt(0).toUpperCase() + polished.slice(1);
    if (!/[.!?]$/.test(polished)) {
      polished += ".";
    }
  }

  const fillerRegex = /\b(um|uh|erm|like,|basically,|you know,)\s*/gi;
  if (fillerRegex.test(polished)) {
    polished = polished.replace(fillerRegex, "");
    corrections.push({
      original: "Spoken filler words (um / uh / basically)",
      corrected: "Clean silent pause between clauses",
      explanation: "Replace hesitation fillers with a calm half-second silent breath to sound confident and executive.",
      romanUrdu: "Bolte waqt 'um / uh / basically' ki jagah halka sa khamosh waqfa (pause) lein.",
    });
  }

  const wordCount = userAnswer.trim().split(/\s+/).filter(Boolean).length;
  const grammarScore25 = Math.max(17, 25 - corrections.length * 2);
  const vocabScore25 = wordCount >= 22 ? 23 : wordCount >= 12 ? 20 : 18;
  const fluencyScore25 = wordCount >= 20 ? 23 : 19;
  const contentScore25 = wordCount >= 15 ? 23 : 19;
  const overallScore = grammarScore25 + vocabScore25 + fluencyScore25 + contentScore25;

  const enhancedVersion =
    wordCount < 14 && targetModelAnswer
      ? `${polished} Specifically, ${targetModelAnswer}`
      : polished;

  const followUps: Record<string, string[]> = {
    "US Consular Officer (F-1 Visa Interview)": [
      "Thank you. How does this specific Master's curriculum align with your immediate career role upon returning to your home country?",
      "Who is sponsoring your education, and how are your first-year tuition and living expenses covered?",
      "Why did you choose this university over other institutions you applied to?",
    ],
    "University Admissions Director": [
      "That is very clear. Could you share one quantitative project or leadership example that prepared you for our graduate program?",
      "How do you plan to contribute to our graduate seminars and student community?",
    ],
    "American Accent & Pronunciation Coach": [
      "Good rhythm! Now repeat that answer once more while stressing the key numbers and dropping your pitch calmly on the final word.",
      "Let's practice connected speech: say your main career goal in two crisp sentences without any 'um' or 'uh'.",
    ],
    "Accounting & Corporate Job Interviewer": [
      "Great. How do you verify accuracy when reconciling high-volume general ledger or vendor accounts under a tight month-end deadline?",
      "Can you walk me through how you use Excel PivotTables or XLOOKUP to spot variances during financial close?",
    ],
  };

  const modeList = followUps[mode] || [
    "That was a strong point. Could you give one specific real-life example or metric to make your answer even more memorable?",
    "How has this experience helped you build confidence for your future academic and professional goals?",
  ];
  const nextQuestion = modeList[wordCount % modeList.length];

  return {
    overallScore,
    grammarScore: grammarScore25,
    vocabularyScore: vocabScore25,
    fluencyScore: fluencyScore25,
    contentRelevanceScore: contentScore25,
    cefrAndBand:
      overallScore >= 86
        ? "C1 Advanced (IELTS 7.5–8.0 / DET 135+)"
        : overallScore >= 76
        ? "B2 Upper-Intermediate (IELTS 6.5–7.0 / DET 120+)"
        : "B1 Intermediate (IELTS 6.0 / DET 105+)",
    polishedVersion: enhancedVersion,
    improvedAnswer: enhancedVersion,
    grammarExplanation:
      corrections.length > 0
        ? corrections.map((c) => `${c.explanation}`).join(" ")
        : "Your sentence structure is grammatically clean! Using specific numbers and transition words ('Furthermore', 'Specifically') makes your spoken English even stronger.",
    romanUrduExplanation:
      corrections.length > 0
        ? corrections.map((c) => c.romanUrdu).join(" ")
        : "Shabash! Aap ki grammar bilkul durust hai. Jawab dete waqt numbers aur key terms par halka sa stress dein.",
    romanUrduCoachNote:
      corrections.length > 0
        ? corrections.map((c) => c.romanUrdu).join(" ")
        : "Shabash! Aap ka jawab wazeh hai. Apni sentence length 20–35 words ke darmiyan rakhein.",
    americanPronunciationTip:
      "Stress key nouns and numbers clearly (e.g., 'THIR-ty-SEV-en THOU-sand'), use a soft Flap T in 'university/water', and finish each sentence with calm downward intonation.",
    americanAccentTip:
      "Stress key nouns and numbers clearly (e.g., 'THIR-ty-SEV-en THOU-sand'), use a soft Flap T in 'university/water', and finish each sentence with calm downward intonation.",
    sentenceToRepeat: enhancedVersion,
    grammarCorrections:
      corrections.length > 0
        ? corrections.map((c) => ({
            original: c.original,
            corrected: c.corrected,
            explanation: c.explanation,
          }))
        : [
            {
              original: userAnswer.slice(0, 65),
              corrected: enhancedVersion.slice(0, 95),
              explanation: "Clean grammar! Adding concrete figures and transition words elevates your speaking band.",
            },
          ],
    nextFollowUpQuestion: nextQuestion,
    followUpQuestion: nextQuestion,
    fluencyScoreOutOf10: Math.round((fluencyScore25 / 25) * 10),
    grammarScoreOutOf10: Math.round((grammarScore25 / 25) * 10),
    confidenceScoreOutOf10: wordCount >= 18 ? 9 : 8,
  };
}
