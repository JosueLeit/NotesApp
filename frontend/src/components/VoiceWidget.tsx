"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type Mode = "closed" | "open";
type Status = "idle" | "listening";

type SpeechRecognitionType = typeof window.SpeechRecognition;
type WebkitSpeechRecognitionType = typeof window.webkitSpeechRecognition;

function getRecognitionCtor():
  | (SpeechRecognitionType | WebkitSpeechRecognitionType)
  | null {
  if (typeof window === "undefined") return null;
  return (window.SpeechRecognition ||
    window.webkitSpeechRecognition ||
    null) as any;
}

export function VoiceWidget({
  onTranscript,
  onStop,
  locale = "en-US",
}: {
  // Called continuously as the user speaks (partial & final)
  onTranscript?: (text: string) => void;
  onStop?: () => void;
  locale?: string;
}) {
  const [mode, setMode] = useState<Mode>("closed");
  const [status, setStatus] = useState<Status>("idle");
  const [supported, setSupported] = useState(true);

  const recognitionRef = useRef<any>(null);
  const finalTextRef = useRef(""); // keeps finalized transcript

  const canUseSpeech = useMemo(() => !!getRecognitionCtor(), []);

  useEffect(() => {
    if (!canUseSpeech) {
      setSupported(false);
      return;
    }

    const Ctor = getRecognitionCtor();
    if (!Ctor) {
      setSupported(false);
      return;
    }

    const rec = new Ctor();
    rec.lang = locale;
    rec.continuous = true;
    rec.interimResults = true;

    rec.onstart = () => setStatus("listening");

    rec.onend = () => {
      // If user closed manually, status will be set; otherwise end means idle.
      setStatus("idle");
    };

    rec.onerror = (e: any) => {
      setStatus("idle");
    };

    rec.onresult = (event: any) => {
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const res = event.results[i];
        const transcript = String(res[0]?.transcript || "");
        if (res.isFinal) {
          finalTextRef.current += transcript;
        } else {
          interim += transcript;
        }
      }

      const combined = (finalTextRef.current + interim).trim();
      onTranscript?.(combined);
    };

    recognitionRef.current = rec;

    return () => {
      try {
        rec.onresult = null;
        rec.onend = null;
        rec.onstart = null;
        rec.onerror = null;
        rec.stop?.();
      } catch { }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function open() {
    if (!supported) return;
    setMode("open");
    startListening();
  }

  function close() {
    stopListening();
    setMode("closed");
  }

  function startListening() {
    if (!supported) return;
    setStatus("listening");

    try {
      finalTextRef.current = "";
      recognitionRef.current?.start?.();
    } catch { }
  }

  function stopListening() {
    try {
      recognitionRef.current?.stop?.();
    } catch { }
    setStatus("idle");
    onStop?.();
  }

  // UI states:
  // - closed => headset circle
  // - open + idle => green dot
  // - open + listening => waveform icon
  const showWave = mode === "open" && status === "listening";

  return (
    <>
      <div className="fixed right-6 bottom-6 z-50">
        {/* CLOSED */}
        {mode === "closed" && (
          <button
            type="button"
            onClick={open}
            className="
              w-16 h-16 rounded-full bg-black
              flex items-center justify-center
              shadow-lg cursor-pointer
              transition-transform duration-200 hover:scale-[1.03]
              active:scale-[0.98]
            "
            aria-label="Open voice"
            title={supported ? "Voice" : "Voice not supported"}
          >
            <HeadsetIcon />
          </button>
        )}

        {/* OPEN */}
        {mode === "open" && (
          <div className="flex flex-col items-end gap-3">
            <div
              className="
                w-[240px] max-w-[86vw]
                h-16 rounded-full bg-black
                flex items-center justify-between
                px-8
                shadow-xl
                transition-all duration-300
              "
            >
              <div className="flex gap-3">

                {/* left: mic */}
                <button
                  type="button"
                  onClick={() => {
                    if (!supported) return;
                    if (status === "listening") stopListening();
                    else startListening();
                  }}
                  className="opacity-95 hover:opacity-100 transition"
                  aria-label="Microphone"
                >
                  <MicIcon />
                </button>

                {/* middle: hangup */}
                <button
                  type="button"
                  onClick={close}
                  className="opacity-95 hover:opacity-100 transition cursor-pointer"
                  aria-label="Close"
                >
                  <HangupIcon />
                </button>
              </div>
              <div className="flex">
                {/* right-middle: green dot OR waveform */}
                <div className="flex items-center justify-center w-12">
                  {!showWave ? (
                    <span
                      className="w-4 h-4 rounded-full bg-[#2ecc40] vw-pulse"
                      aria-label="Idle"
                    />
                  ) : (
                    <WaveIcon />
                  )}
                </div>

                {/* right: headset */}
                <div className="opacity-95">
                  <HeadsetIcon />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

/* ---------- Icons (SVG) ---------- */

function HeadsetIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
      <path
        d="M4 12a8 8 0 0 1 16 0"
        stroke="white"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M4.5 12.5v5.2c0 .9.7 1.6 1.6 1.6h1.3c.9 0 1.6-.7 1.6-1.6v-3.4c0-.9-.7-1.6-1.6-1.6H6.1c-.9 0-1.6.7-1.6 1.6Z"
        stroke="white"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M19.5 12.5v5.2c0 .9-.7 1.6-1.6 1.6h-1.3c-.9 0-1.6-.7-1.6-1.6v-3.4c0-.9.7-1.6 1.6-1.6h1.3c.9 0 1.6.7 1.6 1.6Z"
        stroke="white"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function MicIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <path
        d="M12 14a3 3 0 0 0 3-3V7a3 3 0 0 0-6 0v4a3 3 0 0 0 3 3Z"
        stroke="white"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M19 11a7 7 0 0 1-14 0"
        stroke="white"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M12 18v3"
        stroke="white"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function HangupIcon() {
  return (
    <svg fill="#e11d48" width="30px" height="20px" viewBox="0 0 30 20" xmlns="http://www.w3.org/2000/svg">
      <path fillRule="evenodd" d="M14.4267305,12.3239887 C13.8091494,12.1184418 12.9237465,12.0002 11.9967657,12 C11.0703845,11.9998001 10.1850309,12.1179592 9.56735459,12.323626 C9.29781857,12.4133731 9.10254274,12.5124903 8.99818889,12.5994146 L8.99818886,13.4997844 C8.99830883,14.0560874 8.98526108,14.3378275 8.91482312,14.6766528 C8.76529679,15.3959143 8.36503921,15.9530303 7.5979407,15.9971778 C5.57992549,16.3324217 4.23196922,16.5 3.49954722,16.5 C2.04222339,16.5 1,15.1968274 1,14 L1,12.5 C1,8.77610714 6.02664974,5.99871171 11.9971973,6.00000002 C17.9690798,6.00128863 22.993963,8.77688238 22.9935942,12.4728433 C22.9981103,12.6390833 23.0000363,12.8114009 22.9999995,13.0054528 C22.9999727,13.1468201 22.9992073,13.2587316 22.9969405,13.5090552 C22.9947039,13.7560368 22.993963,13.8651358 22.993963,14 C22.993963,15.1895648 21.9503425,16.5 20.4944157,16.5 C19.7626874,16.5 18.4165903,16.332739 16.4017544,15.9981299 C15.3495506,15.9554142 15.0603932,15.1844357 15.0052983,14.044091 C14.9974219,13.8810653 14.9958289,13.7545264 14.9957743,13.5011312 C14.9956956,12.9832104 14.9956891,12.9405386 14.9957547,12.5995238 C14.8913892,12.5126847 14.6961745,12.4136666 14.4267305,12.3239887 Z M6.99818889,13.5 L6.99818889,12.5 C6.99818889,10.7340787 9.20464625,9.99939745 11.9971973,10 C14.7913808,10.0006029 16.9957741,10.7342819 16.9957741,12.5 C16.9956885,12.9366661 16.9956885,12.9366661 16.995774,13.4997844 C16.995822,13.7225055 16.9971357,13.8268559 17.0029681,13.9475751 C17.0051195,13.992103 17.0078746,14.0335402 17.0110607,14.0715206 C18.7614943,14.3571487 19.9381265,14.5 20.4944157,14.5 C20.7329265,14.5 20.993963,14.1722263 20.993963,14 C20.993963,13.8570865 20.9947313,13.7439632 20.9970225,13.4909448 C20.9992358,13.2465315 20.9999742,13.1385601 20.9999995,13.0050735 C21.0000331,12.8280282 20.998305,12.6734088 20.993963,12.5 C20.993963,10.2010869 17.0111151,8.00108196 11.9967657,7.99999998 C6.98400975,7.99891833 3,10.2002196 3,12.5 L3,14 C3,14.1781726 3.2573842,14.5 3.49954722,14.5 C4.05591217,14.5 5.23278898,14.3571098 6.98361703,14.071404 C6.99451507,13.9374564 6.99824508,13.76066 6.99818889,13.5 Z" stroke="#e11d48" />
    </svg>
  );
}

function WaveIcon() {
  return (
    <svg width="44" height="22" viewBox="0 0 44 22" fill="none">
      <path
        d="M4 13c3-8 6-8 9 0s6 8 9 0 6-8 9 0 6 8 10 0"
        stroke="white"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}