import React, { useState, useRef } from "react";
import {
  Mic,
  Square,
  Sparkles,
  Volume2,
  X,
  PlusCircle,
  Loader2,
} from "lucide-react";
import { speakTextAloud, stopSpeakingAloud } from "../utils/audioHelper";
import { evaluateAnswerFreeClient } from "../utils/freeCoachEngine";

interface AiSpeakingCoachModalProps {
  isOpen: boolean;
  onClose: () => void;
  contextType: "Daily Speaking" | "US Student Visa" | "University Admission" | "Accounting Interview" | "IELTS / Duolingo";
  questionPrompt: string;
  modelAnswer: string;
  dayNumber?: number;
  onAddMistake?: (original: string, corrected: string, explanation: string) => void;
  onSaveTranscript?: (transcript: string) => void;
}

function getSupportedMimeType(): string {
  if (typeof window === "undefined" || typeof MediaRecorder === "undefined") return "";
  const types = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"];
  for (const t of types) {
    try {
      if (MediaRecorder.isTypeSupported(t)) return t;
    } catch {
      // Ignore
    }
  }
  return "";
}

export const AiSpeakingCoachModal: React.FC<AiSpeakingCoachModalProps> = ({
  isOpen,
  onClose,
  contextType,
  questionPrompt,
  modelAnswer,
  dayNumber = 1,
  onAddMistake,
  onSaveTranscript,
}) => {
  const [userResponse, setUserResponse] = useState("");
  const [liveInterim, setLiveInterim] = useState("");
  const [recordedAudioUrl, setRecordedAudioUrl] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [feedback, setFeedback] = useState<any | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const speechRecRef = useRef<any>(null);
  const recognizedRef = useRef<string>("");

  if (!isOpen) return null;

  const startRecording = async () => {
    setErrorMsg(null);
    setLiveInterim("");
    recognizedRef.current = "";
    stopSpeakingAloud();

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      const mime = getSupportedMimeType();
      const recorder = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
      chunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const actualMime = recorder.mimeType || mime || "audio/webm";
        const audioBlob = new Blob(chunksRef.current, { type: actualMime });
        if (audioBlob.size > 0) {
          setRecordedAudioUrl(URL.createObjectURL(audioBlob));
          if (!recognizedRef.current.trim()) {
            await transcribeAudio(audioBlob, actualMime);
          }
        }
      };

      recorder.start(250);
      mediaRecorderRef.current = recorder;
      setIsRecording(true);
      setRecordingSeconds(0);
      timerRef.current = window.setInterval(() => {
        setRecordingSeconds((s) => s + 1);
      }, 1000);
    } catch {
      setErrorMsg("Microphone permission could not be accessed. You can also type or paste your spoken answer below.");
      return;
    }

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
            const tr = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
              finalChunk += tr + " ";
            } else {
              interimChunk += tr;
            }
          }
          if (finalChunk.trim()) {
            recognizedRef.current = `${recognizedRef.current} ${finalChunk.trim()}`.trim();
            setUserResponse((prev) => (prev ? `${prev} ${finalChunk.trim()}` : finalChunk.trim()));
          }
          setLiveInterim(interimChunk);
        };
        recognition.start();
        speechRecRef.current = recognition;
      } catch {
        // Ignore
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
    if (liveInterim.trim() && !recognizedRef.current.includes(liveInterim.trim())) {
      const extra = liveInterim.trim();
      recognizedRef.current = `${recognizedRef.current} ${extra}`.trim();
      setUserResponse((prev) => (prev ? `${prev} ${extra}` : extra));
    }
    setLiveInterim("");

    if (mediaRecorderRef.current && isRecording) {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // Ignore
      }
      setIsRecording(false);
      if (timerRef.current) clearInterval(timerRef.current);
    }
  };

  const transcribeAudio = async (blob: Blob, mimeType: string) => {
    setIsTranscribing(true);
    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const str = reader.result as string;
        const base64data = str?.includes(",") ? str.split(",")[1] : "";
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
            targetSentence: questionPrompt,
          }),
        });
        const data = await res.json();
        if (data.transcript) {
          setUserResponse((prev) => (prev ? `${prev} ${data.transcript}` : data.transcript));
          if (onSaveTranscript) onSaveTranscript(data.transcript);
        }
        setIsTranscribing(false);
      };
      reader.readAsDataURL(blob);
    } catch {
      setIsTranscribing(false);
    }
  };

  const evaluateAnswer = async () => {
    const finalAns = (userResponse || liveInterim).trim();
    if (!finalAns) return;
    if (isRecording) stopRecording();
    setIsEvaluating(true);
    setErrorMsg(null);
    let data: any = null;
    try {
      const res = await fetch("/api/evaluate-speaking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contextType,
          question: questionPrompt,
          userAnswer: finalAns,
          targetModelAnswer: modelAnswer,
        }),
      });
      if (res.ok) {
        data = await res.json();
      }
    } catch {
      // Static hosting or offline — use 100% Free Client Engine
    }
    if (!data || data.error) {
      data = evaluateAnswerFreeClient(finalAns, modelAnswer, contextType);
    }
    setFeedback(data);
    if (onSaveTranscript) onSaveTranscript(finalAns);
    if (data.polishedVersion) {
      speakTextAloud(data.polishedVersion);
    }
    setIsEvaluating(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white border border-slate-200 rounded-xl max-w-3xl w-full shadow-2xl overflow-hidden my-8">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-900 text-white">
          <div>
            <span className="text-xs font-mono uppercase tracking-wider text-emerald-400">
              {contextType} • Day {dayNumber} Live Voice Studio
            </span>
            <h3 className="text-lg font-bold mt-0.5">Speaking &amp; Interview Practice Studio</h3>
          </div>
          <button
            onClick={() => {
              stopSpeakingAloud();
              onClose();
            }}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[82vh] overflow-y-auto">
          {/* Prompt Box */}
          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  Interviewer / Speaking Prompt
                </p>
                <p className="text-base font-bold text-slate-900">{questionPrompt}</p>
              </div>
              <button
                onClick={() => speakTextAloud(questionPrompt)}
                className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <Volume2 className="w-4 h-4 text-emerald-600" />
                Hear Question
              </button>
            </div>

            <div className="mt-3 pt-3 border-t border-slate-200/80">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-semibold text-emerald-800">Model Answer Reference:</span>
                <button
                  onClick={() => speakTextAloud(modelAnswer)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5" /> Listen to Model Answer
                </button>
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">{modelAnswer}</p>
            </div>
          </div>

          {/* Microphone & Response Input */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <label className="text-sm font-bold text-slate-800">
                Record Your Voice or Type Your Spoken Response:
              </label>
              <div className="flex flex-wrap items-center gap-2">
                {!isRecording ? (
                  <button
                    onClick={startRecording}
                    disabled={isTranscribing}
                    className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
                  >
                    <Mic className="w-4 h-4" />
                    Record Spoken Answer
                  </button>
                ) : (
                  <button
                    onClick={stopRecording}
                    className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-amber-400 text-slate-950 text-xs font-extrabold cursor-pointer"
                  >
                    <Square className="w-3.5 h-3.5 fill-slate-950" />
                    Stop Recording ({recordingSeconds}s)
                  </button>
                )}

                {recordedAudioUrl && (
                  <audio controls src={recordedAudioUrl} className="h-8 max-w-[180px]" />
                )}
              </div>
            </div>

            {liveInterim && (
              <div className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-md px-3 py-1.5 mb-2 font-mono">
                Listening live: &ldquo;{liveInterim}&rdquo;
              </div>
            )}

            {isTranscribing && (
              <div className="flex items-center gap-2 text-xs text-emerald-700 font-medium mb-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                Transcribing your spoken English audio...
              </div>
            )}

            <textarea
              rows={4}
              value={userResponse}
              onChange={(e) => setUserResponse(e.target.value)}
              placeholder="Speak into your microphone or type what you would say in the interview..."
              className="w-full rounded-lg border border-slate-300 p-3 text-sm text-slate-900 focus:border-emerald-600 focus:outline-hidden"
            />

            {errorMsg && (
              <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-md p-2 mt-2">
                {errorMsg}
              </p>
            )}

            <div className="mt-3 flex justify-end gap-2">
              {userResponse.trim() && (
                <button
                  onClick={() => speakTextAloud(userResponse)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5 text-emerald-700" /> Hear My Answer
                </button>
              )}
              <button
                onClick={evaluateAnswer}
                disabled={isEvaluating || (!userResponse.trim() && !liveInterim.trim())}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                {isEvaluating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Evaluating Your English...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Get Coach Evaluation &amp; Band Score
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Feedback Display */}
          {feedback && (
            <div className="space-y-4 pt-3 border-t border-slate-200">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200">
                  <div className="text-xs text-emerald-700 font-medium">Overall Score</div>
                  <div className="text-xl font-bold font-mono text-emerald-950">{feedback.overallScore}/100</div>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="text-xs text-slate-500 font-medium">Estimated Level</div>
                  <div className="text-sm font-bold text-slate-900 mt-0.5">{feedback.cefrAndBand}</div>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="text-xs text-slate-500 font-medium">Grammar &amp; Vocab</div>
                  <div className="text-sm font-bold font-mono text-slate-900 mt-0.5">
                    G: {feedback.grammarScore}/25 • V: {feedback.vocabularyScore}/25
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="text-xs text-slate-500 font-medium">Fluency &amp; Content</div>
                  <div className="text-sm font-bold font-mono text-slate-900 mt-0.5">
                    F: {feedback.fluencyScore}/25 • C: {feedback.contentRelevanceScore}/25
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-lg bg-emerald-950 text-white">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-mono uppercase tracking-wider text-emerald-400">
                    Polished Natural Upgrade of Your Answer
                  </span>
                  <button
                    onClick={() => speakTextAloud(feedback.polishedVersion)}
                    className="inline-flex items-center gap-1 text-xs text-emerald-300 hover:underline cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" /> Listen
                  </button>
                </div>
                <p className="text-sm leading-relaxed">{feedback.polishedVersion}</p>
                {feedback.romanUrduCoachNote && (
                  <p className="text-xs text-emerald-300 mt-2 pt-2 border-t border-emerald-800">
                    <strong>Roman Urdu Coach Tip:</strong> {feedback.romanUrduCoachNote}
                  </p>
                )}
              </div>

              {feedback.grammarCorrections?.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                    Specific Corrections (Click to save to Worksheet 17 Mistake Log)
                  </h4>
                  {feedback.grammarCorrections.map((c: any, i: number) => (
                    <div
                      key={i}
                      className="p-3 rounded-lg bg-amber-50/70 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                    >
                      <div>
                        <span className="line-through text-rose-700 font-medium mr-2">{c.original}</span>
                        <span className="text-emerald-800 font-bold">→ {c.corrected}</span>
                        <p className="text-slate-600 mt-0.5">{c.explanation}</p>
                      </div>
                      {onAddMistake && (
                        <button
                          onClick={() => onAddMistake(c.original, c.corrected, c.explanation)}
                          className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-amber-300 text-amber-900 font-semibold hover:bg-amber-100 cursor-pointer"
                        >
                          <PlusCircle className="w-3.5 h-3.5" /> Add to Mistake Log
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {feedback.nextFollowUpQuestion && (
                <div className="p-3 rounded-lg bg-slate-100 border border-slate-200 text-xs flex items-center justify-between gap-2">
                  <div>
                    <span className="font-bold text-slate-800">Likely Next Follow-Up Question: </span>
                    <span className="text-slate-700">{feedback.nextFollowUpQuestion}</span>
                  </div>
                  <button
                    onClick={() => speakTextAloud(feedback.nextFollowUpQuestion)}
                    className="shrink-0 inline-flex items-center gap-1 text-emerald-700 font-bold hover:underline cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" /> Hear
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
