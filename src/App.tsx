import { useEffect, useRef, useState } from "react";
import DiaryCoverCustomizer, { type CustomDesignPayload } from "./DiaryCoverCustomizer";
import "./library-shelf.css";
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Heart,
  Minus,
  Plus,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";

type CoverId =
  | "floral"
  | "ribbon"
  | "midnight"
  | "heart"
  | "botanical"
  | "minimal"
  | "peach"
  | "doodle";
type DiaryCategory = "Floral" | "Pastel" | "Minimal" | "Celestial" | "Creative";

type Cover = {
  id: CoverId;
  name: string;
  shortName: string;
  eyebrow: string;
  description: string;
  price: number;
  color: string;
  category: DiaryCategory;
};

type CartItem = Cover & {
  quantity: number;
  cartKey: string;
  customDesign?: CustomDesignPayload;
};
type DrawerView = "cart" | "wishlist";
type ToastState = {
  kind: "cart" | "wishlist" | "notice";
  message: string;
  detail?: string;
  productId?: CoverId;
  action?: "cart" | "wishlist";
};
type DiaryMood = "Dreamy" | "Calm" | "Creative" | "Bold" | "Nature-loving";

type QuizOption = {
  label: string;
  scores: Partial<Record<DiaryMood, number>>;
};

type QuizQuestion = {
  prompt: string;
  options: QuizOption[];
};

const covers: Cover[] = [
  {
    id: "floral",
    name: "Good Things Ahead",
    shortName: "Lavender floral",
    eyebrow: "The Dreamer Collection",
    description: "A soft floral diary for hopeful plans, growing ideas, and good things ahead.",
    price: 24,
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
    price: 22,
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
    price: 26,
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
    price: 23,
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
    price: 25,
    color: "#9caf91",
    category: "Floral",
  },
  {
    id: "minimal",
    name: "A Blank Page",
    shortName: "Cream minimal",
    eyebrow: "The Essentials Collection",
    description: "A quietly elegant cream diary made for clear plans and beautifully simple ideas.",
    price: 21,
    color: "#f4ead8",
    category: "Minimal",
  },
  {
    id: "peach",
    name: "Dream A Little",
    shortName: "Peach dreams",
    eyebrow: "The Daydream Collection",
    description: "A warm peach diary for soft wishes, sunny memories, and dreams worth keeping.",
    price: 24,
    color: "#efb59e",
    category: "Pastel",
  },
  {
    id: "doodle",
    name: "Create Your Magic",
    shortName: "Lilac doodles",
    eyebrow: "The Creative Collection",
    description: "A playful lilac diary for sketches, bright ideas, and all your creative sparks.",
    price: 25,
    color: "#b8a0dc",
    category: "Creative",
  },
];

const CART_STORAGE_KEY = "cumid-cart";
const WISHLIST_STORAGE_KEY = "cumid-wishlist";

function readStoredCart(): CartItem[] {
  try {
    const value = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) ?? "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function readStoredWishlist(): CoverId[] {
  try {
    const value = JSON.parse(localStorage.getItem(WISHLIST_STORAGE_KEY) ?? "[]");
    return Array.isArray(value)
      ? value.filter((id): id is CoverId => covers.some((cover) => cover.id === id))
      : [];
  } catch {
    return [];
  }
}

