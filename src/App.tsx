import { useEffect, useRef, useState } from "react";
import DiaryCoverCustomizer, { type CustomDesignPayload } from "./DiaryCoverCustomizer";
import {
  COVERS,
  QUIZ_QUESTIONS,
  getQuizResult,
  type CartItem,
  type Cover,
  type CoverId,
  type DiaryCategory,
  type DrawerView,
  type ToastState,
} from "./data/diaries";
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
  Trash2,
  X,
} from "lucide-react";

const CART_STORAGE_KEY = "cumid-cart";
const WISHLIST_STORAGE_KEY = "cumid-wishlist";

function readStoredCart(): CartItem[] {
  try {
    const value = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) ?? "[]");
    if (!Array.isArray(value)) return [];
    return value.map((item: CartItem) => {
      const matched = COVERS.find((cover) => cover.id === item.id);
      if (!matched || item.price >= 100) return item;
      return {
        ...item,
        price: matched.price + (item.customDesign ? 15 : 0),
      };
    });
  } catch {
    return [];
  }
}

function readStoredWishlist(): CoverId[] {
  try {
    const value = JSON.parse(localStorage.getItem(WISHLIST_STORAGE_KEY) ?? "[]");
    return Array.isArray(value)
      ? value.filter((id): id is CoverId => COVERS.some((cover) => cover.id === id))
      : [];
  } catch {
    return [];
  }
}

