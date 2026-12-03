import { useEffect, useRef, useState } from "react";
import DiaryCoverCustomizer, { type CustomDesignPayload } from "./DiaryCoverCustomizer";
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Heart,
  Minus,
  Plus,
  RotateCcw,
  Search,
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
          ✦ · ✧　✦　· ✧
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
        <div className="back-stars">✦　·　✧</div>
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
          ⋈　⋈　⋈
          <br />
          　⋈　⋈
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
          ✦ ·　✧
          <br />
          　· ✦　·
          <br />
          ✧　· ✦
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
          ♡　♥　♡
          <br />
          ♥　♡　♥
          <br />
          ♡　♥　♡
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
        ✦　·　♡
      </div>
      <p>{backMessage[id]}</p>
    </div>
  );
}

function SpiralBinding({ compact = false }: { compact?: boolean }) {
  const ringCount = compact ? 8 : 12;

  return (
    <div className={`spiral-binding ${compact ? "spiral-binding-compact" : ""}`} aria-hidden="true">
      {Array.from({ length: ringCount }).map((_, index) => (
        <span key={index}>
          <i />
        </span>
      ))}
    </div>
  );
}

function MiniBook({ id }: { id: CoverId }) {
  return (
    <div className="mini-book" aria-hidden="true">
      <div className="mini-pages" />
      <CoverArtwork id={id} compact />
      <SpiralBinding compact />
    </div>
  );
}

