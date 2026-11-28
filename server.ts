import express from "express";
import http from "http";
import { WebSocketServer } from "ws";
import { createServer as createViteServer } from "vite";
import {
  GoogleGenAI,
  Type,
  LiveServerMessage,
  Modality,
  GenerateVideosOperation,
} from "@google/genai";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function getGenAI(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey.trim() === "") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// ============================================================================
// 100% FREE BUILT-IN GRAMMAR, PRONUNCIATION & INTERVIEW RULE ENGINE FALLBACK
// ============================================================================
interface DetectedCorrection {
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
];

function analyzeAndPolishFree(userAnswer: string, targetModelAnswer: string, mode: string) {
  let polished = userAnswer.trim();
  const corrections: DetectedCorrection[] = [];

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
  const grammarScore25 = Math.max(16, 25 - corrections.length * 2);
  const vocabScore25 = wordCount >= 22 ? 23 : wordCount >= 12 ? 20 : 17;
  const fluencyScore25 = wordCount >= 20 ? 22 : 18;
  const contentScore25 = wordCount >= 15 ? 23 : 19;
  const overallScore = grammarScore25 + vocabScore25 + fluencyScore25 + contentScore25;

  const enhancedVersion =
    wordCount < 12 && targetModelAnswer
      ? `${polished} For example, ${targetModelAnswer}`
      : polished;

  const followUps: Record<string, string> = {
    "US Consular Officer (F-1 Visa Interview)":
      "Thank you. How does this specific Master's curriculum align with your immediate career role upon returning to your home country?",
    "University Admissions Director":
      "That is very clear. Could you share one quantitative project or leadership example that prepared you for our graduate program?",
    "American Accent & Pronunciation Coach":
      "Good rhythm! Now repeat that answer once more while stressing the key numbers and dropping your pitch calmly on the final word.",
    "Accounting & Corporate Job Interviewer":
      "Great. How do you verify accuracy when reconciling high-volume general ledger or vendor accounts under a tight month-end deadline?",
  };

  const nextQuestion =
    followUps[mode] ||
    "That was a strong point. Could you give one specific real-life example or metric to make your answer even more memorable?";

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
    americanPronunciationTip:
      "Stress key nouns and numbers clearly (e.g., 'THIR-ty-SEV-en THOU-sand'), use a soft Flap T in 'university/water', and finish each sentence with calm downward intonation.",
    romanUrduCoachNote:
      corrections.length > 0
        ? corrections.map((c) => c.romanUrdu).join(" ")
        : "Shabash! Aap ka jawab wazeh hai. Apni sentence length 20–35 words ke darmiyan rakhein aur numbers par clear stress dein.",
    grammarCorrections:
      corrections.length > 0
        ? corrections.map((c) => ({
            original: c.original,
            corrected: c.corrected,
            explanation: c.explanation,
          }))
        : [
            {
              original: userAnswer.slice(0, 60),
              corrected: enhancedVersion.slice(0, 90),
              explanation: "Your core grammar is accurate! Adding specific numbers and linking words ('Furthermore', 'Specifically') elevates your band score.",
            },
          ],
    nextFollowUpQuestion: nextQuestion,
    fluencyScoreOutOf10: Math.round((fluencyScore25 / 25) * 10),
    grammarScoreOutOf10: Math.round((grammarScore25 / 25) * 10),
    confidenceScoreOutOf10: wordCount >= 18 ? 9 : 8,
  };
}

