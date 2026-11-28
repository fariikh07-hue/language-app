import React, { useState, useRef, useEffect } from "react";
import {
  Mic,
  Square,
  Volume2,
  VolumeX,
  CheckCircle2,
  PlusCircle,
  Loader2,
  RotateCcw,
  Timer,
  Send,
  Radio,
  Film,
  Upload,
  Zap,
} from "lucide-react";
import { speakTextAloud, stopSpeakingAloud } from "../utils/audioHelper";
import { StudentProfile } from "../types/course";
import { evaluateAnswerFreeClient } from "../utils/freeCoachEngine";

export type SimulationPersona =
  | "AI English Speaking Tutor"
  | "US Consular Officer (F-1 Visa Interview)"
  | "University Admissions Director"
  | "American Accent & Pronunciation Coach"
  | "Accounting & Corporate Job Interviewer";

export type LearnerLevel = "Beginner (A1–A2)" | "Intermediate (B1–B2)" | "Advanced (C1)";

interface TutorTurn {
  id: string;
  questionAsked: string;
  studentAnswer: string;
  studentAudioUrl?: string;
  improvedAnswer: string;
  grammarExplanation: string;
  romanUrduExplanation: string;
  americanAccentTip: string;
  sentenceToRepeat: string;
  followUpQuestion: string;
  fluencyScoreOutOf10: number;
  grammarScoreOutOf10: number;
  confidenceScoreOutOf10: number;
  fillerWordsDetected: string[];
  wordCount: number;
}

interface LiveAiTutorStudioProps {
  dayNumber: number;
  dayTitle: string;
  profile: StudentProfile;
  showRomanUrdu: boolean;
  onAddMistake: (
    original: string,
    corrected: string,
    explanation: string,
    category: "Grammar" | "Pronunciation" | "Vocabulary" | "Visa Interview" | "Accounting Interview"
  ) => void;
  onLogSpeakingPractice: (minutesAdded: number, transcript: string) => void;
}

const STARTER_QUESTIONS: Record<SimulationPersona, string[]> = {
  "AI English Speaking Tutor": [
    "Good morning! Tell me about your daily routine and one goal you want to achieve this month.",
    "What was a memorable challenge you faced recently, and how did you handle it?",
    "Describe your hometown and why someone would enjoy visiting it.",
  ],
  "US Consular Officer (F-1 Visa Interview)": [
    "Good morning. Passports and I-20 please. Why do you want to study at this specific university in the United States?",
    "Who is sponsoring your education, what is their occupation, and how much liquid funds do they have?",
    "Why not complete this Master's degree in your home country instead of spending $37,500 in the US?",
    "What are your exact career plans immediately after completing your degree in the United States?",
  ],
  "University Admissions Director": [
    "Welcome to your admissions interview! Walk me through your academic background and why you chose this graduate program.",
    "Tell me about a quantitative project or teamwork challenge that prepared you for graduate school.",
    "How do you plan to contribute to our university campus community inside and outside the classroom?",
  ],
  "American Accent & Pronunciation Coach": [
    "Say this sentence aloud with clear American stress and numbers: 'According to my Form I-20, my annual tuition at the University of Texas at Dallas is twenty-four thousand five hundred dollars.'",
    "Explain your job responsibilities in three sentences while focusing on crisp '-ed' past tense endings and American R-sounds.",
    "Introduce your educational background while pausing naturally every six words and ending each sentence with confident downward intonation.",
  ],
  "Accounting & Corporate Job Interviewer": [
    "Walk me through your resume and your hands-on experience with General Ledger, Accounts Payable, and monthly reconciliations.",
    "How do you perform a three-way match, and what do you do when a vendor invoice has a discrepancy?",
    "Explain the difference between Accrued Expenses and Deferred Revenue, and how you use Excel PivotTables or XLOOKUP during month-end close.",
  ],
};

function detectFillerWords(text: string): string[] {
  const fillers = ["um", "uh", "erm", "like", "basically", "actually", "you know", "sort of"];
  const lower = text.toLowerCase();
  return fillers.filter((f) => new RegExp(`\\b${f}\\b`, "i").test(lower));
}

function getSupportedAudioMimeType(): string {
  if (typeof window === "undefined" || typeof MediaRecorder === "undefined") return "";
  const candidates = [
    "audio/webm;codecs=opus",
    "audio/webm",
    "audio/mp4",
    "audio/ogg;codecs=opus",
    "audio/wav",
  ];
  for (const type of candidates) {
    try {
      if (MediaRecorder.isTypeSupported(type)) return type;
    } catch {
      // Ignore
    }
  }
  return "";
}

