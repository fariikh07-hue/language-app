// Robust Cross-Browser & Mobile Text-to-Speech Helper
// Fixes Chrome/Safari synchronous cancel() bug, preloads voices, and provides Server TTS fallback

let cachedVoices: SpeechSynthesisVoice[] = [];
let currentAudioElement: HTMLAudioElement | null = null;
let speakTimeoutId: number | null = null;

if (typeof window !== "undefined" && "speechSynthesis" in window) {
  const loadVoices = () => {
    cachedVoices = window.speechSynthesis.getVoices() || [];
  };
  loadVoices();
  if (typeof window.speechSynthesis.onvoiceschanged !== "undefined") {
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }
}

async function playServerTtsFallback(text: string): Promise<void> {
  try {
    const res = await fetch("/api/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
    if (!res.ok) return;
    const data = await res.json();
    if (data.audioBase64) {
      if (currentAudioElement) {
        currentAudioElement.pause();
        currentAudioElement = null;
      }
      const audio = new Audio(`data:${data.mimeType || "audio/wav"};base64,${data.audioBase64}`);
      currentAudioElement = audio;
      await audio.play();
    }
  } catch {
    // Ignore if offline
  }
}

export function speakTextAloud(text: string, rate = 0.96): void {
  if (typeof window === "undefined" || !text?.trim()) return;

  const cleanText = text.replace(/["“”]/g, "").trim();

  // Stop any playing HTMLAudioElement
  if (currentAudioElement) {
    currentAudioElement.pause();
    currentAudioElement = null;
  }

  if (speakTimeoutId) {
    window.clearTimeout(speakTimeoutId);
    speakTimeoutId = null;
  }

  if ("speechSynthesis" in window) {
    try {
      window.speechSynthesis.cancel();
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }
    } catch {
      // Ignore cancel errors
    }

    // Wait 60ms after cancel() so Chrome/Mobile Safari doesn't swallow the new utterance
    speakTimeoutId = window.setTimeout(() => {
      try {
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }
        const utterance = new SpeechSynthesisUtterance(cleanText);
        utterance.lang = "en-US";
        utterance.rate = rate;
        utterance.pitch = 1.0;
        utterance.volume = 1.0;

        const voices =
          cachedVoices.length > 0 ? cachedVoices : window.speechSynthesis.getVoices() || [];
        const preferred =
          voices.find(
            (v) =>
              v.lang.startsWith("en-US") &&
              (v.name.includes("Natural") ||
                v.name.includes("Google") ||
                v.name.includes("Samantha") ||
                v.name.includes("Aria") ||
                v.name.includes("Guy"))
          ) ||
          voices.find((v) => v.lang.startsWith("en-US")) ||
          voices.find((v) => v.lang.startsWith("en"));

        if (preferred) {
          utterance.voice = preferred;
        }

        utterance.onerror = (e) => {
          if (e.error !== "canceled" && e.error !== "interrupted") {
            playServerTtsFallback(cleanText);
          }
        };

        // Keep reference on window to prevent Chrome garbage-collecting long utterances mid-speech
        (window as any).__activeUtterance = utterance;
        window.speechSynthesis.speak(utterance);
      } catch {
        playServerTtsFallback(cleanText);
      }
    }, 60);
  } else {
    playServerTtsFallback(cleanText);
  }
}

export function stopSpeakingAloud(): void {
  if (speakTimeoutId) {
    window.clearTimeout(speakTimeoutId);
    speakTimeoutId = null;
  }
  if (currentAudioElement) {
    currentAudioElement.pause();
    currentAudioElement = null;
  }
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore
    }
  }
}