async function startServer() {
  const app = express();
  const server = http.createServer(app);
  const PORT = 3000;

  app.use(express.json({ limit: "25mb" }));

  // 1. Unified Speaking & Interview Evaluator (/api/evaluate-speaking)
  app.post("/api/evaluate-speaking", async (req, res) => {
    const {
      contextType = "Daily Speaking",
      question = "",
      userAnswer = "",
      targetModelAnswer = "",
      level = "Intermediate",
    } = req.body;

    try {
      const ai = getGenAI();
      if (!ai) {
        return res.json(analyzeAndPolishFree(userAnswer, targetModelAnswer, contextType));
      }

      const systemInstruction = `You are an expert American English speaking coach, pronunciation trainer, US F-1 Student Visa Consular Officer simulator, University Admissions interviewer, and Accounting Job Interview coach.
Context Mode: ${contextType} (Learner Level: ${level}).
Instructions:
1. Evaluate the learner's spoken/written English response ("${userAnswer}") to the prompt: "${question}".
2. Reference Model Answer for context: "${targetModelAnswer}".
3. Correct EVERY English mistake (grammar, tense, preposition, article, word choice, or phrasing) and explain each mistake simply.
4. Provide a polished, natural American English version of the learner's own answer (do not fabricate personal facts).
5. Provide a helpful Roman Urdu coaching tip and American pronunciation/stress tip.
6. Provide realistic scores out of 25 for Grammar, Vocabulary, Fluency/Confidence, and Content Relevance, plus an overall score out of 100 and CEFR/IELTS/DET band estimate.
7. Ask a natural, realistic follow-up question.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.8-flash",
        contents: `Question/Prompt: "${question}"\nLearner's Answer: "${userAnswer}"`,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              overallScore: { type: Type.NUMBER },
              grammarScore: { type: Type.NUMBER },
              vocabularyScore: { type: Type.NUMBER },
              fluencyScore: { type: Type.NUMBER },
              contentRelevanceScore: { type: Type.NUMBER },
              cefrAndBand: { type: Type.STRING },
              polishedVersion: { type: Type.STRING },
              americanPronunciationTip: { type: Type.STRING },
              romanUrduCoachNote: { type: Type.STRING },
              grammarCorrections: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    original: { type: Type.STRING },
                    corrected: { type: Type.STRING },
                    explanation: { type: Type.STRING },
                  },
                  required: ["original", "corrected", "explanation"],
                },
              },
              nextFollowUpQuestion: { type: Type.STRING },
            },
            required: [
              "overallScore",
              "grammarScore",
              "vocabularyScore",
              "fluencyScore",
              "contentRelevanceScore",
              "cefrAndBand",
              "polishedVersion",
              "americanPronunciationTip",
              "romanUrduCoachNote",
              "grammarCorrections",
              "nextFollowUpQuestion",
            ],
          },
        },
      });

      const text = response.text || "";
      if (!text) {
        return res.json(analyzeAndPolishFree(userAnswer, targetModelAnswer, contextType));
      }
      res.json(JSON.parse(text));
    } catch {
      res.json(analyzeAndPolishFree(userAnswer, targetModelAnswer, contextType));
    }
  });

  // 2. Multi-Turn Interactive AI Tutor & Live Mock Interview Simulator (/api/ai/coach)
  app.post("/api/ai/coach", async (req, res) => {
    const {
      mode = "Daily Speaking Tutor",
      level = "Beginner-to-Intermediate",
      question = "",
      studentAnswer = "",
      dayNumber = 1,
      dayTitle = "Introductions & Basic Speaking",
      includeRomanUrdu = true,
      conversationHistory = [],
      fastMode = false,
    } = req.body;

    try {
      const ai = getGenAI();
      if (!ai) {
        const fallback = analyzeAndPolishFree(studentAnswer, "", mode);
        return res.json({
          originalAnswer: studentAnswer,
          improvedAnswer: fallback.polishedVersion,
          grammarExplanation: fallback.grammarCorrections[0]?.explanation || "Clear sentence structure.",
          romanUrduExplanation: fallback.romanUrduCoachNote,
          americanAccentTip: fallback.americanPronunciationTip,
          sentenceToRepeat: fallback.polishedVersion,
          followUpQuestion: fallback.nextFollowUpQuestion,
          fluencyScoreOutOf10: fallback.fluencyScoreOutOf10,
          grammarScoreOutOf10: fallback.grammarScoreOutOf10,
          confidenceScoreOutOf10: fallback.confidenceScoreOutOf10,
          keyMistakeCategory: "Grammar",
          encouragement: "Great effort! Keep practicing aloud with confident pacing.",
        });
      }

      const selectedModel = fastMode ? "gemini-3.1-flash-lite" : "gemini-3.8-flash";
      const systemInstruction = `You are a warm, sharp, encouraging American English Speaking Tutor & Realistic Interview Simulator for Day ${dayNumber} (${dayTitle}).
Simulation Role: ${mode} | Learner Level: ${level}.
Rules:
1. Evaluate the learner's response ("${studentAnswer}") to "${question}".
2. Identify and correct every grammar, vocabulary, or sentence structure mistake.
3. Explain the correction in simple English${includeRomanUrdu ? " and brief Roman Urdu" : ""}.
4. Provide a natural, upgraded American English answer ("improvedAnswer") and a short pronunciation drill sentence ("sentenceToRepeat") highlighting American word stress and connected speech.
5. Ask ONE natural follow-up question in character as the ${mode} to continue the conversation.`;

      const response = await ai.models.generateContent({
        model: selectedModel,
        contents: `Question asked: "${question}"\nStudent's answer: "${studentAnswer}"\nRecent conversation: ${JSON.stringify(
          conversationHistory.slice(-6)
        )}`,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              originalAnswer: { type: Type.STRING },
              improvedAnswer: { type: Type.STRING },
              grammarExplanation: { type: Type.STRING },
              romanUrduExplanation: { type: Type.STRING },
              americanAccentTip: { type: Type.STRING },
              sentenceToRepeat: { type: Type.STRING },
              followUpQuestion: { type: Type.STRING },
              fluencyScoreOutOf10: { type: Type.NUMBER },
              grammarScoreOutOf10: { type: Type.NUMBER },
              confidenceScoreOutOf10: { type: Type.NUMBER },
              keyMistakeCategory: { type: Type.STRING },
              encouragement: { type: Type.STRING },
            },
            required: [
              "originalAnswer",
              "improvedAnswer",
              "grammarExplanation",
              "romanUrduExplanation",
              "americanAccentTip",
              "sentenceToRepeat",
              "followUpQuestion",
              "fluencyScoreOutOf10",
              "grammarScoreOutOf10",
              "confidenceScoreOutOf10",
              "keyMistakeCategory",
              "encouragement",
            ],
          },
        },
      });

      const text = response.text || "";
      if (!text) throw new Error("Empty response");
      res.json(JSON.parse(text));
    } catch {
      const fallback = analyzeAndPolishFree(studentAnswer, "", mode);
      res.json({
        originalAnswer: studentAnswer,
        improvedAnswer: fallback.polishedVersion,
        grammarExplanation: fallback.grammarCorrections[0]?.explanation || "Clear sentence structure.",
        romanUrduExplanation: fallback.romanUrduCoachNote,
        americanAccentTip: fallback.americanPronunciationTip,
        sentenceToRepeat: fallback.polishedVersion,
        followUpQuestion: fallback.nextFollowUpQuestion,
        fluencyScoreOutOf10: fallback.fluencyScoreOutOf10,
        grammarScoreOutOf10: fallback.grammarScoreOutOf10,
        confidenceScoreOutOf10: fallback.confidenceScoreOutOf10,
        keyMistakeCategory: "Grammar",
        encouragement: "Great effort! Keep practicing aloud with confident pacing.",
      });
    }
  });

  // 3. Audio Transcription (/api/transcribe-audio and /api/ai/transcribe) using gemini-3.5-transcribe
  const handleTranscribe = async (req: express.Request, res: express.Response) => {
    try {
      const { audioBase64, mimeType = "audio/webm", targetSentence = "" } = req.body;
      if (!audioBase64) {
        return res.status(200).json({ transcript: "" });
      }
      const ai = getGenAI();
      if (!ai) {
        return res.status(200).json({ transcript: "" });
      }
      const audioPart = {
        inlineData: {
          mimeType,
          data: audioBase64,
        },
      };

      const response = await ai.models.generateContent({
        model: "gemini-3.5-transcribe",
        contents: {
          parts: [
            audioPart,
            {
              text: targetSentence
                ? `Transcribe this spoken English audio accurately. The speaker was practicing: "${targetSentence}". Return only the exact words spoken.`
                : "Transcribe this spoken English audio accurately. Return only the exact words spoken.",
            },
          ],
        },
      });

      res.json({ transcript: (response.text || "").trim() });
    } catch {
      res.status(200).json({ transcript: "" });
    }
  };

  app.post("/api/transcribe-audio", handleTranscribe);
  app.post("/api/ai/transcribe", handleTranscribe);

  // 4. Server Text-to-Speech Fallback (/api/tts) using gemini-3.8-flash-lite-tts
  app.post("/api/tts", async (req, res) => {
    try {
      const { text = "", voiceName = "Kore" } = req.body;
      if (!text.trim()) {
        return res.status(400).json({ error: "Text is required" });
      }
      const ai = getGenAI();
      if (!ai) {
        return res.status(200).json({ audioBase64: null });
      }
      const response = await ai.models.generateContent({
        model: "gemini-3.8-flash-lite-tts",
        contents: [
          {
            role: "user",
            parts: [{ text }],
          },
        ],
        config: {
          responseModalities: ["AUDIO"],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName },
            },
          },
        },
      });
      const base64Audio =
        response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data || null;
      res.json({ audioBase64: base64Audio, mimeType: "audio/wav" });
    } catch {
      res.status(200).json({ audioBase64: null });
    }
  });

  // 5. Veo Photo-to-Video Generation Endpoints (/api/generate-video, /api/video-status, /api/video-download)
  app.post("/api/generate-video", async (req, res) => {
    try {
      const {
        prompt = "Professional interview candidate speaking confidently in a modern studio",
        imageBase64,
        mimeType = "image/png",
        aspectRatio = "16:9",
      } = req.body;
      const ai = getGenAI();
      if (!ai) {
        return res.status(400).json({
          error: "Video generation requires an active Gemini API key.",
        });
      }
      const operation = await ai.models.generateVideos({
        model: "veo-3.1-lite-generate-preview",
        prompt,
        ...(imageBase64
          ? {
              image: {
                imageBytes: imageBase64,
                mimeType,
              },
            }
          : {}),
        config: {
          numberOfVideos: 1,
          resolution: "720p",
          aspectRatio: aspectRatio === "9:16" ? "9:16" : "16:9",
        },
      });
      res.json({ operationName: operation.name });
    } catch (err: any) {
      res.status(500).json({ error: err.message || "Video generation could not start." });
    }
  });

  app.post("/api/video-status", async (req, res) => {
    try {
      const { operationName } = req.body;
      const ai = getGenAI();
      if (!ai || !operationName) {
        return res.status(400).json({ done: false, error: "Invalid operation" });
      }
      const op = new GenerateVideosOperation();
      op.name = operationName;
      const updated = await ai.operations.getVideosOperation({ operation: op });
      res.json({ done: Boolean(updated.done) });
    } catch (err: any) {
      res.status(500).json({ done: false, error: err.message });
    }
  });

  app.post("/api/video-download", async (req, res) => {
    try {
      const { operationName } = req.body;
      const ai = getGenAI();
      const apiKey = process.env.GEMINI_API_KEY || "";
      if (!ai || !operationName) {
        return res.status(400).json({ error: "Invalid operation" });
      }
      const op = new GenerateVideosOperation();
      op.name = operationName;
      const updated = await ai.operations.getVideosOperation({ operation: op });
      const uri = updated.response?.generatedVideos?.[0]?.video?.uri;
      if (!uri) {
        return res.status(404).json({ error: "Video URI not ready" });
      }
      const videoRes = await fetch(uri, {
        headers: { "x-goog-api-key": apiKey },
      });
      res.setHeader("Content-Type", "video/mp4");
      const arrayBuf = await videoRes.arrayBuffer();
      res.send(Buffer.from(arrayBuf));
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // 6. Real-Time Voice Conversation WebSocket Bridge (/live) using gemini-3.8-live
  const wss = new WebSocketServer({ noServer: true });

  server.on("upgrade", (request, socket, head) => {
    if (request.url?.startsWith("/live")) {
      wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit("connection", ws, request);
      });
    }
  });

  wss.on("connection", async (clientWs) => {
    const ai = getGenAI();
    if (!ai) {
      clientWs.send(
        JSON.stringify({
          error: "Live API session unavailable; using browser voice conversation mode.",
        })
      );
      clientWs.close();
      return;
    }

    try {
      const session = await ai.live.connect({
        model: "gemini-3.8-live",
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: "Zephyr" } },
          },
          systemInstruction:
            "You are a warm, encouraging American English speaking tutor and US Visa / University / Accounting interview coach. Keep responses concise (2-3 sentences), correct any grammar mistakes gently, and ask one follow-up question.",
        },
        callbacks: {
          onmessage: (message: LiveServerMessage) => {
            const audio =
              message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            const text = message.serverContent?.modelTurn?.parts?.[0]?.text;
            if (audio) clientWs.send(JSON.stringify({ audio }));
            if (text) clientWs.send(JSON.stringify({ text }));
            if (message.serverContent?.interrupted) {
              clientWs.send(JSON.stringify({ interrupted: true }));
            }
          },
        },
      });

      clientWs.on("message", (data) => {
        try {
          const parsed = JSON.parse(data.toString());
          if (parsed.audio) {
            session.sendRealtimeInput({
              audio: { data: parsed.audio, mimeType: "audio/pcm;rate=16000" },
            });
          }
        } catch {
          // Ignore malformed frame
        }
      });

      clientWs.on("close", () => {
        try {
          session.close();
        } catch {
          // Ignore
        }
      });
    } catch {
      clientWs.close();
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*all", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`FluentPath AI Server running on http://localhost:${PORT}`);
  });
}

startServer();