function ShelfBook({ id }: { id: CoverId }) {
  return (
    <div className="shelf-book-model" aria-hidden="true">
      <div className="shelf-book-spine" />
      <div className="shelf-book-pages" />
      <div className="shelf-book-front">
        <CoverArtwork id={id} />
      </div>
      <SpiralBinding compact />
    </div>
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

  const renderDiary = (cover: Cover, index: number) => {
    const liked = wishlist.includes(cover.id);
    return (
      <div className={`library-diary-wrap diary-position-${index % 4}`} key={cover.id}>
        <button
          className={`library-diary ${transitioningId === cover.id ? "is-selected" : ""}`}
          onClick={() => onExplore(cover.id)}
          aria-label={`Explore ${cover.name}, ${cover.shortName}`}
        >
          <ShelfBook id={cover.id} />
          <span className="library-diary-label">
            <b>{cover.name}</b>
            <small>
              Explore Diary <ArrowRight size={11} />
            </small>
          </span>
        </button>
        <button
          className={`library-wish ${liked ? "active" : ""}`}
          onClick={() => onWishlist(cover.id)}
          aria-label={
            liked ? `Remove ${cover.name} from wishlist` : `Save ${cover.name} to wishlist`
          }
          aria-pressed={liked}
        >
          <Heart size={14} fill={liked ? "currentColor" : "none"} />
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
      <div className="library-intro">
        <div className="library-heading">
          <p>DIARY LIBRARY</p>
          <h1>
            Every diary has a story. <em>is on this shelf.</em>
          </h1>
          <span>Pick your Vibe</span>
        </div>
      </div>

      <div className="library-filters" aria-label="Filter diary collection">
        {categories.map((item) => (
          <button
            key={item}
            className={category === item ? "active" : ""}
            onClick={() => setCategory(item)}
            aria-pressed={category === item}
          >
            {item}
          </button>
        ))}
      </div>

      <div className="bookshelf-room" id="library-shelves">
        <div className="ambient-orb orb-lilac" />
        <div className="ambient-orb orb-blush" />
        <div className="bookshelf-arch">
          <div className="shelf-note" aria-hidden="true">
            <i />
            <span>good vibes only</span>
            <b>♡</b>
          </div>
          <div className="shelf-sparkles" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
            <i />
          </div>
          <div className="shelf-row shelf-row-top">
            <div className="shelf-decoration ceramic-vase" aria-hidden="true">
              <i />
              <span />
              <span />
              <span />
            </div>
            <div className="shelf-books">{firstRow.map(renderDiary)}</div>
            <div className="shelf-decoration shelf-companion" aria-hidden="true">
              <div className="shelf-cat">
                <i />
                <span />
              </div>
              <b />
              <b />
            </div>
          </div>
          <div className="shelf-row shelf-row-bottom">
            <div className="shelf-decoration plant-pot" aria-hidden="true">
              <i />
              <i />
              <i />
              <span className="camera-object">
                <b />
              </span>
            </div>
            <div className="shelf-books">{secondRow.map(renderDiary)}</div>
            <div className="shelf-decoration pencil-cup" aria-hidden="true">
              <i />
              <i />
              <i />
            </div>
          </div>
        </div>
      </div>

      <p className="library-footnote">
        <span>01</span> Choose a cover that feels like you <i /> Explore every detail in 3D
      </p>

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

function DiaryVibeQuiz({
  onPreview,
  onAddToCart,
  addingCover,
}: {
  onPreview: (id: CoverId) => void;
  onAddToCart: (id: CoverId) => void;
  addingCover: CoverId | null;
}) {
  const [started, setStarted] = useState(false);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Array<number | null>>(
    Array(quizQuestions.length).fill(null),
  );
  const [complete, setComplete] = useState(false);
  const result = getQuizResult(answers);
  const product = covers.find((cover) => cover.id === result.coverId)!;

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
      <div className="vibe-shell">
        {!started ? (
          <div className="vibe-intro">
            <div className="vibe-orbit vibe-orbit-one" aria-hidden="true">
              ✦
            </div>
            <div className="vibe-orbit vibe-orbit-two" aria-hidden="true">
              ♡
            </div>
            <p className="eyebrow">Find Your Diary Vibe</p>
            <h2>
              What does your
              <br />
              <em>current vibe</em> look like?
            </h2>
            <p>A little quiz, a little self-discovery, and your next favourite diary.</p>
            <button className="vibe-start" onClick={startQuiz}>
              Find My Vibe <ArrowRight size={18} />
            </button>
            <div className="vibe-mini-stack" aria-hidden="true">
              <MiniBook id="ribbon" />
              <MiniBook id="midnight" />
              <MiniBook id="floral" />
            </div>
          </div>
        ) : complete ? (
          <div className="vibe-result" aria-live="polite">
            <div className="completion-burst" aria-hidden="true">
              <span>✦</span>
              <span>·</span>
              <span>✧</span>
              <span>✦</span>
              <div>
                <Check size={24} strokeWidth={2.5} />
              </div>
            </div>
            <p className="eyebrow">Your diary personality!</p>
            <h2>
              You’re feeling <em>{result.mood}.</em>
            </h2>
            <div className="result-layout">
              <div className="result-product">
                <div className="result-book-glow" />
                <MiniBook id={result.coverId} />
              </div>
              <div className="result-copy">
                <span>Your perfect match</span>
                <h3>{product.name}</h3>
                <p>{result.explanation}</p>
                <div className="result-price">
                  <b>${product.price.toFixed(2)}</b>
                  <small>Demo pricing</small>
                </div>
                <div className="result-actions">
                  <button
                    className="result-preview-button"
                    onClick={() => onPreview(result.coverId)}
                  >
                    Preview in 3D <ArrowRight size={16} />
                  </button>
                  <button
                    className={`result-cart-button ${addingCover === result.coverId ? "is-added" : ""}`}
                    onClick={() => onAddToCart(result.coverId)}
                  >
                    {addingCover === result.coverId ? (
                      <Check size={16} />
                    ) : (
                      <ShoppingBag size={16} />
                    )}
                    {addingCover === result.coverId ? "Added!" : "Add to Cart"}
                  </button>
                </div>
                <button className="retake-button" onClick={retakeQuiz}>
                  <RotateCcw size={14} /> Retake Quiz
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="vibe-quiz" aria-live="polite">
            <div className="quiz-topline">
              <div>
                <p className="eyebrow">Find Your Diary Vibe</p>
                <span>
                  Question {step + 1} of {quizQuestions.length}
                </span>
              </div>
              <b>{Math.round(((step + 1) / quizQuestions.length) * 100)}%</b>
            </div>
            <div
              className="quiz-progress"
              role="progressbar"
              aria-label="Quiz progress"
              aria-valuemin={1}
              aria-valuemax={quizQuestions.length}
              aria-valuenow={step + 1}
            >
              <span style={{ width: `${((step + 1) / quizQuestions.length) * 100}%` }} />
            </div>
            <div className="quiz-question" key={step}>
              <h2>{quizQuestions[step].prompt}</h2>
              <div
                className="answer-grid"
                role="radiogroup"
                aria-label={quizQuestions[step].prompt}
              >
                {quizQuestions[step].options.map((option, index) => (
                  <button
                    key={option.label}
                    className={answers[step] === index ? "selected" : ""}
                    role="radio"
                    aria-checked={answers[step] === index}
                    onClick={() => selectAnswer(index)}
                  >
                    <span>{String.fromCharCode(65 + index)}</span>
                    <b>{option.label}</b>
                    <i>{answers[step] === index && <Check size={15} strokeWidth={3} />}</i>
                  </button>
                ))}
              </div>
            </div>
            <div className="quiz-navigation">
              <button
                className="quiz-back"
                onClick={() => (step === 0 ? setStarted(false) : setStep((current) => current - 1))}
              >
                <ChevronLeft size={17} /> Back
              </button>
              <button className="quiz-next" onClick={goNext} disabled={answers[step] === null}>
                {step === quizQuestions.length - 1 ? "Reveal My Vibe" : "Next"}
                <ChevronRight size={17} />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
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
  const [searchOpen, setSearchOpen] = useState(false);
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

    // Smooth recent pointer velocity so quick flicks feel physical without becoming erratic.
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
          <div className={`search-wrap ${searchOpen ? "open" : ""}`}>
            <input aria-label="Search diaries" placeholder="Search diaries" />
            <button aria-label="Search" onClick={() => setSearchOpen((open) => !open)}>
              <Search size={19} />
            </button>
          </div>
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
          <a
            href="#preview"
            className="primary-button"
            onClick={(event) => {
              event.preventDefault();
              revealProductExperience();
            }}
          >
            Try 3D Preview <ArrowRight size={18} />
          </a>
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

      <DiaryLibrary
        leaving={libraryLeaving}
        transitioningId={transitioningId}
        wishlist={wishlist}
        onExplore={exploreFromLibrary}
        onWishlist={toggleWishlistItem}
      />

      <DiaryVibeQuiz
        onPreview={previewQuizResult}
        onAddToCart={addCoverToCart}
        addingCover={addingCover}
      />

      {productExperienceOpen && (
        <section className="preview-section" id="preview">
          <button className="experience-back" onClick={closeProductExperience}>
            <ChevronLeft size={16} /> Back to Diary Library
          </button>
          <div className="section-heading">
            <p className="eyebrow">Made for your main character moments</p>
            <h2>
              Meet your diary, <em>from every angle.</em>
            </h2>
            <p>
              Drag it, spin it, zoom in. Get to know your next favourite diary before it arrives.
            </p>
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