function CoverArtwork({ id }: { id: CoverId }) {
  if (id === "floral") {
    return (
      <div className="cover-art cover-floral">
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
      <div className="cover-art cover-ribbon">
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
      <div className="cover-art cover-midnight">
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
      <div className="cover-art cover-heart">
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
      <div className="cover-art cover-botanical">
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
      <div className="cover-art cover-minimal">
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
      <div className="cover-art cover-peach">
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
    <div className="cover-art cover-doodle">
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
          <br />⋈ ⋈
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
          <br />· ✦ ·
          <br />✧ · ✦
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
          <br />♥ ♡ ♥
          <br />♡ ♥ ♡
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

function SpiralBinding() {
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
        <svg viewBox="0 0 150 204" className="block h-full w-full">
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
          <ellipse cx="32" cy="176" rx="11" ry="5" transform="rotate(-28 32 176)" fill="#668672" />
          <ellipse cx="116" cy="178" rx="11" ry="5" transform="rotate(28 116 178)" fill="#668672" />
          <ellipse cx="74" cy="182" rx="12" ry="5" transform="rotate(-15 74 182)" fill="#5c7b68" />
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
        <svg viewBox="0 0 150 204" className="block h-full w-full">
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
        <svg viewBox="0 0 150 204" className="block h-full w-full">
          <defs>
            <linearGradient id="shelf-g-sage" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#859e7d" />
              <stop offset="100%" stopColor="#6b8463" />
            </linearGradient>
          </defs>
          <rect width="150" height="204" fill="url(#shelf-g-sage)" />
          <g fill="#566f4f" opacity="0.72">
            <path d="M12 204C22 162 42 132 68 106" stroke="#536b4c" strokeWidth="2" fill="none" />
            <ellipse cx="26" cy="174" rx="16" ry="7" transform="rotate(-38 26 174)" />
            <ellipse cx="44" cy="152" rx="17" ry="7" transform="rotate(-32 44 152)" />
            <ellipse cx="20" cy="146" rx="14" ry="6" transform="rotate(-68 20 146)" />
            <ellipse cx="60" cy="128" rx="15" ry="6" transform="rotate(-28 60 128)" />
            <path d="M138 204C128 166 112 140 88 118" stroke="#536b4c" strokeWidth="2" fill="none" />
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
        <svg viewBox="0 0 150 204" className="block h-full w-full">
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
        <svg viewBox="0 0 150 204" className="block h-full w-full">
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
        <svg viewBox="0 0 150 204" className="block h-full w-full">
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
        <svg viewBox="0 0 150 204" className="block h-full w-full">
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
              page
            </tspan>
          </text>
        </svg>
      );

    case "doodle":
    default:
      return (
        <svg viewBox="0 0 150 204" className="block h-full w-full">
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

function MiniBook({ id, className = "h-[52px] w-[44px]" }: { id: CoverId; className?: string }) {
  return (
    <div
      className={`relative shrink-0 -rotate-2 rounded-[5px_3px_3px_5px] shadow-[2px_4px_10px_rgba(48,28,66,0.16)] ${className}`}
      aria-hidden="true"
    >
      <div className="absolute top-1 -right-[3px] -bottom-[3px] left-1 rounded-[3px] bg-[#f7f3ea]" />
      <div className="relative z-10 h-full w-full overflow-hidden rounded-[5px_2px_2px_5px] shadow-[inset_1.5px_0_3px_rgba(255,255,255,0.4),inset_-1.5px_0_3px_rgba(0,0,0,0.16)]">
        <div className="pointer-events-none absolute top-[2.2%] right-[9%] left-[9%] z-10 flex justify-between">
          {Array.from({ length: 8 }).map((_, index) => (
            <span key={index} className="aspect-square w-[3.8%] rounded-full bg-[#140e1c]/62" />
          ))}
        </div>
        <ShelfDiaryIllustration id={id} />
      </div>
      <div className="pointer-events-none absolute -top-[3.2%] right-[8.5%] left-[8.5%] z-20 flex h-[6.2%] items-center justify-between">
        {Array.from({ length: 8 }).map((_, index) => (
          <span
            key={index}
            className="block h-full w-[4.2%] rounded-full bg-gradient-to-r from-[#2f2b36] via-[#e8e4f0] to-[#26222c] shadow-[0_1px_1.5px_rgba(0,0,0,0.32)]"
          />
        ))}
      </div>
    </div>
  );
}

function ShelfBook({ id }: { id: CoverId }) {
  return (
    <div
      className="relative flex flex-col items-center"
      style={{ perspective: "950px" }}
      aria-hidden="true"
    >
      <div className="shelf-book-3d relative flex flex-col items-center">
        {/* Top Metallic Spiral Rings */}
        <div className="pointer-events-none relative z-10 -mb-[6px] mr-2.5 flex h-[14px] w-[114px] justify-between px-2.5 sm:-mb-[7px] sm:mr-3 sm:h-[15px] sm:w-[142px] sm:px-[11px]">
          {Array.from({ length: 8 }).map((_, idx) => (
            <span
              key={idx}
              className="h-[14px] w-[6.5px] rounded-[4px] bg-gradient-to-r from-[#2f2b36] via-[#e5e1ec] to-[#26222c] shadow-[1px_2px_3px_rgba(0,0,0,0.38),inset_0_1px_1px_rgba(255,255,255,0.7)] sm:h-[16px] sm:w-[7.5px]"
            />
          ))}
        </div>

        {/* Book Cover + Angled Cream Pages + Hardcover Back Board */}
        <div className="relative flex h-[176px] w-[140px] items-stretch sm:h-[204px] sm:w-[162px]">
          <div className="relative z-10 h-[176px] w-[126px] overflow-hidden rounded-[5px_2px_2px_5px] shadow-[inset_3px_0_5px_rgba(255,255,255,0.42),inset_8px_0_12px_rgba(42,24,62,0.1),inset_-2px_0_4px_rgba(0,0,0,0.22),inset_0_2px_3px_rgba(255,255,255,0.35),inset_0_-3px_6px_rgba(0,0,0,0.16),2px_0_4px_rgba(38,22,54,0.22)] sm:h-[204px] sm:w-[146px]">
            <div className="pointer-events-none absolute top-1.5 right-2.5 left-2.5 z-10 flex justify-between">
              {Array.from({ length: 8 }).map((_, idx) => (
                <span
                  key={idx}
                  className="h-[5px] w-[6px] rounded-full bg-[#140e1c]/68 shadow-[inset_0_1.5px_1.5px_rgba(0,0,0,0.75),0_1px_0_rgba(255,255,255,0.35)] sm:h-[5.5px] sm:w-[6.5px]"
                />
              ))}
            </div>
            <ShelfDiaryIllustration id={id} />
          </div>
          <div className="shelf-pages-edge relative z-[2] mt-[2px] h-[170px] w-[10px] sm:h-[198px] sm:w-[12px]" />
          <div className="shelf-back-board relative z-[1] h-[174px] w-[3.5px] rounded-r-[3px] sm:h-[202px] sm:w-[4px]" />
        </div>
      </div>

      {/* Contact Shadow */}
      <div className="pointer-events-none -mt-1 h-2.5 w-[132px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(46,26,62,0.44)_0%,rgba(46,26,62,0.18)_55%,transparent_80%)] transition duration-300 group-hover:scale-x-85 group-hover:opacity-60 sm:w-[154px]" />
    </div>
  );
}

/* ================= DECORATIVE SHELF PROPS ================= */
function HangingPothosPlant() {
  return (
    <svg
      viewBox="0 0 180 370"
      className="pointer-events-none absolute top-6 -left-8 z-20 hidden h-[365px] w-[175px] drop-shadow-[4px_10px_12px_rgba(74,52,78,0.18)] lg:block"
      aria-hidden="true"
    >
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
      <path d="M54 78C38 140 44 218 68 345" stroke="#5b7a3d" strokeWidth="2.4" fill="none" />
      <path d="M112 80C124 148 118 228 96 318" stroke="#5b7a3d" strokeWidth="2.4" fill="none" />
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
    <svg viewBox="0 0 110 140" className="h-[126px] w-[96px]" aria-hidden="true">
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
      <ellipse cx="54" cy="72" rx="23" ry="19" fill="#fcf8f5" stroke="#e6d7d4" strokeWidth="1.5" />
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
    <div className="relative flex flex-col items-center">
      <svg
        viewBox="0 0 24 24"
        className="absolute top-14 -left-4 h-5 w-5 text-[#7b4ea3]"
        aria-hidden="true"
      >
        <path
          d="M12 20s-7-4.6-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.4-7 10-7 10z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
        />
      </svg>
      <svg viewBox="0 0 150 175" className="h-[168px] w-[144px]" aria-hidden="true">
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
    <svg viewBox="0 0 140 165" className="h-[156px] w-[132px]" aria-hidden="true">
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
    <svg viewBox="0 0 155 175" className="h-[168px] w-[148px]" aria-hidden="true">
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
  const visibleCovers = COVERS.filter(
    (cover) => category === "All Diaries" || cover.category === category,
  );
  const firstRow = visibleCovers.filter((_, index) => index % 2 === 0);
  const secondRow = visibleCovers.filter((_, index) => index % 2 === 1);

  const renderDiary = (cover: Cover) => {
    const liked = wishlist.includes(cover.id);
    const isSelected = transitioningId === cover.id;
    return (
      <div className="group relative flex flex-col items-center" key={cover.id}>
        <button
          type="button"
          className={`flex cursor-pointer flex-col items-center border-0 bg-transparent p-0 ${isSelected ? "shelf-book-selected" : ""
            }`}
          onClick={() => onExplore(cover.id)}
          aria-label={`Explore ${cover.name}, ${cover.shortName}`}
        >
          <ShelfBook id={cover.id} />
        </button>
        <button
          type="button"
          onClick={() => onWishlist(cover.id)}
          aria-label={
            liked ? `Remove ${cover.name} from wishlist` : `Save ${cover.name} to wishlist`
          }
          aria-pressed={liked}
          className={`absolute top-4 right-3.5 z-10 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border shadow-[0_4px_10px_rgba(56,36,68,0.18)] transition duration-200 sm:opacity-0 sm:group-hover:scale-100 sm:group-hover:opacity-100 ${liked
              ? "scale-100 border-transparent bg-[#8755e3] text-white opacity-100"
              : "scale-95 border-white/85 bg-[#fffafd]/90 text-[#8454bc]"
            }`}
        >
          <Heart size={13} fill={liked ? "currentColor" : "none"} />
        </button>
      </div>
    );
  };

  return (
    <section
      className={`diary-library relative w-full overflow-hidden bg-gradient-to-b from-[#f9f1f7] via-[#f3e6f5] to-[#dec4ee] pt-10 pb-14 transition duration-500 sm:pt-12 sm:pb-16 ${leaving ? "pointer-events-none scale-[0.985] opacity-35" : ""
        }`}
      id="diary-library"
      aria-label="The cumid diary library"
    >
      {/* Wavy Pastel Layered Background & Sparkles */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 z-0 h-full w-full"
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
        <path d="M0 0h1440v210c-220 70-430-45-710 15S220 270 0 215z" fill="#f8eff7" />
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
        <path d="M1402 420l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#ffffff" opacity="0.9" />
        <path
          d="M22 455l2.5 6.5 6.5 2.5-6.5 2.5-2.5 6.5-2.5-6.5-6.5-2.5 6.5-2.5z"
          fill="#ffffff"
          opacity="0.85"
        />
      </svg>

      {/* Header & Vibe Filter Pills */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1320px] flex-col items-start justify-between px-5 sm:px-8 lg:px-14">
        <div>
          <h2 className="m-0 inline-flex items-baseline gap-2.5 font-[Playfair_Display,Georgia,serif] text-[clamp(30px,3.2vw,44px)] leading-[1.1] font-semibold text-[#2f1f3d]">
            <span>Pick your</span>
            <span className="relative inline-flex items-center font-[Playfair_Display,Georgia,serif] text-[clamp(33px,3.5vw,48px)] font-semibold text-[#8454bc] italic">
              Vibe
              <svg viewBox="0 0 36 34" className="-mt-4 ml-1 h-7 w-7" aria-hidden="true">
                <path
                  d="M6 12L15 4M12 19L27 12M15 26L29 25"
                  stroke="#6f439e"
                  strokeWidth="2.3"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h2>

          <div
            className="mt-3.5 flex flex-wrap items-center gap-2 sm:gap-3"
            role="tablist"
            aria-label="Filter diary collection"
          >
            {categories.map((item) => (
              <button
                key={item}
                type="button"
                role="tab"
                onClick={() => setCategory(item)}
                aria-selected={category === item}
                className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-medium backdrop-blur-sm transition sm:px-5 sm:text-sm ${category === item
                    ? "border border-transparent bg-gradient-to-br from-[#9162eb] to-[#7d49dc] text-white shadow-[0_6px_16px_rgba(132,84,188,0.32)]"
                    : "border border-[#ad8fce]/55 bg-[#fffafd]/60 text-[#3a2949] hover:border-[#9e74d4] hover:bg-white/90"
                  }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Arched Wooden Bookshelf */}
      <div className="relative z-10 mx-auto mt-4 w-full max-w-[1320px] px-3 sm:px-6 lg:-mt-2 lg:px-9">
        <div className="relative w-full rounded-t-[100px] rounded-b-[10px] bg-gradient-to-b from-[#f6e2da] via-[#ebd0c9] to-[#dfc0bc] px-2.5 pt-3 shadow-[0_24px_48px_rgba(105,72,118,0.2),inset_0_2px_3px_rgba(255,255,255,0.85),inset_0_-2px_6px_rgba(154,114,116,0.25)] sm:rounded-t-[180px] sm:px-4 sm:pt-4 lg:rounded-t-[300px]">
          <HangingPothosPlant />

          <div className="relative overflow-visible rounded-t-[90px] rounded-b-[4px] bg-[radial-gradient(ellipse_62%_48%_at_50%_18%,rgba(255,232,214,0.92)_0%,rgba(247,214,209,0.65)_48%,rgba(213,186,214,0.85)_100%),linear-gradient(180deg,#f3d6cf_0%,#dec3d6_54%,#d4bad4_100%)] shadow-[inset_0_22px_36px_rgba(124,86,112,0.26),inset_14px_0_24px_rgba(132,95,118,0.16),inset_-14px_0_24px_rgba(132,95,118,0.16)] sm:rounded-t-[168px] lg:rounded-t-[286px]">
            <div
              className="pointer-events-none absolute right-6 bottom-3 z-0 hidden h-[220px] w-[210px] rounded-full bg-[radial-gradient(circle,rgba(255,236,198,0.78)_0%,rgba(255,224,186,0.32)_48%,transparent_74%)] lg:block"
              aria-hidden="true"
            />

            {/* Top Shelf */}
            <div className="relative z-10 flex min-h-[225px] items-end justify-between px-3 pt-12 sm:min-h-[255px] sm:px-6 lg:min-h-[274px] lg:px-14 lg:pt-14">
              <div className="hidden w-[122px] shrink-0 flex-col items-center justify-end lg:flex">
                <WhiteCatFigurine />
              </div>

              <div className="grid flex-1 grid-cols-2 items-end justify-items-center gap-x-3 gap-y-6 px-2 sm:gap-x-5 sm:px-4 md:grid-cols-4 lg:px-7">
                {firstRow.map(renderDiary)}
              </div>

              <div className="relative z-10 hidden w-[148px] shrink-0 flex-col items-center justify-end lg:flex">
                <VaseOnBooksProp />
              </div>
            </div>

            {/* Middle Horizontal Plank */}
            <div
              className="relative z-20 h-[15px] w-full bg-gradient-to-b from-[#f9e3ce] via-[#ecc6a7] to-[#c18f6d] shadow-[0_10px_18px_rgba(88,56,82,0.24),inset_0_1px_1px_rgba(255,255,255,0.8)] sm:h-[17px]"
              aria-hidden="true"
            />

            {/* Bottom Shelf */}
            <div className="relative z-10 flex min-h-[225px] items-end justify-between px-3 pt-8 sm:min-h-[250px] sm:px-6 lg:min-h-[268px] lg:px-14 lg:pt-9">
              <div className="hidden w-[122px] shrink-0 flex-col items-center justify-end lg:flex">
                <PenCupOnBooksProp />
              </div>

              <div className="grid flex-1 grid-cols-2 items-end justify-items-center gap-x-3 gap-y-6 px-2 sm:gap-x-5 sm:px-4 md:grid-cols-4 lg:px-7">
                {secondRow.map(renderDiary)}
              </div>

              <div className="relative z-10 hidden w-[148px] shrink-0 flex-col items-center justify-end lg:flex">
                <MushroomLampProp />
              </div>
            </div>
          </div>

          {/* Protruding Bottom Wooden Base */}
          <div
            className="relative z-20 -ml-3 h-[16px] w-[calc(100%+24px)] rounded-[5px] bg-gradient-to-b from-[#f9e3ce] via-[#ecc6a7] to-[#c18f6d] shadow-[0_14px_24px_rgba(88,56,82,0.25),inset_0_1px_1px_rgba(255,255,255,0.85)] sm:-ml-6 sm:h-[18px] sm:w-[calc(100%+48px)]"
            aria-hidden="true"
          />
        </div>
      </div>

      {/* Bottom-Right Pastel Satin Bow */}
      <svg
        viewBox="0 0 180 120"
        className="pointer-events-none absolute -right-2 -bottom-2.5 z-10 hidden h-[110px] w-[170px] sm:block"
        aria-hidden="true"
      >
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
        <div
          className="animate-library-forward pointer-events-none fixed top-1/2 left-1/2 z-50 drop-shadow-[25px_35px_25px_rgba(46,29,58,0.24)]"
          aria-hidden="true"
        >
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
    <div
      className="animate-toast-up fixed bottom-6 left-1/2 z-[70] grid w-[calc(100%-28px)] max-w-[390px] -translate-x-1/2 grid-cols-[auto_1fr_auto] items-center gap-3 rounded-2xl bg-[#2e2340] px-4 py-3 text-xs text-white shadow-[0_16px_45px_rgba(32,20,45,0.3)]"
      role="status"
      aria-live="polite"
    >
      {productId ? (
        <div className="grid h-11 w-10 place-items-center" aria-hidden="true">
          <MiniBook id={productId} className="h-[39px] w-[34px]" />
        </div>
      ) : (
        <span
          className={`grid h-6 w-6 place-items-center rounded-full ${kind === "wishlist" ? "bg-[#d788a5]" : "bg-[#8dca8e]"
            }`}
        >
          {kind === "wishlist" ? (
            <Heart size={14} fill="currentColor" />
          ) : (
            <Check size={15} strokeWidth={3} />
          )}
        </span>
      )}
      <div className="min-w-0">{children}</div>
      {action && (
        <button
          type="button"
          onClick={onAction}
          className="cursor-pointer rounded-lg bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#24183f] transition hover:bg-[#f9e5eb]"
        >
          {action}
        </button>
      )}
    </div>
  );
}

function MoonlitCatScene() {
  return (
    <svg
      viewBox="0 0 420 430"
      className="pointer-events-none absolute -bottom-1.5 -left-1 z-0 hidden h-[300px] w-[280px] opacity-65 md:block lg:h-[410px] lg:w-[390px] lg:opacity-100"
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

      <ellipse cx="145" cy="365" rx="220" ry="52" fill="url(#vibe-table-wash)" />

      <path
        d="M22 336V138C22 86 62 46 110 46s88 40 88 92v198H22z"
        fill="url(#vibe-window-sky)"
        stroke="#6c5188"
        strokeWidth="4"
      />
      <path
        d="M30 332V140c0-47 36-84 80-84s80 37 80 84v192"
        fill="none"
        stroke="rgba(255, 240, 250, 0.35)"
        strokeWidth="2"
      />
      <circle cx="58" cy="112" r="1.4" fill="#fff3d6" opacity="0.85" />
      <circle cx="156" cy="96" r="1.6" fill="#fff3d6" opacity="0.9" />
      <circle cx="142" cy="148" r="1.3" fill="#fff3d6" opacity="0.8" />
      <circle cx="66" cy="176" r="1.2" fill="#fff3d6" opacity="0.7" />
      <path d="M114 88a22 22 0 1 0 18 35 17.5 17.5 0 1 1-18-35z" fill="#fff2d2" />
      <line x1="110" y1="48" x2="110" y2="334" stroke="#5d4477" strokeWidth="3.5" />
      <line x1="24" y1="158" x2="196" y2="158" stroke="#5d4477" strokeWidth="3.5" />
      <line x1="24" y1="246" x2="196" y2="246" stroke="#5d4477" strokeWidth="3.5" />
      <rect x="14" y="332" width="194" height="10" rx="4" fill="#8b6ca8" />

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
        <circle cx="80" cy="318" r="14" fill="rgba(255, 226, 176, 0.45)" />
        <rect x="74" y="320" width="12" height="12" rx="3" fill="rgba(255, 244, 224, 0.7)" />
      </g>

      <g>
        <rect
          x="86"
          y="328"
          width="188"
          height="24"
          rx="6"
          fill="#7c6e9c"
          stroke="#534572"
          strokeWidth="1.6"
        />
        <rect x="94" y="332" width="174" height="16" rx="3" fill="#f3e2cf" />
        <line x1="98" y1="337" x2="262" y2="337" stroke="#d8c1aa" strokeWidth="1.2" />
        <line x1="98" y1="343" x2="262" y2="343" stroke="#d8c1aa" strokeWidth="1.2" />

        <rect
          x="96"
          y="304"
          width="176"
          height="24"
          rx="6"
          fill="#b4869e"
          stroke="#6f4a66"
          strokeWidth="1.6"
        />
        <rect x="104" y="308" width="162" height="16" rx="3" fill="#f7e8d8" />
        <line x1="108" y1="313" x2="260" y2="313" stroke="#dec7b2" strokeWidth="1.2" />
        <line x1="108" y1="319" x2="260" y2="319" stroke="#dec7b2" strokeWidth="1.2" />

        <rect
          x="92"
          y="280"
          width="182"
          height="24"
          rx="6"
          fill="#ddb498"
          stroke="#7d584e"
          strokeWidth="1.6"
        />
        <rect x="100" y="284" width="168" height="16" rx="3" fill="#fbf0e3" />
        <line x1="104" y1="289" x2="262" y2="289" stroke="#e2ccb8" strokeWidth="1.2" />
        <line x1="104" y1="295" x2="262" y2="295" stroke="#e2ccb8" strokeWidth="1.2" />
      </g>

      <g>
        <path
          d="M238 274c18 2 28 12 24 22-3 8-14 6-14-1"
          fill="none"
          stroke="#271e32"
          strokeWidth="8.5"
          strokeLinecap="round"
        />
        <path
          d="M148 280c0-26 16-44 42-44s46 18 46 44z"
          fill="#2a2036"
          stroke="#1d1526"
          strokeWidth="1.6"
        />
        <path d="M150 226l5-24 19 16z" fill="#2a2036" stroke="#1d1526" strokeWidth="1.5" />
        <path d="M208 226l-5-24-19 16z" fill="#2a2036" stroke="#1d1526" strokeWidth="1.5" />
        <path d="M154 223l3-14 11 10z" fill="#5e466e" />
        <path d="M204 223l-3-14-11 10z" fill="#5e466e" />
        <ellipse cx="179" cy="236" rx="31" ry="24" fill="#2d233a" stroke="#1d1526" strokeWidth="1.6" />
        <ellipse cx="167" cy="235" rx="4.5" ry="3.4" fill="#ecc26b" />
        <ellipse cx="191" cy="235" rx="4.5" ry="3.4" fill="#ecc26b" />
        <circle cx="167.5" cy="235" r="1.8" fill="#1d1526" />
        <circle cx="191.5" cy="235" r="1.8" fill="#1d1526" />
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
        <ellipse
          cx="162"
          cy="279"
          rx="11"
          ry="5.5"
          fill="#352a44"
          stroke="#1d1526"
          strokeWidth="1.3"
        />
        <ellipse
          cx="186"
          cy="279"
          rx="11"
          ry="5.5"
          fill="#352a44"
          stroke="#1d1526"
          strokeWidth="1.3"
        />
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
    Array(QUIZ_QUESTIONS.length).fill(null),
  );
  const [complete, setComplete] = useState(false);
  const result = getQuizResult(answers);
  const product = COVERS.find((cover) => cover.id === result.coverId)!;
  const progressPercent = Math.round(((step + 1) / QUIZ_QUESTIONS.length) * 100);

  const startQuiz = () => {
    setStarted(true);
    setStep(0);
    setComplete(false);
  };

  const retakeQuiz = () => {
    setAnswers(Array(QUIZ_QUESTIONS.length).fill(null));
    setStep(0);
    setComplete(false);
    setStarted(true);
  };

  const selectAnswer = (answer: number) => {
    setAnswers((current) => current.map((value, index) => (index === step ? answer : value)));
  };

  const goNext = () => {
    if (answers[step] === null) return;
    if (step === QUIZ_QUESTIONS.length - 1) {
      setComplete(true);
    } else {
      setStep((current) => current + 1);
    }
  };

  return (
    <section className="relative bg-[#fcf4f8] px-4 py-7 sm:px-6 sm:py-9" id="vibe-quiz">
      <div className="relative mx-auto flex min-h-[430px] max-w-[1220px] flex-col justify-between overflow-hidden rounded-[24px] border-[1.5px] border-white/70 bg-[radial-gradient(circle_at_22%_35%,rgba(255,240,250,0.42)_0%,transparent_45%),radial-gradient(circle_at_68%_48%,rgba(255,246,252,0.58)_0%,transparent_52%),linear-gradient(115deg,#b797cd_0%,#cfb3e2_28%,#e6d0f0_56%,#eeddf5_76%,#d4b6e5_100%)] px-5 py-6 shadow-[0_22px_48px_rgba(82,52,112,0.16),inset_0_2px_3px_rgba(255,255,255,0.72)] sm:min-h-[440px] sm:rounded-[28px] sm:px-11 sm:pt-9 sm:pb-8">
        <div
          className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(circle_at_48%_20%,rgba(255,255,255,0.45)_0%,transparent_40%),radial-gradient(circle_at_82%_78%,rgba(164,126,198,0.32)_0%,transparent_46%)]"
          aria-hidden="true"
        />

        <MoonlitCatScene />

        {/* Right Lavender Foliage Silhouette */}
        <svg
          viewBox="0 0 180 280"
          className="pointer-events-none absolute right-0 bottom-0 z-0 h-[210px] w-[130px] opacity-45 sm:h-[270px] sm:w-[170px] sm:opacity-55"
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
          <div className="relative z-10 mx-auto my-auto flex w-full max-w-[670px] flex-col items-center pt-4 pb-4 text-center lg:pl-[88px]">
            <h2 className="mb-5 flex flex-col items-center font-[Playfair_Display,Georgia,serif] text-[clamp(26px,2.8vw,37px)] leading-[1.18] font-bold text-[#311c44]">
              What does your
              <br />
              current mood look like?
              <svg viewBox="0 0 220 16" className="mt-1.5 h-3.5 w-48" aria-hidden="true">
                <path
                  d="M8 7C65 3 155 3 212 8M24 12C82 9 148 9 196 13"
                  stroke="#492d63"
                  strokeWidth="2"
                  strokeLinecap="round"
                  fill="none"
                />
              </svg>
            </h2>
            <p className="mb-5 max-w-[440px] text-sm text-[#492e63] sm:text-base">
              Answer 4 quick questions to discover the diary cover made for your energy.
            </p>
            <button
              type="button"
              onClick={startQuiz}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#472d5e] px-6 py-3 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(55,32,77,0.28)] transition hover:-translate-y-0.5 hover:bg-[#38214d]"
            >
              Start Vibe Quiz <ArrowRight size={17} />
            </button>
          </div>
        ) : complete ? (
          <div
            className="relative z-10 mx-auto my-auto flex w-full max-w-[720px] flex-col items-center pt-4 pb-4 text-center lg:pl-[88px]"
            aria-live="polite"
          >
            <span className="mb-1 text-xs font-bold tracking-[0.08em] text-[#5b3b7c] uppercase">
              Your diary personality
            </span>
            <h2 className="mb-5 flex flex-col items-center font-[Playfair_Display,Georgia,serif] text-[clamp(26px,2.8vw,37px)] leading-[1.18] font-bold text-[#311c44]">
              <span>
                You’re feeling <em className="text-[#6a3fa0] italic">{result.mood}.</em>
              </span>
              <svg viewBox="0 0 220 16" className="mt-1.5 h-3.5 w-48" aria-hidden="true">
                <path
                  d="M8 7C65 3 155 3 212 8M24 12C82 9 148 9 196 13"
                  stroke="#492d63"
                  strokeWidth="2"
                  strokeLinecap="round"
                  fill="none"
                />
              </svg>
            </h2>

            <div className="flex w-full flex-col items-center gap-5 rounded-3xl border-[1.5px] border-white/80 bg-[#fffafe]/60 p-5 text-center shadow-[0_14px_32px_rgba(74,46,102,0.12)] backdrop-blur-lg sm:flex-row sm:gap-6 sm:px-6 sm:py-5 sm:text-left">
              <div className="shrink-0">
                <MiniBook id={result.coverId} className="h-[118px] w-[100px]" />
              </div>
              <div className="min-w-0">
                <small className="text-xs font-bold tracking-[0.06em] text-[#774ba8] uppercase">
                  Your perfect match
                </small>
                <h3 className="mt-0.5 mb-1.5 font-[Playfair_Display,Georgia,serif] text-2xl font-bold text-[#2f1b42]">
                  {product.name}
                </h3>
                <p className="mb-3.5 text-sm leading-relaxed text-[#482e61]">
                  {result.explanation}
                </p>
                <div className="flex flex-wrap justify-center gap-2.5 sm:justify-start">
                  <button
                    type="button"
                    onClick={() => onPreview(result.coverId)}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#472d5e] px-5 py-2.5 text-xs font-semibold text-white shadow-[0_10px_24px_rgba(55,32,77,0.28)] transition hover:-translate-y-0.5 hover:bg-[#38214d] sm:text-sm"
                  >
                    Preview in 3D <ArrowRight size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => onAddToCart(result.coverId)}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-full border-[1.5px] border-white/90 bg-[#fffafe]/75 px-5 py-2.5 text-xs font-semibold text-[#362049] shadow-[0_8px_20px_rgba(72,44,100,0.12)] backdrop-blur-md transition hover:-translate-y-0.5 hover:bg-white sm:text-sm"
                  >
                    {addingCover === result.coverId ? (
                      <Check size={16} />
                    ) : (
                      <ShoppingBag size={16} />
                    )}
                    {addingCover === result.coverId
                      ? "Added!"
                      : `Add to Cart - ₹${product.price}`}
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-4 flex w-full items-center justify-between">
              <button
                type="button"
                onClick={retakeQuiz}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border-[1.5px] border-white/90 bg-[#fffafe]/75 px-5 py-2.5 text-xs font-semibold text-[#362049] shadow-[0_8px_20px_rgba(72,44,100,0.12)] backdrop-blur-md transition hover:-translate-y-0.5 hover:bg-white sm:text-sm"
              >
                <RotateCcw size={15} /> Retake Quiz
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Progress Bar */}
            <div className="relative z-10 mb-3 flex w-full flex-col items-end gap-1.5 sm:absolute sm:top-8 sm:right-11 sm:mb-0 sm:w-[245px]">
              <span className="text-sm font-semibold text-[#38214e]">{progressPercent}%</span>
              <div
                className="h-1.5 w-full overflow-hidden rounded-full bg-[#42275a]/25"
                role="progressbar"
                aria-label="Quiz progress"
                aria-valuemin={1}
                aria-valuemax={QUIZ_QUESTIONS.length}
                aria-valuenow={step + 1}
              >
                <i
                  className="block h-full rounded-full bg-[#3c2254] transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            {/* Center Question + 2x2 Glassmorphic Pill Options */}
            <div
              className="relative z-10 mx-auto my-auto flex w-full max-w-[670px] flex-col items-center pt-2 pb-4 text-center sm:pt-7 lg:pl-[88px]"
              key={step}
              aria-live="polite"
            >
              <h2 className="mb-6 flex flex-col items-center font-[Playfair_Display,Georgia,serif] text-[clamp(24px,2.8vw,37px)] leading-[1.18] font-bold text-[#311c44]">
                {QUIZ_QUESTIONS[step].prompt}
                <svg viewBox="0 0 220 16" className="mt-1.5 h-3.5 w-48" aria-hidden="true">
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
                className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-x-5 sm:gap-y-4"
                role="radiogroup"
                aria-label={QUIZ_QUESTIONS[step].prompt}
              >
                {QUIZ_QUESTIONS[step].options.map((option, index) => {
                  const isSelected = answers[step] === index;
                  return (
                    <button
                      key={option.label}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => selectAnswer(index)}
                      className={`relative flex cursor-pointer items-center justify-center rounded-full px-5 py-3.5 text-sm font-medium text-[#321d46] backdrop-blur-md transition duration-200 sm:px-6 sm:py-4 sm:text-base ${isSelected
                          ? "border-[1.5px] border-[#6a4299] bg-gradient-to-br from-[#fffcff]/90 to-[#f2e2fe]/75 font-semibold shadow-[0_14px_30px_rgba(84,48,122,0.22),0_0_0_2.5px_rgba(112,70,162,0.28)]"
                          : "border-[1.5px] border-white/80 bg-gradient-to-br from-[#fffafe]/60 to-[#f7eafc]/35 shadow-[0_10px_24px_rgba(74,46,102,0.1)] hover:-translate-y-0.5 hover:border-white hover:from-[#fffcff]/80 hover:to-[#faf0fe]/55"
                        }`}
                    >
                      <span>{option.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Bottom Back & Next Buttons */}
            <div className="relative z-10 mt-2 flex w-full items-center justify-between">
              <button
                type="button"
                onClick={() => (step === 0 ? setStarted(false) : setStep((c) => c - 1))}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border-[1.5px] border-white/90 bg-[#fffafe]/75 px-5 py-2.5 text-xs font-semibold text-[#362049] shadow-[0_8px_20px_rgba(72,44,100,0.12)] backdrop-blur-md transition hover:-translate-y-0.5 hover:bg-white sm:text-sm"
              >
                <span aria-hidden="true">←</span> Back
              </button>

              <button
                type="button"
                onClick={goNext}
                disabled={answers[step] === null}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#472d5e] px-6 py-2.5 text-xs font-semibold text-white shadow-[0_10px_24px_rgba(55,32,77,0.28)] transition hover:-translate-y-0.5 hover:bg-[#38214d] disabled:cursor-not-allowed disabled:opacity-45 sm:text-sm"
              >
                {step === QUIZ_QUESTIONS.length - 1 ? "Reveal Vibe" : "Next"}{" "}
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
      className="pointer-events-none relative z-10 h-14 w-full overflow-hidden leading-none md:h-[92px]"
      style={{ background: topColor }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1440 130"
        preserveAspectRatio="none"
        className={`block h-full w-full ${flip ? "-scale-x-100" : ""}`}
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
            <path
              d="M420 26l2.5 6.5 6.5 2.5-6.5 2.5-2.5 6.5-2.5-6.5-6.5-2.5 6.5-2.5z"
              fill="#f4be64"
            />
            <path d="M1065 28l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#9d72ce" />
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

const MOOD_CARD_TINTS = [
  "bg-gradient-to-br from-[#d0bcf6]/35 to-[#bea6ee]/20",
  "bg-gradient-to-br from-[#fff7f3]/50 to-[#f9e0e8]/30",
  "bg-gradient-to-br from-[#c0b4d8]/40 to-[#a89ac6]/25",
  "bg-gradient-to-br from-[#f4c4d6]/40 to-[#ecb2ca]/25",
  "bg-gradient-to-br from-[#c0d6ba]/40 to-[#aac4a4]/25",
  "bg-gradient-to-br from-[#f8eeda]/45 to-[#f0e2c8]/30",
  "bg-gradient-to-br from-[#f8cab8]/40 to-[#f0b8a4]/25",
  "bg-gradient-to-br from-[#cebef4]/40 to-[#baa8ea]/25",
];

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

  const selected = COVERS.find((cover) => cover.id === selectedId)!;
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
      // Ignore storage quota warnings on large custom canvases
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
    } catch {
      // Ignore storage quota warnings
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
    const product = COVERS.find((cover) => cover.id === coverId)!;
    const cartKey = customization ? `custom-${customization.savedAt}` : coverId;
    const cartProduct = customization
      ? {
        ...product,
        name: "Your Custom Diary",
        shortName: "One-of-a-kind cover",
        eyebrow: "Designed by you",
        description: "A personalized spiral diary featuring your original cover design.",
        price: product.price + 15,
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
    const product = COVERS.find((cover) => cover.id === coverId)!;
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
    <main className={`min-h-screen ${productExperienceOpen ? "bg-[#f6eff9]" : ""}`}>
      {!productExperienceOpen && (
        <>
          {/* Sticky Glass Navigation Header */}
          <header className="sticky top-3.5 z-30 mx-auto mt-3.5 flex h-[66px] w-[calc(100%-24px)] max-w-[1240px] items-center justify-between rounded-[22px] border border-white/80 bg-gradient-to-br from-white/75 to-[#fff9f7]/50 px-4 shadow-[0_16px_45px_rgba(63,42,78,0.1),inset_0_1px_0_rgba(255,255,255,0.94)] backdrop-blur-xl sm:h-[70px] sm:w-[calc(100%-32px)] sm:px-6">
            <a
              href="#"
              className="text-2xl font-bold tracking-[-1.7px] text-[#24183f] sm:text-[27px]"
              aria-label="cumid home"
              onClick={scrollHome}
            >
              cumid<span className="text-[#a77bea]">.</span>
            </a>

            <nav aria-label="Main navigation" className="hidden items-center gap-9 md:flex lg:ml-16">
              <a
                href="#diary-library"
                onClick={scrollToLibrary}
                className="relative text-sm font-semibold text-[#24183f] after:absolute after:right-full after:-bottom-1.5 after:left-0 after:h-0.5 after:bg-[#a77bea] after:transition-all hover:after:right-0"
              >
                Diary Library
              </a>
              <a
                href="#why"
                className="relative text-sm font-semibold text-[#24183f] after:absolute after:right-full after:-bottom-1.5 after:left-0 after:h-0.5 after:bg-[#a77bea] after:transition-all hover:after:right-0"
              >
                About
              </a>
              <a
                href="#journal"
                className="relative text-sm font-semibold text-[#24183f] after:absolute after:right-full after:-bottom-1.5 after:left-0 after:h-0.5 after:bg-[#a77bea] after:transition-all hover:after:right-0"
              >
                Journal
              </a>
            </nav>

            <div className="flex items-center gap-1.5 sm:gap-2">
              <a
                href="#diary-library"
                onClick={scrollToLibrary}
                className="rounded-full px-2.5 py-1.5 text-xs font-semibold text-[#24183f] hover:bg-[#f9e5eb] md:hidden"
              >
                Library
              </a>
              <button
                type="button"
                className="relative grid h-9 w-9 cursor-pointer place-items-center rounded-full bg-transparent text-[#24183f] transition hover:bg-[#f9e5eb] sm:h-10 sm:w-10"
                aria-label={`Open wishlist, ${wishlist.length} items`}
                onClick={() => openDrawer("wishlist")}
              >
                <Heart size={19} fill={wishlist.length ? "currentColor" : "none"} />
                {wishlist.length > 0 && (
                  <span className="absolute top-0 right-0 grid h-4 min-w-4 place-items-center rounded-full bg-[#8055c6] px-1 text-[9px] font-bold text-white">
                    {wishlist.length}
                  </span>
                )}
              </button>
              <button
                type="button"
                className={`flex h-9 cursor-pointer items-center gap-1 rounded-full bg-transparent px-2.5 text-[#24183f] transition hover:bg-[#f9e5eb] sm:h-10 ${bagBouncing ? "animate-bag-bounce" : ""
                  }`}
                aria-label={`Open shopping bag, ${cartCount} items`}
                onClick={() => openDrawer("cart")}
              >
                <ShoppingBag size={19} />
                <span className="grid h-[18px] w-[18px] place-items-center rounded-full bg-[#24183f] text-[10px] font-bold text-white">
                  {cartCount}
                </span>
              </button>
            </div>
          </header>

          {/* Hero Section */}
          <section className="mx-auto grid max-w-[1240px] grid-cols-1 items-center gap-6 px-5 pt-11 pb-14 text-center sm:px-7 sm:pt-14 sm:pb-16 lg:min-h-[650px] lg:grid-cols-[0.9fr_1.1fr] lg:gap-12 lg:pt-9 lg:pb-20 lg:text-left">
            <div className="relative z-10">
              <h1 className="m-0 font-serif text-[clamp(44px,9vw,88px)] leading-[0.98] font-normal tracking-[-0.04em] text-[#24183f]">
                Every diary has a story.
                <br />
                <span className="font-normal text-[#8055c6] italic">Find yours.</span>
              </h1>
              <p className="mx-auto my-6 max-w-[450px] text-base leading-[1.7] text-[#70677d] sm:my-7 sm:text-[17px] lg:mx-0">
                Find your perfect diary. Explore every little detail before making it yours.
              </p>
            </div>

            <div
              className="relative grid h-[380px] place-items-center sm:h-[480px] lg:h-[570px]"
              style={{ perspective: "1400px" }}
              aria-label="A rotating preview of the Good Things Ahead diary"
            >
              <div className="absolute h-[310px] w-[320px] max-w-[90vw] rotate-6 rounded-[42%_58%_52%_48%/51%_39%_61%_49%] bg-gradient-to-br from-[#f1e7fb] via-[#eedaf0] to-[#f9e9e5] sm:h-[430px] sm:w-[450px] lg:h-[500px] lg:w-[530px]" />
              <span className="absolute top-[13%] right-[6%] z-10 text-2xl text-[#8055c6] sm:text-4xl">
                ✦
              </span>
              <span className="absolute bottom-[16%] left-[8%] z-10 -rotate-12 text-2xl text-[#8055c6] sm:text-4xl">
                ♡
              </span>
              <div className="hero-book-3d animate-hero-float relative z-10 h-[255px] w-[228px] sm:h-[325px] sm:w-[290px] lg:h-[385px] lg:w-[345px]">
                <div className="hero-book-pages absolute top-[4%] left-[6%] h-[98%] w-[98%] rounded-[3px]" />
                <div className="absolute inset-0 z-10 overflow-hidden rounded-[5px]">
                  <CoverArtwork id="floral" />
                </div>
                <SpiralBinding />
              </div>
            </div>
          </section>

          <WavySeparator variant="ribbon-cascade" topColor="#fff9f7" bottomColor="#f9f1f7" />

          <DiaryLibrary
            leaving={libraryLeaving}
            transitioningId={transitioningId}
            wishlist={wishlist}
            onExplore={exploreFromLibrary}
            onWishlist={toggleWishlistItem}
          />

          <WavySeparator variant="scallop-cloud" topColor="#efe0f5" bottomColor="#fcf4f8" />

          <DiaryVibeQuiz
            onPreview={revealProductExperience}
            onAddToCart={addCoverToCart}
            addingCover={addingCover}
          />

          <WavySeparator variant="twist-wave" topColor="#fcf4f8" bottomColor="#fcf4f9" />
        </>
      )}

      {/* Interactive 3D Product Preview Experience */}
      {productExperienceOpen && (
        <section
          className="relative min-h-screen overflow-hidden bg-[#f6eff9] pb-20 sm:pb-28"
          id="preview"
        >
          <div className="relative w-full bg-gradient-to-b from-[#f8eef8] via-[#f5e6f7] to-[#fcf4f8] px-4 pt-7 pb-12 sm:px-6 sm:pt-9 sm:pb-14">
            <svg
              viewBox="0 0 1440 320"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 z-0 h-full w-full"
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
                fill="#f6eff9"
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

            <div className="relative z-10 mx-auto max-w-[1220px]">
              <button
                type="button"
                onClick={closeProductExperience}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-[1.5px] border-white/90 bg-[#fffafe]/80 px-3.5 py-2 text-xs font-bold text-[#24183f] shadow-[0_8px_20px_rgba(74,46,102,0.1)] backdrop-blur-md transition hover:-translate-x-0.5 hover:bg-white"
              >
                <ChevronLeft size={16} /> Back to Diary Library
              </button>

              <div className="mx-auto mt-5 max-w-[650px] text-center">
                <p className="mb-3 flex items-center justify-center gap-2 text-[11px] font-bold tracking-[1.7px] text-[#8055c6] uppercase">
                  Made for your main character moments
                </p>
                <h2 className="m-0 mb-3 font-serif text-[clamp(34px,5vw,64px)] leading-[1.03] font-normal tracking-[-0.04em] text-[#24183f]">
                  Meet your diary,{" "}
                  <em className="font-normal text-[#8055c6] italic">from every angle.</em>
                </h2>
                <p className="text-sm leading-relaxed text-[#70677d] sm:text-[15px]">
                  Get to know your next favourite diary before it arrives.
                </p>
              </div>
            </div>
          </div>

          <div className="mx-auto grid max-w-[1180px] grid-cols-1 items-stretch gap-6 px-4 sm:px-7 lg:grid-cols-[minmax(0,1.5fr)_minmax(320px,0.75fr)]">
            {/* Left 3D Stage Card */}
            <div className="min-w-0 rounded-[23px] border border-white/90 bg-white/85 p-3.5 shadow-[0_18px_60px_rgba(70,48,88,0.09)] sm:p-5">
              <div className="flex justify-between px-1 pb-3.5 text-[10px] tracking-[1.2px] text-[#70677d] uppercase">
                <span className="flex items-center gap-2 text-[#567254]">
                  <i className="h-1.5 w-1.5 rounded-full bg-[#83ae78] shadow-[0_0_0_3px_#e8f1e5]" />{" "}
                  Interactive preview
                </span>
                <span>Drag to rotate</span>
              </div>

              <div
                className={`book-stage is-${motionMode} relative grid h-[430px] cursor-grab touch-none place-items-center overflow-hidden rounded-2xl bg-[radial-gradient(circle_at_50%_45%,#fff_0,#faf5fb_48%,#f0e7f3_100%)] select-none active:cursor-grabbing sm:h-[520px] lg:h-[555px]`}
                style={{ perspective: "1300px", perspectiveOrigin: "50% 45%" }}
                tabIndex={0}
                role="application"
                aria-label="Interactive 3D diary. Drag or use arrow keys to rotate."
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
                onKeyDown={onPreviewKeyDown}
              >
                <div
                  className="absolute top-3.5 left-1/2 z-10 flex -translate-x-1/2 gap-1 rounded-full border border-[#e1d5e7]/85 bg-white/80 p-1 shadow-[0_6px_20px_rgba(49,30,65,0.08)] backdrop-blur-md"
                  aria-label="Quick diary views"
                >
                  {(["front", "back", "spine", "360"] as const).map((view) => (
                    <button
                      key={view}
                      type="button"
                      aria-pressed={activeView === view}
                      onPointerDown={(event) => event.stopPropagation()}
                      onClick={() => showQuickView(view)}
                      className={`cursor-pointer rounded-full px-2.5 py-1.5 text-[10px] font-bold tracking-[0.7px] uppercase transition ${activeView === view
                          ? "bg-[#8055c6] text-white shadow-xs"
                          : "text-[#786e80] hover:bg-[#f3eafa] hover:text-[#24183f]"
                        }`}
                    >
                      {view === "360" ? "360°" : view[0].toUpperCase() + view.slice(1)}
                    </button>
                  ))}
                </div>

                <div
                  className="absolute bottom-14 h-14 w-[220px] rounded-full bg-[#392348]/20 blur-xl transition-transform duration-200 sm:w-[330px]"
                  style={{
                    transform: `translateX(${Math.sin((rotation * Math.PI) / 180) * 18}px) scale(${zoom / 100})`,
                  }}
                />

                <div
                  className="diary-3d relative z-10 h-[270px] w-[238px] sm:h-[340px] sm:w-[300px] lg:h-[375px] lg:w-[330px]"
                  style={{
                    transform: `scale(${zoom / 100}) rotateX(${tilt}deg) rotateY(${rotation}deg)`,
                  }}
                >
                  <div className="book-face book-front">
                    {customTexture ? (
                      <img
                        className="block h-full w-full object-fill"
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
                        className="block h-full w-full object-fill"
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

                <div className="absolute bottom-4 flex items-center gap-1 rounded-full bg-white/75 px-3 py-1.5 text-[10px] tracking-wider text-[#8d8196] uppercase">
                  <ChevronLeft size={15} /> drag <ChevronRight size={15} />
                </div>
              </div>

              {/* Stage Controls */}
              <div className="grid grid-cols-1 items-end gap-4 px-1 pt-5 sm:grid-cols-[1.2fr_auto] lg:grid-cols-[1.2fr_auto_1fr] lg:gap-5">
                <label className="block">
                  <span className="mb-2 flex justify-between text-xs">
                    <b>Rotation</b>
                    <output className="font-semibold text-[#8055c6]">
                      {Math.round(((rotation % 360) + 360) % 360)}°
                    </output>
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
                    className="w-full"
                  />
                </label>

                <button
                  type="button"
                  onClick={resetPreview}
                  className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#e9dfea] bg-transparent px-3 py-2 text-xs font-semibold text-[#24183f] transition hover:bg-[#f9e5eb]"
                >
                  <RotateCcw size={15} /> Reset view
                </button>

                <div className="grid grid-cols-[auto_28px_1fr_28px_auto] items-center gap-2 text-xs sm:col-span-2 lg:col-span-1">
                  <b>Zoom</b>
                  <button
                    type="button"
                    aria-label="Zoom out"
                    onClick={() => setZoom((value) => Math.max(75, value - 5))}
                    className="grid h-7 w-7 cursor-pointer place-items-center rounded-lg border border-[#e9dfea] bg-white"
                  >
                    <Minus size={14} />
                  </button>
                  <input
                    type="range"
                    min="75"
                    max="125"
                    value={zoom}
                    onChange={(event) => setZoom(Number(event.target.value))}
                    aria-label="Diary zoom"
                    className="w-full"
                  />
                  <button
                    type="button"
                    aria-label="Zoom in"
                    onClick={() => setZoom((value) => Math.min(125, value + 5))}
                    className="grid h-7 w-7 cursor-pointer place-items-center rounded-lg border border-[#e9dfea] bg-white"
                  >
                    <Plus size={14} />
                  </button>
                  <output className="w-9 text-right font-semibold text-[#8055c6]">{zoom}%</output>
                </div>
              </div>
            </div>

            {/* Right Cover Selection Panel */}
            <aside className="rounded-[23px] border border-white/90 bg-white/85 p-5 shadow-[0_18px_60px_rgba(70,48,88,0.09)] sm:p-6">
              <div className="flex items-start justify-between border-b border-[#e9dfea] pb-4">
                <div>
                  <p className="mb-1.5 text-[11px] font-bold tracking-[1.7px] text-[#8055c6] uppercase">
                    Pick your personality
                  </p>
                  <h3 className="m-0 font-serif text-[28px] font-normal text-[#24183f]">
                    Choose Your Cover
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={toggleWishlist}
                  aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
                  className={`grid h-10 w-10 cursor-pointer place-items-center rounded-full border transition hover:scale-105 ${isWishlisted
                      ? "border-[#f2c6d5] bg-[#fff0f4] text-[#c85e84]"
                      : "border-[#e9dfea] bg-white text-[#24183f]"
                    }`}
                >
                  <Heart
                    size={20}
                    fill={isWishlisted ? "currentColor" : "none"}
                    className={isWishlisted ? "animate-heart-pop" : ""}
                  />
                </button>
              </div>

              <div
                className="my-4 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-1"
                role="radiogroup"
                aria-label="Diary covers"
              >
                {COVERS.map((cover) => {
                  const isSelected = selectedId === cover.id;
                  return (
                    <button
                      key={cover.id}
                      type="button"
                      onClick={() => selectCover(cover.id)}
                      role="radio"
                      aria-checked={isSelected}
                      className={`relative flex cursor-pointer flex-col items-center gap-2 rounded-xl border p-2.5 text-center transition lg:flex-row lg:p-2 lg:text-left ${isSelected
                          ? "border-[#d9c2ef] bg-[#f7f0fc]"
                          : "border-transparent hover:bg-[#faf7fb]"
                        }`}
                    >
                      <MiniBook
                        id={cover.id}
                        className="h-[54px] w-[46px] lg:h-[49px] lg:w-[43px]"
                      />
                      <span className="flex min-w-0 flex-col gap-0.5">
                        <b className="text-xs font-semibold text-[#24183f]">{cover.shortName}</b>
                        <small className="hidden text-[11px] text-[#70677d] lg:block">
                          {cover.name}
                        </small>
                      </span>
                      {isSelected && (
                        <span className="absolute top-2 right-2 grid h-5 w-5 place-items-center rounded-full bg-[#8055c6] text-white lg:static lg:ml-auto">
                          <Check size={13} strokeWidth={3} />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="border-t border-[#e9dfea] pt-4">
                <span className="text-[10px] tracking-[1.4px] text-[#70677d] uppercase">
                  Selected cover
                </span>
                <h4 className="mt-1 mb-0.5 font-serif text-2xl font-normal text-[#24183f]">
                  {customTexture ? "Your Custom Diary" : selected.name}
                </h4>
                <p className="m-0 text-xs text-[#70677d]">
                  {customTexture ? "Designed by you" : selected.eyebrow}
                </p>
                <p className="my-3 text-xs leading-relaxed text-[#70677d]">
                  {customTexture
                    ? "Your artwork is mapped directly onto this interactive 3D spiral diary."
                    : selected.description}
                </p>
                <div className="flex items-center gap-2.5">
                  <b className="text-lg text-[#24183f]">
                    ₹{selected.price + (customTexture ? 15 : 0)}
                  </b>
                  <small className="rounded-full bg-[#f9e5eb] px-2.5 py-1 text-[10px] font-semibold tracking-wider text-[#866a75] uppercase">
                    Demo pricing
                  </small>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setCustomizerOpen(true)}
                className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#cdb1e8] bg-gradient-to-br from-[#f6edfc] to-[#fcebf1] py-3.5 text-xs font-bold text-[#8055c6] transition hover:-translate-y-0.5 hover:shadow-[0_9px_22px_rgba(128,85,198,0.13)]"
              >
                {customDesign ? "Continue Editing Cover" : "Design Your Own Cover"}
              </button>

              <button
                type="button"
                onClick={addToCart}
                className={`mt-3 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl py-3.5 text-xs font-bold text-white shadow-[0_9px_22px_rgba(36,24,63,0.18)] transition ${addingCover === selectedId
                    ? "animate-add-pop bg-[#6f9d72]"
                    : "bg-[#24183f] hover:-translate-y-0.5 hover:bg-[#382652]"
                  }`}
              >
                {addingCover === selectedId ? <Check size={18} /> : <ShoppingBag size={18} />}
                {addingCover === selectedId ? "Added to Bag!" : "Add to Cart"}
              </button>

            </aside>
          </div>
        </section>
      )}

      {!productExperienceOpen && (
        <>
          {/* Glassmorphic Mood Board Grid */}
          <section
            className="relative bg-[radial-gradient(circle_at_14%_28%,rgba(196,166,245,0.34)_0%,transparent_42%),radial-gradient(circle_at_84%_24%,rgba(247,186,208,0.34)_0%,transparent_44%),radial-gradient(circle_at_52%_68%,rgba(248,214,186,0.32)_0%,transparent_48%),radial-gradient(circle_at_22%_84%,rgba(182,212,184,0.28)_0%,transparent_42%),linear-gradient(180deg,#fcf4f9_0%,#f6eaf6_52%,#f9eff7_100%)] px-4 py-16 sm:px-7 sm:py-24"
            id="journal"
          >
            <div className="mx-auto mb-10 max-w-[650px] text-center sm:mb-14">
              <p className="mb-3 flex items-center justify-center gap-2 text-[11px] font-bold tracking-[1.7px] text-[#8055c6] uppercase">
                The mood board
              </p>
              <h2 className="m-0 mb-3 font-serif text-[clamp(36px,5vw,64px)] leading-[1.03] font-normal tracking-[-0.04em] text-[#24183f]">
                Make it <em className="font-normal text-[#8055c6] italic">yours.</em>
              </h2>
              <p className="text-sm leading-relaxed text-[#70677d] sm:text-[15px]">
                For big dreams, tiny thoughts, and everything in between.
              </p>
            </div>

            <div className="mx-auto grid max-w-[1100px] grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
              {COVERS.map((cover, index) => {
                const liked = wishlist.includes(cover.id);
                return (
                  <article
                    key={cover.id}
                    className={`relative min-h-[275px] overflow-hidden rounded-[19px] border-[1.5px] border-white/75 shadow-[0_14px_32px_rgba(92,62,124,0.09),inset_0_1.5px_1px_rgba(255,255,255,0.88)] backdrop-blur-lg transition duration-300 hover:-translate-y-1.5 hover:border-white hover:shadow-[0_20px_40px_rgba(92,62,124,0.14)] sm:min-h-[360px] ${MOOD_CARD_TINTS[index % MOOD_CARD_TINTS.length]
                      }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleWishlistItem(cover.id)}
                      aria-label={
                        liked
                          ? `Remove ${cover.name} from wishlist`
                          : `Add ${cover.name} to wishlist`
                      }
                      aria-pressed={liked}
                      className={`absolute top-3 right-3 z-10 grid h-9 w-9 cursor-pointer place-items-center rounded-full border border-white/85 bg-white/65 shadow-[0_6px_16px_rgba(72,48,98,0.1)] backdrop-blur-md transition hover:scale-105 hover:bg-white ${liked ? "bg-[#fff1f5] text-[#c85e84]" : "text-[#24183f]"
                        }`}
                    >
                      <Heart
                        size={17}
                        fill={liked ? "currentColor" : "none"}
                        className={liked ? "animate-heart-pop" : ""}
                      />
                    </button>

                    <button
                      type="button"
                      onClick={() => revealProductExperience(cover.id)}
                      className="flex h-full min-h-[275px] w-full cursor-pointer flex-col justify-between border-0 bg-transparent p-4 pt-9 text-left text-inherit sm:min-h-[360px] sm:p-5 sm:pt-10"
                    >
                      <MiniBook
                        id={cover.id}
                        className="mx-auto my-4 h-[104px] w-[90px] -rotate-6 sm:my-5 sm:h-[142px] sm:w-[125px]"
                      />
                      <span className="relative z-10 block">
                        <b className="block font-serif text-base font-normal text-[#24183f] sm:text-[19px]">
                          {cover.name}
                        </b>
                        <small className="mt-1.5 flex items-center gap-1 text-[10px] tracking-[0.8px] text-[#4b3863] uppercase">
                          Explore this cover <ArrowRight size={13} />
                        </small>
                      </span>
                    </button>
                  </article>
                );
              })}
            </div>
          </section>

          <WavySeparator variant="stitch-hill" topColor="#f9eff7" bottomColor="#fcf4f8" />

          {/* Why Choose Cumid Section */}
          <section
            className="mx-auto grid max-w-[1080px] grid-cols-1 items-center gap-9 px-5 py-16 sm:px-7 sm:py-24 lg:grid-cols-[0.8fr_1.2fr] lg:gap-24 lg:py-28"
            id="why"
          >
            <div className="mx-auto max-w-[390px] text-center lg:mx-0 lg:text-left">
              <h2 className="m-0 mb-3 font-serif text-[clamp(36px,5vw,64px)] leading-[1.03] font-normal tracking-[-0.04em] text-[#24183f]">
                Why choose <span className="font-normal text-[#8055c6] italic">cumid?</span>
              </h2>
              <p className="text-sm leading-relaxed text-[#70677d] sm:text-[15px]">
                Because choosing a diary should feel just as special as filling one.
              </p>
            </div>

            <div className="grid">
              {[
                {
                  num: "01",
                  title: "See before you choose.",
                  desc: "Explore realistic details and every angle before committing.",
                },
                {
                  num: "02",
                  title: "Explore different designs.",
                  desc: "Switch between covers instantly and see what speaks to you.",
                },
                {
                  num: "03",
                  title: "Find your personal style.",
                  desc: "Your diary is an extension of you. Choose the one that feels right.",
                },
              ].map((item, idx) => (
                <article
                  key={item.num}
                  className={`grid grid-cols-[40px_1fr] gap-4 border-t border-[#e9dfea] px-1 py-6 sm:grid-cols-[50px_1fr] sm:gap-5 sm:py-7 ${idx === 2 ? "border-b" : ""
                    }`}
                >
                  <span className="font-serif text-lg text-[#8055c6] italic">{item.num}</span>
                  <div>
                    <h3 className="m-0 mb-1.5 font-serif text-xl font-normal text-[#24183f] sm:text-2xl">
                      {item.title}
                    </h3>
                    <p className="m-0 text-xs leading-relaxed text-[#70677d] sm:text-[13px]">
                      {item.desc}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <WavySeparator variant="footer-wave" topColor="#fcf4f8" bottomColor="#f4e6f6" />

          {/* Footer */}
          <footer className="w-full bg-[#f4e6f6]">
            <div className="mx-auto flex max-w-[1180px] flex-wrap items-center justify-between gap-4 px-5 pt-2 pb-9 sm:px-7">
              <a
                href="#"
                className="text-2xl font-bold tracking-[-1.7px] text-[#24183f] sm:text-[27px]"
                onClick={scrollHome}
              >
                cumid<span className="text-[#a77bea]">.</span>
              </a>
              <p className="hidden text-xs text-[#70677d] sm:block">
                Made for thoughts worth keeping.
              </p>
              <div className="flex gap-5 text-xs font-semibold text-[#24183f] sm:gap-6">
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
            </div>
          </footer>
        </>
      )}

      {/* Custom Cover Modal */}
      <DiaryCoverCustomizer
        open={customizerOpen}
        onClose={closeCustomizer}
        onTextureChange={updateCustomTexture}
        onFinish={finishCustomDesign}
      />

      {/* Slide-Out Bag / Wishlist Drawer */}
      {activeDrawer && (
        <>
          <button
            type="button"
            className={`fixed inset-0 z-50 border-0 bg-[#1c132b]/35 backdrop-blur-xs ${drawerClosing ? "animate-fade-out" : "animate-fade-in"
              }`}
            aria-label={`Close ${activeDrawer}`}
            onClick={closeDrawer}
          />
          <aside
            className={`fixed top-0 right-0 bottom-0 z-[51] flex w-full max-w-[430px] flex-col bg-[#fff9f7] p-6 shadow-[-20px_0_60px_rgba(34,21,50,0.16)] sm:p-7 ${drawerClosing ? "animate-slide-out" : "animate-slide-in"
              }`}
            role="dialog"
            aria-modal="true"
            aria-label={activeDrawer === "cart" ? "Shopping bag" : "Wishlist"}
          >
            <div className="flex items-start justify-between border-b border-[#e9dfea] pb-5">
              <div>
                <p className="mb-1 text-[11px] font-bold tracking-[1.7px] text-[#8055c6] uppercase">
                  {activeDrawer === "cart" ? "Your picks" : "Saved for later"}
                </p>
                <h2 className="m-0 font-serif text-3xl font-normal text-[#24183f] sm:text-[34px]">
                  {activeDrawer === "cart" ? "Shopping bag" : "Your wishlist"}{" "}
                  <span className="rounded-full bg-[#a77bea] px-2 py-0.5 align-top font-sans text-xs font-bold text-white">
                    {activeDrawer === "cart" ? cartCount : wishlist.length}
                  </span>
                </h2>
              </div>
              <button
                type="button"
                className="grid h-10 w-10 cursor-pointer place-items-center rounded-full hover:bg-[#f9e5eb]"
                aria-label={`Close ${activeDrawer}`}
                onClick={closeDrawer}
                autoFocus
              >
                <X size={21} />
              </button>
            </div>

            {activeDrawer === "wishlist" ? (
              wishlist.length === 0 ? (
                <div className="flex flex-1 flex-col items-center justify-center text-center">
                  <span className="grid h-14 w-14 place-items-center rounded-full bg-[#f9e5eb] text-[#8055c6]">
                    <Heart size={25} />
                  </span>
                  <h3 className="mt-4 mb-1 font-serif text-2xl font-normal">
                    Save the ones you love
                  </h3>
                  <p className="text-xs text-[#70677d]">
                    Your favourite diary covers will appear here.
                  </p>
                  <button
                    type="button"
                    onClick={closeDrawer}
                    className="mt-4 cursor-pointer border-b border-[#24183f] text-xs font-semibold"
                  >
                    Explore covers
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex-1 overflow-y-auto py-2.5">
                    {wishlist.map((coverId) => {
                      const item = COVERS.find((cover) => cover.id === coverId)!;
                      return (
                        <div
                          className="grid grid-cols-[55px_minmax(0,1fr)_auto] items-center gap-3.5 border-b border-[#e9dfea] py-4"
                          key={item.id}
                        >
                          <MiniBook id={item.id} className="h-[58px] w-[51px]" />
                          <div className="min-w-0">
                            <h3 className="m-0 font-serif text-base font-normal text-[#24183f]">
                              {item.name}
                            </h3>
                            <p className="mt-0.5 mb-1.5 text-[11px] text-[#70677d]">
                              {item.shortName}
                            </p>
                            <b className="text-xs text-[#24183f]">₹{item.price}</b>
                          </div>
                          <div className="flex flex-col items-end gap-2">
                            <button
                              type="button"
                              onClick={() => addCoverToCart(item.id)}
                              className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#24183f] px-2.5 py-2 text-[11px] font-bold text-white hover:bg-[#382652]"
                            >
                              <ShoppingBag size={13} /> Add
                            </button>
                            <button
                              type="button"
                              aria-label={`Remove ${item.name} from wishlist`}
                              onClick={() => toggleWishlistItem(item.id)}
                              className="cursor-pointer p-1 text-[#9b8f9c] hover:text-[#a04d69]"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <button
                    type="button"
                    onClick={closeDrawer}
                    className="mt-3.5 w-full cursor-pointer rounded-xl bg-[#24183f] py-3.5 text-xs font-bold text-white hover:bg-[#382652]"
                  >
                    Continue Shopping
                  </button>
                </>
              )
            ) : cart.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center text-center">
                <span className="grid h-14 w-14 place-items-center rounded-full bg-[#f9e5eb] text-[#8055c6]">
                  <ShoppingBag size={25} />
                </span>
                <h3 className="mt-4 mb-1 font-serif text-2xl font-normal">
                  Your bag is waiting
                </h3>
                <p className="text-xs text-[#70677d]">Add a diary that feels like you.</p>
                <button
                  type="button"
                  onClick={closeDrawer}
                  className="mt-4 cursor-pointer border-b border-[#24183f] text-xs font-semibold"
                >
                  Explore covers
                </button>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto py-2.5">
                  {cart.map((item) => (
                    <div
                      className="grid grid-cols-[55px_1fr_auto] gap-3.5 border-b border-[#e9dfea] py-4"
                      key={item.cartKey}
                    >
                      {item.customDesign ? (
                        <div className="relative h-[58px] w-[51px] shrink-0 drop-shadow-sm">
                          <img
                            src={item.customDesign.texture}
                            alt=""
                            className="block h-full w-full rounded-[3px] object-fill"
                          />
                          <span className="absolute -top-1 right-1 left-1 h-2.5 bg-[repeating-linear-gradient(90deg,transparent_0_3px,#464447_3px_4px,transparent_4px_6px)]" />
                        </div>
                      ) : (
                        <MiniBook id={item.id} className="h-[58px] w-[51px]" />
                      )}
                      <div>
                        <h3 className="m-0 font-serif text-base font-normal text-[#24183f]">
                          {item.name}
                        </h3>
                        <p className="mt-0.5 mb-2 text-[11px] text-[#70677d]">{item.shortName}</p>
                        <div className="inline-flex items-center overflow-hidden rounded-lg border border-[#e9dfea]">
                          <button
                            type="button"
                            aria-label={`Decrease ${item.name} quantity`}
                            onClick={() => updateQuantity(item.cartKey, -1)}
                            className="grid h-6 w-6 cursor-pointer place-items-center bg-white"
                          >
                            <Minus size={13} />
                          </button>
                          <span className="w-6 text-center text-xs">{item.quantity}</span>
                          <button
                            type="button"
                            aria-label={`Increase ${item.name} quantity`}
                            onClick={() => updateQuantity(item.cartKey, 1)}
                            className="grid h-6 w-6 cursor-pointer place-items-center bg-white"
                          >
                            <Plus size={13} />
                          </button>
                        </div>
                      </div>
                      <div className="flex flex-col items-end justify-between text-xs">
                        <b>₹{item.price * item.quantity}</b>
                        <button
                          type="button"
                          aria-label={`Remove ${item.name}`}
                          onClick={() =>
                            setCart((items) =>
                              items.filter((cartItem) => cartItem.cartKey !== item.cartKey),
                            )
                          }
                          className="cursor-pointer p-1 text-[#9b8f9c] hover:text-[#a04d69]"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="border-t border-[#e9dfea] pt-5">
                  <div className="flex justify-between text-base">
                    <span>Subtotal</span>
                    <b>₹{subtotal}</b>
                  </div>
                  <p className="my-1.5 text-[11px] text-[#70677d]">
                    Demo pricing. Taxes and shipping not calculated.
                  </p>
                  <button
                    type="button"
                    onClick={closeDrawer}
                    className="mt-2 w-full cursor-pointer rounded-xl bg-[#24183f] py-3.5 text-xs font-bold text-white hover:bg-[#382652]"
                  >
                    Continue Shopping
                  </button>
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
          <b className="block">{toast.message}</b>
          {toast.detail && (
            <small className="mt-0.5 block text-[11px] text-[#d8cedf]">{toast.detail}</small>
          )}
        </Toast>
      )}
    </main>
  );
}
