"use client";
import { Check, Contrast, RotateCcw, X } from "lucide-react";
import { useState, type CSSProperties } from "react";
import { SAMPLE_CRITERIA, SAMPLE_RESULT, SAMPLE_SENTENCES } from "./voice-sample";

// The hero: a candidate's voice turning into words, each criterion getting its result with the quote that proves it, then the
// score. Timing is a plain schedule (seconds); see the vd-* classes in globals.css. The only client state is the replay
// button: changing `key` remounts the block, which restarts every CSS animation inside it.

const STATUS = {
  met: { text: "Uyğundur", Icon: Check, className: "text-success-on-dark" },
  partial: { text: "Qismən", Icon: Contrast, className: "text-warning-on-dark" },
  not_met: { text: "Uyğun deyil", Icon: X, className: "text-danger-on-dark" },
  unknown: { text: "Məlumat yoxdur", Icon: Contrast, className: "text-neutral-on-dark" },
} as const;
const BAND = {
  high: { text: "Yüksək uyğunluq", className: "text-success-on-dark" },
  medium: { text: "Orta uyğunluq", className: "text-warning-on-dark" },
  low: { text: "Aşağı uyğunluq", className: "text-neutral-on-dark" },
} as const;

const WORD_START = 0.9; // first word appears
const WORD_STEP = 0.2; // one word every 0.2 s
const words = SAMPLE_SENTENCES.map((s) => s.text.split(" "));
const SPEECH_END = WORD_START + words.flat().length * WORD_STEP + 0.3; // waveform settles, label flips
const RESULT_START = SPEECH_END + 0.4;
const RESULT_STEP = 0.7;
const SCORE_START = RESULT_START + SAMPLE_CRITERIA.length * RESULT_STEP + 0.2;

const at = (seconds: number) => ({ "--t": `${seconds.toFixed(2)}s` }) as CSSProperties;

// Deterministic "voice-like" bar heights and speeds (same on server and client, so no hydration mismatch).
const BARS = Array.from({ length: 40 }, (_, i) => ({
  height: Math.round((0.3 + 0.7 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6))) * 100),
  style: { "--w": `${((i % 9) * 0.07).toFixed(2)}s`, "--d": `${(0.7 + (i % 5) * 0.12).toFixed(2)}s` } as CSSProperties,
}));

export function VoiceDemo() {
  const [run, setRun] = useState(0);
  const band = BAND[SAMPLE_RESULT.band];

  return (
    <figure className="mx-auto w-full max-w-[620px] rounded-lg bg-ink-raised p-5 sm:p-8">
      <div key={run}>
        <div className="flex items-center justify-between text-[12px] uppercase tracking-[0.08em] text-white/50">
          <span className="grid">
            <span className="vd-out col-start-1 row-start-1 inline-flex items-center gap-2" style={at(SPEECH_END)}>
              <span aria-hidden className="size-2 animate-pulse rounded-full bg-danger-on-dark" />Namizəd danışır
            </span>
            <span className="vd-in col-start-1 row-start-1 inline-flex items-center gap-2" style={at(SPEECH_END)}>
              <Check aria-hidden className="size-3.5 text-accent" />Yazıya çevrildi
            </span>
          </span>
          <span>Nümunə cavab</span>
        </div>

        <div aria-hidden className="vd-wave mt-5 flex h-11 items-center gap-[3px]" style={at(SPEECH_END)}>
          {BARS.map((bar, i) => (
            <span key={i} className="vd-bar w-full rounded-full bg-accent" style={{ ...bar.style, height: `${bar.height}%` }} />
          ))}
        </div>

        <p className="mt-5 text-[15px] leading-7 text-white/85">
          {SAMPLE_SENTENCES.map((sentence, si) => {
            const before = words.slice(0, si).reduce((n, w) => n + w.length, 0);
            return (
              <span key={sentence.criterionId} className="vd-quote" style={at(RESULT_START + si * RESULT_STEP)}>
                {words[si]!.map((word, wi) => (
                  <span key={wi} className="vd-in" style={at(WORD_START + (before + wi) * WORD_STEP)}>{word} </span>
                ))}
              </span>
            );
          })}
        </p>

        <ul className="mt-6 border-t border-ink-high">
          {SAMPLE_CRITERIA.map((criterion, i) => {
            const result = SAMPLE_RESULT.breakdown[i]!;
            const look = STATUS[result.status];
            const t = RESULT_START + i * RESULT_STEP;
            return (
              <li key={criterion.id} className="flex items-center justify-between gap-4 border-b border-ink-high py-3.5">
                <span>
                  <span className="block text-sm text-white">{criterion.label}</span>
                  <span className="block text-[11px] text-white/40">Prioritet {criterion.priority} / 5</span>
                </span>
                <span className="grid justify-items-end">
                  <span aria-hidden className="vd-out col-start-1 row-start-1 text-white/30" style={at(t)}>…</span>
                  <span className={`vd-in col-start-1 row-start-1 inline-flex items-center gap-1.5 text-[13px] ${look.className}`} style={at(t)}>
                    <look.Icon aria-hidden className="size-4" />{look.text}
                  </span>
                </span>
              </li>
            );
          })}
        </ul>

        <div className="mt-5 flex items-baseline gap-3">
          <span className="font-display text-6xl font-medium tabular-nums tracking-[-0.05em]">
            <span className="sr-only">{SAMPLE_RESULT.score}</span>
            <span aria-hidden className="vd-score" style={{ ...at(SCORE_START), "--score": SAMPLE_RESULT.score } as CSSProperties} />
          </span>
          <span className="text-sm text-white/40">/ 100</span>
          <span className={`vd-in text-sm ${band.className}`} style={at(SCORE_START + 1.1)}>{band.text}</span>
        </div>
      </div>

      <figcaption className="mt-5 flex items-center justify-between gap-4 border-t border-ink-high pt-4 text-[12px] leading-5 text-white/45">
        <span>Bal saytın istifadə etdiyi eyni hesablama kodu ilə çıxarılıb. Süni intellekt yalnız tövsiyə edir, qərar HR-ındır.</span>
        <button type="button" onClick={() => setRun((n) => n + 1)} className="inline-flex shrink-0 items-center gap-1.5 rounded-md px-2 py-1.5 text-white/70 hover:text-white">
          <RotateCcw aria-hidden className="size-3.5" />Təkrar
        </button>
      </figcaption>
    </figure>
  );
}
