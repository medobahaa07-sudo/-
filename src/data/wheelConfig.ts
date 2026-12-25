export type SliceIconKind = 'car' | 'phone' | 'cash100' | 'cash500' | 'perfume' | 'retry';

export interface WheelSlice {
  id: string;
  label: string;
  sublabel?: string;
  fullTitle: string;
  icon: SliceIconKind;
  fill: string;
  textColor: string;
  accentColor: string;
  isPrize: boolean;
}

export const BIRTHDAY_IMAGES = {
  cake: '/src/assets/images/girly_birthday_cake_1797706424220.jpg',
  perfume: '/src/assets/images/girly_perfume_gift_1797706426678.jpg',
  envelope: '/src/assets/images/girly_gift_envelope_1797706426786.jpg',
} as const;

export const WHEEL_SLICES: WheelSlice[] = [
  {
    id: 'car',
    label: 'عربية',
    fullTitle: 'عربية جديدة',
    icon: 'car',
    fill: '#c9386b',
    textColor: '#fff9fb',
    accentColor: '#ffe6ad',
    isPrize: true,
  },
  {
    id: 'retry-1',
    label: 'حظ أوفر',
    sublabel: 'عيد ميلادك التالي',
    fullTitle: 'حظ أوفر في عيد ميلادك التالي',
    icon: 'retry',
    fill: '#f9e1ea',
    textColor: '#5d213d',
    accentColor: '#b5567b',
    isPrize: false,
  },
  {
    id: 'iphone',
    label: 'آيفون 17',
    fullTitle: 'آيفون 17',
    icon: 'phone',
    fill: '#9f2857',
    textColor: '#fff9fb',
    accentColor: '#ffe8b5',
    isPrize: true,
  },
  {
    id: 'cash-100',
    label: '100 ج',
    fullTitle: '100 جنيه كاش',
    icon: 'cash100',
    fill: '#ecc06b',
    textColor: '#421629',
    accentColor: '#7a2549',
    isPrize: true,
  },
  {
    id: 'retry-2',
    label: 'حظ أوفر',
    sublabel: 'عيد ميلادك التالي',
    fullTitle: 'حظ أوفر في عيد ميلادك التالي',
    icon: 'retry',
    fill: '#f9e1ea',
    textColor: '#5d213d',
    accentColor: '#b5567b',
    isPrize: false,
  },
  {
    id: 'cash-500',
    label: '500 ج',
    fullTitle: '500 جنيه كاش',
    icon: 'cash500',
    fill: '#df598a',
    textColor: '#fff9fb',
    accentColor: '#fff0c9',
    isPrize: true,
  },
  {
    id: 'perfume',
    label: 'برفيوم',
    fullTitle: 'برفيوم',
    icon: 'perfume',
    fill: '#f3cb7d',
    textColor: '#421629',
    accentColor: '#9f2857',
    isPrize: true,
  },
  {
    id: 'retry-3',
    label: 'حظ أوفر',
    sublabel: 'عيد ميلادك التالي',
    fullTitle: 'حظ أوفر في عيد ميلادك التالي',
    icon: 'retry',
    fill: '#f9e1ea',
    textColor: '#5d213d',
    accentColor: '#b5567b',
    isPrize: false,
  },
];

/**
 * Predetermined sequence of landing slice indices for the 3 birthday spins:
 * 1st spin -> index 3 (100 ج)
 * 2nd spin -> index 4 (حظ أوفر في عيد ميلادك التالي)
 * 3rd spin -> index 6 (برفيوم)
 */
export const SPIN_OUTCOME_SEQUENCE = [3, 4, 6] as const;

export const MAX_ATTEMPTS = SPIN_OUTCOME_SEQUENCE.length;

export interface PrizeRevealContent {
  attemptNumber: number;
  eyebrow: string;
  title: string;
  prizeLabel: string;
  message: string;
  buttonText: string;
  image?: string;
  imageAlt?: string;
  isWin: boolean;
  isGrandFinale: boolean;
}

export const PRIZE_REVEALS: Record<number, PrizeRevealContent> = {
  1: {
    attemptNumber: 1,
    eyebrow: 'المحاولة الأولى',
    title: 'مبروك كسبتي 100 ج',
    prizeLabel: '100 جنيه',
    message: 'بداية حلوة! خلي بالك: هي جائزة واحدة بس، لو لفيتي تاني الـ 100 ج هتتمسح وتتحسبلك نتيجة اللفة الجديدة.',
    buttonText: 'المحاولة التانية',
    image: BIRTHDAY_IMAGES.envelope,
    imageAlt: 'ظرف هدية وردي فاتح مربوط بشريط ساتان ووردة رقيقة',
    isWin: true,
    isGrandFinale: false,
  },
  2: {
    attemptNumber: 2,
    eyebrow: 'المحاولة التانية',
    title: 'حظ أوفر المرة القادمة',
    prizeLabel: 'عيد ميلادك التالي',
    message: 'الجائزة اللي قبلها اتمسحت! لسه فاضلك المحاولة الأخيرة.. يارب تيجي على حاجة حلوة!',
    buttonText: 'المحاولة الأخيرة',
    isWin: false,
    isGrandFinale: false,
  },
  3: {
    attemptNumber: 3,
    eyebrow: 'النتيجة النهائية',
    title: 'مبروك كسبتي برفيوم',
    prizeLabel: 'برفيوم',
    message: 'كل سنة وأنتي طيبة وسعيدة ودايماً منورة حياتنا.',
    buttonText: 'افتحي الرسالة السرية',
    image: BIRTHDAY_IMAGES.perfume,
    imageAlt: 'زجاجة برفيوم وردية فاخرة من الكريستال فوق قماش ساتان أبيض وبتلات ورد',
    isWin: true,
    isGrandFinale: true,
  },
};
