import { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import {
  DOLL_ENTRANCE_AUDIO_URL,
  EntrancePhase,
} from '../utils/entranceState';

interface EntranceCurtainProps {
  phase: EntrancePhase;
  onEnter: () => void;
}

const DOLL_CUTOUT_URL = '/assets/doll-cutout.png';

export function EntranceCurtain({ phase, onEnter }: EntranceCurtainProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const isSpinning = phase === 'spinning';

  useEffect(() => {
    const audioEl = audioRef.current;
    return () => {
      if (audioEl) {
        audioEl.pause();
        audioEl.currentTime = 0;
      }
    };
  }, []);

  const handleTriggerEnter = () => {
    if (isSpinning) return;
    const audioEl = audioRef.current;
    if (audioEl) {
      audioEl.currentTime = 0;
      const playPromise = audioEl.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          // Ignore autoplay rejection if browser audio output is blocked
        });
      }
    }
    onEnter();
  };

  return (
    <div
      data-entrance-state={phase}
      className={`min-h-screen w-full relative overflow-hidden flex flex-col items-center justify-center px-4 sm:px-6 py-10 bg-[#4A0B14] text-[#FAF5EE] ${
        isSpinning ? 'animate-entrance-fade-out' : ''
      }`}
    >
      <audio
        ref={audioRef}
        src={DOLL_ENTRANCE_AUDIO_URL}
        preload="auto"
        aria-hidden="true"
        className="hidden"
      />

      {/* Subtle theatrical spotlight backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_38%,rgba(133,39,54,0.68)_0%,rgba(74,11,20,0.92)_52%,rgba(43,5,11,1)_100%)]"
      />

      {/* Subtle hairline stage frame */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-4 sm:inset-8 border border-[#7C2230]/55 rounded-2xl"
      />

      <main className="relative z-10 max-w-2xl w-full flex flex-col items-center text-center">
        <div className="flex items-center justify-center gap-3 sm:gap-4 max-w-full">
          <span
            aria-hidden="true"
            className="hidden sm:block w-10 h-px bg-[#F2C98A]/50 shrink-0"
          />
          <p className="font-serif font-semibold text-sm sm:text-base tracking-[0.22em] uppercase text-[#F2C98A] text-balance">
            GROUP 1 LITERARY ANALYSIS MCB
          </p>
          <span
            aria-hidden="true"
            className="hidden sm:block w-10 h-px bg-[#F2C98A]/50 shrink-0"
          />
        </div>

        {/* Background-removed doll button / centerpiece */}
        <div className="relative mt-6 sm:mt-8 flex flex-col items-center justify-center">
          {/* Warm floor spotlight beneath the doll stand */}
          <div
            aria-hidden="true"
            className={`absolute -bottom-2 w-44 sm:w-52 h-10 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(242,201,138,0.34)_0%,rgba(242,201,138,0)_72%)] transition-transform duration-700 ${
              isSpinning ? 'scale-125 opacity-95' : 'scale-100 opacity-75'
            }`}
          />

          <button
            type="button"
            onClick={handleTriggerEnter}
            disabled={isSpinning}
            aria-label={
              isSpinning
                ? 'Opening A Doll’s House main page'
                : 'Enter A Doll’s House main page'
            }
            className="group relative flex items-center justify-center p-2 rounded-2xl cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F2C98A] disabled:cursor-wait"
          >
            {!imgFailed ? (
              <img
                src={DOLL_CUTOUT_URL}
                alt="Porcelain doll in a cream lace dress holding a folded letter"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className={`h-[260px] sm:h-[320px] lg:h-[360px] w-auto object-contain select-none drop-shadow-[0_18px_28px_rgba(0,0,0,0.55)] ${
                  isSpinning
                    ? 'animate-doll-spin'
                    : 'transition-transform duration-300 group-hover:scale-[1.03]'
                }`}
              />
            ) : (
              <div
                className={`w-48 h-72 flex flex-col items-center justify-center border border-[#7C2230] rounded-xl bg-[#5D121E]/70 p-6 ${
                  isSpinning ? 'animate-doll-spin' : ''
                }`}
              >
                <span className="font-serif text-2xl text-[#FAF5EE]">
                  A Doll’s House
                </span>
                <span className="mt-2 text-xs text-[#E6CFD3]">
                  Act I · Parlor Door
                </span>
              </div>
            )}
          </button>
        </div>

        <h1
          className="mt-5 font-serif font-bold text-[#FAF5EE] tracking-[-0.015em] leading-[1.06] text-balance"
          style={{ fontSize: 'clamp(2.5rem, 5vw, 4rem)' }}
        >
          A Doll’s House
        </h1>

        <p className="mt-3 font-serif italic text-lg sm:text-xl text-[#F3E3E5] max-w-lg leading-snug tracking-[0.01em]">
          Step inside our ten-member production archive, character studies, and final act tableau.
        </p>

        <div className="mt-7 flex flex-col items-center gap-3">
          <button
            type="button"
            onClick={handleTriggerEnter}
            disabled={isSpinning}
            className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-md bg-[#FAF5EE] text-[#4A0B14] text-sm font-semibold tracking-wide shadow-[0_12px_28px_rgba(0,0,0,0.35)] hover:bg-[#F2C98A] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F2C98A] disabled:opacity-90 disabled:cursor-wait"
          >
            <span>{isSpinning ? 'Entering Stage…' : 'Enter Main Page'}</span>
            <ArrowRight
              className={`w-4 h-4 transition-transform duration-200 ${
                isSpinning ? 'translate-x-1' : ''
              }`}
              aria-hidden="true"
            />
          </button>
        </div>
      </main>
    </div>
  );
}