export const LiveAiTutorStudio: React.FC<LiveAiTutorStudioProps> = ({
  dayNumber,
  dayTitle,
  profile,
  showRomanUrdu,
  onAddMistake,
  onLogSpeakingPractice,
}) => {
  const [persona, setPersona] = useState<SimulationPersona>("US Consular Officer (F-1 Visa Interview)");
  const [level, setLevel] = useState<LearnerLevel>("Intermediate (B1–B2)");
  const [currentQuestion, setCurrentQuestion] = useState<string>(
    STARTER_QUESTIONS["US Consular Officer (F-1 Visa Interview)"][0]
  );
  const [userDraft, setUserDraft] = useState<string>("");
  const [liveInterimText, setLiveInterimText] = useState<string>("");
  const [turns, setTurns] = useState<TutorTurn[]>([]);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [recordingSecs, setRecordingSecs] = useState<number>(0);
  const [lastRecordedAudioUrl, setLastRecordedAudioUrl] = useState<string | null>(null);
  const [isTranscribing, setIsTranscribing] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [autoSpeakAi, setAutoSpeakAi] = useState<boolean>(true);
  const [fastResponseMode, setFastResponseMode] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Live Real-Time Voice Call State (gemini-3.8-live WebSocket + Continuous Browser Voice Mode)
  const [liveVoiceCallActive, setLiveVoiceCallActive] = useState<boolean>(false);
  const [liveVoiceStatus, setLiveVoiceStatus] = useState<string>("Ready for Voice Conversation");

  // Photo-to-Video Interview Studio State (veo-3.1-lite-generate-preview)
  const [showVideoStudio, setShowVideoStudio] = useState<boolean>(false);
  const [uploadedPhotoBase64, setUploadedPhotoBase64] = useState<string | null>(null);
  const [uploadedPhotoMime, setUploadedPhotoMime] = useState<string>("image/png");
  const [videoAspectRatio, setVideoAspectRatio] = useState<"16:9" | "9:16">("16:9");
  const [videoPrompt, setVideoPrompt] = useState<string>(
    "Professional graduate student speaking confidently during a university and embassy interview in a clean modern office"
  );
  const [isGeneratingVideo, setIsGeneratingVideo] = useState<boolean>(false);
  const [videoStatusMsg, setVideoStatusMsg] = useState<string>("");
  const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string | null>(null);

  // 60-Second Confidence Timer State
  const [confidenceTimerRunning, setConfidenceTimerRunning] = useState<boolean>(false);
  const [confidenceTimeLeft, setConfidenceTimeLeft] = useState<number>(60);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const recIntervalRef = useRef<number | null>(null);
  const speechRecRef = useRef<any>(null);
  const recognizedTextRef = useRef<string>("");
  const liveWsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    if (!confidenceTimerRunning) return;
    const id = window.setInterval(() => {
      setConfidenceTimeLeft((prev) => {
        if (prev <= 1) {
          setConfidenceTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [confidenceTimerRunning]);

  const handleSelectPersona = (newPersona: SimulationPersona) => {
    setPersona(newPersona);
    const firstQ = STARTER_QUESTIONS[newPersona][0];
    setCurrentQuestion(firstQ);
    if (autoSpeakAi) {
      speakTextAloud(firstQ);
    }
  };

  const startRecording = async () => {
    setErrorMsg(null);
    setLiveInterimText("");
    recognizedTextRef.current = "";
    stopSpeakingAloud();

    // 1. Acquire Microphone Stream First and start MediaRecorder with cross-browser MIME type
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      const supportedMime = getSupportedAudioMimeType();
      const recorder = supportedMime
        ? new MediaRecorder(stream, { mimeType: supportedMime })
        : new MediaRecorder(stream);
      chunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const actualMime = recorder.mimeType || supportedMime || "audio/webm";
        const blob = new Blob(chunksRef.current, { type: actualMime });
        if (blob.size > 0) {
          const audioUrl = URL.createObjectURL(blob);
          setLastRecordedAudioUrl(audioUrl);
          // Always call server gemini-3.5-transcribe if browser SpeechRecognition didn't capture text
          if (!recognizedTextRef.current.trim()) {
            await transcribeBlob(blob, actualMime);
          }
        }
      };

      recorder.start(250);
      mediaRecorderRef.current = recorder;
      setIsRecording(true);
      setRecordingSecs(0);
      recIntervalRef.current = window.setInterval(() => {
        setRecordingSecs((s) => s + 1);
      }, 1000);
    } catch {
      setErrorMsg(
        "Microphone permission is blocked or unavailable in this browser frame. Please allow microphone access or type your spoken answer below."
      );
      return;
    }

    // 2. Start Live Browser SpeechRecognition with interimResults = true for instant word-by-word display
    const SpeechRec =
      typeof window !== "undefined"
        ? (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
        : null;
    if (SpeechRec) {
      try {
        const recognition = new SpeechRec();
        recognition.lang = "en-US";
        recognition.continuous = true;
        recognition.interimResults = true;

        recognition.onresult = (event: any) => {
          let finalChunk = "";
          let interimChunk = "";
          for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
              finalChunk += transcript + " ";
            } else {
              interimChunk += transcript;
            }
          }
          if (finalChunk.trim()) {
            recognizedTextRef.current = `${recognizedTextRef.current} ${finalChunk.trim()}`.trim();
            setUserDraft((prev) => (prev ? `${prev} ${finalChunk.trim()}` : finalChunk.trim()));
          }
          setLiveInterimText(interimChunk);
        };

        recognition.onerror = () => {
          // Will automatically fall back to gemini-3.5-transcribe when stopRecording is pressed
        };

        recognition.start();
        speechRecRef.current = recognition;
      } catch {
        // Fallback to MediaRecorder + gemini-3.5-transcribe on stop
      }
    }
  };

  const stopRecording = () => {
    if (speechRecRef.current) {
      try {
        speechRecRef.current.stop();
      } catch {
        // Ignore
      }
      speechRecRef.current = null;
    }
    if (liveInterimText.trim() && !recognizedTextRef.current.includes(liveInterimText.trim())) {
      const leftover = liveInterimText.trim();
      recognizedTextRef.current = `${recognizedTextRef.current} ${leftover}`.trim();
      setUserDraft((prev) => (prev ? `${prev} ${leftover}` : leftover));
    }
    setLiveInterimText("");

    if (mediaRecorderRef.current && isRecording) {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // Ignore
      }
      setIsRecording(false);
      if (recIntervalRef.current) clearInterval(recIntervalRef.current);
    }
  };

  const transcribeBlob = async (blob: Blob, mimeType: string) => {
    setIsTranscribing(true);
    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const resultStr = reader.result as string;
        const base64data = resultStr?.includes(",") ? resultStr.split(",")[1] : "";
        if (!base64data) {
          setIsTranscribing(false);
          return;
        }
        const res = await fetch("/api/transcribe-audio", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            audioBase64: base64data,
            mimeType: mimeType || blob.type || "audio/webm",
            targetSentence: currentQuestion,
          }),
        });
        const data = await res.json();
        if (data.transcript) {
          recognizedTextRef.current = data.transcript;
          setUserDraft((prev) => (prev ? `${prev} ${data.transcript}` : data.transcript));
        }
        setIsTranscribing(false);
      };
      reader.readAsDataURL(blob);
    } catch {
      setIsTranscribing(false);
    }
  };

  // Toggle Real-Time Live Voice Call Mode (connects to /live WebSocket + continuous speech mode)
  const toggleLiveVoiceCall = () => {
    if (liveVoiceCallActive) {
      setLiveVoiceCallActive(false);
      setLiveVoiceStatus("Voice Call Ended");
      if (liveWsRef.current) {
        liveWsRef.current.close();
        liveWsRef.current = null;
      }
      stopSpeakingAloud();
      if (isRecording) stopRecording();
      return;
    }

    setLiveVoiceCallActive(true);
    setAutoSpeakAi(true);
    setLiveVoiceStatus("Live Voice Call Active — Listening & Speaking Aloud");
    speakTextAloud(currentQuestion);

    try {
      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      const ws = new WebSocket(`${protocol}//${window.location.host}/live`);
      liveWsRef.current = ws;
      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);
          if (msg.text) {
            speakTextAloud(msg.text);
          }
        } catch {
          // Ignore
        }
      };
      ws.onerror = () => {
        // Uses browser continuous voice conversation seamlessly
      };
    } catch {
      // Ignore WebSocket connection error on static hosts
    }
  };

  const handleSubmitResponse = async () => {
    const finalInput = (userDraft || liveInterimText).trim();
    if (!finalInput) return;
    if (isRecording) {
      stopRecording();
    }
    setIsSubmitting(true);
    setErrorMsg(null);
    const fillers = detectFillerWords(finalInput);
    const words = finalInput.split(/\s+/).filter(Boolean).length;

    let data: any = null;
    try {
      const res = await fetch("/api/ai/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: persona,
          level,
          question: currentQuestion,
          studentAnswer: finalInput,
          dayNumber,
          dayTitle,
          includeRomanUrdu: showRomanUrdu,
          fastMode: fastResponseMode,
          conversationHistory: turns.map((t) => ({
            q: t.questionAsked,
            a: t.studentAnswer,
          })),
        }),
      });
      if (res.ok) {
        data = await res.json();
      }
    } catch {
      // Static hosting or offline — use 100% Free Client Engine
    }

    if (!data || data.error) {
      data = evaluateAnswerFreeClient(finalInput, "", persona);
    }

    const newTurn: TutorTurn = {
      id: `turn-${Date.now()}`,
      questionAsked: currentQuestion,
      studentAnswer: finalInput,
      studentAudioUrl: lastRecordedAudioUrl || undefined,
      improvedAnswer: data.improvedAnswer || finalInput,
      grammarExplanation: data.grammarExplanation || "Clear sentence structure.",
      romanUrduExplanation: data.romanUrduExplanation || "",
      americanAccentTip:
        data.americanAccentTip ||
        "Stress key nouns and numbers clearly, and use a calm downward pitch at the end of each statement.",
      sentenceToRepeat: data.sentenceToRepeat || data.improvedAnswer || finalInput,
      followUpQuestion:
        data.followUpQuestion || "Could you share a specific example or number to support that point?",
      fluencyScoreOutOf10: data.fluencyScoreOutOf10 ?? 8,
      grammarScoreOutOf10: data.grammarScoreOutOf10 ?? 8,
      confidenceScoreOutOf10: data.confidenceScoreOutOf10 ?? 8,
      fillerWordsDetected: fillers,
      wordCount: words,
    };

    setTurns((prev) => [newTurn, ...prev]);
    setCurrentQuestion(newTurn.followUpQuestion);
    setUserDraft("");
    setLiveInterimText("");
    setLastRecordedAudioUrl(null);
    onLogSpeakingPractice(5, finalInput);
    if (autoSpeakAi || liveVoiceCallActive) {
      speakTextAloud(`Better answer: ${newTurn.improvedAnswer}. Next question: ${newTurn.followUpQuestion}`);
    }
    setIsSubmitting(false);
  };

  // Photo Upload & Video Generation Handler (veo-3.1-lite-generate-preview)
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadedPhotoMime(file.type || "image/png");
    const reader = new FileReader();
    reader.onloadend = () => {
      const res = reader.result as string;
      setUploadedPhotoBase64(res);
    };
    reader.readAsDataURL(file);
  };

  const handleGenerateVideo = async () => {
    setIsGeneratingVideo(true);
    setGeneratedVideoUrl(null);
    setVideoStatusMsg("Starting Veo 3.1 video generation...");
    try {
      const rawBase64 = uploadedPhotoBase64?.includes(",")
        ? uploadedPhotoBase64.split(",")[1]
        : uploadedPhotoBase64;
      const startRes = await fetch("/api/generate-video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: videoPrompt,
          imageBase64: rawBase64,
          mimeType: uploadedPhotoMime,
          aspectRatio: videoAspectRatio,
        }),
      });
      const startData = await startRes.json();
      if (!startRes.ok || !startData.operationName) {
        throw new Error(startData.error || "Video generation requires a Veo-enabled Gemini API key.");
      }

      const operationName = startData.operationName;
      setVideoStatusMsg("Animating your interview video (this takes ~30–60 seconds)...");

      for (let attempt = 0; attempt < 30; attempt++) {
        await new Promise((r) => setTimeout(r, 4000));
        const pollRes = await fetch("/api/video-status", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ operationName }),
        });
        const pollData = await pollRes.json();
        if (pollData.done) {
          const dlRes = await fetch("/api/video-download", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ operationName }),
          });
          if (dlRes.ok) {
            const videoBlob = await dlRes.blob();
            setGeneratedVideoUrl(URL.createObjectURL(videoBlob));
            setVideoStatusMsg("Video generated! Watch your animated interview clip below.");
          }
          setIsGeneratingVideo(false);
          return;
        }
      }
      setVideoStatusMsg("Video generation timed out. Please try again.");
    } catch (err: any) {
      setVideoStatusMsg(err.message || "Could not generate video.");
    } finally {
      setIsGeneratingVideo(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Simulation Control Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-xs font-mono uppercase tracking-wider text-emerald-700 font-bold">
              Interactive AI Speaking Tutor • Live Voice Call • American Accent Trainer
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-0.5">
              Real-Time English Fluency, Voice Conversation &amp; Mock Interview Studio
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Click <strong>Record Your Voice Answer</strong> or start a <strong>Live Voice Call</strong>. The tutor transcribes your voice live, speaks back in American English, corrects every mistake, and asks follow-up questions.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setAutoSpeakAi((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                autoSpeakAi
                  ? "bg-emerald-50 text-emerald-900 border-emerald-300"
                  : "bg-slate-100 text-slate-600 border-slate-300"
              }`}
              title="Automatically speak AI Tutor questions and corrections aloud"
            >
              {autoSpeakAi ? <Volume2 className="w-3.5 h-3.5 text-emerald-700" /> : <VolumeX className="w-3.5 h-3.5" />}
              AI Voice: {autoSpeakAi ? "ON" : "MUTED"}
            </button>

            <button
              onClick={() => setFastResponseMode((f) => !f)}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                fastResponseMode
                  ? "bg-amber-100 text-amber-950 border-amber-300"
                  : "bg-slate-50 text-slate-700 border-slate-200"
              }`}
              title="Toggle Fast Flash-Lite AI response mode"
            >
              <Zap className="w-3.5 h-3.5 text-amber-600" />
              {fastResponseMode ? "Fast Mode: ON" : "Standard Mode"}
            </button>

            <button
              onClick={() => setShowVideoStudio((s) => !s)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white cursor-pointer"
            >
              <Film className="w-3.5 h-3.5 text-emerald-400" />
              {showVideoStudio ? "Hide Video Animator" : "Photo-to-Video Studio"}
            </button>
          </div>
        </div>

        {/* Proficiency Level Selector */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-2">
            <label className="text-xs font-bold text-slate-700">Proficiency Level:</label>
            {(["Beginner (A1–A2)", "Intermediate (B1–B2)", "Advanced (C1)"] as LearnerLevel[]).map((lvl) => (
              <button
                key={lvl}
                onClick={() => setLevel(lvl)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                  level === lvl
                    ? "bg-emerald-700 text-white border-emerald-800"
                    : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>

          <button
            onClick={toggleLiveVoiceCall}
            className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-extrabold border transition-all cursor-pointer ${
              liveVoiceCallActive
                ? "bg-rose-600 text-white border-rose-700 shadow-sm"
                : "bg-emerald-700 hover:bg-emerald-800 text-white border-emerald-800"
            }`}
          >
            <Radio className="w-3.5 h-3.5" />
            {liveVoiceCallActive ? "End Live Voice Conversation" : "Start Live Voice Conversation"}
          </button>
        </div>

        {/* Optional Veo Photo-to-Video Interview Animator Studio */}
        {showVideoStudio && (
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="font-mono uppercase text-emerald-700 font-bold">
                  Veo 3.1 Photo-to-Video Animator (16:9 Landscape / 9:16 Portrait)
                </span>
                <h4 className="text-sm font-bold text-slate-900">
                  Upload a Photo &amp; Generate an Animated Interview Practice Video
                </h4>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setVideoAspectRatio("16:9")}
                  className={`px-2.5 py-1 rounded-md font-bold border cursor-pointer ${
                    videoAspectRatio === "16:9"
                      ? "bg-slate-900 text-white border-slate-900"
                      : "bg-white text-slate-700 border-slate-300"
                  }`}
                >
                  16:9 Landscape
                </button>
                <button
                  onClick={() => setVideoAspectRatio("9:16")}
                  className={`px-2.5 py-1 rounded-md font-bold border cursor-pointer ${
                    videoAspectRatio === "9:16"
                      ? "bg-slate-900 text-white border-slate-900"
                      : "bg-white text-slate-700 border-slate-300"
                  }`}
                >
                  9:16 Portrait
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-center">
              <label className="flex items-center justify-center gap-2 p-3 rounded-lg border border-dashed border-slate-300 bg-white hover:bg-slate-100 cursor-pointer font-semibold text-slate-700">
                <Upload className="w-4 h-4 text-emerald-700" />
                <span>{uploadedPhotoBase64 ? "Photo Uploaded ✓ (Change)" : "Upload Photo (.png / .jpg)"}</span>
                <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
              </label>
              <input
                type="text"
                value={videoPrompt}
                onChange={(e) => setVideoPrompt(e.target.value)}
                placeholder="Describe the interview video scene..."
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900"
              />
              <button
                onClick={handleGenerateVideo}
                disabled={isGeneratingVideo}
                className="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white font-bold cursor-pointer"
              >
                {isGeneratingVideo ? "Generating Video..." : `Animate Photo (${videoAspectRatio})`}
              </button>
            </div>

            {videoStatusMsg && <div className="text-slate-700 font-medium">{videoStatusMsg}</div>}
            {generatedVideoUrl && (
              <video
                controls
                src={generatedVideoUrl}
                className={`rounded-lg border border-slate-300 bg-black ${
                  videoAspectRatio === "9:16" ? "max-h-80 mx-auto" : "w-full max-h-80"
                }`}
              />
            )}
          </div>
        )}

        {/* 5 Simulation Personas */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          {(Object.keys(STARTER_QUESTIONS) as SimulationPersona[]).map((p) => {
            const active = persona === p;
            return (
              <button
                key={p}
                onClick={() => handleSelectPersona(p)}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  active
                    ? "bg-slate-900 text-white border-slate-900 shadow-xs"
                    : "bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100"
                }`}
              >
                <div className={`text-[10px] font-mono uppercase ${active ? "text-emerald-400" : "text-emerald-700"}`}>
                  Active Simulator
                </div>
                <div className="text-xs font-bold mt-0.5 leading-snug">{p}</div>
              </button>
            );
          })}
        </div>

        {/* Current Question & Voice Recorder Box */}
        <div className="p-5 rounded-xl bg-slate-900 text-white space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1 flex-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono uppercase text-emerald-400 font-bold">
                  {persona} • Speaking Prompt {liveVoiceCallActive ? `• ${liveVoiceStatus}` : ""}
                </span>
              </div>
              <p className="text-base sm:text-lg font-extrabold text-white leading-snug">
                &ldquo;{currentQuestion}&rdquo;
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => speakTextAloud(currentQuestion)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold border border-emerald-600 cursor-pointer"
              >
                <Volume2 className="w-4 h-4" /> Hear Question Aloud
              </button>
              <button
                onClick={() => {
                  const list = STARTER_QUESTIONS[persona];
                  const nextIdx = (list.indexOf(currentQuestion) + 1) % list.length;
                  setCurrentQuestion(list[nextIdx]);
                  if (autoSpeakAi) speakTextAloud(list[nextIdx]);
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-slate-700 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Next Question
              </button>
            </div>
          </div>

          {/* Voice Recording & Self-Playback Bar */}
          <div className="bg-slate-800/90 border border-slate-700 rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                {!isRecording ? (
                  <button
                    onClick={startRecording}
                    disabled={isTranscribing}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-xs cursor-pointer"
                  >
                    <Mic className="w-4 h-4" />
                    Record Your Voice Answer
                  </button>
                ) : (
                  <button
                    onClick={stopRecording}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold cursor-pointer"
                  >
                    <Square className="w-3.5 h-3.5 fill-slate-950" />
                    Stop Recording ({recordingSecs}s)
                  </button>
                )}

                {userDraft.trim() && (
                  <button
                    onClick={() => speakTextAloud(userDraft)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-emerald-300 text-xs font-bold cursor-pointer"
                    title="Hear your drafted answer spoken aloud in American English"
                  >
                    <Volume2 className="w-3.5 h-3.5" /> Speak My Draft Aloud
                  </button>
                )}

                {isTranscribing && (
                  <span className="inline-flex items-center gap-1.5 text-xs text-emerald-300 font-medium">
                    <Loader2 className="w-4 h-4 animate-spin" /> Transcribing your voice...
                  </span>
                )}
              </div>

              {lastRecordedAudioUrl && (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-300 font-medium">Your Recorded Voice:</span>
                  <audio controls src={lastRecordedAudioUrl} className="h-8 max-w-[210px]" />
                </div>
              )}
            </div>

            {liveInterimText && (
              <div className="px-3 py-1.5 rounded-lg bg-emerald-950/80 border border-emerald-700/60 text-xs text-emerald-300 font-mono">
                Listening live: &ldquo;{liveInterimText}&rdquo;
              </div>
            )}

            <textarea
              rows={3}
              value={userDraft}
              onChange={(e) => setUserDraft(e.target.value)}
              placeholder={`Click "Record Your Voice Answer" and speak in English, or type your response for ${profile.name} (${profile.targetMajor} at ${profile.targetUniversity})...`}
              className="w-full rounded-lg bg-slate-950/90 border border-slate-700 p-3 text-sm text-white placeholder-slate-400 focus:border-emerald-500 focus:outline-hidden"
            />

            {errorMsg && (
              <div className="text-xs text-amber-300 bg-amber-950/60 border border-amber-700/60 rounded-lg p-2.5">
                {errorMsg}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] text-slate-400 font-mono">
                Words: {userDraft.trim() ? userDraft.trim().split(/\s+/).length : 0} • Filler Words Detected:{" "}
                {detectFillerWords(userDraft).length > 0 ? detectFillerWords(userDraft).join(", ") : "0 (Clean!)"}
              </span>
              <button
                onClick={handleSubmitResponse}
                disabled={isSubmitting || (!userDraft.trim() && !liveInterimText.trim())}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs sm:text-sm font-bold shadow-xs transition-colors cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Analyzing Grammar, Pronunciation &amp; Confidence...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    Submit Answer for Instant AI Correction &amp; Voice Feedback
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Turn-by-Turn Mistake Corrections, Upgraded Answers & American Accent Feedback */}
      {turns.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-base font-extrabold text-slate-900">
            Your Live Coaching Transcript &amp; Mistake Corrections ({turns.length} Turns Completed)
          </h3>
          {turns.map((turn, idx) => (
            <div
              key={turn.id}
              className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4 text-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <span className="font-mono font-bold text-emerald-700 uppercase">
                    Turn #{turns.length - idx} • Question:
                  </span>
                  <div className="text-sm font-bold text-slate-900 mt-0.5">{turn.questionAsked}</div>
                </div>
                <div className="flex items-center gap-2 font-mono">
                  <span className="px-2.5 py-1 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-900 font-bold">
                    Fluency: {turn.fluencyScoreOutOf10}/10
                  </span>
                  <span className="px-2.5 py-1 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-900 font-bold">
                    Grammar: {turn.grammarScoreOutOf10}/10
                  </span>
                  <span className="px-2.5 py-1 rounded-md bg-amber-50 border border-amber-200 text-amber-900 font-bold">
                    Confidence: {turn.confidenceScoreOutOf10}/10
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-3.5 rounded-lg bg-rose-50/50 border border-rose-200 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-rose-900 uppercase font-mono text-[11px]">
                      What You Said ({turn.wordCount} words):
                    </span>
                    {turn.studentAudioUrl && (
                      <audio controls src={turn.studentAudioUrl} className="h-6 max-w-[150px]" />
                    )}
                  </div>
                  <p className="text-slate-800 leading-relaxed">{turn.studentAnswer}</p>
                  {turn.fillerWordsDetected.length > 0 && (
                    <div className="text-[11px] text-amber-800 font-medium pt-1">
                      Filler words to eliminate: {turn.fillerWordsDetected.join(", ")}
                    </div>
                  )}
                </div>

                <div className="p-3.5 rounded-lg bg-emerald-950 text-white space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-emerald-400 uppercase font-mono text-[11px]">
                      Upgraded Natural American English Answer:
                    </span>
                    <button
                      onClick={() => speakTextAloud(turn.improvedAnswer)}
                      className="inline-flex items-center gap-1 text-emerald-300 hover:underline font-semibold cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" /> Listen Aloud
                    </button>
                  </div>
                  <p className="text-slate-100 leading-relaxed">{turn.improvedAnswer}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">Simple Grammar &amp; Phrasing Explanation:</span>
                    <button
                      onClick={() =>
                        onAddMistake(
                          turn.studentAnswer,
                          turn.improvedAnswer,
                          turn.grammarExplanation,
                          persona.includes("Visa")
                            ? "Visa Interview"
                            : persona.includes("Accounting")
                            ? "Accounting Interview"
                            : "Grammar"
                        )
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-slate-300 text-emerald-800 font-bold hover:bg-emerald-50 cursor-pointer"
                    >
                      <PlusCircle className="w-3.5 h-3.5" /> Save to Mistake Log
                    </button>
                  </div>
                  <p className="text-slate-700">{turn.grammarExplanation}</p>
                  {showRomanUrdu && turn.romanUrduExplanation && (
                    <p className="text-amber-900 font-medium pt-1">
                      <strong>Roman Urdu:</strong> {turn.romanUrduExplanation}
                    </p>
                  )}
                </div>

                <div className="p-3.5 rounded-lg bg-amber-50/70 border border-amber-200 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-amber-950">
                      American Accent &amp; Shadowing Drill Sentence:
                    </span>
                    <button
                      onClick={() => speakTextAloud(turn.sentenceToRepeat, 0.92)}
                      className="inline-flex items-center gap-1 text-emerald-800 font-bold hover:underline cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" /> Repeat Aloud
                    </button>
                  </div>
                  <p className="font-semibold text-slate-900">&ldquo;{turn.sentenceToRepeat}&rdquo;</p>
                  <p className="text-slate-600 text-[11px]">{turn.americanAccentTip}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* American Accent & Confidence Training Lab */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-4">
          <div>
            <span className="text-xs font-mono uppercase text-emerald-700 font-bold">
              American Accent &amp; Connected Speech Coach
            </span>
            <h3 className="text-base font-extrabold text-slate-900">
              5 Core American Pronunciation Rules for Interviews
            </h3>
          </div>
          <div className="space-y-2.5 text-xs">
            {[
              [
                "1. The American Flap T (Water, Better, University, Thirty)",
                "When /t/ is between two vowels, pronounce it as a soft, quick tap of the tongue ('WAH-der', 'BEH-der'), but keep the 'T' crisp in numbers like 'thir-TEEN' vs 'THIR-ty'.",
                "According to my I-20, my total cost is thirty-seven thousand five hundred dollars.",
              ],
              [
                "2. R-Colored Vowels (Work, First, Major, Audit, Firm)",
                "In American English, every 'R' is pronounced clearly by curling the tip of the tongue slightly back without touching the roof of the mouth.",
                "I worked for two years at a chartered accounting firm in Lahore.",
              ],
              [
                "3. Primary Syllable Stress on Academic & Finance Words",
                "Put clear energy and higher pitch on the stressed syllable: an-uh-LIT-iks, rek-un-sil-ee-AY-shun, uh-KOUN-ting, juhr-ISD-ik-shun.",
                "My specialization in financial analytics aligns with corporate governance.",
              ],
              [
                "4. Distinction Between /v/ and /w/ (Visa vs We, Vendor vs Window)",
                "For /v/ ('Visa', 'Vendor', 'Variance'), touch your top teeth gently to your lower lip. For /w/ ('Window', 'Wire', 'Working'), round your lips without touching teeth.",
                "We verified every vendor invoice variance before approving the wire transfer.",
              ],
              [
                "5. Thought-Group Pausing & Downward Authority Intonation",
                "Pause for half a second before every financial figure and drop your pitch slightly on the final word of your sentence to project calm confidence.",
                "Upon completing my degree in May 2028, I will return to Pakistan as Senior Finance Manager.",
              ],
            ].map(([title, desc, drill], i) => (
              <div key={i} className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-900">{title}</span>
                  <button
                    onClick={() => speakTextAloud(drill, 0.94)}
                    className="shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded-md bg-emerald-700 text-white font-semibold cursor-pointer"
                  >
                    <Volume2 className="w-3 h-3" /> Hear Drill
                  </button>
                </div>
                <p className="text-slate-600">{desc}</p>
                <p className="font-mono text-[11px] text-emerald-900 font-semibold">Drill: &ldquo;{drill}&rdquo;</p>
              </div>
            ))}
          </div>
        </div>

        {/* Confidence & Anti-Hesitation Trainer */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="text-xs font-mono uppercase text-emerald-700 font-bold">
                Confidence &amp; Mindset Gym
              </span>
              <h3 className="text-base font-extrabold text-slate-900">
                60-Second Non-Stop Speaking &amp; Eye-Contact Challenge
              </h3>
            </div>
            <div className="px-3 py-1.5 rounded-lg bg-slate-900 text-white font-mono font-bold text-sm">
              {confidenceTimeLeft}s
            </div>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">
            <strong>How to Build Unshakable Interview Confidence:</strong> Start the 60-second timer below and answer the current interview prompt out loud while looking directly at your camera lens. Do not stop if you make a small grammar slip—use the <strong>Calm Pause Rule</strong> (take a 1-second breath instead of saying &ldquo;um&rdquo; or &ldquo;uh&rdquo;).
          </p>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => {
                setConfidenceTimeLeft(60);
                setConfidenceTimerRunning(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer"
            >
              <Timer className="w-4 h-4" /> Start 60-Second Confidence Drill
            </button>
            <button
              onClick={() => {
                setConfidenceTimerRunning(false);
                setConfidenceTimeLeft(60);
              }}
              className="px-3 py-2 rounded-lg border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-100 cursor-pointer"
            >
              Reset Timer
            </button>
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-200 text-xs">
            <div className="font-bold text-slate-900">4 Golden Confidence Habits for Consular &amp; Job Interviews:</div>
            <div className="p-2.5 rounded-lg bg-emerald-50/70 border border-emerald-200 text-slate-800">
              <strong>1. First-Sentence Directness:</strong> Answer the exact question in your first 8 words before giving supporting details.
            </div>
            <div className="p-2.5 rounded-lg bg-emerald-50/70 border border-emerald-200 text-slate-800">
              <strong>2. Replace &ldquo;Um/Uh&rdquo; with a Silent Breath:</strong> A 1-second silent pause sounds thoughtful and executive; &ldquo;um&rdquo; sounds nervous.
            </div>
            <div className="p-2.5 rounded-lg bg-emerald-50/70 border border-emerald-200 text-slate-800">
              <strong>3. Anchor Every Claim with a Number:</strong> State your GPA (`3.42`), I-20 cost (`$37,500`), or reconciliation savings (`40%`) crisply.
            </div>
            <div className="p-2.5 rounded-lg bg-emerald-50/70 border border-emerald-200 text-slate-800">
              <strong>4. Smooth Self-Correction:</strong> If you slip on a verb tense, say &ldquo;Rather,&rdquo; state the correct form calmly, and keep smiling.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
