import { Gift, Sparkles } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  MAX_ATTEMPTS,
  SPIN_OUTCOME_SEQUENCE,
  WHEEL_SLICES,
  type SliceIconKind,
} from '../data/wheelConfig';
import { audioEngine } from '../utils/audio';

interface WheelOfFortuneProps {
  attemptsUsed: number;
  onSpinStart: () => void;
  onSpinComplete: (attemptNumber: number, sliceIndex: number) => void;
  onOpenFinalSummary: () => void;
  onBackToCelebration: () => void;
}

const SLICE_COUNT = WHEEL_SLICES.length;
const SLICE_ANGLE = 360 / SLICE_COUNT; // 45 deg per triangular slice
const CX = 250;
const CY = 250;
const RADIUS = 216;

function polarToCartesian(cx: number, cy: number, r: number, angleFromTopDeg: number) {
  const rad = ((angleFromTopDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeSlicePath(index: number) {
  const startAngle = index * SLICE_ANGLE - SLICE_ANGLE / 2;
  const endAngle = index * SLICE_ANGLE + SLICE_ANGLE / 2;
  const start = polarToCartesian(CX, CY, RADIUS, endAngle);
  const end = polarToCartesian(CX, CY, RADIUS, startAngle);
  return `M ${CX} ${CY} L ${end.x} ${end.y} A ${RADIUS} ${RADIUS} 0 0 1 ${start.x} ${start.y} Z`;
}

function SliceIcon({ kind, color }: { kind: SliceIconKind; color: string }) {
  switch (kind) {
    case 'car':
      return (
        <g stroke={color} strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M-13 5 L-10 -3 Q-8 -6 -4 -6 L4 -6 Q8 -6 10 -3 L13 5 Z" />
          <line x1="-15" y1="5" x2="15" y2="5" />
          <circle cx="-8" cy="7.5" r="2.8" fill={color} stroke="none" />
          <circle cx="8" cy="7.5" r="2.8" fill={color} stroke="none" />
        </g>
      );
    case 'phone':
      return (
        <g stroke={color} strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <rect x="-8" y="-12" width="16" height="24" rx="3" />
          <line x1="-2.5" y1="-8.5" x2="2.5" y2="-8.5" />
          <circle cx="0" cy="8.2" r="1.1" fill={color} stroke="none" />
        </g>
      );
    case 'cash100':
    case 'cash500':
      return (
        <g stroke={color} strokeWidth="2.1" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <rect x="-14" y="-8.5" width="28" height="17" rx="2.5" />
          <circle cx="0" cy="0" r="3.8" />
          <circle cx="-9" cy="0" r="1.1" fill={color} stroke="none" />
          <circle cx="9" cy="0" r="1.1" fill={color} stroke="none" />
        </g>
      );
    case 'perfume':
      return (
        <g stroke={color} strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <rect x="-5" y="-13" width="10" height="5" rx="1.2" />
          <line x1="0" y1="-8" x2="0" y2="-5" />
          <path d="M-9 10 L-10 0 Q-10 -5 -4 -5 L4 -5 Q10 -5 10 0 L9 10 Q8.5 12.5 5 12.5 L-5 12.5 Q-8.5 12.5 -9 10 Z" />
          <path d="M-4 3 Q0 6 4 3" />
        </g>
      );
    case 'retry':
    default:
      return (
        <g stroke={color} strokeWidth="2.1" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M0 -10 A10 10 0 1 1 -8.6 5" />
          <polyline points="-12,-3 -8.6,5 -1,2" />
        </g>
      );
  }
}

/**
 * Suspenseful nail-biting easing curve:
 * fast exhilarating launch followed by a long agonizing slow-roll past the last few wedges.
 */
function easeOutSuspense(t: number): number {
  return 1 - Math.pow(1 - t, 3.15);
}

export function WheelOfFortune({
  attemptsUsed,
  onSpinStart,
  onSpinComplete,
  onOpenFinalSummary,
  onBackToCelebration,
}: WheelOfFortuneProps) {
  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [pointerKick, setPointerKick] = useState(0);
  const [isSuspensePhase, setIsSuspensePhase] = useState(false);

  const rotationRef = useRef(0);
  const rafRef = useRef<number>(0);
  const lastBoundaryRef = useRef<number>(0);
  const lastHeartbeatRef = useRef<number>(0);
  const pointerTimeoutRef = useRef<number>(0);
  const revealTimeoutRef = useRef<number>(0);

  const allDone = attemptsUsed >= MAX_ATTEMPTS;
  const remainingAttempts = Math.max(0, MAX_ATTEMPTS - attemptsUsed);

  useEffect(() => {
    return () => {
      cancelAnimationFrame(rafRef.current);
      window.clearTimeout(pointerTimeoutRef.current);
      window.clearTimeout(revealTimeoutRef.current);
    };
  }, []);

  const triggerPointerKick = useCallback((strength = 18) => {
    setPointerKick(-strength);
    window.clearTimeout(pointerTimeoutRef.current);
    pointerTimeoutRef.current = window.setTimeout(() => {
      setPointerKick(0);
    }, 78);
  }, []);

  const handleSpin = useCallback(() => {
    if (isSpinning || allDone) return;

    const attemptIndex = attemptsUsed; // 0, 1, 2
    const targetSliceIndex = SPIN_OUTCOME_SEQUENCE[attemptIndex];

    // Land dead-center on the exact chosen slice directly under the top arrow
    const desiredMod = (360 - targetSliceIndex * SLICE_ANGLE) % 360;
    const currentRot = rotationRef.current;
    const currentMod = ((currentRot % 360) + 360) % 360;
    const deltaToTarget = (desiredMod - currentMod + 360) % 360;

    // Extended high-tension spin duration and revolutions
    const fullSpins = 11 + Math.floor(Math.random() * 4); // 11, 12, 13, or 14 turns
    const totalDelta = fullSpins * 360 + deltaToTarget;
    const startRot = currentRot;
    const targetRot = startRot + totalDelta;
    const durationMs = 9500 + Math.random() * 1700; // 9.5s - 11.2s

    onSpinStart();
    setIsSpinning(true);
    setIsSuspensePhase(false);
    audioEngine.playClick();

    // Boundaries occur every 45° offset by 22.5°
    lastBoundaryRef.current = Math.floor((startRot + 22.5) / SLICE_ANGLE);
    lastHeartbeatRef.current = 0;
    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / durationMs);
      const eased = easeOutSuspense(t);
      const angle = startRot + totalDelta * eased;

      rotationRef.current = angle;
      setRotation(angle);

      if (t >= 0.62) {
        setIsSuspensePhase(true);
        // Trigger subtle heartbeat pulse during the nerve-wracking slow roll
        if (now - lastHeartbeatRef.current > 760) {
          lastHeartbeatRef.current = now;
          audioEngine.playHeartbeat();
        }
      }

      // Trigger peg tick sound & physical pointer kick on each slice divider crossing
      const boundary = Math.floor((angle + 22.5) / SLICE_ANGLE);
      if (boundary > lastBoundaryRef.current) {
        lastBoundaryRef.current = boundary;
        const speedIntensity = t > 0.65 ? 1.25 : Math.max(0.55, 1.15 - t * 0.45);
        audioEngine.playTick(speedIntensity);
        triggerPointerKick(t > 0.65 ? 24 : 18);
      }

      if (t < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        rotationRef.current = targetRot;
        setRotation(targetRot);
        setIsSpinning(false);
        setIsSuspensePhase(false);
        setPointerKick(0);
        // Dramatic beat of silence while the arrow rests on the exact choice before revealing the popup
        revealTimeoutRef.current = window.setTimeout(() => {
          onSpinComplete(attemptIndex + 1, targetSliceIndex);
        }, 780);
      }
    };

    rafRef.current = requestAnimationFrame(step);
  }, [allDone, attemptsUsed, isSpinning, onSpinComplete, onSpinStart, triggerPointerKick]);

  const attemptLabel =
    attemptsUsed === 0
      ? 'ابدئي أول محاولة'
      : attemptsUsed === 1
        ? 'لفي للمحاولة التانية'
        : 'لفي للمحاولة الأخيرة';

  return (
    <section className="mx-auto flex min-h-[calc(100svh-4rem)] w-full max-w-4xl flex-col items-center justify-center px-4 pt-6 pb-14 sm:px-8">
      {/* Header intro */}
      <div className="mb-7 max-w-xl text-center">
        <h2
          className="font-display rose-text-gradient pb-1 text-4xl font-bold sm:text-5xl"
          style={{ textWrap: 'balance' }}
        >
          عجلة الحظ
        </h2>

        <div className="mt-2.5 flex items-center justify-center gap-3 text-sm font-bold text-[#c9386b]">
          <span className="tabular-nums">
            المحاولات المتبقية: {remainingAttempts} من {MAX_ATTEMPTS}
          </span>
          <span aria-hidden="true" className="text-[#c9386b]/35">
            ·
          </span>
          <span className="text-[#78415b]">جائزة واحدة فقط</span>
        </div>
      </div>

      {/* Centered Wheel Showcase */}
      <div className="relative mx-auto aspect-square w-full max-w-[360px] sm:max-w-[460px] lg:max-w-[500px]">
        {/* Soft glowing blush-gold aura pulsing with golden shimmer during the slow-roll */}
        <div
          aria-hidden="true"
          className={`absolute inset-2 rounded-full blur-2xl transition-opacity duration-500 ${
            isSuspensePhase
              ? 'animate-heartbeat-pulse bg-radial from-[#ffdc82]/75 via-[#f59dc0]/50 to-transparent opacity-100'
              : 'bg-radial from-[#f3b6cd]/45 via-[#f4d498]/32 to-transparent opacity-90'
          }`}
        />

        {/* Top hinged pointer arrow centered cleanly at 12 o'clock */}
        <div
          aria-hidden="true"
          className="absolute -top-3.5 left-1/2 z-20"
          style={{
            transform: `translateX(-50%) rotate(${pointerKick}deg)`,
            transformOrigin: '50% 18%',
            transition: 'transform 75ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          <svg
            viewBox="0 0 60 68"
            className={`h-12 w-12 transition-[filter] duration-300 sm:h-15 sm:w-15 ${
              isSuspensePhase
                ? 'drop-shadow-[0_0_16px_rgba(255,204,92,0.95)]'
                : 'drop-shadow-[0_6px_12px_rgba(161,38,85,0.38)]'
            }`}
          >
            <defs>
              <linearGradient id="pointerRoseGold" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#ffeff5" />
                <stop offset="40%" stopColor="#e65388" />
                <stop offset="100%" stopColor="#9e2050" />
              </linearGradient>
            </defs>
            <path
              d="M30 62 L10 18 Q10 6 30 6 Q50 6 50 18 Z"
              fill="url(#pointerRoseGold)"
              stroke="#fff8fa"
              strokeWidth="2.5"
            />
            <circle cx="30" cy="20" r="6" fill="#f3cb7d" stroke="#fff8fa" strokeWidth="1.8" />
          </svg>
        </div>

        {/* SVG Spinning Wheel */}
        <svg
          viewBox="0 0 500 500"
          className="relative z-10 h-full w-full drop-shadow-[0_24px_44px_rgba(168,52,96,0.28)]"
          role="img"
          aria-label="عجلة الحظ المكونة من 8 مثلثات للجوائز"
        >
          <defs>
            <linearGradient id="outerRimRoseGold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fbe3b2" />
              <stop offset="32%" stopColor="#df9f53" />
              <stop offset="68%" stopColor="#f5c98a" />
              <stop offset="100%" stopColor="#c47e36" />
            </linearGradient>
            <radialGradient id="hubRoseGold" cx="40%" cy="35%" r="70%">
              <stop offset="0%" stopColor="#fff7e2" />
              <stop offset="55%" stopColor="#e7b15b" />
              <stop offset="100%" stopColor="#bc772e" />
            </radialGradient>
          </defs>

          {/* Static outer rose-gold bezel */}
          <circle cx={CX} cy={CY} r="240" fill="url(#outerRimRoseGold)" />
          <circle cx={CX} cy={CY} r="222" fill="#fff3f7" />

          {/* Pearl twinkling lights on static rim */}
          {Array.from({ length: 16 }).map((_, i) => {
            const pos = polarToCartesian(CX, CY, 231, i * 22.5);
            return (
              <circle
                key={`bulb-${i}`}
                cx={pos.x}
                cy={pos.y}
                r="4.5"
                fill="#fffdf9"
                stroke="#e089aa"
                strokeOpacity="0.45"
                strokeWidth="0.9"
                className={i % 2 === 0 ? 'animate-marquee-a' : 'animate-marquee-b'}
              />
            );
          })}

          {/* Rotating wheel disc using native SVG transform for exact centering across all browsers/devices */}
          <g transform={`rotate(${rotation} ${CX} ${CY})`}>
            {WHEEL_SLICES.map((slice, index) => {
              const centerAngle = index * SLICE_ANGLE;
              const iconPos = polarToCartesian(CX, CY, 166, centerAngle);
              const labelPos = polarToCartesian(CX, CY, 118, centerAngle);
              const subPos = polarToCartesian(CX, CY, 96, centerAngle);

              return (
                <g key={slice.id}>
                  <path
                    d={describeSlicePath(index)}
                    fill={slice.fill}
                    stroke="#fff7fa"
                    strokeOpacity="0.9"
                    strokeWidth="2.2"
                  />

                  <g transform={`translate(${iconPos.x}, ${iconPos.y}) rotate(${centerAngle})`}>
                    <SliceIcon kind={slice.icon} color={slice.accentColor} />
                  </g>

                  <text
                    x={labelPos.x}
                    y={labelPos.y}
                    fill={slice.textColor}
                    fontSize={slice.sublabel ? '17.5' : '20'}
                    fontWeight="800"
                    textAnchor="middle"
                    dominantBaseline="middle"
                    transform={`rotate(${centerAngle}, ${labelPos.x}, ${labelPos.y})`}
                    style={{ fontFamily: 'Cairo, sans-serif' }}
                  >
                    {slice.label}
                  </text>

                  {slice.sublabel && (
                    <text
                      x={subPos.x}
                      y={subPos.y}
                      fill={slice.textColor}
                      fillOpacity="0.9"
                      fontSize="11.5"
                      fontWeight="600"
                      textAnchor="middle"
                      dominantBaseline="middle"
                      transform={`rotate(${centerAngle}, ${subPos.x}, ${subPos.y})`}
                      style={{ fontFamily: 'Cairo, sans-serif' }}
                    >
                      {slice.sublabel}
                    </text>
                  )}
                </g>
              );
            })}

            {/* Rose-gold pegs around every slice divider */}
            {Array.from({ length: SLICE_COUNT }).map((_, i) => {
              const pos = polarToCartesian(CX, CY, RADIUS - 3, i * SLICE_ANGLE - SLICE_ANGLE / 2);
              return (
                <circle
                  key={`peg-${i}`}
                  cx={pos.x}
                  cy={pos.y}
                  r="5.2"
                  fill="#fff9fb"
                  stroke="#c9386b"
                  strokeWidth="1.6"
                />
              );
            })}
          </g>

          {/* Static center clickable medallion */}
          <circle cx={CX} cy={CY} r="46" fill="url(#hubRoseGold)" stroke="#fff7fa" strokeWidth="3.2" />
          <circle cx={CX} cy={CY} r="36" fill="#c93268" stroke="#fff3d6" strokeWidth="1.8" />
        </svg>

        {/* Accessible interactive button centered right over the wheel hub */}
        <button
          type="button"
          onClick={handleSpin}
          disabled={isSpinning || allDone}
          aria-label={allDone ? 'انتهت المحاولات' : 'لف العجلة'}
          className="absolute top-1/2 left-1/2 z-20 flex h-[74px] w-[74px] -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-center text-sm font-extrabold text-[#fffaf5] transition-transform hover:scale-105 active:scale-95 disabled:cursor-default disabled:hover:scale-100 sm:h-[82px] sm:w-[82px] sm:text-base"
        >
          {isSpinning ? (isSuspensePhase ? 'هتقف!' : 'بتلف..') : allDone ? 'انتهت' : 'لف!'}
        </button>
      </div>

      {/* Primary Spin / Finish Actions */}
      <div className="mt-9 flex flex-col items-center gap-3 sm:flex-row">
        {!allDone ? (
          <button
            type="button"
            onClick={handleSpin}
            disabled={isSpinning}
            className="rose-cta-button inline-flex min-h-[54px] cursor-pointer items-center justify-center gap-2.5 rounded-2xl px-12 py-3.5 text-lg font-extrabold whitespace-nowrap"
          >
            <Sparkles className="h-5 w-5 shrink-0" />
            <span>
              {isSpinning
                ? isSuspensePhase
                  ? 'استني.. قربت تقف!'
                  : 'العجلة بتلف...'
                : attemptLabel}
            </span>
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={onOpenFinalSummary}
              className="rose-cta-button inline-flex min-h-[52px] cursor-pointer items-center justify-center gap-2.5 rounded-2xl px-9 py-3 text-base font-extrabold whitespace-nowrap"
            >
              <Gift className="h-5 w-5 shrink-0" />
              <span>افتحي الرسالة السرية</span>
            </button>
            <button
              type="button"
              onClick={onBackToCelebration}
              className="inline-flex min-h-[52px] cursor-pointer items-center justify-center rounded-2xl border border-[#d99b43]/35 bg-white/65 px-6 py-3 text-sm font-semibold text-[#78415b] whitespace-nowrap transition-colors hover:bg-white"
            >
              رجوع للاحتفال
            </button>
          </>
        )}
      </div>
    </section>
  );
}