const quizQuestions: QuizQuestion[] = [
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

const moodResults: Record<DiaryMood, { coverId: CoverId; explanation: string }> = {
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

function getQuizResult(answers: Array<number | null>) {
  const moodOrder: DiaryMood[] = ["Dreamy", "Calm", "Creative", "Bold", "Nature-loving"];
  const totals = Object.fromEntries(moodOrder.map((mood) => [mood, 0])) as Record<
    DiaryMood,
    number
  >;

  answers.forEach((answer, questionIndex) => {
    if (answer === null) return;
    const option = quizQuestions[questionIndex].options[answer];
    Object.entries(option.scores).forEach(([mood, score]) => {
      totals[mood as DiaryMood] += score ?? 0;
    });
  });

  const mood = moodOrder.reduce((best, mood) => (totals[mood] > totals[best] ? mood : best));
  return { mood, ...moodResults[mood] };
}

function CoverArtwork({ id, compact = false }: { id: CoverId; compact?: boolean }) {
  if (id === "floral") {
    return (
      <div className={`cover-art cover-floral ${compact ? "compact" : ""}`}>
        <span className="moon">☾</span>
        <div className="cover-title">
          good things
          <strong>ahead</strong>
        </div>
        <div className="floral-cluster" aria-hidden="true">
          {[0, 1, 2, 3, 4, 5, 6].map((flower) => (
            <span key={flower} className={`flower flower-${flower}`}>
              <i />
              <i />
              <i />
              <i />
              <i />
              <b />
            </span>
          ))}
        </div>
        <span className="cover-note">grow gently, dream boldly</span>
      </div>
    );
  }

  if (id === "ribbon") {
    return (
      <div className={`cover-art cover-ribbon ${compact ? "compact" : ""}`}>
        <div className="ribbon-grid" aria-hidden="true">
          {Array.from({ length: 9 }).map((_, index) => (
            <span key={index}>⋈</span>
          ))}
        </div>
        <div className="ribbon-label">
          <small>little notes &amp;</small>
          <strong>lovely things</strong>
        </div>
        <span className="tiny-heart">♥</span>
      </div>
    );
  }

  if (id === "midnight") {
    return (
      <div className={`cover-art cover-midnight ${compact ? "compact" : ""}`}>
        <div className="stars" aria-hidden="true">
          ✦ · ✧ ✦ · ✧
        </div>
        <div className="midnight-title">
          <small>notes from</small>
          <strong>the moon</strong>
          <span>&amp; the stars</span>
        </div>
        <div className="big-moon" aria-hidden="true">
          ☾
        </div>
        <div className="night-hills" />
      </div>
    );
  }

  if (id === "heart") {
    return (
      <div className={`cover-art cover-heart ${compact ? "compact" : ""}`}>
        <div className="heart-pattern" aria-hidden="true">
          {Array.from({ length: 18 }).map((_, index) => (
            <span key={index}>♥</span>
          ))}
        </div>
        <div className="heart-label">
          <small>write it with</small>
          <strong>all your heart</strong>
        </div>
        <span className="heart-arrow">↝</span>
      </div>
    );
  }

  if (id === "botanical") {
    return (
      <div className={`cover-art cover-botanical ${compact ? "compact" : ""}`}>
        <div className="botanical-stems" aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
        <div className="new-cover-title">
          <small>notice the</small>
          <strong>little things</strong>
        </div>
        <span className="new-cover-mark">cumid.</span>
      </div>
    );
  }

  if (id === "minimal") {
    return (
      <div className={`cover-art cover-minimal ${compact ? "compact" : ""}`}>
        <span className="minimal-line" />
        <div className="new-cover-title">
          <small>begin with</small>
          <strong>a blank page</strong>
        </div>
        <span className="minimal-number">01</span>
      </div>
    );
  }

  if (id === "peach") {
    return (
      <div className={`cover-art cover-peach ${compact ? "compact" : ""}`}>
        <div className="peach-cloud cloud-one" />
        <div className="peach-cloud cloud-two" />
        <span className="peach-star">✦</span>
        <div className="new-cover-title">
          <small>close your eyes &amp;</small>
          <strong>dream a little</strong>
        </div>
      </div>
    );
  }

  return (
    <div className={`cover-art cover-doodle ${compact ? "compact" : ""}`}>
      <div className="doodle-marks" aria-hidden="true">
        <span>✦</span>
        <span>♡</span>
        <span>〰</span>
        <span>✿</span>
      </div>
      <div className="new-cover-title">
        <small>go ahead</small>
        <strong>create your magic</strong>
      </div>
    </div>
  );
}

function BackCoverArtwork({ id }: { id: CoverId }) {
  if (id === "floral") {
    return (
      <div className="back-cover back-floral">
        <div className="back-stars">✦ · ✧</div>
        <div className="back-bouquet" aria-hidden="true">
          <span>✿</span>
          <span>✿</span>
          <span>✿</span>
        </div>
        <p>
          keep growing
          <br />
          in your own way
        </p>
      </div>
    );
  }

  if (id === "ribbon") {
    return (
      <div className="back-cover back-ribbon">
        <div className="back-bows" aria-hidden="true">
          ⋈ ⋈ ⋈
          <br />
           ⋈ ⋈
        </div>
        <p>
          tie up your
          <br />
          favourite thoughts
        </p>
        <span className="back-heart-mark">♥</span>
      </div>
    );
  }

  if (id === "midnight") {
    return (
      <div className="back-cover back-midnight">
        <div className="back-constellation" aria-hidden="true">
          ✦ · ✧
          <br />
           · ✦ ·
          <br />
          ✧ · ✦
        </div>
        <span className="back-crescent">☾</span>
        <p>
          stay curious,
          <br />
          night owl
        </p>
      </div>
    );
  }

  if (id === "heart") {
    return (
      <div className="back-cover back-heart">
        <div className="back-heart-field" aria-hidden="true">
          ♡ ♥ ♡
          <br />
          ♥ ♡ ♥
          <br />
          ♡ ♥ ♡
        </div>
        <p>
          notes from
          <br />
          the heart
        </p>
        <span className="back-arrow">↝</span>
      </div>
    );
  }

  const backMessage: Record<
    Exclude<CoverId, "floral" | "ribbon" | "midnight" | "heart">,
    string
  > = {
    botanical: "collect the little things",
    minimal: "your story starts here",
    peach: "keep dreaming softly",
    doodle: "make your own magic",
  };

  return (
    <div className={`back-cover back-${id}`}>
      <div className="back-new-mark" aria-hidden="true">
        ✦ · ♡
      </div>
      <p>{backMessage[id]}</p>
    </div>
  );
}

function SpiralBinding({ compact = false }: { compact?: boolean }) {
  if (compact) {
    return (
      <div className="spiral-binding spiral-binding-compact" aria-hidden="true">
        {Array.from({ length: 8 }).map((_, index) => (
          <span key={index} className="mini-spiral-loop" />
        ))}
      </div>
    );
  }

  return (
    <div className="spiral-binding" aria-hidden="true">
      {Array.from({ length: 12 }).map((_, index) => (
        <span key={index} className="spiral-ring-unit">
          <i className="ring-hoop hoop-l1" />
          <i className="ring-hoop hoop-l2" />
          <i className="ring-hoop hoop-r1" />
          <i className="ring-hoop hoop-r2" />
          <span className="ring-shadow" />
          <b className="ring-arc arc-front" />
          <b className="ring-arc arc-back" />
          <b className="ring-leg leg-front" />
          <b className="ring-leg leg-back" />
          <em className="ring-hole hole-front" />
          <em className="ring-hole hole-back" />
        </span>
      ))}
    </div>
  );
}

/* ================= ILLUSTRATED SHELF NOTEBOOK COVERS ================= */
function ShelfDiaryIllustration({ id }: { id: CoverId }) {
  switch (id) {
    case "floral":
      return (
        <svg viewBox="0 0 150 204" style={{ width: "100%", height: "100%", display: "block" }}>
          <defs>
            <linearGradient id="shelf-g-lav" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#9487cf" />
              <stop offset="100%" stopColor="#7a6cb8" />
            </linearGradient>
          </defs>
          <rect width="150" height="204" fill="url(#shelf-g-lav)" />
          <path d="M124 22a6 6 0 1 0 5 9 4.8 4.8 0 1 1-5-9z" fill="#f7cf73" />
          <circle cx="24" cy="36" r="1.4" fill="#f7cf73" />
          <circle cx="112" cy="40" r="1.4" fill="#f7cf73" />
          <path
            d="M32 23l1.3 3.2 3.2 1.3-3.2 1.3L32 32l-1.3-3.2-3.2-1.3 3.2-1.3z"
            fill="#f7cf73"
          />
          <text
            x="75"
            y="60"
            textAnchor="middle"
            fill="#fdf9f3"
            fontFamily="Playfair Display, Georgia, serif"
            fontWeight="600"
            fontSize="19"
          >
            <tspan x="75" dy="0">
              good
            </tspan>
            <tspan x="75" dy="21">
              things
            </tspan>
            <tspan x="75" dy="21">
              ahead
            </tspan>
          </text>
          <path
            d="M22 204c4-24 12-42 20-56M55 204c-2-28 2-46 8-62M92 204c2-24-4-44-10-58M125 204c-5-26-12-42-20-54"
            stroke="#597865"
            strokeWidth="2.4"
            fill="none"
          />
          <ellipse
            cx="32"
            cy="176"
            rx="11"
            ry="5"
            transform="rotate(-28 32 176)"
            fill="#668672"
          />
          <ellipse
            cx="116"
            cy="178"
            rx="11"
            ry="5"
            transform="rotate(28 116 178)"
            fill="#668672"
          />
          <ellipse
            cx="74"
            cy="182"
            rx="12"
            ry="5"
            transform="rotate(-15 74 182)"
            fill="#5c7b68"
          />
          {[
            { cx: 28, cy: 146, r: 16 },
            { cx: 68, cy: 132, r: 17 },
            { cx: 114, cy: 144, r: 16 },
            { cx: 46, cy: 174, r: 16 },
            { cx: 95, cy: 172, r: 17 },
            { cx: 18, cy: 188, r: 14 },
            { cx: 130, cy: 186, r: 14 },
          ].map((flower, idx) => (
            <g key={idx} transform={`translate(${flower.cx}, ${flower.cy})`}>
              {Array.from({ length: 8 }).map((_, p) => (
                <ellipse
                  key={p}
                  cx="0"
                  cy={-flower.r * 0.56}
                  rx={flower.r * 0.24}
                  ry={flower.r * 0.44}
                  fill="#fbf6ef"
                  transform={`rotate(${p * 45})`}
                />
              ))}
              <circle r={flower.r * 0.26} fill="#efb856" />
            </g>
          ))}
        </svg>
      );

    case "midnight":
      return (
        <svg viewBox="0 0 150 204" style={{ width: "100%", height: "100%", display: "block" }}>
          <defs>
            <linearGradient id="shelf-g-night" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#26202d" />
              <stop offset="100%" stopColor="#18141e" />
            </linearGradient>
          </defs>
          <rect width="150" height="204" fill="url(#shelf-g-night)" />
          {[
            [24, 34, 1.4],
            [118, 32, 1.5],
            [128, 66, 1.2],
            [22, 92, 1.5],
            [124, 118, 1.5],
            [30, 148, 1.2],
            [116, 174, 1.4],
            [42, 184, 1.2],
          ].map(([x, y, r], i) => (
            <circle key={i} cx={x} cy={y} r={r} fill="#edd192" />
          ))}
          <path
            d="M28 48l1.6 4.2 4.2 1.6-4.2 1.6L28 61.6l-1.6-4.2-4.2-1.6 4.2-1.6z"
            fill="#edd192"
          />
          <path
            d="M116 86l1.4 3.4 3.4 1.4-3.4 1.4-1.4 3.4-1.4-3.4-3.4-1.4 3.4-1.4z"
            fill="#edd192"
          />
          <path d="M68 42a31 31 0 1 0 24 50 24.5 24.5 0 1 1-24-50z" fill="#e5bf77" />
          <text
            x="84"
            y="49"
            textAnchor="middle"
            fill="#e8cc92"
            fontFamily="DM Sans, sans-serif"
            fontSize="8"
            letterSpacing="2"
          >
            FROM
          </text>
          <text
            x="81"
            y="77"
            textAnchor="middle"
            fill="#f9eed7"
            fontFamily="Playfair Display, Georgia, serif"
            fontSize="24"
            fontWeight="600"
          >
            the
          </text>
          <text
            x="75"
            y="134"
            textAnchor="middle"
            fill="#f7ead0"
            fontFamily="Playfair Display, Georgia, serif"
            fontStyle="italic"
            fontSize="24"
            fontWeight="600"
          >
            moon
          </text>
          <text
            x="75"
            y="156"
            textAnchor="middle"
            fill="#e5c88c"
            fontFamily="Playfair Display, Georgia, serif"
            fontSize="13.5"
          >
            &amp; the stars
          </text>
        </svg>
      );

    case "botanical":
      return (
        <svg viewBox="0 0 150 204" style={{ width: "100%", height: "100%", display: "block" }}>
          <defs>
            <linearGradient id="shelf-g-sage" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#859e7d" />
              <stop offset="100%" stopColor="#6b8463" />
            </linearGradient>
          </defs>
          <rect width="150" height="204" fill="url(#shelf-g-sage)" />
          <g fill="#566f4f" opacity="0.72">
            <path
              d="M12 204C22 162 42 132 68 106"
              stroke="#536b4c"
              strokeWidth="2"
              fill="none"
            />
            <ellipse cx="26" cy="174" rx="16" ry="7" transform="rotate(-38 26 174)" />
            <ellipse cx="44" cy="152" rx="17" ry="7" transform="rotate(-32 44 152)" />
            <ellipse cx="20" cy="146" rx="14" ry="6" transform="rotate(-68 20 146)" />
            <ellipse cx="60" cy="128" rx="15" ry="6" transform="rotate(-28 60 128)" />
            <path
              d="M138 204C128 166 112 140 88 118"
              stroke="#536b4c"
              strokeWidth="2"
              fill="none"
            />
            <ellipse cx="122" cy="176" rx="16" ry="7" transform="rotate(36 122 176)" />
            <ellipse cx="105" cy="154" rx="15" ry="6" transform="rotate(32 105 154)" />
            <ellipse cx="130" cy="146" rx="14" ry="6" transform="rotate(68 130 146)" />
          </g>
          <text
            x="75"
            y="58"
            textAnchor="middle"
            fill="#eef3e6"
            fontFamily="DM Sans, sans-serif"
            fontSize="8.5"
            fontWeight="600"
            letterSpacing="1.8"
          >
            NOTICE THE
          </text>
          <text
            x="75"
            y="88"
            textAnchor="middle"
            fill="#faf6ed"
            fontFamily="Playfair Display, Georgia, serif"
            fontSize="27"
            fontWeight="600"
          >
            <tspan x="75" dy="0">
              little
            </tspan>
            <tspan x="75" dy="27">
              things
            </tspan>
          </text>
        </svg>
      );

    case "peach":
      return (
        <svg viewBox="0 0 150 204" style={{ width: "100%", height: "100%", display: "block" }}>
          <rect width="150" height="204" fill="#f4b69d" />
          <rect x="0" y="0" width="66" height="72" rx="18" fill="#f9cbb8" opacity="0.7" />
          <rect x="78" y="18" width="72" height="74" rx="22" fill="#eda186" opacity="0.65" />
          <rect x="10" y="96" width="64" height="82" rx="20" fill="#ea9b80" opacity="0.6" />
          <rect x="74" y="114" width="76" height="90" rx="24" fill="#f9cebc" opacity="0.65" />
          <text
            x="75"
            y="55"
            textAnchor="middle"
            fill="#6e4439"
            fontFamily="DM Sans, sans-serif"
            fontSize="8.5"
            fontWeight="600"
            letterSpacing="1.5"
          >
            <tspan x="75" dy="0">
              CLOSE YOUR
            </tspan>
            <tspan x="75" dy="12">
              EYES &amp;
            </tspan>
          </text>
          <text
            x="75"
            y="102"
            textAnchor="middle"
            fill="#fff8f1"
            fontFamily="Playfair Display, Georgia, serif"
            fontStyle="italic"
            fontSize="26"
            fontWeight="600"
          >
            <tspan x="75" dy="0">
              dream
            </tspan>
            <tspan x="75" dy="26">
              a
            </tspan>
            <tspan x="75" dy="26">
              little
            </tspan>
          </text>
        </svg>
      );

    case "ribbon":
      return (
        <svg viewBox="0 0 150 204" style={{ width: "100%", height: "100%", display: "block" }}>
          <rect width="150" height="204" fill="#efb4bc" />
          {[32, 75, 118].map((bx, i) => (
            <g
              key={i}
              transform={`translate(${bx}, 34)`}
              stroke="#fff7f9"
              strokeWidth="1.8"
              fill="none"
            >
              <path d="M0 0c-9-7-15-4-15 1s6 8 15 0z" />
              <path d="M0 0c9-7 15-4 15 1s-6 8-15 0z" />
              <path d="M-2 2l-5 11M2 2l5 11" />
            </g>
          ))}
          {[32, 118].map((bx, i) => (
            <g
              key={i}
              transform={`translate(${bx}, 182)`}
              stroke="#fff7f9"
              strokeWidth="1.6"
              fill="none"
            >
              <path d="M0 0c-8-6-13-3-13 1s5 7 13 0z" />
              <path d="M0 0c8-6 13-3 13 1s-5 7-13 0z" />
            </g>
          ))}
          <rect x="26" y="64" width="98" height="106" rx="4" fill="#fcf4ec" />
          <text
            x="75"
            y="88"
            textAnchor="middle"
            fill="#7a4c62"
            fontFamily="DM Sans, sans-serif"
            fontSize="9"
            fontWeight="600"
            letterSpacing="1.3"
          >
            <tspan x="75" dy="0">
              LITTLE
            </tspan>
            <tspan x="75" dy="12">
              NOTES &amp;
            </tspan>
          </text>
          <text
            x="75"
            y="126"
            textAnchor="middle"
            fill="#6c3d55"
            fontFamily="Playfair Display, Georgia, serif"
            fontStyle="italic"
            fontSize="22"
            fontWeight="600"
          >
            <tspan x="75" dy="0">
              lovely
            </tspan>
            <tspan x="75" dy="24">
              things
            </tspan>
          </text>
        </svg>
      );

    case "heart":
      return (
        <svg viewBox="0 0 150 204" style={{ width: "100%", height: "100%", display: "block" }}>
          <rect width="150" height="204" fill="#f1b5c0" />
          {[
            [24, 34, "#fff6f8"],
            [56, 26, "#e38c9e"],
            [94, 26, "#fff6f8"],
            [126, 36, "#e38c9e"],
            [20, 74, "#e38c9e"],
            [130, 78, "#fff6f8"],
            [18, 126, "#fff6f8"],
            [132, 130, "#e38c9e"],
            [24, 176, "#e38c9e"],
            [126, 176, "#fff6f8"],
          ].map(([hx, hy, fill], i) => (
            <path
              key={i}
              transform={`translate(${hx}, ${hy}) scale(0.55)`}
              d="M0 6C-6 0-12-4-12-9a6 6 0 0 1 12-2 6 6 0 0 1 12 2c0 5-6 9-12 15z"
              fill={fill as string}
            />
          ))}
          <rect x="28" y="46" width="94" height="132" rx="44" fill="#fdf6ef" />
          <text
            x="75"
            y="78"
            textAnchor="middle"
            fill="#8b556b"
            fontFamily="DM Sans, sans-serif"
            fontSize="8.5"
            fontWeight="600"
            letterSpacing="1.3"
          >
            <tspan x="75" dy="0">
              WRITE IT
            </tspan>
            <tspan x="75" dy="11">
              WITH
            </tspan>
          </text>
          <text
            x="75"
            y="114"
            textAnchor="middle"
            fill="#7b435b"
            fontFamily="Playfair Display, Georgia, serif"
            fontStyle="italic"
            fontSize="22"
            fontWeight="600"
          >
            <tspan x="75" dy="0">
              all
            </tspan>
            <tspan x="75" dy="21">
              your
            </tspan>
            <tspan x="75" dy="21">
              heart
            </tspan>
          </text>
        </svg>
      );

    case "minimal":
      return (
        <svg viewBox="0 0 150 204" style={{ width: "100%", height: "100%", display: "block" }}>
          <rect width="150" height="204" fill="#f6ead4" />
          <line x1="56" y1="44" x2="94" y2="44" stroke="#9e879c" strokeWidth="1.8" />
          <text
            x="75"
            y="68"
            textAnchor="middle"
            fill="#4c3e4d"
            fontFamily="DM Sans, sans-serif"
            fontSize="8.5"
            fontWeight="600"
            letterSpacing="1.6"
          >
            BEGIN WITH
          </text>
          <text
            x="75"
            y="102"
            textAnchor="middle"
            fill="#2d232e"
            fontFamily="Playfair Display, Georgia, serif"
            fontStyle="italic"
            fontSize="25"
            fontWeight="600"
          >
            <tspan x="75" dy="0">
              a
            </tspan>
            <tspan x="75" dy="27">
              blank
            </tspan>
            <tspan x="75" dy="27">
              page”
            </tspan>
          </text>
        </svg>
      );

    case "doodle":
    default:
      return (
        <svg viewBox="0 0 150 204" style={{ width: "100%", height: "100%", display: "block" }}>
          <defs>
            <linearGradient id="shelf-g-magic" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#9487cf" />
              <stop offset="100%" stopColor="#7c6ec0" />
            </linearGradient>
          </defs>
          <rect width="150" height="204" fill="url(#shelf-g-magic)" />
          <path d="M122 36l2.4 6 6 2.4-6 2.4-2.4 6-2.4-6-6-2.4 6-2.4z" fill="#fff9f0" />
          <path d="M28 164l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#f8d486" />
          <path
            transform="translate(24, 62) scale(0.75)"
            d="M0 6C-6 0-12-4-12-9a6 6 0 0 1 12-2 6 6 0 0 1 12 2c0 5-6 9-12 15z"
            fill="none"
            stroke="#fff7f9"
            strokeWidth="1.8"
          />
          <text
            x="75"
            y="64"
            textAnchor="middle"
            fill="#fcf6eb"
            fontFamily="DM Sans, sans-serif"
            fontSize="9"
            fontWeight="600"
            letterSpacing="1.6"
          >
            GO AHEAD
          </text>
          <rect x="26" y="76" width="98" height="106" rx="49" fill="#f7e4bc" />
          <text
            x="75"
            y="108"
            textAnchor="middle"
            fill="#56377b"
            fontFamily="Playfair Display, Georgia, serif"
            fontStyle="italic"
            fontSize="23"
            fontWeight="700"
          >
            <tspan x="75" dy="0">
              create
            </tspan>
            <tspan x="75" dy="23">
              your
            </tspan>
            <tspan x="75" dy="23">
              magic
            </tspan>
          </text>
        </svg>
      );
  }
}

function MiniBook({ id }: { id: CoverId }) {
  return (
    <div className="mini-book" aria-hidden="true">
      <div className="mini-pages" />
      <div className="mini-cover-frame">
        <div className="mini-punch-holes">
          {Array.from({ length: 8 }).map((_, index) => (
            <span key={index} />
          ))}
        </div>
        <ShelfDiaryIllustration id={id} />
      </div>
      <SpiralBinding compact />
    </div>
  );
}

function ShelfBook({ id }: { id: CoverId }) {
  return (
    <div className="library-book-perspective" aria-hidden="true">
      <div className="library-book-3d">
        <div className="library-spiral-row">
          {Array.from({ length: 8 }).map((_, idx) => (
            <span key={idx} className="library-spiral-loop" />
          ))}
        </div>
        <div className="library-book-volume">
          <div className="library-book-cover">
            <div className="library-punch-holes">
              {Array.from({ length: 8 }).map((_, idx) => (
                <span key={idx} />
              ))}
            </div>
            <ShelfDiaryIllustration id={id} />
          </div>
          <div className="library-pages-edge" />
          <div className="library-back-board" />
        </div>
      </div>
      <div className="library-shelf-contact-shadow" />
    </div>
  );
}

/* ================= DECORATIVE SHELF PROPS ================= */
function HangingPothosPlant() {
  return (
    <svg viewBox="0 0 180 370" className="library-hanging-plant" aria-hidden="true">
      <path d="M52 72h68l-7 48a10 10 0 0 1-10 8H69a10 10 0 0 1-10-8z" fill="#e7c6c2" />
      <rect x="48" y="65" width="76" height="10" rx="5" fill="#f0d3cf" />
      {[
        [52, 58, -28, "#5d7f3e"],
        [72, 46, -12, "#6f924b"],
        [94, 48, 16, "#557638"],
        [114, 60, 32, "#6c8f49"],
        [36, 72, -45, "#688b46"],
        [128, 76, 42, "#597a3b"],
        [84, 62, 4, "#7b9e55"],
      ].map(([cx, cy, rot, fill], idx) => (
        <ellipse
          key={idx}
          cx={cx as number}
          cy={cy as number}
          rx="18"
          ry="11"
          transform={`rotate(${rot} ${cx} ${cy})`}
          fill={fill as string}
        />
      ))}
      <path
        d="M54 78C38 140 44 218 68 345"
        stroke="#5b7a3d"
        strokeWidth="2.4"
        fill="none"
      />
      <path
        d="M112 80C124 148 118 228 96 318"
        stroke="#5b7a3d"
        strokeWidth="2.4"
        fill="none"
      />
      {[
        [42, 118, -32, "#6d904a"],
        [38, 162, -24, "#597a3b"],
        [44, 212, -18, "#73964f"],
        [52, 265, -22, "#5e7f3f"],
        [62, 318, -14, "#6f924b"],
        [120, 122, 28, "#638543"],
        [122, 174, 22, "#759851"],
        [114, 228, 18, "#597a3b"],
        [104, 282, 24, "#6d904a"],
      ].map(([cx, cy, rot, fill], idx) => (
        <ellipse
          key={idx}
          cx={cx as number}
          cy={cy as number}
          rx="13"
          ry="8"
          transform={`rotate(${rot} ${cx} ${cy})`}
          fill={fill as string}
        />
      ))}
    </svg>
  );
}

function WhiteCatFigurine() {
  return (
    <svg viewBox="0 0 110 140" style={{ width: 96, height: 126 }} aria-hidden="true">
      <path
        d="M66 10l2.5 6 6.5 1-4.8 4.4 1.2 6.4L66 24.7l-5.4 3.1 1.2-6.4-4.8-4.4 6.5-1z"
        fill="none"
        stroke="#ebb156"
        strokeWidth="1.6"
      />
      <path
        d="M76 124c16 0 22-12 16-22-4-7-12-3-10 4"
        fill="none"
        stroke="#f4ece8"
        strokeWidth="9"
        strokeLinecap="round"
      />
      <path
        d="M32 132c0-24 7-44 22-44s22 20 22 44z"
        fill="#fbf6f3"
        stroke="#e6d7d4"
        strokeWidth="1.5"
      />
      <path d="M33 66l4-20 14 13z" fill="#fbf6f3" stroke="#e6d7d4" strokeWidth="1.5" />
      <path d="M75 66l-4-20-14 13z" fill="#fbf6f3" stroke="#e6d7d4" strokeWidth="1.5" />
      <path d="M36 63l2.5-12 9 8z" fill="#f3c5cc" />
      <path d="M72 63l-2.5-12-9 8z" fill="#f3c5cc" />
      <ellipse
        cx="54"
        cy="72"
        rx="23"
        ry="19"
        fill="#fcf8f5"
        stroke="#e6d7d4"
        strokeWidth="1.5"
      />
      <path
        d="M41 71c2-3 6-3 8 0M59 71c2-3 6-3 8 0"
        stroke="#5c4756"
        strokeWidth="1.8"
        fill="none"
        strokeLinecap="round"
      />
      <circle cx="54" cy="76" r="2" fill="#e69aa8" />
      <path
        d="M51 79c1.5 2 4.5 2 6 0"
        stroke="#5c4756"
        strokeWidth="1.4"
        fill="none"
        strokeLinecap="round"
      />
      <g transform="translate(54, 92)">
        <path d="M0 0l-11-6v12z" fill="#9c77cb" />
        <path d="M0 0l11-6v12z" fill="#9c77cb" />
        <circle r="3.2" fill="#7d56b0" />
      </g>
    </svg>
  );
}

function VaseOnBooksProp() {
  return (
    <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center" }}>
      <svg
        viewBox="0 0 24 24"
        style={{
          width: 20,
          height: 20,
          position: "absolute",
          left: -18,
          top: 56,
          color: "#7b4ea3",
        }}
        aria-hidden="true"
      >
        <path
          d="M12 20s-7-4.6-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.4-7 10-7 10z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
        />
      </svg>
      <svg viewBox="0 0 150 175" style={{ width: 144, height: 168 }} aria-hidden="true">
        <g stroke="#7d8f69" strokeWidth="1.4" fill="none">
          <path d="M75 88L54 32M75 88L68 24M75 88L84 26M75 88L98 36M75 88L46 46M75 88L104 48" />
        </g>
        {[
          [54, 32],
          [68, 24],
          [84, 26],
          [98, 36],
          [46, 46],
          [104, 48],
          [61, 39],
          [76, 35],
          [90, 42],
          [52, 56],
          [96, 56],
        ].map(([fx, fy], i) => (
          <g key={i} transform={`translate(${fx}, ${fy})`}>
            <circle r="5" fill="#fbf2e6" />
            <circle r="2" fill="#e5b869" />
          </g>
        ))}
        <rect
          x="52"
          y="74"
          width="46"
          height="58"
          rx="12"
          fill="rgba(255, 252, 248, 0.58)"
          stroke="#d2c3c8"
          strokeWidth="1.6"
        />
        <rect
          x="58"
          y="68"
          width="34"
          height="7"
          rx="3"
          fill="rgba(255,255,255,0.72)"
          stroke="#d2c3c8"
        />
        <rect x="26" y="132" width="98" height="16" rx="4" fill="#efd2d2" stroke="#d9b4b6" />
        <rect x="30" y="135" width="90" height="10" rx="2" fill="#faf1ea" />
        <rect x="12" y="148" width="126" height="22" rx="5" fill="#c7b2e2" stroke="#ab92cc" />
        <text
          x="75"
          y="163"
          textAnchor="middle"
          fill="#4a3166"
          fontFamily="DM Sans, sans-serif"
          fontSize="10.5"
          fontWeight="600"
        >
          You Got This ♡
        </text>
      </svg>
    </div>
  );
}

function PenCupOnBooksProp() {
  return (
    <svg viewBox="0 0 140 165" style={{ width: 132, height: 156 }} aria-hidden="true">
      <rect x="52" y="26" width="8" height="52" rx="3" transform="rotate(-14 52 26)" fill="#9b78cb" />
      <rect x="67" y="22" width="9" height="54" rx="3" transform="rotate(-2 67 22)" fill="#7d64b8" />
      <rect x="83" y="25" width="8" height="52" rx="3" transform="rotate(13 83 25)" fill="#ebb5c2" />
      <rect
        x="44"
        y="64"
        width="52"
        height="62"
        rx="8"
        fill="#f7e7df"
        stroke="#e2cbc4"
        strokeWidth="1.5"
      />
      <g transform="translate(70, 94)">
        <path d="M0 0l-11-6v12z" fill="#9c77cb" />
        <path d="M0 0l11-6v12z" fill="#9c77cb" />
        <circle r="3" fill="#7c56af" />
      </g>
      <rect x="22" y="126" width="96" height="15" rx="4" fill="#ecd0d1" stroke="#d5b2b5" />
      <rect x="26" y="129" width="88" height="9" rx="2" fill="#fbf3ec" />
      <rect x="10" y="141" width="120" height="19" rx="5" fill="#c7b2e2" stroke="#ab92cc" />
      <rect x="15" y="145" width="110" height="11" rx="3" fill="#f8efe7" />
    </svg>
  );
}

function MushroomLampProp() {
  return (
    <svg viewBox="0 0 155 175" style={{ width: 148, height: 168 }} aria-hidden="true">
      <g transform="translate(26, 154)">
        <path d="M0 0c-9-7-15-3-14 2s7 7 14-2z" fill="#ebd2cf" stroke="#cfb0ad" />
        <path d="M0 0c9-7 15-3 14 2s-7 7-14-2z" fill="#ebd2cf" stroke="#cfb0ad" />
        <path d="M-2 2l-6 12M2 2l6 12" stroke="#d7b8b5" strokeWidth="2.5" strokeLinecap="round" />
      </g>
      <path
        d="M36 92c0-32 20-52 46-52s46 20 46 52c0 8-14 12-46 12s-46-4-46-12z"
        fill="#fff2e6"
        stroke="#e8cfc6"
        strokeWidth="1.5"
      />
      <ellipse cx="82" cy="96" rx="36" ry="7" fill="#ffe1b5" />
      <path
        d="M71 98h22l7 58c1 7-6 12-18 12s-19-5-18-12z"
        fill="#f0d5cf"
        stroke="#d8b8b2"
        strokeWidth="1.5"
      />
      <path
        d="M126 146l3.5 7.5 8 1.2-5.8 5.6 1.4 8-7.1-3.8-7.1 3.8 1.4-8-5.8-5.6 8-1.2z"
        fill="#f1ccd4"
        stroke="#d9aeb8"
        strokeWidth="1.2"
      />
    </svg>
  );
}

function DiaryLibrary({
  leaving,
  transitioningId,
  wishlist,
  onExplore,
  onWishlist,
}: {
  leaving: boolean;
  transitioningId: CoverId | null;
  wishlist: CoverId[];
  onExplore: (id: CoverId) => void;
  onWishlist: (id: CoverId) => void;
}) {
  const categories: Array<"All Diaries" | DiaryCategory> = [
    "All Diaries",
    "Floral",
    "Pastel",
    "Minimal",
    "Celestial",
    "Creative",
  ];
  const [category, setCategory] = useState<(typeof categories)[number]>("All Diaries");
  const visibleCovers = covers.filter(
    (cover) => category === "All Diaries" || cover.category === category,
  );
  const firstRow = visibleCovers.filter((_, index) => index % 2 === 0);
  const secondRow = visibleCovers.filter((_, index) => index % 2 === 1);

  const renderDiary = (cover: Cover) => {
    const liked = wishlist.includes(cover.id);
    return (
      <div className="library-diary-slot" key={cover.id}>
        <button
          type="button"
          className={`library-diary-card ${transitioningId === cover.id ? "is-selected" : ""}`}
          onClick={() => onExplore(cover.id)}
          aria-label={`Explore ${cover.name}, ${cover.shortName}`}
        >
          <ShelfBook id={cover.id} />
        </button>
        <button
          type="button"
          className={`library-wish-btn ${liked ? "active" : ""}`}
          onClick={() => onWishlist(cover.id)}
          aria-label={
            liked ? `Remove ${cover.name} from wishlist` : `Save ${cover.name} to wishlist`
          }
          aria-pressed={liked}
        >
          <Heart size={13} fill={liked ? "currentColor" : "none"} />
        </button>
      </div>
    );
  };

  return (
    <section
      className={`diary-library ${leaving ? "is-leaving" : ""}`}
      id="diary-library"
      aria-label="The cumid diary library"
    >
      {/* Wavy Pastel Layered Background & Sparkles */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        className="library-scene-waves"
        aria-hidden="true"
      >
        <defs>
          <pattern
            id="library-pastel-checks"
            width="44"
            height="44"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(24)"
          >
            <rect width="22" height="22" fill="#f9ece3" opacity="0.55" />
            <rect x="22" y="22" width="22" height="22" fill="#f9ece3" opacity="0.55" />
          </pattern>
        </defs>
        <path
          d="M0 0h1440v210c-220 70-430-45-710 15S220 270 0 215z"
          fill="#f8eff7"
        />
        <path
          d="M0 190c260 65 480-40 760 25s460 35 680-25v340H0z"
          fill="#eedef3"
          opacity="0.78"
        />
        <rect x="0" y="540" width="240" height="240" fill="url(#library-pastel-checks)" />
        <rect x="1160" y="640" width="280" height="260" fill="url(#library-pastel-checks)" />
        <path
          d="M0 675c240-55 470 45 760-15s450-45 680 20v220H0z"
          fill="#dcc1ed"
          opacity="0.72"
        />
        <path
          d="M0 785c310-40 610 55 960 10s340-35 480 0v105H0z"
          fill="#f6ebf7"
          opacity="0.82"
        />
        <path
          d="M1072 96l4.2 10.5 11.2 1.2-8.5 7.4 2.5 11-9.4-5.8-9.4 5.8 2.5-11-8.5-7.4 11.2-1.2z"
          fill="#f6be62"
        />
        <path
          d="M258 338l2.5 6 6.5.8-4.8 4.4 1.4 6.4-5.6-3.4-5.6 3.4 1.4-6.4-4.8-4.4 6.5-.8z"
          fill="#f6be62"
        />
        <path
          d="M1140 775l3 7.2 7.8.9-5.8 5.2 1.7 7.6-6.7-4-6.7 4 1.7-7.6-5.8-5.2 7.8-.9z"
          fill="#f6be62"
        />
        <path
          d="M28 605l2.5 6.5 6.5 2.5-6.5 2.5-2.5 6.5-2.5-6.5-6.5-2.5 6.5-2.5z"
          fill="#f6be62"
        />
        <path
          d="M1402 420l3 8 8 3-8 3-3 8-3-8-8-3 8-3z"
          fill="#ffffff"
          opacity="0.9"
        />
        <path
          d="M22 455l2.5 6.5 6.5 2.5-6.5 2.5-2.5 6.5-2.5-6.5-6.5-2.5 6.5-2.5z"
          fill="#ffffff"
          opacity="0.85"
        />
      </svg>

      {/* Header & Vibe Filter Pills */}
      <div className="library-hero-header">
        <div>
          <h2 className="library-title-row">
            <span>Pick your</span>
            <span className="library-title-vibe">
              Vibe
              <svg viewBox="0 0 36 34" className="library-vibe-burst" aria-hidden="true">
                <path
                  d="M6 12L15 4M12 19L27 12M15 26L29 25"
                  stroke="#6f439e"
                  strokeWidth="2.3"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h2>

          <div className="library-filter-bar" role="tablist" aria-label="Filter diary collection">
            {categories.map((item) => (
              <button
                key={item}
                type="button"
                role="tab"
                className={`library-vibe-pill ${category === item ? "active" : ""}`}
                onClick={() => setCategory(item)}
                aria-selected={category === item}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Arched Wooden Bookshelf */}
      <div className="library-shelf-stage" id="library-shelves">
        <div className="library-arched-cabinet">
          <HangingPothosPlant />

          <div className="library-arched-inner">
            <div className="library-lamp-glow" aria-hidden="true" />

            {/* Top Shelf */}
            <div className="library-shelf-tier">
              <div className="library-prop-left">
                <WhiteCatFigurine />
              </div>

              <div className="library-books-row">{firstRow.map(renderDiary)}</div>

              <div className="library-prop-right">
                <VaseOnBooksProp />
              </div>
            </div>

            {/* Middle Horizontal Plank */}
            <div className="library-wood-plank" aria-hidden="true" />

            {/* Bottom Shelf */}
            <div className="library-shelf-tier bottom-tier">
              <div className="library-prop-left">
                <PenCupOnBooksProp />
              </div>

              <div className="library-books-row">{secondRow.map(renderDiary)}</div>

              <div className="library-prop-right">
                <MushroomLampProp />
              </div>
            </div>
          </div>

          {/* Protruding Bottom Wooden Base */}
          <div className="library-wood-plank bottom-base" aria-hidden="true" />
        </div>
      </div>

      {/* Bottom-Right Pastel Satin Bow */}
      <svg viewBox="0 0 180 120" className="library-corner-bow" aria-hidden="true">
        <path
          d="M95 58C64 26 22 36 28 66c5 24 44 14 67-8z"
          fill="#c39ae7"
          stroke="#9d6ec9"
          strokeWidth="1.6"
        />
        <path
          d="M95 58c34-28 74-14 66 16-6 22-44 10-66-16z"
          fill="#b88ce0"
          stroke="#9d6ec9"
          strokeWidth="1.6"
        />
        <path
          d="M88 64L52 118h24l18-48M100 64l34 54h24l-44-54"
          fill="#b88ce0"
          stroke="#9d6ec9"
          strokeWidth="1.5"
        />
        <rect
          x="86"
          y="48"
          width="18"
          height="20"
          rx="6"
          fill="#a978d6"
          stroke="#8c5cb8"
          strokeWidth="1.5"
        />
      </svg>

      {transitioningId && (
        <div className="library-transition-book" aria-hidden="true">
          <ShelfBook id={transitioningId} />
        </div>
      )}
    </section>
  );
}

function Toast({
  children,
  action,
  onAction,
  productId,
  kind,
}: {
  children: React.ReactNode;
  action?: string;
  onAction?: () => void;
  productId?: CoverId;
  kind: ToastState["kind"];
}) {
  return (
    <div className={`toast toast-${kind}`} role="status" aria-live="polite">
      {productId ? (
        <div className="toast-product" aria-hidden="true">
          <MiniBook id={productId} />
        </div>
      ) : (
        <span className="toast-check">
          {kind === "wishlist" ? (
            <Heart size={14} fill="currentColor" />
          ) : (
            <Check size={15} strokeWidth={3} />
          )}
        </span>
      )}
      <div>{children}</div>
      {action && <button onClick={onAction}>{action}</button>}
    </div>
  );
}

function MoonlitCatScene() {
  return (
    <svg
      viewBox="0 0 420 430"
      className="vibe-scene-illustration"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="vibe-window-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#463263" />
          <stop offset="55%" stopColor="#775894" />
          <stop offset="100%" stopColor="#cca1be" />
        </linearGradient>
        <linearGradient id="vibe-table-wash" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="rgba(164, 130, 194, 0.55)" />
          <stop offset="100%" stopColor="rgba(164, 130, 194, 0)" />
        </linearGradient>
      </defs>

      {/* Soft lavender tabletop wash */}
      <ellipse cx="145" cy="365" rx="220" ry="52" fill="url(#vibe-table-wash)" />

      {/* Arched Twilight Window */}
      <path
        d="M22 336V138C22 86 62 46 110 46s88 40 88 92v198H22z"
        fill="url(#vibe-window-sky)"
        stroke="#6c5188"
        strokeWidth="4"
      />
      {/* Window inner rim */}
      <path
        d="M30 332V140c0-47 36-84 80-84s80 37 80 84v192"
        fill="none"
        stroke="rgba(255, 240, 250, 0.35)"
        strokeWidth="2"
      />
      {/* Stars & glowing crescent moon inside window */}
      <circle cx="58" cy="112" r="1.4" fill="#fff3d6" opacity="0.85" />
      <circle cx="156" cy="96" r="1.6" fill="#fff3d6" opacity="0.9" />
      <circle cx="142" cy="148" r="1.3" fill="#fff3d6" opacity="0.8" />
      <circle cx="66" cy="176" r="1.2" fill="#fff3d6" opacity="0.7" />
      <path
        d="M114 88a22 22 0 1 0 18 35 17.5 17.5 0 1 1-18-35z"
        fill="#fff2d2"
      />
      {/* Window Mullions (crossbars) */}
      <line x1="110" y1="48" x2="110" y2="334" stroke="#5d4477" strokeWidth="3.5" />
      <line x1="24" y1="158" x2="196" y2="158" stroke="#5d4477" strokeWidth="3.5" />
      <line x1="24" y1="246" x2="196" y2="246" stroke="#5d4477" strokeWidth="3.5" />
      {/* Windowsill ledge */}
      <rect x="14" y="332" width="194" height="10" rx="4" fill="#8b6ca8" />

      {/* Leafy Plant in Glass Jar on Left */}
      <g>
        <path
          d="M44 282C38 242 32 206 24 176M46 282C48 238 56 202 68 174M45 282C44 248 44 218 46 186"
          stroke="#593f73"
          strokeWidth="2.2"
          fill="none"
        />
        {[
          [26, 188, -35],
          [34, 214, -28],
          [38, 244, -22],
          [64, 188, 32],
          [56, 216, 26],
          [52, 246, 20],
          [46, 174, 0],
        ].map(([lx, ly, rot], idx) => (
          <ellipse
            key={idx}
            cx={lx}
            cy={ly}
            rx="11"
            ry="5.5"
            transform={`rotate(${rot} ${lx} ${ly})`}
            fill="#664b82"
          />
        ))}
        {/* Glass jar */}
        <rect
          x="30"
          y="280"
          width="32"
          height="52"
          rx="8"
          fill="rgba(255, 244, 252, 0.35)"
          stroke="rgba(255, 255, 255, 0.65)"
          strokeWidth="1.5"
        />
        {/* Warm tiny tea light glow */}
        <circle cx="80" cy="318" r="14" fill="rgba(255, 226, 176, 0.45)" />
        <rect x="74" y="320" width="12" height="12" rx="3" fill="rgba(255, 244, 224, 0.7)" />
      </g>

      {/* Stack of 3 Vintage Hardcover Books */}
      <g>
        {/* Bottom book (muted periwinkle/slate) */}
        <rect x="86" y="328" width="188" height="24" rx="6" fill="#7c6e9c" stroke="#534572" strokeWidth="1.6" />
        <rect x="94" y="332" width="174" height="16" rx="3" fill="#f3e2cf" />
        <line x1="98" y1="337" x2="262" y2="337" stroke="#d8c1aa" strokeWidth="1.2" />
        <line x1="98" y1="343" x2="262" y2="343" stroke="#d8c1aa" strokeWidth="1.2" />

        {/* Middle book (dusty rose/plum) */}
        <rect x="96" y="304" width="176" height="24" rx="6" fill="#b4869e" stroke="#6f4a66" strokeWidth="1.6" />
        <rect x="104" y="308" width="162" height="16" rx="3" fill="#f7e8d8" />
        <line x1="108" y1="313" x2="260" y2="313" stroke="#dec7b2" strokeWidth="1.2" />
        <line x1="108" y1="319" x2="260" y2="319" stroke="#dec7b2" strokeWidth="1.2" />

        {/* Top book (warm sand/peach) */}
        <rect x="92" y="280" width="182" height="24" rx="6" fill="#ddb498" stroke="#7d584e" strokeWidth="1.6" />
        <rect x="100" y="284" width="168" height="16" rx="3" fill="#fbf0e3" />
        <line x1="104" y1="289" x2="262" y2="289" stroke="#e2ccb8" strokeWidth="1.2" />
        <line x1="104" y1="295" x2="262" y2="295" stroke="#e2ccb8" strokeWidth="1.2" />
      </g>

      {/* Cute Black Cat Lounging on the Books */}
      <g>
        {/* Curled tail */}
        <path
          d="M238 274c18 2 28 12 24 22-3 8-14 6-14-1"
          fill="none"
          stroke="#271e32"
          strokeWidth="8.5"
          strokeLinecap="round"
        />
        {/* Cat body */}
        <path
          d="M148 280c0-26 16-44 42-44s46 18 46 44z"
          fill="#2a2036"
          stroke="#1d1526"
          strokeWidth="1.6"
        />
        {/* Left & Right Ears */}
        <path d="M150 226l5-24 19 16z" fill="#2a2036" stroke="#1d1526" strokeWidth="1.5" />
        <path d="M208 226l-5-24-19 16z" fill="#2a2036" stroke="#1d1526" strokeWidth="1.5" />
        <path d="M154 223l3-14 11 10z" fill="#5e466e" />
        <path d="M204 223l-3-14-11 10z" fill="#5e466e" />
        {/* Cat Head */}
        <ellipse
          cx="179"
          cy="236"
          rx="31"
          ry="24"
          fill="#2d233a"
          stroke="#1d1526"
          strokeWidth="1.6"
        />
        {/* Golden Eyes */}
        <ellipse cx="167" cy="235" rx="4.5" ry="3.4" fill="#ecc26b" />
        <ellipse cx="191" cy="235" rx="4.5" ry="3.4" fill="#ecc26b" />
        <circle cx="167.5" cy="235" r="1.8" fill="#1d1526" />
        <circle cx="191.5" cy="235" r="1.8" fill="#1d1526" />
        {/* Nose & Whiskers */}
        <polygon points="179,242 176.5,239.5 181.5,239.5" fill="#d98c9e" />
        <path
          d="M174 244c2 2 3.5 2 5 0 1.5 2 3 2 5 0"
          fill="none"
          stroke="#8c759e"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <path
          d="M152 237l-12-2M152 241l-12 2M206 237l12-2M206 241l12 2"
          stroke="#6a547d"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        {/* Tucked front paws */}
        <ellipse cx="162" cy="279" rx="11" ry="5.5" fill="#352a44" stroke="#1d1526" strokeWidth="1.3" />
        <ellipse cx="186" cy="279" rx="11" ry="5.5" fill="#352a44" stroke="#1d1526" strokeWidth="1.3" />
      </g>
    </svg>
  );
}

function DiaryVibeQuiz({
  onPreview,
  onAddToCart,
  addingCover,
}: {
  onPreview: (id: CoverId) => void;
  onAddToCart: (id: CoverId) => void;
  addingCover: CoverId | null;
}) {
  const [started, setStarted] = useState(true);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Array<number | null>>(
    Array(quizQuestions.length).fill(null),
  );
  const [complete, setComplete] = useState(false);
  const result = getQuizResult(answers);
  const product = covers.find((cover) => cover.id === result.coverId)!;
  const progressPercent = Math.round(((step + 1) / quizQuestions.length) * 100);

  const startQuiz = () => {
    setStarted(true);
    setStep(0);
    setComplete(false);
  };

  const retakeQuiz = () => {
    setAnswers(Array(quizQuestions.length).fill(null));
    setStep(0);
    setComplete(false);
    setStarted(true);
  };

  const selectAnswer = (answer: number) => {
    setAnswers((current) => current.map((value, index) => (index === step ? answer : value)));
  };

  const goNext = () => {
    if (answers[step] === null) return;
    if (step === quizQuestions.length - 1) {
      setComplete(true);
    } else {
      setStep((current) => current + 1);
    }
  };

  return (
    <section className="vibe-section" id="vibe-quiz">
      <div className="vibe-dream-card">
        {/* Soft Watercolor Atmospheric Glows */}
        <div className="vibe-watercolor-glow" aria-hidden="true" />

        {/* Left Moonlit Window & Black Cat on Books Illustration */}
        <MoonlitCatScene />

        {/* Right Lavender Foliage Silhouette */}
        <svg
          viewBox="0 0 180 280"
          className="vibe-right-foliage"
          aria-hidden="true"
        >
          <path
            d="M135 280C125 205 138 130 165 45M155 280C155 215 165 155 178 95"
            stroke="#8e6fa6"
            strokeWidth="2.5"
            fill="none"
          />
          {[
            [148, 82, 28],
            [134, 114, -26],
            [158, 128, 34],
            [128, 156, -32],
            [154, 174, 26],
            [122, 202, -28],
            [148, 224, 30],
            [168, 198, 38],
          ].map(([fx, fy, rot], idx) => (
            <ellipse
              key={idx}
              cx={fx}
              cy={fy}
              rx="18"
              ry="7.5"
              transform={`rotate(${rot} ${fx} ${fy})`}
              fill="#9878b0"
            />
          ))}
        </svg>

        {!started ? (
          <div className="vibe-dream-body">
            <h2 className="vibe-question-heading">
              What does your
              <br />
              current mood look like?
              <svg viewBox="0 0 220 16" className="vibe-sketch-underline" aria-hidden="true">
                <path
                  d="M8 7C65 3 155 3 212 8M24 12C82 9 148 9 196 13"
                  stroke="#492d63"
                  strokeWidth="2"
                  strokeLinecap="round"
                  fill="none"
                />
              </svg>
            </h2>
            <p className="vibe-intro-sub">
              Answer 4 quick questions to discover the diary cover made for your energy.
            </p>
            <button type="button" className="vibe-next-pill" onClick={startQuiz}>
              Start Vibe Quiz <ArrowRight size={17} />
            </button>
          </div>
        ) : complete ? (
          <div className="vibe-dream-body vibe-result-body" aria-live="polite">
            <span className="vibe-result-tag">Your diary personality</span>
            <h2 className="vibe-question-heading">
              You’re feeling <em>{result.mood}.</em>
              <svg viewBox="0 0 220 16" className="vibe-sketch-underline" aria-hidden="true">
                <path
                  d="M8 7C65 3 155 3 212 8M24 12C82 9 148 9 196 13"
                  stroke="#492d63"
                  strokeWidth="2"
                  strokeLinecap="round"
                  fill="none"
                />
              </svg>
            </h2>

            <div className="vibe-result-glass-card">
              <div className="vibe-result-book">
                <MiniBook id={result.coverId} />
              </div>
              <div className="vibe-result-details">
                <small>Your perfect match</small>
                <h3>{product.name}</h3>
                <p>{result.explanation}</p>
                <div className="vibe-result-buttons">
                  <button
                    type="button"
                    className="vibe-next-pill"
                    onClick={() => onPreview(result.coverId)}
                  >
                    Preview in 3D <ArrowRight size={16} />
                  </button>
                  <button
                    type="button"
                    className="vibe-glass-pill-btn"
                    onClick={() => onAddToCart(result.coverId)}
                  >
                    {addingCover === result.coverId ? (
                      <Check size={16} />
                    ) : (
                      <ShoppingBag size={16} />
                    )}
                    {addingCover === result.coverId
                      ? "Added!"
                      : `Add to Cart - $${product.price}`}
                  </button>
                </div>
              </div>
            </div>

            <div className="vibe-bottom-controls">
              <button type="button" className="vibe-glass-pill-btn" onClick={retakeQuiz}>
                <RotateCcw size={15} /> Retake Quiz
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Top-Right Progress Bar */}
            <div className="vibe-progress-corner">
              <span>{progressPercent}%</span>
              <div
                className="vibe-progress-track"
                role="progressbar"
                aria-label="Quiz progress"
                aria-valuemin={1}
                aria-valuemax={quizQuestions.length}
                aria-valuenow={step + 1}
              >
                <i style={{ width: `${progressPercent}%` }} />
              </div>
            </div>

            {/* Center Question + 2x2 Glassmorphic Pill Options */}
            <div className="vibe-dream-body" key={step} aria-live="polite">
              <h2 className="vibe-question-heading">
                {quizQuestions[step].prompt}
                <svg viewBox="0 0 220 16" className="vibe-sketch-underline" aria-hidden="true">
                  <path
                    d="M8 7C65 3 155 3 212 8M24 12C82 9 148 9 196 13"
                    stroke="#492d63"
                    strokeWidth="2"
                    strokeLinecap="round"
                    fill="none"
                  />
                </svg>
              </h2>

              <div
                className="vibe-glass-options-grid"
                role="radiogroup"
                aria-label={quizQuestions[step].prompt}
              >
                {quizQuestions[step].options.map((option, index) => {
                  const isSelected = answers[step] === index;
                  return (
                    <button
                      key={option.label}
                      type="button"
                      className={`vibe-glass-option ${isSelected ? "selected" : ""}`}
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => selectAnswer(index)}
                    >
                      <span>{option.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Bottom Back & Next Buttons */}
            <div className="vibe-bottom-controls">
              <button
                type="button"
                className="vibe-glass-pill-btn"
                onClick={() => (step === 0 ? setStarted(false) : setStep((c) => c - 1))}
              >
                <span aria-hidden="true">←</span> Back
              </button>

              <button
                type="button"
                className="vibe-next-pill"
                onClick={goNext}
                disabled={answers[step] === null}
              >
                {step === quizQuestions.length - 1 ? "Reveal Vibe" : "Next"}{" "}
                <ArrowRight size={16} />
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

type WaveVariant =
  | "ribbon-cascade"
  | "scallop-cloud"
  | "twist-wave"
  | "stitch-hill"
  | "footer-wave";

function WavySeparator({
  variant,
  topColor = "#fcf4f8",
  bottomColor = "#fcf4f8",
  flip = false,
}: {
  variant: WaveVariant;
  topColor?: string;
  bottomColor?: string;
  flip?: boolean;
}) {
  return (
    <div
      className={`wavy-separator wavy-${variant} ${flip ? "is-flipped" : ""}`}
      style={{ background: topColor }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1440 130"
        preserveAspectRatio="none"
        className="wavy-separator-svg"
      >
        {variant === "ribbon-cascade" && (
          <>
            <path
              d="M0,38 C280,108 540,-12 860,54 C1120,108 1310,22 1440,46 L1440,130 L0,130 Z"
              fill="rgba(214, 186, 244, 0.44)"
            />
            <path
              d="M0,66 C340,14 640,118 980,52 C1210,8 1340,74 1440,58 L1440,130 L0,130 Z"
              fill="rgba(246, 206, 224, 0.48)"
            />
            <path
              d="M0,56 C320,104 610,6 940,64 C1190,108 1330,36 1440,54"
              fill="none"
              stroke="#b48cd8"
              strokeWidth="1.6"
              strokeDasharray="5 7"
              strokeLinecap="round"
            />
            <path
              d="M0,84 C310,126 620,34 960,86 C1200,122 1340,68 1440,82 L1440,130 L0,130 Z"
              fill={bottomColor}
            />
            {/* Floating sparkle & tiny heart charms */}
            <path
              d="M420 26l2.5 6.5 6.5 2.5-6.5 2.5-2.5 6.5-2.5-6.5-6.5-2.5 6.5-2.5z"
              fill="#f4be64"
            />
            <path
              d="M1065 28l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"
              fill="#9d72ce"
            />
            <path
              transform="translate(745, 48) scale(0.65)"
              d="M0 6C-6 0-12-4-12-9a6 6 0 0 1 12-2 6 6 0 0 1 12 2c0 5-6 9-12 15z"
              fill="none"
              stroke="#9d72ce"
              strokeWidth="2"
            />
          </>
        )}

        {variant === "scallop-cloud" && (
          <>
            <path
              d="M0,44 Q120,4 240,46 T480,44 T720,46 T960,42 T1200,46 T1440,42 L1440,130 L0,130 Z"
              fill="rgba(255, 255, 255, 0.62)"
            />
            <path
              d="M0,64 C260,24 520,106 820,56 C1100,10 1290,86 1440,54 L1440,130 L0,130 Z"
              fill="rgba(214, 185, 244, 0.38)"
            />
            <path
              d="M0,82 Q180,44 360,80 T720,82 T1080,78 T1440,84 L1440,130 L0,130 Z"
              fill={bottomColor}
            />
            <path
              d="M295 24l2.2 5.5 5.5 2.2-5.5 2.2-2.2 5.5-2.2-5.5-5.5-2.2 5.5-2.2z"
              fill="#f4be64"
            />
            <path
              d="M1155 24l2.2 5.5 5.5 2.2-5.5 2.2-2.2 5.5-2.2-5.5-5.5-2.2 5.5-2.2z"
              fill="#9d72ce"
            />
          </>
        )}

        {variant === "twist-wave" && (
          <>
            <path
              d="M0,34 C360,116 720,8 1080,88 C1260,122 1370,72 1440,56 L1440,130 L0,130 Z"
              fill="rgba(205, 176, 242, 0.38)"
            />
            <path
              d="M0,86 C340,12 700,114 1060,34 C1240,-4 1360,48 1440,68 L1440,130 L0,130 Z"
              fill="rgba(249, 212, 204, 0.46)"
            />
            <path
              d="M0,74 C360,18 720,108 1080,42 C1260,12 1360,52 1440,64"
              fill="none"
              stroke="rgba(155, 114, 207, 0.42)"
              strokeWidth="1.8"
            />
            <path
              d="M0,90 C320,44 680,122 1040,74 C1250,46 1360,82 1440,76 L1440,130 L0,130 Z"
              fill={bottomColor}
            />
            <circle cx="535" cy="56" r="3" fill="#f4be64" />
            <circle cx="910" cy="64" r="2.5" fill="#9d72ce" />
          </>
        )}

        {variant === "stitch-hill" && (
          <>
            <path
              d="M0,52 C380,102 680,14 1060,68 C1260,96 1370,54 1440,46 L1440,130 L0,130 Z"
              fill="rgba(216, 194, 242, 0.36)"
            />
            <path
              d="M0,68 C360,114 680,26 1050,78 C1250,104 1365,68 1440,60"
              fill="none"
              stroke="#c59ee3"
              strokeWidth="1.8"
              strokeDasharray="3 6"
              strokeLinecap="round"
            />
            <path
              d="M0,80 C360,122 680,36 1050,86 C1250,112 1365,78 1440,72 L1440,130 L0,130 Z"
              fill={bottomColor}
            />
            <path
              d="M685 36l2.4 6 6 2.4-6 2.4-2.4 6-2.4-6-6-2.4 6-2.4z"
              fill="#f4be64"
            />
          </>
        )}

        {variant === "footer-wave" && (
          <>
            <path
              d="M0,36 C320,92 640,8 980,62 C1200,96 1340,42 1440,34 L1440,130 L0,130 Z"
              fill="rgba(214, 184, 244, 0.45)"
            />
            <path
              d="M0,62 C360,16 700,104 1060,48 C1260,18 1360,64 1440,56 L1440,130 L0,130 Z"
              fill="rgba(247, 208, 226, 0.5)"
            />
            <path
              d="M0,84 C340,120 680,42 1040,86 C1250,110 1360,76 1440,74 L1440,130 L0,130 Z"
              fill={bottomColor}
            />
            <path
              transform="translate(520, 44) scale(0.6)"
              d="M0 6C-6 0-12-4-12-9a6 6 0 0 1 12-2 6 6 0 0 1 12 2c0 5-6 9-12 15z"
              fill="#b88ce0"
            />
            <path
              d="M1120 34l2.2 5.5 5.5 2.2-5.5 2.2-2.2 5.5-2.2-5.5-5.5-2.2 5.5-2.2z"
              fill="#f4be64"
            />
          </>
        )}
      </svg>
    </div>
  );
}

export default function App() {
  const [libraryLeaving, setLibraryLeaving] = useState(false);
  const [transitioningId, setTransitioningId] = useState<CoverId | null>(null);
  const [selectedId, setSelectedId] = useState<CoverId>("floral");
  const [rotation, setRotation] = useState(0);
  const [tilt, setTilt] = useState(-7);
  const [zoom, setZoom] = useState(100);
  const [motionMode, setMotionMode] = useState<"idle" | "dragging" | "inertia" | "guided">("idle");
  const [activeView, setActiveView] = useState<"front" | "back" | "spine" | "360" | null>("front");
  const [wishlist, setWishlist] = useState<CoverId[]>(readStoredWishlist);
  const [cart, setCart] = useState<CartItem[]>(readStoredCart);
  const [activeDrawer, setActiveDrawer] = useState<DrawerView | null>(null);
  const [drawerClosing, setDrawerClosing] = useState(false);
  const [productExperienceOpen, setProductExperienceOpen] = useState(false);
  const [customizerOpen, setCustomizerOpen] = useState(false);
  const [customTexture, setCustomTexture] = useState<string | null>(null);
  const [customBackTexture, setCustomBackTexture] = useState<string | null>(null);
  const [customDesign, setCustomDesign] = useState<CustomDesignPayload | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [bagBouncing, setBagBouncing] = useState(false);
  const [addingCover, setAddingCover] = useState<CoverId | null>(null);
  const drag = useRef<{
    x: number;
    y: number;
    lastX: number;
    lastY: number;
    lastTime: number;
    rotation: number;
    tilt: number;
    velocityX: number;
    velocityY: number;
  } | null>(null);
  const rotationRef = useRef(rotation);
  const tiltRef = useRef(tilt);
  const inertiaFrame = useRef<number | null>(null);
  const toastTimer = useRef<number | null>(null);
  const drawerTimer = useRef<number | null>(null);
  const feedbackTimer = useRef<number | null>(null);
  const libraryTimer = useRef<number | null>(null);

  const selected = covers.find((cover) => cover.id === selectedId)!;
  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
  const subtotal = cart.reduce((total, item) => total + item.quantity * item.price, 0);
  const isWishlisted = wishlist.includes(selectedId);

  const showToast = (nextToast: ToastState) => {
    setToast(nextToast);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 3600);
  };

  const openDrawer = (drawer: DrawerView) => {
    if (drawerTimer.current) window.clearTimeout(drawerTimer.current);
    setDrawerClosing(false);
    setActiveDrawer(drawer);
  };

  const closeDrawer = () => {
    if (!activeDrawer || drawerClosing) return;
    setDrawerClosing(true);
    drawerTimer.current = window.setTimeout(() => {
      setActiveDrawer(null);
      setDrawerClosing(false);
    }, 260);
  };

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // A very detailed canvas texture can exceed browser storage; keep the live cart usable.
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
    } catch {
      // Storage may be unavailable in private browsing; state still works for this session.
    }
  }, [wishlist]);

  useEffect(() => {
    if (!activeDrawer) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeDrawer();
    };
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [activeDrawer, drawerClosing]);

  useEffect(() => {
    if (window.location.hash) {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
    window.scrollTo(0, 0);
  }, []);

  useEffect(
    () => () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
      if (drawerTimer.current) window.clearTimeout(drawerTimer.current);
      if (feedbackTimer.current) window.clearTimeout(feedbackTimer.current);
      if (libraryTimer.current) window.clearTimeout(libraryTimer.current);
      if (inertiaFrame.current) window.cancelAnimationFrame(inertiaFrame.current);
    },
    [],
  );

  const stopInertia = () => {
    if (inertiaFrame.current) {
      window.cancelAnimationFrame(inertiaFrame.current);
      inertiaFrame.current = null;
    }
  };

  const updateRotation = (value: number) => {
    rotationRef.current = value;
    setRotation(value);
  };

  const updateTilt = (value: number) => {
    tiltRef.current = value;
    setTilt(value);
  };

  const resetPreview = () => {
    stopInertia();
    drag.current = null;
    setMotionMode("idle");
    setActiveView("front");
    updateRotation(0);
    updateTilt(-7);
    setZoom(100);
  };

  const selectCover = (id: CoverId) => {
    setSelectedId(id);
    setCustomTexture(null);
    setCustomBackTexture(null);
    setCustomDesign(null);
    stopInertia();
    setMotionMode("idle");
    setActiveView("front");
    updateRotation(0);
    updateTilt(-7);
  };

  const exploreFromLibrary = (id: CoverId) => {
    if (libraryLeaving) return;
    selectCover(id);
    setProductExperienceOpen(true);
    setTransitioningId(id);
    setLibraryLeaving(true);
    libraryTimer.current = window.setTimeout(() => {
      setLibraryLeaving(false);
      setTransitioningId(null);
      document.querySelector("#preview")?.scrollIntoView({ behavior: "smooth" });
    }, 760);
  };

  const scrollToLibrary = (event?: React.MouseEvent<HTMLAnchorElement>) => {
    event?.preventDefault();
    setLibraryLeaving(false);
    setTransitioningId(null);
    setProductExperienceOpen(false);
    window.requestAnimationFrame(() =>
      document.querySelector(".diary-library")?.scrollIntoView({ behavior: "smooth" }),
    );
  };

  const scrollHome = (event?: React.MouseEvent<HTMLAnchorElement>) => {
    event?.preventDefault();
    setProductExperienceOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const revealProductExperience = (coverId?: CoverId) => {
    if (coverId) selectCover(coverId);
    setProductExperienceOpen(true);
    window.setTimeout(
      () => document.querySelector("#preview")?.scrollIntoView({ behavior: "smooth" }),
      30,
    );
  };

  const closeProductExperience = () => {
    setProductExperienceOpen(false);
    window.requestAnimationFrame(() =>
      document.querySelector(".diary-library")?.scrollIntoView({ behavior: "smooth" }),
    );
  };

  const addCoverToCart = (coverId: CoverId, customization?: CustomDesignPayload) => {
    const product = covers.find((cover) => cover.id === coverId)!;
    const cartKey = customization ? `custom-${customization.savedAt}` : coverId;
    const cartProduct = customization
      ? {
          ...product,
          name: "Your Custom Diary",
          shortName: "One-of-a-kind cover",
          eyebrow: "Designed by you",
          description: "A personalized spiral diary featuring your original cover design.",
          price: product.price + 6,
        }
      : product;
    setCart((items) => {
      const exists = items.find((item) => item.cartKey === cartKey);
      return exists
        ? items.map((item) =>
            item.cartKey === cartKey ? { ...item, quantity: item.quantity + 1 } : item,
          )
        : [...items, { ...cartProduct, quantity: 1, cartKey, customDesign: customization }];
    });
    setAddingCover(coverId);
    setBagBouncing(false);
    window.requestAnimationFrame(() => setBagBouncing(true));
    if (feedbackTimer.current) window.clearTimeout(feedbackTimer.current);
    feedbackTimer.current = window.setTimeout(() => {
      setAddingCover(null);
      setBagBouncing(false);
    }, 700);
    showToast({
      kind: "cart",
      message: "Added to your bag!",
      detail: cartProduct.name,
      productId: coverId,
      action: "cart",
    });
  };

  const addToCart = () => addCoverToCart(selectedId, customDesign ?? undefined);

  const previewQuizResult = (coverId: CoverId) => {
    revealProductExperience(coverId);
  };

  const updateQuantity = (cartKey: string, amount: number) => {
    setCart((items) =>
      items
        .map((item) =>
          item.cartKey === cartKey ? { ...item, quantity: item.quantity + amount } : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const updateCustomTexture = (
    texture: string,
    baseCoverId: CustomDesignPayload["baseCoverId"],
    side: "front" | "back",
  ) => {
    if (side === "front") {
      setCustomTexture(texture);
      setSelectedId(baseCoverId);
    } else {
      setCustomBackTexture(texture);
    }
  };

  const finishCustomDesign = (design: CustomDesignPayload) => {
    setCustomDesign(design);
    setCustomTexture(design.frontTexture || design.texture);
    setCustomBackTexture(design.backTexture || null);
    setSelectedId(design.baseCoverId);
    setProductExperienceOpen(true);
    setCustomizerOpen(false);
    resetPreview();
    showToast({ kind: "notice", message: "Your custom cover is ready to preview" });
    window.setTimeout(
      () => document.querySelector("#preview")?.scrollIntoView({ behavior: "smooth" }),
      50,
    );
  };

  const closeCustomizer = () => {
    setCustomizerOpen(false);
    if (customDesign) {
      setCustomTexture(customDesign.frontTexture || customDesign.texture);
      setCustomBackTexture(customDesign.backTexture || null);
      setSelectedId(customDesign.baseCoverId);
    } else {
      setCustomTexture(null);
      setCustomBackTexture(null);
    }
  };

  const toggleWishlistItem = (coverId: CoverId) => {
    const product = covers.find((cover) => cover.id === coverId)!;
    const exists = wishlist.includes(coverId);
    setWishlist((items) => (exists ? items.filter((id) => id !== coverId) : [...items, coverId]));
    showToast({
      kind: "wishlist",
      message: exists ? "Removed from your wishlist" : "Added to your wishlist ♡",
      detail: product.name,
      productId: coverId,
      action: exists ? undefined : "wishlist",
    });
  };

  const toggleWishlist = () => toggleWishlistItem(selectedId);

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    stopInertia();
    setActiveView(null);
    event.currentTarget.setPointerCapture(event.pointerId);
    setMotionMode("dragging");
    drag.current = {
      x: event.clientX,
      y: event.clientY,
      lastX: event.clientX,
      lastY: event.clientY,
      lastTime: performance.now(),
      rotation: rotationRef.current,
      tilt: tiltRef.current,
      velocityX: 0,
      velocityY: 0,
    };
  };

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    const now = performance.now();
    const elapsed = Math.max(8, now - drag.current.lastTime);
    const deltaX = event.clientX - drag.current.lastX;
    const deltaY = event.clientY - drag.current.lastY;

    drag.current.velocityX = drag.current.velocityX * 0.55 + ((deltaX * 0.55) / elapsed) * 0.45;
    drag.current.velocityY = drag.current.velocityY * 0.55 + ((-deltaY * 0.18) / elapsed) * 0.45;
    drag.current.lastX = event.clientX;
    drag.current.lastY = event.clientY;
    drag.current.lastTime = now;

    updateRotation(drag.current.rotation + (event.clientX - drag.current.x) * 0.55);
    updateTilt(
      Math.max(-25, Math.min(18, drag.current.tilt - (event.clientY - drag.current.y) * 0.18)),
    );
  };

  const endDrag = () => {
    const releasedDrag = drag.current;
    drag.current = null;
    if (!releasedDrag) return;

    let velocityX = releasedDrag.velocityX;
    let velocityY = releasedDrag.velocityY;

    if (Math.abs(velocityX) < 0.008 && Math.abs(velocityY) < 0.008) {
      setMotionMode("idle");
      return;
    }

    setMotionMode("inertia");
    let previousTime = performance.now();
    const animateInertia = (now: number) => {
      const elapsed = Math.min(32, now - previousTime);
      previousTime = now;
      const friction = Math.pow(0.92, elapsed / 16.67);
      velocityX *= friction;
      velocityY *= friction;

      updateRotation(rotationRef.current + velocityX * elapsed);
      const nextTilt = Math.max(-25, Math.min(18, tiltRef.current + velocityY * elapsed));
      updateTilt(nextTilt);
      if (nextTilt === -25 || nextTilt === 18) velocityY *= -0.22;

      if (Math.abs(velocityX) > 0.002 || Math.abs(velocityY) > 0.002) {
        inertiaFrame.current = window.requestAnimationFrame(animateInertia);
      } else {
        inertiaFrame.current = null;
        setMotionMode("idle");
      }
    };
    inertiaFrame.current = window.requestAnimationFrame(animateInertia);
  };

  const onPreviewKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    stopInertia();
    setMotionMode("idle");
    setActiveView(null);
    if (event.key === "ArrowLeft") updateRotation(rotationRef.current - 10);
    if (event.key === "ArrowRight") updateRotation(rotationRef.current + 10);
    if (event.key === "ArrowUp") updateTilt(Math.max(-25, tiltRef.current - 4));
    if (event.key === "ArrowDown") updateTilt(Math.min(18, tiltRef.current + 4));
  };

  const animateToView = (
    view: "front" | "back" | "spine" | "360",
    destination: number,
    destinationTilt: number,
    duration = 720,
  ) => {
    stopInertia();
    drag.current = null;
    setActiveView(view);
    setMotionMode("guided");

    const startRotation = rotationRef.current;
    const startTilt = tiltRef.current;
    const startedAt = performance.now();
    const animate = (now: number) => {
      const progress = Math.min(1, (now - startedAt) / duration);
      const eased =
        progress < 0.5
          ? 4 * progress * progress * progress
          : 1 - Math.pow(-2 * progress + 2, 3) / 2;
      updateRotation(startRotation + (destination - startRotation) * eased);
      updateTilt(startTilt + (destinationTilt - startTilt) * eased);

      if (progress < 1) {
        inertiaFrame.current = window.requestAnimationFrame(animate);
      } else {
        inertiaFrame.current = null;
        setMotionMode("idle");
        if (view === "360") setActiveView("front");
      }
    };
    inertiaFrame.current = window.requestAnimationFrame(animate);
  };

  const showQuickView = (view: "front" | "back" | "spine" | "360") => {
    const current = rotationRef.current;
    if (view === "360") {
      animateToView(view, current + 360, -7, 1250);
      return;
    }

    const baseRotation = view === "back" ? 180 : 0;
    const nearestTurn = Math.round((current - baseRotation) / 360);
    animateToView(view, baseRotation + nearestTurn * 360, view === "spine" ? -25 : -7);
  };

  return (
    <main className={productExperienceOpen ? "product-experience-mode" : ""}>
      <header className="site-header">
        <a href="#" className="logo" aria-label="cumid home" onClick={scrollHome}>
          cumid<span>.</span>
        </a>
        <nav aria-label="Main navigation">
          <a href="#diary-library" onClick={scrollToLibrary}>
            Diary Library
          </a>
          <a href="#why">About</a>
          <a href="#journal">Journal</a>
        </nav>
        <div className="nav-actions">
          <button
            className="icon-button desktop-heart"
            aria-label={`Open wishlist, ${wishlist.length} items`}
            onClick={() => openDrawer("wishlist")}
          >
            <Heart size={20} fill={wishlist.length ? "currentColor" : "none"} />
            {wishlist.length > 0 && <span className="nav-count">{wishlist.length}</span>}
          </button>
          <button
            className={`icon-button bag-button ${bagBouncing ? "is-bouncing" : ""}`}
            aria-label={`Open shopping bag, ${cartCount} items`}
            onClick={() => openDrawer("cart")}
          >
            <ShoppingBag size={20} />
            <span>{cartCount}</span>
          </button>
        </div>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <h1>
            Every dairy has a story.
            <br />
            <span className="fg-inline-italic">Find yours.</span>
          </h1>
          <p className="hero-description">
            Find your perfect diary. Explore every little detail before making it yours.
          </p>
        </div>
        <div className="hero-visual" aria-label="A rotating preview of the Good Things Ahead diary">
          <div className="hero-blob" />
          <span className="doodle doodle-one">✦</span>
          <span className="doodle doodle-two">♡</span>
          <div className="hero-book">
            <div className="hero-book-pages" />
            <CoverArtwork id="floral" />
            <SpiralBinding />
          </div>
        </div>
      </section>

      <WavySeparator
        variant="ribbon-cascade"
        topColor="#fcf4f8"
        bottomColor="#f9f1f7"
      />

      <DiaryLibrary
        leaving={libraryLeaving}
        transitioningId={transitioningId}
        wishlist={wishlist}
        onExplore={exploreFromLibrary}
        onWishlist={toggleWishlistItem}
      />

      <WavySeparator
        variant="scallop-cloud"
        topColor="#efe0f5"
        bottomColor="#fcf4f8"
      />

      <DiaryVibeQuiz
        onPreview={previewQuizResult}
        onAddToCart={addCoverToCart}
        addingCover={addingCover}
      />

      <WavySeparator
        variant="twist-wave"
        topColor="#fcf4f8"
        bottomColor="#fcf4f9"
      />

      {productExperienceOpen && (
        <>
          <section className="preview-section" id="preview">
            <div className="preview-wave-hero">
              <svg
                viewBox="0 0 1440 320"
                preserveAspectRatio="none"
                className="preview-wave-bg"
                aria-hidden="true"
              >
                <path
                  d="M0,0 L1440,0 L1440,215 C1180,295 920,145 640,225 C380,295 180,185 0,240 Z"
                  fill="rgba(218, 190, 246, 0.42)"
                />
                <path
                  d="M0,0 L1440,0 L1440,255 C1160,185 880,310 560,235 C310,175 140,275 0,245 Z"
                  fill="rgba(247, 208, 228, 0.44)"
                />
                <path
                  d="M0,195 C320,265 620,130 960,215 C1190,270 1330,185 1440,205"
                  fill="none"
                  stroke="#b78edc"
                  strokeWidth="1.6"
                  strokeDasharray="5 7"
                  strokeLinecap="round"
                />
                <path
                  d="M0,255 C340,315 680,195 1040,275 C1240,315 1360,260 1440,250 L1440,320 L0,320 Z"
                  fill="#fcf4f8"
                />
                <path
                  d="M415 58l2.6 6.8 6.8 2.6-6.8 2.6-2.6 6.8-2.6-6.8-6.8-2.6 6.8-2.6z"
                  fill="#f4be64"
                />
                <path
                  d="M1085 68l2.4 6 6 2.4-6 2.4-2.4 6-2.4-6-6-2.4 6-2.4z"
                  fill="#9d72ce"
                />
                <path
                  transform="translate(745, 34) scale(0.65)"
                  d="M0 6C-6 0-12-4-12-9a6 6 0 0 1 12-2 6 6 0 0 1 12 2c0 5-6 9-12 15z"
                  fill="none"
                  stroke="#9d72ce"
                  strokeWidth="2"
                />
              </svg>

              <div className="preview-wave-hero-inner">
                <button className="experience-back" onClick={closeProductExperience}>
                  <ChevronLeft size={16} /> Back to Diary Library
                </button>
                <div className="section-heading">
                  <p className="eyebrow">Made for your main character moments</p>
                  <h2>
                    Meet your diary, <em>from every angle.</em>
                  </h2>
                  <p>
                    Get to know your next favourite diary before it arrives.
                  </p>
                </div>
              </div>
            </div>

            <div className="preview-layout">
              <div className="preview-card">
                <div className="preview-topline">
                  <span>
                    <i /> Interactive preview
                  </span>
                  <span>Drag to rotate</span>
                </div>
                <div
                  className={`book-stage is-${motionMode}`}
                  tabIndex={0}
                  role="application"
                  aria-label="Interactive 3D diary. Drag or use arrow keys to rotate."
                  onPointerDown={onPointerDown}
                  onPointerMove={onPointerMove}
                  onPointerUp={endDrag}
                  onPointerCancel={endDrag}
                  onKeyDown={onPreviewKeyDown}
                >
                  <div className="quick-view-bar" aria-label="Quick diary views">
                    {(["front", "back", "spine", "360"] as const).map((view) => (
                      <button
                        key={view}
                        className={activeView === view ? "active" : ""}
                        aria-pressed={activeView === view}
                        onPointerDown={(event) => event.stopPropagation()}
                        onClick={() => showQuickView(view)}
                      >
                        {view === "360" ? "360°" : view[0].toUpperCase() + view.slice(1)}
                      </button>
                    ))}
                  </div>
                  <div
                    className="stage-shadow"
                    style={{
                      transform: `translateX(${Math.sin((rotation * Math.PI) / 180) * 18}px) scale(${zoom / 100})`,
                    }}
                  />
                  <div
                    className="diary-3d"
                    style={{
                      transform: `scale(${zoom / 100}) rotateX(${tilt}deg) rotateY(${rotation}deg)`,
                    }}
                  >
                    <div className="book-face book-front">
                      {customTexture ? (
                        <img
                          className="custom-cover-texture"
                          src={customTexture}
                          alt="Your customized diary cover"
                        />
                      ) : (
                        <CoverArtwork id={selectedId} />
                      )}
                    </div>
                    <div className="book-face book-back">
                      {customBackTexture ? (
                        <img
                          className="custom-cover-texture"
                          src={customBackTexture}
                          alt="Your customized diary back cover"
                        />
                      ) : (
                        <BackCoverArtwork id={selectedId} />
                      )}
                    </div>
                    <SpiralBinding />
                    <div className="book-pages book-pages-right" />
                    <div className="book-pages book-pages-left" />
                    <div className="book-pages book-pages-top" />
                    <div className="book-pages book-pages-bottom" />
                  </div>
                  <div className="drag-hint">
                    <ChevronLeft size={15} /> drag <ChevronRight size={15} />
                  </div>
                </div>
                <div className="controls">
                  <label>
                    <span>
                      <b>Rotation</b>
                      <output>{Math.round(((rotation % 360) + 360) % 360)}°</output>
                    </span>
                    <input
                      type="range"
                      min="0"
                      max="360"
                      value={((rotation % 360) + 360) % 360}
                      onChange={(event) => {
                        stopInertia();
                        setMotionMode("idle");
                        setActiveView(null);
                        updateRotation(Number(event.target.value));
                      }}
                      aria-label="Diary rotation"
                    />
                  </label>
                  <button className="reset-button" onClick={resetPreview}>
                    <RotateCcw size={16} /> Reset view
                  </button>
                  <div className="zoom-control">
                    <b>Zoom</b>
                    <button
                      aria-label="Zoom out"
                      onClick={() => setZoom((value) => Math.max(75, value - 5))}
                    >
                      <Minus size={15} />
                    </button>
                    <input
                      type="range"
                      min="75"
                      max="125"
                      value={zoom}
                      onChange={(event) => setZoom(Number(event.target.value))}
                      aria-label="Diary zoom"
                    />
                    <button
                      aria-label="Zoom in"
                      onClick={() => setZoom((value) => Math.min(125, value + 5))}
                    >
                      <Plus size={15} />
                    </button>
                    <output>{zoom}%</output>
                  </div>
                </div>
              </div>

              <aside className="selection-panel">
                <div className="selection-head">
                  <div>
                    <p className="eyebrow">Pick your personality</p>
                    <h3>Choose Your Cover</h3>
                  </div>
                  <button
                    className={`heart-button ${isWishlisted ? "active" : ""}`}
                    onClick={toggleWishlist}
                    aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
                  >
                    <Heart size={21} fill={isWishlisted ? "currentColor" : "none"} />
                  </button>
                </div>

                <div className="cover-options" role="radiogroup" aria-label="Diary covers">
                  {covers.map((cover) => (
                    <button
                      key={cover.id}
                      className={`cover-option ${selectedId === cover.id ? "selected" : ""}`}
                      onClick={() => selectCover(cover.id)}
                      role="radio"
                      aria-checked={selectedId === cover.id}
                    >
                      <MiniBook id={cover.id} />
                      <span className="cover-option-copy">
                        <b>{cover.shortName}</b>
                        <small>{cover.name}</small>
                      </span>
                      {selectedId === cover.id && (
                        <span className="option-check">
                          <Check size={14} strokeWidth={3} />
                        </span>
                      )}
                    </button>
                  ))}
                </div>

                <div className="selected-product">
                  <span>Selected cover</span>
                  <h4>{customTexture ? "Your Custom Diary" : selected.name}</h4>
                  <p>{customTexture ? "Designed by you" : selected.eyebrow}</p>
                  <p className="product-description">
                    {customTexture
                      ? "Your artwork is mapped directly onto this interactive 3D spiral diary."
                      : selected.description}
                  </p>
                  <div>
                    <b>${(selected.price + (customTexture ? 6 : 0)).toFixed(2)}</b>
                    <small>Demo pricing</small>
                  </div>
                </div>
                <button className="customize-cover-button" onClick={() => setCustomizerOpen(true)}>
                  <Sparkles size={17} />{" "}
                  {customDesign ? "Continue Editing Cover" : "Design Your Own Cover"}
                </button>
                <button
                  className={`add-button ${addingCover === selectedId ? "is-added" : ""}`}
                  onClick={addToCart}
                >
                  {addingCover === selectedId ? <Check size={18} /> : <ShoppingBag size={18} />}
                  {addingCover === selectedId ? "Added to Bag!" : "Add to Cart"}
                </button>
                <p className="prototype-note">A front-end preview — no payment will be taken.</p>
              </aside>
            </div>
          </section>

          <WavySeparator
            variant="stitch-hill"
            topColor="#fcf4f8"
            bottomColor="#fcf4f9"
            flip
          />
        </>
      )}

      <section className="patterns-section" id="journal">
        <div className="section-heading">
          <p className="eyebrow">The mood board</p>
          <h2>
            Make it <em>yours.</em>
          </h2>
          <p>For big dreams, tiny thoughts, and everything in between.</p>
        </div>
        <div className="pattern-grid">
          {covers.map((cover, index) => {
            const liked = wishlist.includes(cover.id);
            return (
              <article key={cover.id} className={`pattern-card card-${index}`}>
                <button
                  className={`card-heart ${liked ? "active" : ""}`}
                  onClick={() => toggleWishlistItem(cover.id)}
                  aria-label={
                    liked ? `Remove ${cover.name} from wishlist` : `Add ${cover.name} to wishlist`
                  }
                  aria-pressed={liked}
                >
                  <Heart size={18} fill={liked ? "currentColor" : "none"} />
                </button>
                <button
                  className="pattern-card-link"
                  onClick={() => {
                    revealProductExperience(cover.id);
                  }}
                >
                  <MiniBook id={cover.id} />
                  <span>
                    <b>{cover.name}</b>
                    <small>
                      Explore this cover <ArrowRight size={14} />
                    </small>
                  </span>
                </button>
              </article>
            );
          })}
        </div>
      </section>

      <WavySeparator
        variant="stitch-hill"
        topColor="#f9eff7"
        bottomColor="#fcf4f8"
      />

      <section className="why-section" id="why">
        <div className="why-intro">
          <h2>
            Why choose <span className="fg-inline-italic">cumid?</span>
          </h2>
          <p>Because choosing a diary should feel just as special as filling one.</p>
        </div>
        <div className="why-list">
          <article>
            <span>01</span>
            <div>
              <h3>See before you choose.</h3>
              <p>Explore realistic details and every angle before committing.</p>
            </div>
          </article>
          <article>
            <span>02</span>
            <div>
              <h3>Explore different designs.</h3>
              <p>Switch between covers instantly and see what speaks to you.</p>
            </div>
          </article>
          <article>
            <span>03</span>
            <div>
              <h3>Find your personal style.</h3>
              <p>Your diary is an extension of you. Choose the one that feels right.</p>
            </div>
          </article>
        </div>
      </section>

      <WavySeparator
        variant="footer-wave"
        topColor="#fcf4f8"
        bottomColor="#f4e6f6"
      />

      <footer>
        <a href="#" className="logo" onClick={scrollHome}>
          cumid<span>.</span>
        </a>
        <p>Made for thoughts worth keeping.</p>
        <div>
          <a
            href="#preview"
            onClick={(event) => {
              event.preventDefault();
              revealProductExperience();
            }}
          >
            Diaries
          </a>
          <a href="#why">About</a>
          <a href="#journal">Journal</a>
        </div>
      </footer>

      <DiaryCoverCustomizer
        open={customizerOpen}
        onClose={closeCustomizer}
        onTextureChange={updateCustomTexture}
        onFinish={finishCustomDesign}
      />

      {activeDrawer && (
        <>
          <button
            className={`drawer-overlay ${drawerClosing ? "is-closing" : ""}`}
            aria-label={`Close ${activeDrawer}`}
            onClick={closeDrawer}
          />
          <aside
            className={`cart-drawer ${drawerClosing ? "is-closing" : ""}`}
            role="dialog"
            aria-modal="true"
            aria-label={activeDrawer === "cart" ? "Shopping bag" : "Wishlist"}
          >
            <div className="drawer-head">
              <div>
                <p className="eyebrow">
                  {activeDrawer === "cart" ? "Your picks" : "Saved for later"}
                </p>
                <h2>
                  {activeDrawer === "cart" ? "Shopping bag" : "Your wishlist"}{" "}
                  <span>{activeDrawer === "cart" ? cartCount : wishlist.length}</span>
                </h2>
              </div>
              <button
                className="icon-button"
                aria-label={`Close ${activeDrawer}`}
                onClick={closeDrawer}
                autoFocus
              >
                <X size={21} />
              </button>
            </div>
            {activeDrawer === "wishlist" ? (
              wishlist.length === 0 ? (
                <div className="empty-cart">
                  <span>
                    <Heart size={25} />
                  </span>
                  <h3>Save the ones you love</h3>
                  <p>Your favourite diary covers will appear here.</p>
                  <button onClick={closeDrawer}>Explore covers</button>
                </div>
              ) : (
                <>
                  <div className="cart-items wishlist-items">
                    {wishlist.map((coverId) => {
                      const item = covers.find((cover) => cover.id === coverId)!;
                      return (
                        <div className="cart-item wishlist-item" key={item.id}>
                          <MiniBook id={item.id} />
                          <div className="cart-item-copy">
                            <h3>{item.name}</h3>
                            <p>{item.shortName}</p>
                            <b>${item.price.toFixed(2)}</b>
                          </div>
                          <div className="wishlist-item-actions">
                            <button
                              className="wishlist-add"
                              onClick={() => addCoverToCart(item.id)}
                            >
                              <ShoppingBag size={14} /> Add
                            </button>
                            <button
                              className="wishlist-remove"
                              aria-label={`Remove ${item.name} from wishlist`}
                              onClick={() => toggleWishlistItem(item.id)}
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <button className="continue-shopping" onClick={closeDrawer}>
                    Continue Shopping
                  </button>
                </>
              )
            ) : cart.length === 0 ? (
              <div className="empty-cart">
                <span>
                  <ShoppingBag size={25} />
                </span>
                <h3>Your bag is waiting</h3>
                <p>Add a diary that feels like you.</p>
                <button onClick={closeDrawer}>Explore covers</button>
              </div>
            ) : (
              <>
                <div className="cart-items">
                  {cart.map((item) => (
                    <div className="cart-item" key={item.cartKey}>
                      {item.customDesign ? (
                        <div className="custom-cart-cover">
                          <img src={item.customDesign.texture} alt="" />
                          <span />
                        </div>
                      ) : (
                        <MiniBook id={item.id} />
                      )}
                      <div className="cart-item-copy">
                        <h3>{item.name}</h3>
                        <p>{item.shortName}</p>
                        <div className="quantity">
                          <button
                            aria-label={`Decrease ${item.name} quantity`}
                            onClick={() => updateQuantity(item.cartKey, -1)}
                          >
                            <Minus size={13} />
                          </button>
                          <span>{item.quantity}</span>
                          <button
                            aria-label={`Increase ${item.name} quantity`}
                            onClick={() => updateQuantity(item.cartKey, 1)}
                          >
                            <Plus size={13} />
                          </button>
                        </div>
                      </div>
                      <div className="item-price">
                        <b>${(item.price * item.quantity).toFixed(2)}</b>
                        <button
                          aria-label={`Remove ${item.name}`}
                          onClick={() =>
                            setCart((items) =>
                              items.filter((cartItem) => cartItem.cartKey !== item.cartKey),
                            )
                          }
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="cart-summary">
                  <div>
                    <span>Subtotal</span>
                    <b>${subtotal.toFixed(2)}</b>
                  </div>
                  <p>Demo pricing. Taxes and shipping not calculated.</p>
                  <button onClick={closeDrawer}>Continue Shopping</button>
                </div>
              </>
            )}
          </aside>
        </>
      )}

      {toast && (
        <Toast
          kind={toast.kind}
          productId={toast.productId}
          action={
            toast.action === "cart"
              ? "View Cart"
              : toast.action === "wishlist"
                ? "View Wishlist"
                : undefined
          }
          onAction={() => {
            if (toast.action) openDrawer(toast.action);
            setToast(null);
          }}
        >
          <b>{toast.message}</b>
          {toast.detail && <small>{toast.detail}</small>}
        </Toast>
      )}
    </main>
  );
}