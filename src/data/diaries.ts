import type { CustomDesignPayload } from "../DiaryCoverCustomizer";

export type CoverId =
  | "floral"
  | "ribbon"
  | "midnight"
  | "heart"
  | "botanical"
  | "minimal"
  | "peach"
  | "doodle";

export type DiaryCategory = "Floral" | "Pastel" | "Minimal" | "Celestial" | "Creative";

export type Cover = {
  id: CoverId;
  name: string;
  shortName: string;
  eyebrow: string;
  description: string;
  price: number;
  color: string;
  category: DiaryCategory;
};

export type CartItem = Cover & {
  quantity: number;
  cartKey: string;
  customDesign?: CustomDesignPayload;
};

export type DrawerView = "cart" | "wishlist";

export type ToastState = {
  kind: "cart" | "wishlist" | "notice";
  message: string;
  detail?: string;
  productId?: CoverId;
  action?: "cart" | "wishlist";
};

export type DiaryMood = "Dreamy" | "Calm" | "Creative" | "Bold" | "Nature-loving";

export type QuizOption = {
  label: string;
  scores: Partial<Record<DiaryMood, number>>;
};

export type QuizQuestion = {
  prompt: string;
  options: QuizOption[];
};

export const COVERS: Cover[] = [
  {
    id: "floral",
    name: "Good Things Ahead",
    shortName: "Lavender floral",
    eyebrow: "The Dreamer Collection",
    description: "A soft floral diary for hopeful plans, growing ideas, and good things ahead.",
    price: 175,
    color: "#a98ad5",
    category: "Floral",
  },
  {
    id: "ribbon",
    name: "Tie It With A Bow",
    shortName: "Pink ribbon",
    eyebrow: "The Sweet Notes Collection",
    description:
      "A playful bow-covered space for little notes, lovely things, and everyday memories.",
    price: 155,
    color: "#f3a9bd",
    category: "Pastel",
  },
  {
    id: "midnight",
    name: "Moon & Stars",
    shortName: "Midnight black",
    eyebrow: "The Night Owl Collection",
    description:
      "A moonlit notebook for after-dark ideas, quiet reflections, and celestial dreams.",
    price: 185,
    color: "#17131f",
    category: "Celestial",
  },
  {
    id: "heart",
    name: "Heart Collection",
    shortName: "Pastel pink",
    eyebrow: "The Love Letters Collection",
    description:
      "A sweet pink diary made for honest thoughts, favourite moments, and heartfelt lists.",
    price: 165,
    color: "#efb7ca",
    category: "Pastel",
  },
  {
    id: "botanical",
    name: "Little Things",
    shortName: "Sage botanical",
    eyebrow: "The Slow Living Collection",
    description:
      "A calming sage diary for noticing small joys, gentle habits, and daily gratitude.",
    price: 180,
    color: "#9caf91",
    category: "Floral",
  },
  {
    id: "minimal",
    name: "A Blank Page",
    shortName: "Cream minimal",
    eyebrow: "The Essentials Collection",
    description: "A quietly elegant cream diary made for clear plans and beautifully simple ideas.",
    price: 150,
    color: "#f4ead8",
    category: "Minimal",
  },
  {
    id: "peach",
    name: "Dream A Little",
    shortName: "Peach dreams",
    eyebrow: "The Daydream Collection",
    description: "A warm peach diary for soft wishes, sunny memories, and dreams worth keeping.",
    price: 175,
    color: "#efb59e",
    category: "Pastel",
  },
  {
    id: "doodle",
    name: "Create Your Magic",
    shortName: "Lilac doodles",
    eyebrow: "The Creative Collection",
    description: "A playful lilac diary for sketches, bright ideas, and all your creative sparks.",
    price: 180,
    color: "#b8a0dc",
    category: "Creative",
  },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    prompt: "How would you describe your current mood?",
    options: [
      { label: "Soft & dreamy", scores: { Dreamy: 3, Calm: 1 } },
      { label: "Calm & peaceful", scores: { Calm: 3, "Nature-loving": 1 } },
      { label: "Bold & adventurous", scores: { Bold: 3, Creative: 1 } },
      { label: "Creative & expressive", scores: { Creative: 3, Dreamy: 1 } },
    ],
  },
  {
    prompt: "Pick a place you'd love to spend your afternoon.",
    options: [
      { label: "A cosy café with flowers.", scores: { "Nature-loving": 3, Dreamy: 1 } },
      { label: "A quiet corner with a book.", scores: { Calm: 3, Dreamy: 1 } },
      { label: "A city full of lights.", scores: { Bold: 3, Creative: 1 } },
      { label: "A colourful art studio.", scores: { Creative: 3, Bold: 1 } },
    ],
  },
  {
    prompt: "Which aesthetic speaks to you?",
    options: [
      { label: "Pink ribbons and delicate details.", scores: { Dreamy: 4 } },
      { label: "Neutral tones and simplicity.", scores: { Calm: 4 } },
      { label: "Stars, moons and dark skies.", scores: { Bold: 4, Dreamy: 1 } },
      {
        label: "Flowers, colours and doodles.",
        scores: { "Nature-loving": 3, Creative: 2 },
      },
    ],
  },
  {
    prompt: "What would you most likely fill your diary with?",
    options: [
      { label: "Personal thoughts and memories.", scores: { Dreamy: 3, Calm: 1 } },
      { label: "Goals, plans and daily routines.", scores: { Calm: 3, Bold: 1 } },
      {
        label: "Ideas, dreams and random thoughts.",
        scores: { Creative: 3, Dreamy: 1, Bold: 1 },
      },
      {
        label: "Sketches, lists and creative ideas.",
        scores: { Creative: 3, "Nature-loving": 1 },
      },
    ],
  },
];

const MOOD_RESULTS: Record<DiaryMood, { coverId: CoverId; explanation: string }> = {
  Dreamy: {
    coverId: "ribbon",
    explanation:
      "You notice the lovely little details. The ribbon cover matches your soft, romantic energy and gives your memories a sweet place to land.",
  },
  Calm: {
    coverId: "floral",
    explanation:
      "You feel best with a little breathing room. Good Things Ahead brings a grounded, gentle mood to plans, routines, and quiet reflections.",
  },
  Creative: {
    coverId: "heart",
    explanation:
      "Your mind is always collecting colour, ideas, and unexpected connections. Heart Collection is ready for every sketch, list, and bright thought.",
  },
  Bold: {
    coverId: "midnight",
    explanation:
      "You are drawn to strong ideas and a little mystery. Moon & Stars has the confident, after-dark energy to match your adventurous side.",
  },
  "Nature-loving": {
    coverId: "floral",
    explanation:
      "You find inspiration in gentle growth and the beauty around you. The lavender floral cover is a natural home for your thoughtful observations.",
  },
};

export function getQuizResult(answers: Array<number | null>) {
  const moodOrder: DiaryMood[] = ["Dreamy", "Calm", "Creative", "Bold", "Nature-loving"];
  const totals = Object.fromEntries(moodOrder.map((mood) => [mood, 0])) as Record<
    DiaryMood,
    number
  >;

  answers.forEach((answer, questionIndex) => {
    if (answer === null) return;
    const option = QUIZ_QUESTIONS[questionIndex].options[answer];
    Object.entries(option.scores).forEach(([mood, score]) => {
      totals[mood as DiaryMood] += score ?? 0;
    });
  });

  const mood = moodOrder.reduce((best, current) =>
    totals[current] > totals[best] ? current : best,
  );
  return { mood, ...MOOD_RESULTS[mood] };
}

