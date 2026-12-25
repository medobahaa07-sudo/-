import { Gift, Smile, Sparkles, X } from 'lucide-react';
import { useState } from 'react';
import { type PrizeRevealContent } from '../data/wheelConfig';

interface PrizeModalProps {
  content: PrizeRevealContent;
  onContinue: () => void;
  onClose: () => void;
}

export function PrizeModal({ content, onContinue, onClose }: PrizeModalProps) {
  const [imageError, setImageError] = useState(false);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#3d1529]/45 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="prize-modal-title"
    >
      <div className="animate-modal-enter relative w-full max-w-md overflow-hidden rounded-3xl border border-[#e6739d]/35 bg-[#fff9fb] shadow-[0_32px_72px_-16px_rgba(143,36,78,0.34)]">
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق"
          className="absolute top-3.5 left-3.5 z-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/90 text-[#b82d60] shadow-sm transition-colors hover:bg-white"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Top media showcase for winning reveals */}
        {content.image && !imageError ? (
          <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#fde7ef]">
            <img
              src={content.image}
              alt={content.imageAlt ?? content.prizeLabel}
              referrerPolicy="no-referrer"
              onError={() => setImageError(true)}
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#fff9fb] via-[#fff9fb]/15 to-transparent" />
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center bg-gradient-to-b from-[#fce0eb] to-[#fff9fb] pt-10 pb-4">
            <div className="flex h-20 w-20 items-center justify-center rounded-full border border-[#e6739d]/35 bg-white text-[#c9386b] shadow-sm">
              {content.isWin ? <Gift className="h-10 w-10" /> : <Smile className="h-10 w-10" />}
            </div>
          </div>
        )}

        <div className="px-6 pt-3 pb-7 text-center sm:px-8">
          <p className="text-xs font-bold text-[#c9386b]">{content.eyebrow}</p>

          <h3
            id="prize-modal-title"
            className={`mt-1.5 font-bold ${
              content.isGrandFinale
                ? 'font-display rose-text-gradient pb-1 text-3xl sm:text-4xl'
                : 'text-2xl text-[#3d1529] sm:text-3xl'
            }`}
          >
            {content.title}
          </h3>

          {!content.isWin && (
            <div className="mt-2.5 text-lg font-extrabold text-[#c9386b] sm:text-xl">
              {content.prizeLabel}
            </div>
          )}

          <p className="mt-3 text-sm leading-relaxed text-[#723b55] sm:text-base">
            {content.message}
          </p>

          {content.isGrandFinale && (
            <div className="mt-4 flex items-center justify-center gap-2 border-t border-[#e6739d]/25 pt-4 text-sm font-bold text-[#a82052]">
              <Sparkles className="h-4 w-4 shrink-0 text-[#d99b43]" />
              <span>هدية عيد ميلادك: برفيوم</span>
            </div>
          )}

          <button
            type="button"
            onClick={onContinue}
            className="rose-cta-button mt-6 inline-flex min-h-[50px] w-full cursor-pointer items-center justify-center gap-2 rounded-2xl px-6 py-3 text-base font-extrabold whitespace-nowrap"
          >
            <span>{content.buttonText}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
