/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Volume2, VolumeX } from 'lucide-react';
import { useCallback, useState } from 'react';
import { CelebrationScreen } from './components/CelebrationScreen';
import { ConfettiCanvas, type ConfettiTrigger } from './components/ConfettiCanvas';
import { PrizeModal } from './components/PrizeModal';
import { SecretLetterModal } from './components/SecretLetterModal';
import { WheelOfFortune } from './components/WheelOfFortune';
import { PRIZE_REVEALS } from './data/wheelConfig';
import { audioEngine } from './utils/audio';

type AppScreen = 'celebration' | 'wheel';

export default function App() {
  const [screen, setScreen] = useState<AppScreen>('celebration');
  const [attemptsUsed, setAttemptsUsed] = useState(0);
  const [activeModalAttempt, setActiveModalAttempt] = useState<number | null>(null);
  const [letterOpen, setLetterOpen] = useState(false);
  const [candlesCleared, setCandlesCleared] = useState(false);
  const [muted, setMuted] = useState(false);
  const [confettiTrigger, setConfettiTrigger] = useState<ConfettiTrigger | null>({
    id: 1,
    kind: 'soft',
  });

  const fireConfetti = useCallback((kind: ConfettiTrigger['kind']) => {
    setConfettiTrigger({ id: Date.now() + Math.random(), kind });
  }, []);

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      audioEngine.setMuted(next);
      if (!next) audioEngine.playClick();
      return next;
    });
  }, []);

  const handleCandlesAllOut = useCallback(() => {
    setCandlesCleared(true);
    audioEngine.playApplause();
    fireConfetti('grand');
  }, [fireConfetti]);

  const handleGoToWheel = useCallback(() => {
    audioEngine.playWheelEnterChime();
    setScreen('wheel');
    fireConfetti('soft');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [fireConfetti]);

  const handleBackToCelebration = useCallback(() => {
    audioEngine.playClick();
    setScreen('celebration');
    setActiveModalAttempt(null);
    setLetterOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSpinStart = useCallback(() => {
    setActiveModalAttempt(null);
  }, []);

  const handleSpinComplete = useCallback(
    (attemptNumber: number) => {
      setAttemptsUsed(attemptNumber);
      setActiveModalAttempt(attemptNumber);

      if (attemptNumber === 1) {
        audioEngine.playCashWin();
        fireConfetti('win');
      } else if (attemptNumber === 2) {
        audioEngine.playTryAgain();
      } else if (attemptNumber === 3) {
        audioEngine.playGrandWin();
        fireConfetti('grand');
      }
    },
    [fireConfetti]
  );

  const handleModalContinue = useCallback(() => {
    const wasFinalAttempt = activeModalAttempt === 3;
    audioEngine.playClick();
    setActiveModalAttempt(null);
    if (wasFinalAttempt) {
      setLetterOpen(true);
    }
  }, [activeModalAttempt]);

  const handleModalClose = useCallback(() => {
    audioEngine.playClick();
    setActiveModalAttempt(null);
  }, []);

  const handleOpenLetterAndVoucher = useCallback(() => {
    audioEngine.playClick();
    setLetterOpen(true);
  }, []);

  const activeReveal = activeModalAttempt ? PRIZE_REVEALS[activeModalAttempt] : null;

  return (
    <div className="relative min-h-[100svh] w-full text-[#3d1529]">
      {/* Global confetti & hearts layer */}
      <ConfettiCanvas ambient={screen === 'celebration'} trigger={confettiTrigger} />

      {/* Clean frosted blush top bar */}
      <header className="sticky top-0 z-40 border-b border-[#e6739d]/20 bg-[#fff7fa]/82 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
          <button
            type="button"
            onClick={handleBackToCelebration}
            className="font-display cursor-pointer text-2xl font-bold whitespace-nowrap shrink-0 text-[#b82d60] transition-opacity hover:opacity-80"
          >
            عيد ميلاد خالتاي
          </button>

          <nav className="flex items-center gap-5 text-sm font-bold">
            <button
              type="button"
              onClick={handleBackToCelebration}
              className={`cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                screen === 'celebration'
                  ? 'text-[#c9386b] underline decoration-[#c9386b] underline-offset-8'
                  : 'text-[#78415b] hover:text-[#b82d60]'
              }`}
            >
              الاحتفال
            </button>
            {candlesCleared && (
              <button
                type="button"
                onClick={handleGoToWheel}
                className={`cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                  screen === 'wheel'
                    ? 'text-[#c9386b] underline decoration-[#c9386b] underline-offset-8'
                    : 'text-[#78415b] hover:text-[#b82d60]'
                }`}
              >
                عجلة الحظ
              </button>
            )}
          </nav>

          <button
            type="button"
            onClick={handleToggleMute}
            aria-label={muted ? 'تشغيل الصوت' : 'كتم الصوت'}
            className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-[#e05b8b]/28 bg-white/85 px-3.5 text-xs font-bold whitespace-nowrap shrink-0 text-[#b82d60] shadow-sm transition-colors hover:bg-white"
          >
            {muted ? (
              <VolumeX className="h-4 w-4 shrink-0" />
            ) : (
              <Volume2 className="h-4 w-4 shrink-0" />
            )}
            <span className="hidden sm:inline">{muted ? 'تشغيل الصوت' : 'الصوت شغال'}</span>
          </button>
        </div>
      </header>

      <main className="relative z-10">
        {screen === 'celebration' ? (
          <CelebrationScreen
            onNext={handleGoToWheel}
            onCandlesAllOut={handleCandlesAllOut}
            initiallyCleared={candlesCleared}
          />
        ) : (
          <WheelOfFortune
            attemptsUsed={attemptsUsed}
            onSpinStart={handleSpinStart}
            onSpinComplete={handleSpinComplete}
            onOpenFinalSummary={handleOpenLetterAndVoucher}
            onBackToCelebration={handleBackToCelebration}
          />
        )}
      </main>

      {activeReveal && (
        <PrizeModal
          content={activeReveal}
          onContinue={handleModalContinue}
          onClose={handleModalClose}
        />
      )}

      {letterOpen && <SecretLetterModal onClose={() => setLetterOpen(false)} />}
    </div>
  );
}
