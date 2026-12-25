import { Check, Copy, Heart, MessageCircle, Sparkles, X } from 'lucide-react';
import { useState } from 'react';
import { audioEngine } from '../utils/audio';

interface SecretLetterModalProps {
  onClose: () => void;
}

const LETTER_TEXT =
  'كل سنة وأنتي طيبة يا خالتاي وعقبال مليون سنة صحة وسعادة وضحكة متفارقش وشك. وجودك دايماً نعمة وفرحة في حياتنا، وربنا يحققلك كل اللي بتتمنيه السنة دي.';
const SENDER_NAME = 'من خالك';

export function SecretLetterModal({ onClose }: SecretLetterModalProps) {
  const [envelopeOpen, setEnvelopeOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const whatsappText = 'مبروك! خلصت عجلة الحظ وكسبت هديتي: برفيوم 🎁✨';
  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(whatsappText)}`;

  const handleOpenEnvelope = () => {
    if (envelopeOpen) return;
    audioEngine.playEnvelopeOpen();
    setEnvelopeOpen(true);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(whatsappText);
      setCopied(true);
      audioEngine.playClick();
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Ignore clipboard permission denial
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#3d1529]/50 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="secret-letter-title"
    >
      <div className="animate-modal-enter relative my-auto w-full max-w-lg rounded-3xl border border-[#e6739d]/35 bg-[#fff9fb] p-6 shadow-[0_32px_72px_-16px_rgba(143,36,78,0.36)] sm:p-8">
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق"
          className="absolute top-4 left-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#fdeaf1] text-[#b82d60] transition-colors hover:bg-[#f9d5e3]"
        >
          <X className="h-4 w-4" />
        </button>

        {!envelopeOpen ? (
          <div className="flex flex-col items-center py-4 text-center">
            <h3
              id="secret-letter-title"
              className="font-display rose-text-gradient pb-1 text-3xl font-bold sm:text-4xl"
            >
              جواب سرّي ليكي
            </h3>
            <p className="mt-2 text-sm text-[#723b55]">
              دوسي على الظرف علشان تفتحي الرسالة.
            </p>

            {/* Interactive Sealed Pink Envelope */}
            <button
              type="button"
              onClick={handleOpenEnvelope}
              className="group relative mt-7 flex h-48 w-full max-w-[290px] cursor-pointer flex-col items-center justify-center rounded-2xl border border-[#e396b3]/60 bg-gradient-to-br from-[#fde1eb] via-[#fbd0e0] to-[#f7b9cf] shadow-[0_20px_36px_-14px_rgba(181,56,101,0.42)] transition-transform duration-200 hover:-translate-y-1.5 hover:scale-[1.02] active:scale-[0.98]"
            >
              {/* Envelope flap SVG lines */}
              <svg
                viewBox="0 0 300 190"
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full"
              >
                <polygon
                  points="0,0 150,108 300,0"
                  fill="#f8bfd4"
                  stroke="#fff5f8"
                  strokeOpacity="0.85"
                  strokeWidth="2"
                />
                <polyline
                  points="0,190 120,88"
                  fill="none"
                  stroke="#e38aaa"
                  strokeOpacity="0.45"
                  strokeWidth="1.5"
                />
                <polyline
                  points="300,190 180,88"
                  fill="none"
                  stroke="#e38aaa"
                  strokeOpacity="0.45"
                  strokeWidth="1.5"
                />
              </svg>

              {/* Wax heart seal */}
              <span className="relative z-10 flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#fff2d6] bg-gradient-to-br from-[#df4c82] to-[#ad2356] text-white shadow-md transition-transform duration-200 group-hover:scale-110">
                <Heart className="h-6 w-6 fill-current" />
              </span>
              <span className="relative z-10 mt-3 text-xs font-extrabold text-[#6b203f]">
                اضغطي لفتح الظرف
              </span>
            </button>
          </div>
        ) : (
          <div className="animate-fade-up flex flex-col gap-5">
            <div className="text-center">
              <div className="mb-1 inline-flex items-center gap-1.5 text-xs font-bold text-[#c9386b]">
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#d99b43]" />
                <span>رسالة من القلب</span>
              </div>
              <h3
                id="secret-letter-title"
                className="font-display rose-text-gradient text-3xl font-bold"
              >
                كل سنة وأنتي بخير
              </h3>
            </div>

            {/* Letter Paper */}
            <div className="rounded-2xl border border-[#e6739d]/25 bg-white p-5 shadow-sm">
              <p className="text-sm leading-8 text-[#4b1a31] sm:text-base">{LETTER_TEXT}</p>
              <div className="mt-4 border-t border-[#f3d4e1] pt-3 text-right">
                <span className="font-display text-lg font-bold text-[#c9386b]">
                  {SENDER_NAME}
                </span>
              </div>
            </div>

            {/* Share Actions */}
            <div className="flex flex-col gap-2.5 sm:flex-row">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => audioEngine.playClick()}
                className="rose-cta-button inline-flex min-h-[48px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-extrabold whitespace-nowrap"
              >
                <MessageCircle className="h-4 w-4 shrink-0" />
                <span>ابعتي النتيجة على واتساب</span>
              </a>

              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-2xl border border-[#e05b8b]/30 bg-white px-5 py-2.5 text-sm font-bold text-[#b82d60] whitespace-nowrap transition-colors hover:bg-[#fff2f6]"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 shrink-0 text-[#2d8a5a]" />
                    <span>اتنسخت!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 shrink-0" />
                    <span>نسخ</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
