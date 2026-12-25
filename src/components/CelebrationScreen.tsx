import { ArrowLeft, Heart, PartyPopper, Sparkles } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { BIRTHDAY_IMAGES } from '../data/wheelConfig';
import { audioEngine } from '../utils/audio';

interface CelebrationScreenProps {
  onNext: () => void;
  onCandlesAllOut: () => void;
  initiallyCleared: boolean;
}

const CANDLE_COUNT = 5;

function FestiveBunting() {
  const flags = [
    '#e45f90',
    '#f3c878',
    '#c9386b',
    '#f9c6d8',
    '#e9a95c',
    '#e45f90',
    '#fff5f8',
    '#c9386b',
    '#f3c878',
    '#f4a7c2',
    '#e45f90',
    '#f3c878',
  ];
  return (
    <div aria-hidden="true" className="pointer-events-none w-full overflow-hidden opacity-95">
      <svg viewBox="0 0 1200 78" className="h-12 w-full sm:h-16" preserveAspectRatio="xMidYMin slice">
        <path
          d="M-20,6 Q300,50 600,14 T1220,10"
          fill="none"
          stroke="#d99b43"
          strokeWidth="2"
          strokeOpacity="0.6"
        />
        {flags.map((color, i) => {
          const x = 35 + i * 98;
          const dip = Math.sin((i / (flags.length - 1)) * Math.PI) * 14;
          const yTop = 10 + dip * 0.4;
          return (
            <polygon
              key={i}
              points={`${x - 24},${yTop} ${x + 24},${yTop + 2} ${x},${yTop + 44}`}
              fill={color}
              fillOpacity="0.92"
              stroke="#d99b43"
              strokeOpacity="0.28"
              strokeWidth="1"
            />
          );
        })}
      </svg>
    </div>
  );
}

function BalloonGraphic({
  fill,
  accent,
  className,
}: {
  fill: string;
  accent: string;
  className: string;
}) {
  return (
    <svg
      viewBox="0 0 80 150"
      aria-hidden="true"
      className={`pointer-events-none drop-shadow-[0_14px_20px_rgba(181,64,108,0.18)] ${className}`}
    >
      <path
        d="M40 86 Q32 108 43 124 T37 148"
        fill="none"
        stroke="#d99b43"
        strokeOpacity="0.6"
        strokeWidth="1.6"
      />
      <ellipse cx="40" cy="44" rx="30" ry="37" fill={fill} />
      <ellipse
        cx="29"
        cy="30"
        rx="8.5"
        ry="15"
        transform="rotate(-22 29 30)"
        fill={accent}
        fillOpacity="0.55"
      />
      <path d="M35 80 L45 80 L42 86 L38 86 Z" fill={fill} />
    </svg>
  );
}

const CANDLE_COLORS = ['#e65f90', '#ecc06b', '#f28fb3', '#e0a955', '#c9386b'];

