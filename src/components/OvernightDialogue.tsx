import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronRight, Dices, Moon, Sun, Tent, Home, Sparkles, AlertTriangle } from 'lucide-react';
import { OvernightLine } from '../game/overnight';

export interface OvernightChoice {
  id: string;
  label: string;
  hint?: string;
  icon?: 'tent' | 'home';
}

export interface OvernightScript {
  /** Đổi key thì hộp thoại chạy lại từ câu đầu. */
  key: string;
  title: string;
  tone: 'night' | 'good' | 'bad' | 'morning';
  d100?: number;
  lines: OvernightLine[];
  choices?: OvernightChoice[];
  /** Hiện dưới câu cuối, ví dụ "+1 Bạc hà sương". */
  summary?: string;
  finishLabel?: string;
  /** Hình minh họa (ví dụ con vật gây chuyện) hiện phía trên hộp thoại. */
  art?: string;
}

interface Props {
  script: OvernightScript;
  onChoose: (choiceId: string) => void;
  onFinish: () => void;
}

const speakerLabel = (line: OvernightLine) =>
  line.speaker === 'self' ? 'Bạn (tự nhủ)' : line.speaker === 'other' ? line.name || '???' : null;

export const OvernightDialogue: React.FC<Props> = ({ script, onChoose, onFinish }) => {
  const [step, setStep] = useState(0);
  useEffect(() => setStep(0), [script.key]);

  const line = script.lines[Math.min(step, script.lines.length - 1)];
  const isLast = step >= script.lines.length - 1;
  const advance = () => {
    if (!isLast) setStep((s) => s + 1);
  };

  const ToneIcon =
    script.tone === 'morning' ? Sun : script.tone === 'good' ? Sparkles : script.tone === 'bad' ? AlertTriangle : Moon;
  const toneColor =
    script.tone === 'morning'
      ? 'text-[#b45309] bg-[#fef3c7] border-[#f5d48a]'
      : script.tone === 'good'
        ? 'text-[#0f766e] bg-[#ccfbf1] border-[#99e6d8]'
        : script.tone === 'bad'
          ? 'text-[#991b1b] bg-[#fef2f2] border-[#fecaca]'
          : 'text-[#5d4677] bg-[#ede9fe] border-[#ddd6fe]';

  return (
    <motion.div
      key="overnight-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="absolute inset-0 z-[45] flex flex-col items-center justify-end gap-2 px-3 pb-3 sm:px-6 sm:pb-5"
      style={{
        background:
          script.tone === 'morning'
            ? 'linear-gradient(to top, rgba(60,40,10,0.45), rgba(60,40,10,0) 55%)'
            : 'linear-gradient(to top, rgba(8,10,28,0.72), rgba(8,10,28,0.18) 60%, rgba(8,10,28,0) 100%)',
      }}
    >
      {script.art && (
        <motion.img
          key={`art-${script.art}`}
          src={script.art}
          alt=""
          aria-hidden="true"
          draggable={false}
          initial={{ opacity: 0, y: 10, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none select-none w-auto max-w-[min(90%,520px)] h-[clamp(140px,34vh,300px)] object-contain drop-shadow-[0_8px_16px_rgba(0,0,0,0.5)]"
        />
      )}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-3xl rounded-2xl border-2 border-[#7c5c3c] bg-[#fbf6ec]/97 text-[#2c221a] shadow-2xl overflow-hidden"
      >
        <div className="flex items-center justify-between gap-2 border-b border-[#dfd1ba] bg-[#f3ead8] px-4 py-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className={`inline-flex items-center justify-center w-7 h-7 rounded-lg border ${toneColor}`}>
              <ToneIcon className="w-4 h-4" />
            </span>
            <span className="font-display text-sm sm:text-base font-bold truncate">{script.title}</span>
          </div>
          {typeof script.d100 === 'number' && (
            <span className="inline-flex items-center gap-1 rounded-md bg-[#fef3c7] border border-[#f59e0b] px-2 py-0.5 text-[12px] font-bold text-[#92400e] tabular-nums shrink-0">
              <Dices className="w-3.5 h-3.5" />
              d100: {script.d100}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={advance}
          disabled={isLast}
          className="block w-full text-left px-4 pt-3 pb-2 cursor-pointer disabled:cursor-default"
        >
          {speakerLabel(line) && (
            <div
              className={`text-[12px] font-bold uppercase tracking-wide mb-1 ${
                line.speaker === 'self' ? 'text-[#5d4677]' : 'text-[#b45309]'
              }`}
            >
              {speakerLabel(line)}
            </div>
          )}
          <AnimatePresence mode="wait">
            <motion.p
              key={`${script.key}-${step}`}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className={`text-sm sm:text-[15px] leading-relaxed min-h-[2.6rem] ${
                line.speaker === 'narrator' ? 'italic text-[#47382b]' : 'text-[#2c221a]'
              }`}
            >
              {line.speaker === 'narrator' ? line.text : `“${line.text}”`}
            </motion.p>
          </AnimatePresence>
          {isLast && script.summary && (
            <div className="mt-2 inline-flex rounded-lg border border-[#dfd1ba] bg-white px-2.5 py-1 text-xs font-semibold text-[#47382b]">
              {script.summary}
            </div>
          )}
        </button>

        <div className="px-4 pb-3 pt-1 border-t border-[#e5d8c3]">
          {!isLast ? (
            <div className="flex items-center justify-between gap-2 pt-2">
              <span className="text-[12px] text-[#8a7660] tabular-nums">
                {step + 1}/{script.lines.length}
              </span>
              <button
                type="button"
                onClick={advance}
                className="inline-flex items-center gap-1 rounded-xl bg-[#5d4677] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#4a3761] transition-colors cursor-pointer"
              >
                Tiếp
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : script.choices && script.choices.length > 0 ? (
            <div className="grid gap-2 pt-2 sm:grid-cols-2">
              {script.choices.map((c, i) => {
                const Icon = c.icon === 'tent' ? Tent : c.icon === 'home' ? Home : ChevronRight;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => onChoose(c.id)}
                    className={`flex items-start gap-2 rounded-xl px-3.5 py-2 text-left transition-colors cursor-pointer ${
                      i === 0
                        ? 'bg-[#5d4677] text-white hover:bg-[#4a3761]'
                        : 'border border-[#bfa98a] bg-white text-[#2c221a] hover:bg-[#f3ead8]'
                    }`}
                  >
                    <Icon className="w-4 h-4 mt-0.5 shrink-0" />
                    <span className="min-w-0">
                      <span className="block text-xs sm:text-sm font-bold">{c.label}</span>
                      {c.hint && (
                        <span className={`block text-[12px] ${i === 0 ? 'text-white/80' : 'text-[#6d5a47]'}`}>
                          {c.hint}
                        </span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={onFinish}
                className="inline-flex items-center gap-1 rounded-xl bg-[#5d4677] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#4a3761] transition-colors cursor-pointer"
              >
                {script.finishLabel || 'Tiếp tục'}
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};