export function CelebrationScreen({
  onNext,
  onCandlesAllOut,
  initiallyCleared,
}: CelebrationScreenProps) {
  const [imageError, setImageError] = useState(false);
  const [litCandles, setLitCandles] = useState<boolean[]>(() =>
    Array.from({ length: CANDLE_COUNT }, () => !initiallyCleared)
  );
  const [smokeKeys, setSmokeKeys] = useState<number[]>(() =>
    Array.from({ length: CANDLE_COUNT }, () => 0)
  );
  const celebratedRef = useRef(initiallyCleared);

  const litCount = litCandles.filter(Boolean).length;
  const allOut = litCount === 0;

  useEffect(() => {
    if (allOut && !celebratedRef.current) {
      celebratedRef.current = true;
      onCandlesAllOut();
    }
  }, [allOut, onCandlesAllOut]);

  const blowCandle = (index: number) => {
    if (!litCandles[index]) return;
    audioEngine.playBlowOut();
    setLitCandles((prev) => prev.map((isLit, i) => (i === index ? false : isLit)));
    setSmokeKeys((prev) => prev.map((k, i) => (i === index ? k + 1 : k)));
  };

  const blowAllRemaining = () => {
    if (allOut) return;
    audioEngine.playBlowOut();
    setLitCandles((prev) => {
      setSmokeKeys((keys) => keys.map((k, i) => (prev[i] ? k + 1 : k)));
      return Array.from({ length: CANDLE_COUNT }, () => false);
    });
  };

  return (
    <section className="relative flex min-h-[calc(100svh-4rem)] w-full flex-col items-center justify-center overflow-hidden pb-14">
      {/* Top pastel birthday garland */}
      <div className="absolute inset-x-0 top-0 z-10">
        <FestiveBunting />
      </div>

      {/* Joyful pastel balloons floating around the celebration */}
      <BalloonGraphic
        fill="#ea6f9b"
        accent="#fff5f8"
        className="animate-float-slow absolute top-24 right-4 hidden w-16 opacity-90 sm:block md:right-8 md:w-20 lg:right-14 lg:w-24"
      />
      <BalloonGraphic
        fill="#f2c472"
        accent="#fffdf4"
        className="animate-float-medium absolute bottom-16 right-8 hidden w-14 opacity-85 lg:block lg:right-24 lg:w-20"
      />
      <BalloonGraphic
        fill="#f6adc7"
        accent="#ffffff"
        className="animate-float-medium absolute top-28 left-4 hidden w-16 opacity-90 sm:block md:left-8 md:w-20 lg:left-14 lg:w-24"
      />
      <BalloonGraphic
        fill="#d14275"
        accent="#ffd6e6"
        className="animate-float-slow absolute bottom-14 left-8 hidden w-14 opacity-85 lg:block lg:left-24 lg:w-20"
      />

      <div className="relative z-20 mx-auto grid w-full max-w-6xl items-center gap-10 px-5 pt-16 sm:px-8 lg:grid-cols-12 lg:gap-12 lg:pt-12">
        {/* Copy Column */}
        <div className="animate-fade-up flex flex-col items-center text-center lg:col-span-6 lg:items-start lg:text-right">
          <div className="mb-3 flex items-center gap-2 text-sm font-bold text-[#c9386b]">
            <Heart className="h-4 w-4 shrink-0 fill-[#e65f90] text-[#e65f90]" />
            <span>عيد ميلاد سعيد يا ست الكل</span>
          </div>

          <h1
            className="font-display rose-text-gradient pb-2 text-5xl leading-[1.35] font-bold sm:text-6xl lg:text-[4.25rem]"
            style={{ textWrap: 'balance' }}
          >
            كل سنة وانتي طيبة يا خالتاااي
          </h1>

          <p className="mt-2.5 text-2xl font-extrabold text-[#4b1a31] sm:text-3xl">
            وعقبال مليون سنة يارب!
          </p>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-[#723b55] sm:text-lg">
            النهاردة يوم كله فرحة وورد واحتفال بيكي يا أحلى وأطيب خالتاي في الدنيا.
            ربنا يسعد قلبك ويملا أيامك حب وضحك، ومستنياكي مفاجأة حلوة جوه!
          </p>
        </div>

        {/* Hero Feminine Cake Showcase with Interactive Candles */}
        <div className="animate-fade-up relative mx-auto w-full max-w-lg lg:col-span-6 lg:max-w-none">
          <div
            aria-hidden="true"
            className="absolute -inset-4 rounded-[2rem] bg-radial from-[#f5a9c4]/45 via-[#f6d395]/28 to-transparent blur-2xl"
          />
          <div className="celebration-card relative overflow-hidden rounded-3xl p-2.5 sm:p-3">
            {imageError ? (
              <div className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-4 rounded-2xl bg-gradient-to-br from-[#fde0ea] via-[#fff2f6] to-[#fce8c8] p-8 text-center">
                <PartyPopper className="h-14 w-14 text-[#c9386b]" />
                <p className="font-display text-3xl text-[#a82052]">عيد ميلاد سعيد</p>
              </div>
            ) : (
              <img
                src={BIRTHDAY_IMAGES.cake}
                alt="تورتة عيد ميلاد وردية رقيقة مزينة بالورد واللؤلؤ والشموع الذهبية المضيئة"
                referrerPolicy="no-referrer"
                onError={() => setImageError(true)}
                className="aspect-[4/3] w-full rounded-2xl object-cover"
              />
            )}

            {/* Interactive Candle Blow-Out Strip */}
            <div className="mt-3 rounded-2xl border border-[#e6739d]/20 bg-[#fff5f8]/90 px-4 pt-3 pb-3.5">
              <div className="mb-2 flex items-center justify-between gap-2 text-xs font-bold">
                <span className="flex items-center gap-1.5 text-[#b82d60]">
                  <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#d99b43]" />
                  {allOut ? 'اتمني أمنية.. يارب تتحقق!' : 'دوسي على الشموع علشان تطفيها!'}
                </span>
                {!allOut && (
                  <button
                    type="button"
                    onClick={blowAllRemaining}
                    className="cursor-pointer whitespace-nowrap text-[#9c5a77] underline-offset-2 hover:text-[#c9386b] hover:underline"
                  >
                    طفيهم كلهم
                  </button>
                )}
              </div>

              <div className="flex items-end justify-center gap-5 pt-4 pb-1 sm:gap-7">
                {litCandles.map((isLit, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => blowCandle(i)}
                    disabled={!isLit}
                    aria-label={isLit ? `إطفاء الشمعة ${i + 1}` : `شمعة ${i + 1} مطفأة`}
                    className="group relative flex cursor-pointer flex-col items-center disabled:cursor-default"
                  >
                    {/* Drifting smoke wisp after blowing out */}
                    {!isLit && smokeKeys[i] > 0 && (
                      <span
                        key={smokeKeys[i]}
                        aria-hidden="true"
                        className="animate-smoke-rise pointer-events-none absolute -top-5 h-3.5 w-3.5 rounded-full bg-[#cbb0bc]/70 blur-[2px]"
                      />
                    )}

                    {/* Flickering golden flame */}
                    {isLit ? (
                      <span
                        aria-hidden="true"
                        className="animate-candle-flicker relative mb-0.5 flex h-5 w-3.5 items-end justify-center transition-transform group-hover:scale-110"
                      >
                        <span className="absolute inset-0 rounded-full bg-gradient-to-t from-[#f08b32] via-[#ffcf56] to-[#fff7cf] shadow-[0_0_12px_rgba(255,196,72,0.85)]" />
                        <span className="relative mb-0.5 h-2.5 w-1.5 rounded-full bg-[#fffdf0]" />
                      </span>
                    ) : (
                      <span aria-hidden="true" className="mb-0.5 h-5 w-3.5" />
                    )}

                    {/* Wick */}
                    <span aria-hidden="true" className="h-1.5 w-[2px] rounded-full bg-[#4e2a38]" />

                    {/* Candle wax body */}
                    <span
                      aria-hidden="true"
                      className="relative h-8 w-3.5 overflow-hidden rounded-t-sm rounded-b-md shadow-sm"
                      style={{ backgroundColor: CANDLE_COLORS[i] }}
                    >
                      <span className="absolute inset-x-0 top-1 h-1.5 -skew-y-12 bg-white/30" />
                      <span className="absolute inset-x-0 top-4 h-1.5 -skew-y-12 bg-white/30" />
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex min-h-[64px] flex-col gap-3.5 px-3 pt-4 pb-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-col gap-0.5 text-center sm:text-right">
                <span className="text-base font-extrabold text-[#4a1a31]">مفاجأة عيد ميلادك</span>
                <span className="tabular-nums text-xs font-semibold text-[#c9386b]">
                  {allOut ? 'الشموع اتطفت.. جاهزة للعبة!' : `باقي ${litCount} شموع`}
                </span>
              </div>

              {allOut ? (
                <button
                  type="button"
                  onClick={onNext}
                  className="rose-cta-button animate-fade-up inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-2xl px-8 py-2.5 text-base font-extrabold whitespace-nowrap sm:w-auto"
                >
                  <span>التالي</span>
                  <ArrowLeft className="h-5 w-5 shrink-0" />
                </button>
              ) : (
                <span className="text-xs font-bold text-[#8e536e]">
                  طفي الشموع الأول علشان يظهر الزرار
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
