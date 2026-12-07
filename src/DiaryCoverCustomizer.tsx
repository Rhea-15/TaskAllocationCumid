import { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Bold,
  Check,
  Copy,
  Download,
  Eraser,
  ImagePlus,
  Italic,
  Layers3,
  MousePointer2,
  PenLine,
  Pencil,
  Redo2,
  RotateCcw,
  Save,
  SlidersHorizontal,
  Trash2,
  Type,
  Undo2,
  X,
} from "lucide-react";

type BaseCover = "lavender" | "blush" | "cream" | "midnight" | "blank";
type CoverSide = "front" | "back";
type EditorTool = "select" | "pen" | "pencil" | "eraser";
type Point = { x: number; y: number };
type StrokeLayer = {
  id: string;
  type: "stroke";
  tool: "pen" | "pencil" | "eraser";
  color: string;
  width: number;
  points: Point[];
};
type TextLayer = {
  id: string;
  type: "text";
  text: string;
  x: number;
  y: number;
  color: string;
  font: string;
  size: number;
  bold: boolean;
  italic: boolean;
  rotation: number;
  scale: number;
};
type StickerKind =
  | "gingham-bow"
  | "chrome-stars"
  | "vinyl"
  | "dark-lily"
  | "halftone-butterfly"
  | "retro-camera"
  | "headphones"
  | "halftone-bow"
  | "saturn";
type StickerLayer = {
  id: string;
  type: "sticker";
  sticker: StickerKind;
  x: number;
  y: number;
  color: string;
  rotation: number;
  scale: number;
};
type DesignLayer = StrokeLayer | TextLayer | StickerLayer;
type CoverImage = {
  src: string;
  fit: "cover" | "contain";
  scale: number;
  x: number;
  y: number;
  rotation: number;
};
type DesignSnapshot = { base: BaseCover; layers: DesignLayer[]; image: CoverImage | null };

export type CustomDesignPayload = {
  texture: string;
  frontTexture: string;
  backTexture: string;
  serialized: string;
  baseCoverId: "floral" | "ribbon" | "midnight" | "heart";
  savedAt: number;
};

type Props = {
  open: boolean;
  onClose: () => void;
  onTextureChange: (
    texture: string,
    baseCoverId: CustomDesignPayload["baseCoverId"],
    side: CoverSide,
  ) => void;
  onFinish: (payload: CustomDesignPayload) => void;
};

const bases: Array<{
  id: BaseCover;
  label: string;
  color: string;
  coverId: CustomDesignPayload["baseCoverId"];
}> = [
  { id: "lavender", label: "Lavender floral", color: "#a98ad5", coverId: "floral" },
  { id: "blush", label: "Blush pink", color: "#f1b7c9", coverId: "heart" },
  { id: "cream", label: "Cream minimalist", color: "#fff5e8", coverId: "ribbon" },
  { id: "midnight", label: "Midnight celestial", color: "#1d1827", coverId: "midnight" },
  { id: "blank", label: "Plain blank", color: "#fffaf3", coverId: "floral" },
];

const palette = ["#9b72d2", "#e58baa", "#4b2f59", "#26232a", "#5c87c8", "#64936c"];

const CUSTOM_STICKER_SVGS: Partial<Record<StickerKind, string>> = {
  "gingham-bow": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
    <defs>
      <pattern id="gingham" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(-18)">
        <rect width="12" height="12" fill="#ffffff"/>
        <rect width="6" height="6" fill="#141414"/>
        <rect x="6" y="0" width="6" height="6" fill="#888888"/>
        <rect x="0" y="6" width="6" height="6" fill="#888888"/>
      </pattern>
    </defs>
    <g stroke="#111111" stroke-width="2" stroke-linejoin="round">
      <path d="M56 46 L26 92 L41 102 L61 52 Z" fill="url(#gingham)"/>
      <path d="M64 46 L94 98 L78 106 L59 52 Z" fill="url(#gingham)"/>
      <path d="M56 44 C36 22 18 26 20 43 C22 54 44 50 56 47 Z" fill="url(#gingham)"/>
      <path d="M64 44 C82 18 100 22 98 40 C96 52 75 49 64 47 Z" fill="url(#gingham)"/>
      <rect x="53" y="39" width="14" height="14" rx="4" fill="url(#gingham)"/>
    </g>
  </svg>`,

  "chrome-stars": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
    <defs>
      <radialGradient id="chrome-grad" cx="35%" cy="28%" r="72%">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="28%" stop-color="#e3e7ed"/>
        <stop offset="56%" stop-color="#686f7a"/>
        <stop offset="80%" stop-color="#23272e"/>
        <stop offset="100%" stop-color="#cfd5de"/>
      </radialGradient>
    </defs>
    <g stroke="#2a2e36" stroke-width="1.4" stroke-linejoin="round">
      <path d="M56 10 C61 10 64 25 68 27 C72 29 88 24 90 29 C92 34 78 44 78 49 C78 54 90 65 86 69 C82 73 67 64 62 66 C57 68 53 84 48 83 C43 82 45 66 41 63 C37 60 21 65 19 60 C17 55 31 46 32 41 C33 36 22 23 26 19 C30 15 44 25 49 23 C53 21 51 10 56 10 Z" fill="url(#chrome-grad)"/>
      <path d="M84 62 C88 62 90 73 93 74 C96 76 107 72 109 76 C110 80 100 87 100 91 C100 95 109 103 106 106 C103 109 92 102 88 104 C85 105 82 117 78 116 C74 115 76 104 73 101 C70 99 58 103 56 99 C55 95 65 89 66 85 C67 81 59 72 62 69 C65 66 75 73 79 72 C82 70 80 62 84 62 Z" fill="url(#chrome-grad)"/>
      <path d="M28 66 C31 66 32 74 34 75 C36 76 44 74 45 76 C46 79 39 84 39 87 C39 90 45 95 43 97 C41 99 33 94 31 95 C28 96 26 105 24 104 C21 103 22 95 20 93 C18 92 10 94 9 92 C8 89 15 84 16 82 C16 79 10 73 12 71 C14 69 22 74 24 73 C26 72 25 66 28 66 Z" fill="url(#chrome-grad)"/>
    </g>
    <path d="M44 27 Q54 34 64 26" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" opacity="0.85"/>
    <path d="M75 75 Q83 80 90 74" fill="none" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" opacity="0.85"/>
  </svg>`,

  vinyl: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
    <circle cx="60" cy="60" r="56" fill="#ffffff"/>
    <circle cx="60" cy="60" r="50" fill="#121212"/>
    <path d="M22 48 A40 40 0 0 1 54 21 L56 32 A29 29 0 0 0 32 52 Z" fill="#ffffff" opacity="0.9"/>
    <path d="M28 52 A34 34 0 0 1 52 27" fill="none" stroke="#121212" stroke-width="2" stroke-dasharray="3 2"/>
    <path d="M98 68 A40 40 0 0 1 64 99 L62 88 A29 29 0 0 0 88 65 Z" fill="#ffffff" opacity="0.9"/>
    <path d="M92 66 A34 34 0 0 1 66 93" fill="none" stroke="#121212" stroke-width="2" stroke-dasharray="4 2"/>
    <circle cx="60" cy="60" r="39" fill="none" stroke="#363636" stroke-width="0.9"/>
    <circle cx="60" cy="60" r="31" fill="none" stroke="#363636" stroke-width="0.9"/>
    <circle cx="60" cy="60" r="21" fill="#121212"/>
    <circle cx="60" cy="60" r="16" fill="#ffffff"/>
    <circle cx="60" cy="60" r="2.6" fill="#121212"/>
  </svg>`,

  "dark-lily": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
    <defs>
      <linearGradient id="lily-petal" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#191722"/>
        <stop offset="55%" stop-color="#48415c"/>
        <stop offset="100%" stop-color="#8b82a6"/>
      </linearGradient>
    </defs>
    <g stroke="#ffffff" stroke-width="7" stroke-linejoin="round" fill="#ffffff">
      <path d="M68 42 C72 18 96 16 104 34 C90 42 78 46 68 42 Z"/>
      <path d="M52 54 C30 34 12 48 16 68 C32 68 44 62 52 54 Z"/>
      <path d="M56 62 C36 74 34 98 52 104 C62 90 62 74 56 62 Z"/>
      <path d="M64 60 C82 76 102 70 100 52 C86 48 72 52 64 60 Z"/>
      <path d="M60 56 C48 34 62 14 78 22 C76 38 68 48 60 56 Z"/>
    </g>
    <g stroke="#1b1824" stroke-width="1.2" stroke-linejoin="round">
      <path d="M68 42 C72 18 96 16 104 34 C90 42 78 46 68 42 Z" fill="url(#lily-petal)"/>
      <path d="M52 54 C30 34 12 48 16 68 C32 68 44 62 52 54 Z" fill="url(#lily-petal)"/>
      <path d="M56 62 C36 74 34 98 52 104 C62 90 62 74 56 62 Z" fill="url(#lily-petal)"/>
      <path d="M64 60 C82 76 102 70 100 52 C86 48 72 52 64 60 Z" fill="url(#lily-petal)"/>
      <path d="M60 56 C48 34 62 14 78 22 C76 38 68 48 60 56 Z" fill="url(#lily-petal)"/>
    </g>
    <path d="M58 56 L46 42 M60 55 L56 38 M63 57 L74 44" stroke="#cfc8e0" stroke-width="1.2"/>
    <circle cx="46" cy="42" r="1.8" fill="#181520"/>
    <circle cx="56" cy="38" r="1.8" fill="#181520"/>
    <circle cx="74" cy="44" r="1.8" fill="#181520"/>
    <circle cx="48" cy="84" r="2.6" fill="#dce4f2" stroke="#221e2e" stroke-width="0.8"/>
    <circle cx="84" cy="34" r="2.2" fill="#dce4f2" stroke="#221e2e" stroke-width="0.8"/>
  </svg>`,

  "halftone-butterfly": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
    <defs>
      <pattern id="bf-dots" width="4" height="4" patternUnits="userSpaceOnUse">
        <circle cx="2" cy="2" r="1.35" fill="#141414"/>
      </pattern>
    </defs>
    <g stroke="#ffffff" stroke-width="8" stroke-linejoin="round" fill="#ffffff">
      <path d="M58 54 C42 24 14 20 16 44 C18 60 38 64 56 62 Z"/>
      <path d="M62 54 C78 24 106 20 104 44 C102 60 82 64 64 62 Z"/>
      <path d="M57 63 C38 64 22 80 30 94 C38 104 54 90 58 72 Z"/>
      <path d="M63 63 C82 64 98 80 90 94 C82 104 66 90 62 72 Z"/>
    </g>
    <g stroke="#141414" stroke-width="1.5" stroke-linejoin="round">
      <path d="M58 54 C42 24 14 20 16 44 C18 60 38 64 56 62 Z" fill="url(#bf-dots)"/>
      <path d="M62 54 C78 24 106 20 104 44 C102 60 82 64 64 62 Z" fill="url(#bf-dots)"/>
      <path d="M57 63 C38 64 22 80 30 94 C38 104 54 90 58 72 Z" fill="url(#bf-dots)"/>
      <path d="M63 63 C82 64 98 80 90 94 C82 104 66 90 62 72 Z" fill="url(#bf-dots)"/>
    </g>
    <ellipse cx="34" cy="42" rx="7" ry="4" transform="rotate(-24 34 42)" fill="#ffffff" opacity="0.78"/>
    <ellipse cx="86" cy="42" rx="7" ry="4" transform="rotate(24 86 42)" fill="#ffffff" opacity="0.78"/>
    <ellipse cx="42" cy="80" rx="5" ry="3.5" fill="#ffffff" opacity="0.72"/>
    <ellipse cx="78" cy="80" rx="5" ry="3.5" fill="#ffffff" opacity="0.72"/>
    <rect x="58" y="44" width="4" height="34" rx="2" fill="#141414"/>
    <path d="M59 44 Q50 30 44 28 M61 44 Q70 30 76 28" fill="none" stroke="#141414" stroke-width="1.4" stroke-linecap="round"/>
  </svg>`,

  "retro-camera": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
    <defs>
      <pattern id="cam-dots" width="4" height="4" patternUnits="userSpaceOnUse">
        <circle cx="2" cy="2" r="1.3" fill="#161616"/>
      </pattern>
    </defs>
    <g transform="rotate(6 60 60)">
      <rect x="14" y="34" width="92" height="58" rx="9" fill="#ffffff" stroke="#ffffff" stroke-width="7"/>
      <path d="M44 34 L50 23 L70 23 L76 34 Z" fill="#ffffff" stroke="#ffffff" stroke-width="7" stroke-linejoin="round"/>
      <rect x="16" y="36" width="88" height="54" rx="7" fill="#f4f4f4" stroke="#161616" stroke-width="1.8"/>
      <path d="M45 36 L51 25 L69 25 L75 36 Z" fill="#ececec" stroke="#161616" stroke-width="1.8"/>
      <rect x="16" y="48" width="88" height="42" rx="5" fill="url(#cam-dots)"/>
      <rect x="24" y="30" width="12" height="6" rx="2" fill="#161616"/>
      <rect x="54" y="29" width="12" height="6" rx="1.5" fill="#161616"/>
      <circle cx="60" cy="64" r="22" fill="#ffffff" stroke="#161616" stroke-width="2.2"/>
      <circle cx="60" cy="64" r="17" fill="#161616"/>
      <circle cx="60" cy="64" r="11" fill="#2b2b2b" stroke="#dcdcdc" stroke-width="1.2"/>
      <circle cx="55" cy="59" r="3" fill="#ffffff" opacity="0.75"/>
      <g fill="#ff4fa3" stroke="#ffffff" stroke-width="1.4">
        <rect x="28" y="61" width="11" height="4.5" rx="2.2" transform="rotate(-8 28 61)"/>
        <rect x="31" y="70" width="10" height="4.5" rx="2.2" transform="rotate(-38 31 70)"/>
        <rect x="38" y="75" width="9" height="4.5" rx="2.2" transform="rotate(-72 38 75)"/>
        <rect x="75" y="40" width="10" height="4.5" rx="2.2" transform="rotate(-78 75 40)"/>
        <rect x="81" y="45" width="11" height="4.5" rx="2.2" transform="rotate(-38 81 45)"/>
        <rect x="84" y="53" width="11" height="4.5" rx="2.2" transform="rotate(-6 84 53)"/>
      </g>
    </g>
  </svg>`,

  headphones: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
    <defs>
      <pattern id="hp-dots" width="4" height="4" patternUnits="userSpaceOnUse">
        <circle cx="2" cy="2" r="1.4" fill="#141414"/>
      </pattern>
    </defs>
    <g transform="rotate(14 60 60)">
      <path d="M30 66 V50 C30 28 90 28 90 50 V66" fill="none" stroke="#f7efe9" stroke-width="18" stroke-linecap="round"/>
      <ellipse cx="36" cy="76" rx="16" ry="20" fill="#f7efe9"/>
      <ellipse cx="84" cy="76" rx="16" ry="20" fill="#f7efe9"/>
      <path d="M32 66 V50 C32 30 88 30 88 50 V66" fill="none" stroke="url(#hp-dots)" stroke-width="10" stroke-linecap="round"/>
      <path d="M32 66 V50 C32 30 88 30 88 50 V66" fill="none" stroke="#141414" stroke-width="1.6" stroke-linecap="round"/>
      <ellipse cx="37" cy="76" rx="12" ry="16" fill="url(#hp-dots)" stroke="#141414" stroke-width="1.6"/>
      <ellipse cx="83" cy="76" rx="12" ry="16" fill="url(#hp-dots)" stroke="#141414" stroke-width="1.6"/>
      <path d="M44 54 L48 44 L51 52 L55 40 L58 49 L62 38" fill="none" stroke="#d92638" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M72 40 L74 46 L71 50 L74 56 L72 61" fill="none" stroke="#d92638" stroke-width="1.8" stroke-linecap="round"/>
      <polygon points="31,64 33,69 38,69 34,72 35,77 31,74 27,77 28,72 24,69 29,69" fill="#d92638"/>
      <polygon points="35,80 36.5,84 41,84 37.5,86.5 38.5,90.5 35,88 31.5,90.5 32.5,86.5 29,84 33.5,84" fill="#d92638"/>
      <polygon points="78,76 80,81 85,81 81,84 82.5,89 78,86 73.5,89 75,84 71,81 76,81" fill="#d92638"/>
    </g>
  </svg>`,

  "halftone-bow": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
    <defs>
      <pattern id="bow-dots" width="4" height="4" patternUnits="userSpaceOnUse">
        <rect width="4" height="4" fill="#121212"/>
        <circle cx="2" cy="2" r="1.15" fill="#ffffff"/>
      </pattern>
    </defs>
    <g stroke="#ffffff" stroke-width="8" stroke-linejoin="round" fill="#ffffff">
      <path d="M55 48 L22 96 L38 104 L59 54 Z"/>
      <path d="M65 48 L98 96 L82 104 L61 54 Z"/>
      <path d="M56 46 C34 22 14 26 16 44 C18 56 42 52 56 48 Z"/>
      <path d="M64 46 C86 22 106 26 104 44 C102 56 78 52 64 48 Z"/>
    </g>
    <g stroke="#121212" stroke-width="1.6" stroke-linejoin="round">
      <path d="M55 48 L22 96 L38 104 L59 54 Z" fill="url(#bow-dots)"/>
      <path d="M65 48 L98 96 L82 104 L61 54 Z" fill="url(#bow-dots)"/>
      <path d="M56 46 C34 22 14 26 16 44 C18 56 42 52 56 48 Z" fill="url(#bow-dots)"/>
      <path d="M64 46 C86 22 106 26 104 44 C102 56 78 52 64 48 Z" fill="url(#bow-dots)"/>
      <rect x="53" y="40" width="14" height="14" rx="4" fill="#121212"/>
    </g>
  </svg>`,

  saturn: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
    <defs>
      <pattern id="saturn-hatch" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
        <rect width="4" height="4" fill="#ffffff"/>
        <line x1="0" y1="0" x2="0" y2="4" stroke="#141414" stroke-width="2.1"/>
      </pattern>
    </defs>
    <g transform="rotate(-24 60 60)">
      <ellipse cx="60" cy="60" rx="52" ry="15" fill="none" stroke="#ffffff" stroke-width="12"/>
      <circle cx="60" cy="60" r="29" fill="#ffffff"/>
      <path d="M12 60 A48 13 0 0 1 108 60" fill="none" stroke="#141414" stroke-width="5"/>
      <circle cx="60" cy="60" r="26" fill="url(#saturn-hatch)" stroke="#141414" stroke-width="1.8"/>
      <path d="M35 64 A26 26 0 0 0 85 64 C76 74 44 74 35 64 Z" fill="#141414"/>
      <path d="M12 60 A48 13 0 0 0 108 60" fill="none" stroke="#141414" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M16 60 A44 10 0 0 0 104 60" fill="none" stroke="#ffffff" stroke-width="1.4" stroke-dasharray="3 2"/>
    </g>
  </svg>`,
};

const stickerKinds: Array<{ id: StickerKind; label: string }> = [
  { id: "gingham-bow", label: "Gingham Bow" },
  { id: "chrome-stars", label: "Chrome Stars" },
  { id: "vinyl", label: "Vinyl" },
  { id: "dark-lily", label: "Dark Lily" },
  { id: "halftone-butterfly", label: "Butterfly" },
  { id: "retro-camera", label: "Camera" },
  { id: "headphones", label: "Headphones" },
  { id: "halftone-bow", label: "Satin Bow" },
  { id: "saturn", label: "Saturn" },
];

const stickerDataUrl = (kind: StickerKind) => {
  const svg = CUSTOM_STICKER_SVGS[kind];
  return svg ? `data:image/svg+xml;utf8,${encodeURIComponent(svg)}` : "";
};

const stickerDisplayName = (kind: StickerKind) =>
  stickerKinds.find((item) => item.id === kind)?.label ?? kind;

const newId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

function baseCoverId(base: BaseCover) {
  return bases.find((item) => item.id === base)!.coverId;
}

export default function DiaryCoverCustomizer({ open, onClose, onTextureChange, onFinish }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const layersRef = useRef<DesignLayer[]>([]);
  const imageRef = useRef<CoverImage | null>(null);
  const imageCacheRef = useRef(new Map<string, HTMLImageElement>());
  const sideSnapshotsRef = useRef<Record<CoverSide, DesignSnapshot>>({
    front: { base: "lavender", layers: [], image: null },
    back: { base: "lavender", layers: [], image: null },
  });
  const draftRef = useRef<StrokeLayer | null>(null);
  const dragRef = useRef<{
    id: string;
    start: Point;
    original: DesignLayer;
    snapshot: DesignSnapshot;
  } | null>(null);

  const [base, setBase] = useState<BaseCover>("lavender");
  const [layers, setLayers] = useState<DesignLayer[]>([]);
  const [coverImage, setCoverImage] = useState<CoverImage | null>(null);
  const [side, setSide] = useState<CoverSide>("front");
  const [tool, setTool] = useState<EditorTool>("select");
  const [color, setColor] = useState("#4b2f59");
  const [brushSize, setBrushSize] = useState(4);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [history, setHistory] = useState<DesignSnapshot[]>([]);
  const [future, setFuture] = useState<DesignSnapshot[]>([]);
  const [textDraft, setTextDraft] = useState("");
  const [font, setFont] = useState('"DM Serif Display", serif');
  const [fontSize, setFontSize] = useState(34);
  const [textBold, setTextBold] = useState(false);
  const [textItalic, setTextItalic] = useState(false);
  const [saved, setSaved] = useState(false);
  const [mobileTab, setMobileTab] = useState<"edit" | "layers">("edit");

  const selected = layers.find((layer) => layer.id === selectedId);
  const activeText = selected?.type === "text" ? selected : null;

  useEffect(() => {
    Object.keys(CUSTOM_STICKER_SVGS).forEach((key) => {
      const uri = stickerDataUrl(key as StickerKind);
      if (uri && !imageCacheRef.current.has(uri)) {
        const img = new Image();
        img.src = uri;
        imageCacheRef.current.set(uri, img);
      }
    });
  }, []);

  const snapshot = (): DesignSnapshot => ({
    base,
    layers: structuredClone(layersRef.current),
    image: imageRef.current ? { ...imageRef.current } : null,
  });

  const pushHistory = (previous = snapshot()) => {
    setHistory((items) => [...items.slice(-39), previous]);
    setFuture([]);
  };

  const updateLayers = (next: DesignLayer[]) => {
    layersRef.current = next;
    setLayers(next);
  };

  const updateImage = (next: CoverImage | null) => {
    imageRef.current = next;
    setCoverImage(next);
  };

  const commitLayers = (next: DesignLayer[]) => {
    pushHistory();
    updateLayers(next);
  };

  const drawBase = (
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    sourceBase = base,
  ) => {
    if (sourceBase === "midnight") {
      const gradient = ctx.createRadialGradient(
        width * 0.5,
        height * 0.35,
        10,
        width * 0.5,
        height * 0.4,
        height,
      );
      gradient.addColorStop(0, "#3b304f");
      gradient.addColorStop(1, "#17131f");
      ctx.fillStyle = gradient;
    } else if (sourceBase === "lavender") {
      const gradient = ctx.createLinearGradient(0, 0, width, height);
      gradient.addColorStop(0, "#b49add");
      gradient.addColorStop(1, "#9171bc");
      ctx.fillStyle = gradient;
    } else if (sourceBase === "blush") {
      ctx.fillStyle = "#f2bdcd";
    } else if (sourceBase === "cream") {
      ctx.fillStyle = "#fff3e3";
    } else {
      ctx.fillStyle = "#fffaf3";
    }
    ctx.fillRect(0, 0, width, height);

    ctx.save();
    if (sourceBase === "lavender") {
      ctx.globalAlpha = 0.5;
      for (let index = 0; index < 7; index += 1) {
        const x = width * (0.12 + (index % 4) * 0.25);
        const y = height * (0.68 + (index % 3) * 0.1);
        ctx.strokeStyle = "#42634c";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x, height);
        ctx.lineTo(x, y);
        ctx.stroke();
        ctx.fillStyle = "#fff8ef";
        for (let petal = 0; petal < 5; petal += 1) {
          const angle = (Math.PI * 2 * petal) / 5;
          ctx.beginPath();
          ctx.arc(x + Math.cos(angle) * 9, y + Math.sin(angle) * 9, 7, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = "#edbd61";
        ctx.beginPath();
        ctx.arc(x, y, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (sourceBase === "blush") {
      ctx.fillStyle = "rgba(255,255,255,.45)";
      ctx.font = `${Math.max(25, width * 0.08)}px serif`;
      for (let y = 45; y < height; y += 95) {
        for (let x = 30; x < width; x += 100) ctx.fillText("⋈", x + (y % 2) * 20, y);
      }
    }
    if (sourceBase === "cream") {
      ctx.strokeStyle = "rgba(128,85,198,.13)";
      ctx.lineWidth = 1;
      ctx.strokeRect(width * 0.08, height * 0.08, width * 0.84, height * 0.84);
    }
    if (sourceBase === "midnight") {
      ctx.fillStyle = "#e9d591";
      for (let index = 0; index < 24; index += 1) {
        const x = (((index * 83) % 97) / 100) * width;
        const y = (((index * 47) % 89) / 100) * height;
        ctx.beginPath();
        ctx.arc(x, y, index % 4 === 0 ? 2 : 1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.font = `${width * 0.15}px serif`;
      ctx.fillText("☾", width * 0.12, height * 0.24);
    }
    ctx.restore();

    ctx.fillStyle = "rgba(75,47,89,.025)";
    for (let y = 9; y < height; y += 23) {
      for (let x = 11; x < width; x += 29) ctx.fillRect(x, y, 1, 1);
    }
  };

  const drawCoverImage = (
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    sourceImage: CoverImage | null,
  ) => {
    if (!sourceImage) return;
    const cached = imageCacheRef.current.get(sourceImage.src);
    if (!cached) {
      const image = new Image();
      imageCacheRef.current.set(sourceImage.src, image);
      image.onload = () => {
        window.requestAnimationFrame(publishTexture);
      };
      image.src = sourceImage.src;
      return;
    }
    if (!cached.complete || !cached.naturalWidth || !cached.naturalHeight) return;

    const fitScale =
      sourceImage.fit === "cover"
        ? Math.max(width / cached.naturalWidth, height / cached.naturalHeight)
        : Math.min(width / cached.naturalWidth, height / cached.naturalHeight);
    const drawWidth = cached.naturalWidth * fitScale * sourceImage.scale;
    const drawHeight = cached.naturalHeight * fitScale * sourceImage.scale;
    ctx.save();
    ctx.translate(sourceImage.x * width, sourceImage.y * height);
    ctx.rotate((sourceImage.rotation * Math.PI) / 180);
    ctx.drawImage(cached, -drawWidth / 2, -drawHeight / 2, drawWidth, drawHeight);
    ctx.restore();
  };

  const drawSticker = (
    ctx: CanvasRenderingContext2D,
    sticker: StickerLayer,
    width: number,
    height: number,
  ) => {
    const customUri = stickerDataUrl(sticker.sticker);
    if (!customUri) return;

    const drawSize = Math.min(width, height) * 0.25 * sticker.scale;
    let cached = imageCacheRef.current.get(customUri);
    if (!cached) {
      cached = new Image();
      imageCacheRef.current.set(customUri, cached);
      cached.onload = () => {
        window.requestAnimationFrame(publishTexture);
      };
      cached.src = customUri;
      return;
    }
    if (!cached.complete) return;

    ctx.save();
    ctx.translate(sticker.x * width, sticker.y * height);
    ctx.rotate((sticker.rotation * Math.PI) / 180);
    ctx.drawImage(cached, -drawSize / 2, -drawSize / 2, drawSize, drawSize);
    ctx.restore();
  };

  const renderCanvas = (
    sourceLayers = layersRef.current,
    draft = draftRef.current,
    includeSelection = true,
    capture = false,
    sourceBase = base,
    sourceImage = imageRef.current,
  ) => {
    const canvas = canvasRef.current;
    if (!canvas) return "";
    const ctx = canvas.getContext("2d");
    if (!ctx) return "";
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return "";
    const ratio = window.devicePixelRatio || 1;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, rect.width, rect.height);
    drawBase(ctx, rect.width, rect.height, sourceBase);
    drawCoverImage(ctx, rect.width, rect.height, sourceImage);

    const drawStroke = (layer: StrokeLayer) => {
      if (!layer.points.length) return;
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.strokeStyle =
        layer.tool === "eraser" ? bases.find((item) => item.id === sourceBase)!.color : layer.color;
      ctx.lineWidth = layer.tool === "eraser" ? layer.width * 2.8 : layer.width;
      ctx.globalAlpha = layer.tool === "pencil" ? 0.55 : 1;
      ctx.beginPath();
      layer.points.forEach((point, index) => {
        const x = point.x * rect.width;
        const y = point.y * rect.height;
        if (index === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      if (layer.points.length === 1) {
        const point = layer.points[0];
        ctx.lineTo(point.x * rect.width + 0.1, point.y * rect.height + 0.1);
      }
      ctx.stroke();
      ctx.restore();
    };

    sourceLayers.forEach((layer) => {
      if (layer.type === "stroke") drawStroke(layer);
      if (layer.type === "sticker") drawSticker(ctx, layer, rect.width, rect.height);
      if (layer.type === "text") {
        ctx.save();
        ctx.translate(layer.x * rect.width, layer.y * rect.height);
        ctx.rotate((layer.rotation * Math.PI) / 180);
        ctx.scale(layer.scale, layer.scale);
        ctx.fillStyle = layer.color;
        ctx.font = `${layer.italic ? "italic " : ""}${layer.bold ? "700 " : "400 "}${layer.size}px ${layer.font}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(layer.text, 0, 0, rect.width * 0.8);
        ctx.restore();
      }

      if (includeSelection && layer.id === selectedId && layer.type !== "stroke") {
        const x = layer.x * rect.width;
        const y = layer.y * rect.height;
        const size =
          layer.type === "text"
            ? Math.max(80, Math.min(260, layer.text.length * layer.size * 0.52)) * layer.scale
            : Math.min(rect.width, rect.height) * 0.25 * layer.scale;
        const halfH = layer.type === "sticker" ? size * 0.5 : size * 0.32;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate((layer.rotation * Math.PI) / 180);
        ctx.strokeStyle = "#7d52bb";
        ctx.lineWidth = 1.5;
        ctx.setLineDash([5, 4]);
        ctx.strokeRect(-size / 2 - 8, -halfH - 8, size + 16, halfH * 2 + 16);
        ctx.restore();
      }
    });
    if (draft) drawStroke(draft);
    return capture ? canvas.toDataURL("image/png") : "";
  };

  const publishTexture = () => {
    const nextTexture = renderCanvas(layersRef.current, null, false, true);
    if (!nextTexture) return;
    onTextureChange(nextTexture, baseCoverId(base), side);
    renderCanvas();
  };

  useEffect(() => {
    layersRef.current = layers;
    renderCanvas(layers);
    const frame = window.requestAnimationFrame(publishTexture);
    return () => window.cancelAnimationFrame(frame);
  }, [layers, base, coverImage, side, selectedId]);

  useEffect(() => {
    if (!open) return;
    const canvas = canvasRef.current;
    const wrapper = wrapRef.current;
    if (!canvas || !wrapper) return;
    const resize = () => {
      const rect = wrapper.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const ratio = window.devicePixelRatio || 1;
      canvas.width = Math.max(1, Math.round(rect.width * ratio));
      canvas.height = Math.max(1, Math.round(rect.height * ratio));
      publishTexture();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(wrapper);
    resize();
    return () => observer.disconnect();
  }, [open, mobileTab]);

  const switchBase = (nextBase: BaseCover) => {
    pushHistory();
    setBase(nextBase);
  };

  const switchSide = (nextSide: CoverSide) => {
    if (nextSide === side) return;
    sideSnapshotsRef.current[side] = snapshot();
    const next = sideSnapshotsRef.current[nextSide];
    setSide(nextSide);
    setBase(next.base);
    updateLayers(structuredClone(next.layers));
    updateImage(next.image ? { ...next.image } : null);
    setHistory([]);
    setFuture([]);
    setSelectedId(null);
    setTool("select");
  };

  const uploadCoverImage = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      window.alert("Please choose an image file.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") return;
      const image = new Image();
      image.onload = () => {
        pushHistory();
        imageCacheRef.current.set(reader.result as string, image);
        updateImage({
          src: reader.result as string,
          fit: "cover",
          scale: 1,
          x: 0.5,
          y: 0.5,
          rotation: 0,
        });
      };
      image.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  const mutateCoverImage = (updates: Partial<CoverImage>) => {
    if (!imageRef.current) return;
    pushHistory();
    updateImage({ ...imageRef.current, ...updates });
  };

  const removeCoverImage = () => {
    if (!imageRef.current) return;
    pushHistory();
    updateImage(null);
  };

  const canvasPoint = (event: React.PointerEvent<HTMLCanvasElement>): Point => {
    const rect = event.currentTarget.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)),
      y: Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height)),
    };
  };

  const hitLayer = (point: Point) => {
    for (let index = layersRef.current.length - 1; index >= 0; index -= 1) {
      const layer = layersRef.current[index];
      if (layer.type === "stroke") {
        if (layer.points.some((item) => Math.hypot(item.x - point.x, item.y - point.y) < 0.035))
          return layer;
      } else {
        const reach = layer.type === "text" ? 0.24 * layer.scale : 0.14 * layer.scale;
        if (Math.abs(layer.x - point.x) < reach && Math.abs(layer.y - point.y) < reach)
          return layer;
      }
    }
    return null;
  };

  const pointerDown = (event: React.PointerEvent<HTMLCanvasElement>) => {
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    const point = canvasPoint(event);
    if (tool === "select") {
      const hit = hitLayer(point);
      setSelectedId(hit?.id ?? null);
      if (hit?.type === "text") {
        setColor(hit.color);
        setFont(hit.font);
        setFontSize(hit.size);
        setTextBold(hit.bold);
        setTextItalic(hit.italic);
      } else if (hit?.type === "sticker") {
        setColor(hit.color);
      }
      if (hit) {
        dragRef.current = {
          id: hit.id,
          start: point,
          original: structuredClone(hit),
          snapshot: snapshot(),
        };
      }
      return;
    }
    draftRef.current = {
      id: newId(),
      type: "stroke",
      tool,
      color,
      width: brushSize,
      points: [point],
    };
    renderCanvas();
  };

  const pointerMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!draftRef.current && !dragRef.current) return;
    event.preventDefault();
    const point = canvasPoint(event);
    if (draftRef.current) {
      draftRef.current.points.push(point);
      renderCanvas();
      return;
    }
    const dragging = dragRef.current!;
    const deltaX = point.x - dragging.start.x;
    const deltaY = point.y - dragging.start.y;
    const next = layersRef.current.map((layer) => {
      if (layer.id !== dragging.id) return layer;
      if (layer.type === "stroke" && dragging.original.type === "stroke") {
        return {
          ...layer,
          points: dragging.original.points.map((item) => ({
            x: Math.max(0, Math.min(1, item.x + deltaX)),
            y: Math.max(0, Math.min(1, item.y + deltaY)),
          })),
        };
      }
      if (layer.type !== "stroke" && dragging.original.type !== "stroke") {
        return {
          ...layer,
          x: Math.max(0.05, Math.min(0.95, dragging.original.x + deltaX)),
          y: Math.max(0.05, Math.min(0.95, dragging.original.y + deltaY)),
        };
      }
      return layer;
    });
    updateLayers(next);
  };

  const pointerUp = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (draftRef.current) {
      const layer = draftRef.current;
      draftRef.current = null;
      commitLayers([...layersRef.current, layer]);
      setSelectedId(layer.id);
    }
    if (dragRef.current) {
      const completedDrag = dragRef.current;
      setHistory((items) => [...items.slice(-39), completedDrag.snapshot]);
      setFuture([]);
      dragRef.current = null;
    }
    if (event.currentTarget.hasPointerCapture(event.pointerId))
      event.currentTarget.releasePointerCapture(event.pointerId);
  };

  const addText = () => {
    const value = textDraft.trim();
    if (!value) return;
    const layer: TextLayer = {
      id: newId(),
      type: "text",
      text: value,
      x: 0.5,
      y: 0.28,
      color,
      font,
      size: fontSize,
      bold: textBold,
      italic: textItalic,
      rotation: 0,
      scale: 1,
    };
    commitLayers([...layersRef.current, layer]);
    setSelectedId(layer.id);
    setTextDraft("");
    setTool("select");
  };

  const addSticker = (sticker: StickerKind) => {
    const layer: StickerLayer = {
      id: newId(),
      type: "sticker",
      sticker,
      x: 0.5,
      y: 0.5,
      color,
      rotation: 0,
      scale: 1,
    };
    commitLayers([...layersRef.current, layer]);
    setSelectedId(layer.id);
    setTool("select");
  };

  const mutateSelected = (updates: Partial<TextLayer> | Partial<StickerLayer>) => {
    if (!selectedId) return;
    commitLayers(
      layersRef.current.map((layer) =>
        layer.id === selectedId ? ({ ...layer, ...updates } as DesignLayer) : layer,
      ),
    );
  };

  const chooseColor = (nextColor: string) => {
    setColor(nextColor);
    if (selected?.type === "text" || selected?.type === "sticker") {
      mutateSelected({ color: nextColor });
    }
  };

  const chooseFont = (nextFont: string) => {
    setFont(nextFont);
    if (selected?.type === "text") mutateSelected({ font: nextFont });
  };

  const chooseFontSize = (nextSize: number) => {
    setFontSize(nextSize);
    if (selected?.type === "text") mutateSelected({ size: nextSize });
  };

  const toggleBold = () => {
    const next = activeText ? !activeText.bold : !textBold;
    setTextBold(next);
    if (activeText) mutateSelected({ bold: next });
  };

  const toggleItalic = () => {
    const next = activeText ? !activeText.italic : !textItalic;
    setTextItalic(next);
    if (activeText) mutateSelected({ italic: next });
  };

  const selectLayer = (layer: DesignLayer) => {
    setSelectedId(layer.id);
    setTool("select");
    if (layer.type === "text") {
      setColor(layer.color);
      setFont(layer.font);
      setFontSize(layer.size);
      setTextBold(layer.bold);
      setTextItalic(layer.italic);
    } else if (layer.type === "sticker") {
      setColor(layer.color);
    }
  };

  const deleteSelected = () => {
    if (!selectedId) return;
    commitLayers(layersRef.current.filter((layer) => layer.id !== selectedId));
    setSelectedId(null);
  };

  const duplicateSelected = () => {
    if (!selected || selected.type === "stroke") return;
    const copy = {
      ...structuredClone(selected),
      id: newId(),
      x: selected.x + 0.04,
      y: selected.y + 0.04,
    };
    commitLayers([...layersRef.current, copy]);
    setSelectedId(copy.id);
  };

  const moveLayer = (direction: "up" | "down") => {
    const index = layersRef.current.findIndex((layer) => layer.id === selectedId);
    const destination = direction === "up" ? index + 1 : index - 1;
    if (index < 0 || destination < 0 || destination >= layersRef.current.length) return;
    const next = [...layersRef.current];
    [next[index], next[destination]] = [next[destination], next[index]];
    commitLayers(next);
  };

  const undo = () => {
    if (!history.length) return;
    const previous = history[history.length - 1];
    setFuture((items) => [snapshot(), ...items].slice(0, 40));
    setHistory((items) => items.slice(0, -1));
    setBase(previous.base);
    updateLayers(previous.layers);
    updateImage(previous.image ?? null);
    setSelectedId(null);
  };

  const redo = () => {
    if (!future.length) return;
    const next = future[0];
    setHistory((items) => [...items.slice(-39), snapshot()]);
    setFuture((items) => items.slice(1));
    setBase(next.base);
    updateLayers(next.layers);
    updateImage(next.image ?? null);
    setSelectedId(null);
  };

  const clearArtwork = () => {
    if (!layersRef.current.length) return;
    if (window.confirm("Clear every drawing, text layer, and sticker from this cover?")) {
      commitLayers([]);
      setSelectedId(null);
    }
  };

  const resetDesign = () => {
    if (
      (layersRef.current.length || imageRef.current) &&
      !window.confirm(`Reset the ${side} cover and start again?`)
    )
      return;
    setBase("lavender");
    updateLayers([]);
    updateImage(null);
    setHistory([]);
    setFuture([]);
    setSelectedId(null);
  };

  const saveLocally = () => {
    const designs = { ...sideSnapshotsRef.current, [side]: snapshot() };
    sideSnapshotsRef.current = designs;
    try {
      localStorage.setItem("cumid-custom-cover", JSON.stringify(designs));
      setSaved(true);
      window.setTimeout(() => setSaved(false), 1800);
    } catch {
      window.alert("This design is too large to save in the browser. Try a smaller photo.");
    }
  };

  const loadSaved = () => {
    const stored = localStorage.getItem("cumid-custom-cover");
    if (!stored) return;
    try {
      const savedDesign = JSON.parse(stored) as DesignSnapshot | Record<CoverSide, DesignSnapshot>;
      const designs =
        "front" in savedDesign
          ? savedDesign
          : {
              front: savedDesign,
              back: { base: "lavender" as BaseCover, layers: [], image: null },
            };
      const design = designs[side];
      pushHistory();
      sideSnapshotsRef.current = designs;
      setBase(design.base);
      updateLayers(design.layers);
      updateImage(design.image ?? null);
      setSelectedId(null);
    } catch {
      localStorage.removeItem("cumid-custom-cover");
    }
  };

  const download = () => {
    const cleanTexture = renderCanvas(layersRef.current, null, false, true);
    renderCanvas();
    const link = document.createElement("a");
    link.download = "my-cumid-cover.png";
    link.href = cleanTexture;
    link.click();
  };

  const finish = () => {
    const designs = { ...sideSnapshotsRef.current, [side]: snapshot() };
    sideSnapshotsRef.current = designs;
    const frontTexture = renderCanvas(
      designs.front.layers,
      null,
      false,
      true,
      designs.front.base,
      designs.front.image,
    );
    const backTexture = renderCanvas(
      designs.back.layers,
      null,
      false,
      true,
      designs.back.base,
      designs.back.image,
    );
    renderCanvas();
    onFinish({
      texture: frontTexture,
      frontTexture,
      backTexture,
      serialized: JSON.stringify(designs),
      baseCoverId: baseCoverId(designs.front.base),
      savedAt: Date.now(),
    });
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-60 flex items-center justify-center bg-[#1b122a]/55 p-0 backdrop-blur-sm sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Design your own diary cover"
    >
      <div className="animate-customizer-in grid h-full w-full max-w-[1360px] grid-rows-[auto_auto_1fr_auto] overflow-hidden bg-[#fff9f7] shadow-[0_28px_80px_rgba(24,14,40,0.34)] sm:h-[92vh] sm:rounded-3xl sm:border sm:border-white/75 lg:grid-rows-[auto_1fr_auto]">
        {/* Header */}
        <header className="flex items-center justify-between border-b border-[#e9dee9] bg-[#fff9f7] px-4 py-3 sm:px-6 sm:py-3.5">
          <div>
            <p className="mb-0.5 text-[10px] font-bold tracking-[1.4px] text-[#8055c6] uppercase">
              Cover Studio
            </p>
            <h2 className="m-0 font-serif text-xl font-normal text-[#24183f] sm:text-2xl">
              Design Your Own Diary
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadSaved}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-[#e3d8e4] bg-[#fff9f7] px-3 text-xs font-bold text-[#24183f] transition hover:bg-[#faf5fc]"
            >
              <Save size={15} />
              <span className="hidden sm:inline">Load saved</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close customizer"
              className="grid h-9 w-9 cursor-pointer place-items-center rounded-full border border-[#e9dee9] bg-[#fff9f7] text-[#24183f] transition hover:bg-[#f9e5eb]"
            >
              <X size={20} />
            </button>
          </div>
        </header>

        {/* Mobile Edit / Layers Switcher */}
        <div className="grid grid-cols-2 gap-1.5 border-b border-[#e9dee9] bg-[#fff9f7] p-2 lg:hidden">
          <button
            type="button"
            onClick={() => setMobileTab("edit")}
            className={`flex min-h-[36px] cursor-pointer items-center justify-center gap-1.5 rounded-lg text-xs font-bold transition ${
              mobileTab === "edit"
                ? "bg-[#eee3f7] text-[#8055c6]"
                : "text-[#7e7283] hover:bg-[#faf5fc]"
            }`}
          >
            <SlidersHorizontal size={14} /> Canvas &amp; Tools
          </button>
          <button
            type="button"
            onClick={() => setMobileTab("layers")}
            className={`flex min-h-[36px] cursor-pointer items-center justify-center gap-1.5 rounded-lg text-xs font-bold transition ${
              mobileTab === "layers"
                ? "bg-[#eee3f7] text-[#8055c6]"
                : "text-[#7e7283] hover:bg-[#faf5fc]"
            }`}
          >
            <Layers3 size={14} /> Layers ({layers.length})
          </button>
        </div>

        {/* Main 3-Column Studio Grid */}
        <div className="flex min-h-0 flex-col overflow-y-auto bg-[#f6eff7] lg:grid lg:grid-cols-[265px_minmax(0,1fr)_285px] lg:overflow-hidden">
          {/* Left Tools Sidebar */}
          <aside
            className={`order-2 shrink-0 border-t border-[#e9dee9] bg-[#fffdfc] px-4 pt-2 pb-6 lg:order-1 lg:min-h-0 lg:overflow-y-auto lg:border-t-0 lg:border-r lg:border-[#eadfea] ${
              mobileTab === "layers" ? "hidden lg:block" : "block"
            }`}
          >
            <section className="border-b border-[#eee5ee] py-3.5">
              <h3 className="mb-2.5 text-[11px] font-bold tracking-[1px] text-[#74697a] uppercase">
                Editing side
              </h3>
              <div
                className="grid grid-cols-2 gap-1 rounded-xl border border-[#e4d8e5] bg-[#f7f1f8] p-1"
                role="group"
                aria-label="Choose cover side"
              >
                <button
                  type="button"
                  onClick={() => switchSide("front")}
                  className={`min-h-[34px] cursor-pointer rounded-lg text-xs font-bold transition ${
                    side === "front"
                      ? "bg-[#fff9f7] text-[#8055c6] shadow-sm"
                      : "text-[#74697a] hover:text-[#24183f]"
                  }`}
                >
                  Front cover
                </button>
                <button
                  type="button"
                  onClick={() => switchSide("back")}
                  className={`min-h-[34px] cursor-pointer rounded-lg text-xs font-bold transition ${
                    side === "back"
                      ? "bg-[#fff9f7] text-[#8055c6] shadow-sm"
                      : "text-[#74697a] hover:text-[#24183f]"
                  }`}
                >
                  Back cover
                </button>
              </div>
            </section>

            <section className="border-b border-[#eee5ee] py-3.5">
              <h3 className="mb-2.5 text-[11px] font-bold tracking-[1px] text-[#74697a] uppercase">
                Base cover
              </h3>
              <div className="grid grid-cols-2 gap-1.5 lg:grid-cols-1">
                {bases.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => switchBase(item.id)}
                    className={`grid min-h-[38px] w-full cursor-pointer grid-cols-[22px_1fr_15px] items-center gap-2 rounded-lg border px-2.5 py-1.5 text-left text-xs transition ${
                      base === item.id
                        ? "border-[#dbc8ed] bg-[#f6effb] font-bold text-[#8055c6]"
                        : "border-transparent hover:bg-[#f6effb]/70"
                    }`}
                  >
                    <i
                      className="h-5 w-5 rounded-md border border-[#4b2f59]/15"
                      style={{ background: item.color }}
                    />
                    <span className="truncate">{item.label}</span>
                    {base === item.id && <Check size={13} />}
                  </button>
                ))}
              </div>
            </section>

            <section className="border-b border-[#eee5ee] py-3.5">
              <h3 className="mb-2.5 text-[11px] font-bold tracking-[1px] text-[#74697a] uppercase">
                Cover photo
              </h3>
              <label className="flex min-h-[42px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#b99ad5] bg-[#faf5fc] px-3 text-xs font-bold text-[#8055c6] transition hover:border-[#8055c6] hover:bg-[#f4eafa]">
                <ImagePlus size={16} />
                <span>{coverImage ? "Replace image" : "Upload from device"}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={uploadCoverImage}
                  className="sr-only"
                />
              </label>
              {coverImage && (
                <div className="mt-2.5 grid gap-2.5">
                  <div className="grid grid-cols-2 gap-1 rounded-xl border border-[#e4d8e5] bg-[#f7f1f8] p-1">
                    <button
                      type="button"
                      onClick={() => mutateCoverImage({ fit: "cover" })}
                      className={`min-h-[32px] cursor-pointer rounded-lg text-xs font-bold ${
                        coverImage.fit === "cover"
                          ? "bg-[#fff9f7] text-[#8055c6] shadow-sm"
                          : "text-[#74697a]"
                      }`}
                    >
                      Fill cover
                    </button>
                    <button
                      type="button"
                      onClick={() => mutateCoverImage({ fit: "contain" })}
                      className={`min-h-[32px] cursor-pointer rounded-lg text-xs font-bold ${
                        coverImage.fit === "contain"
                          ? "bg-[#fff9f7] text-[#8055c6] shadow-sm"
                          : "text-[#74697a]"
                      }`}
                    >
                      Fit image
                    </button>
                  </div>
                  <label className="grid grid-cols-[1fr_auto] gap-1 text-[11px] font-semibold text-[#776d7c]">
                    Zoom <output>{Math.round(coverImage.scale * 100)}%</output>
                    <input
                      type="range"
                      min="0.5"
                      max="2.5"
                      step="0.01"
                      value={coverImage.scale}
                      onChange={(e) => mutateCoverImage({ scale: Number(e.target.value) })}
                      className="col-span-2 w-full"
                    />
                  </label>
                  <label className="grid grid-cols-[1fr_auto] gap-1 text-[11px] font-semibold text-[#776d7c]">
                    Move left / right
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.01"
                      value={coverImage.x}
                      onChange={(e) => mutateCoverImage({ x: Number(e.target.value) })}
                      className="col-span-2 w-full"
                    />
                  </label>
                  <label className="grid grid-cols-[1fr_auto] gap-1 text-[11px] font-semibold text-[#776d7c]">
                    Move up / down
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.01"
                      value={coverImage.y}
                      onChange={(e) => mutateCoverImage({ y: Number(e.target.value) })}
                      className="col-span-2 w-full"
                    />
                  </label>
                  <label className="grid grid-cols-[1fr_auto] gap-1 text-[11px] font-semibold text-[#776d7c]">
                    Rotate <output>{coverImage.rotation}°</output>
                    <input
                      type="range"
                      min="-180"
                      max="180"
                      value={coverImage.rotation}
                      onChange={(e) => mutateCoverImage({ rotation: Number(e.target.value) })}
                      className="col-span-2 w-full"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={removeCoverImage}
                    className="flex min-h-[34px] cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#ead8df] bg-[#fff9f7] text-xs font-bold text-[#a04d69] hover:bg-[#fff5f8]"
                  >
                    <Trash2 size={13} /> Remove image
                  </button>
                </div>
              )}
            </section>

            <section className="border-b border-[#eee5ee] py-3.5">
              <h3 className="mb-2.5 text-[11px] font-bold tracking-[1px] text-[#74697a] uppercase">
                Draw
              </h3>
              <div className="grid grid-cols-4 gap-1.5">
                {(
                  [
                    ["select", MousePointer2, "Select"],
                    ["pen", PenLine, "Pen"],
                    ["pencil", Pencil, "Pencil"],
                    ["eraser", Eraser, "Eraser"],
                  ] as const
                ).map(([id, Icon, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setTool(id)}
                    aria-label={`${label} tool`}
                    className={`flex min-h-[52px] cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border text-[11px] font-semibold transition ${
                      tool === id
                        ? "border-[#b998db] bg-[#efe4f8] text-[#8055c6]"
                        : "border-[#e8dde8] bg-[#fff9f7] text-[#756a7a] hover:bg-[#faf5fc]"
                    }`}
                  >
                    <Icon size={16} />
                    <span>{label}</span>
                  </button>
                ))}
              </div>

              <div className="my-3 flex flex-wrap items-center gap-2">
                {palette.map((ink) => (
                  <button
                    key={ink}
                    type="button"
                    onClick={() => chooseColor(ink)}
                    aria-label={`Use ${ink}`}
                    style={{ background: ink }}
                    className={`h-6 w-6 cursor-pointer rounded-full border-2 border-white shadow-[0_0_0_1px_#d9cfda] transition ${
                      color === ink ? "scale-110 ring-2 ring-[#8055c6]" : ""
                    }`}
                  />
                ))}
                <label
                  className="relative h-6 w-6 cursor-pointer overflow-hidden rounded-full border-2 border-white shadow-[0_0_0_1px_#d9cfda]"
                  style={{
                    background: "conic-gradient(#e58baa, #9b72d2, #5c87c8, #64936c, #e58baa)",
                  }}
                >
                  <input
                    type="color"
                    value={color}
                    onChange={(e) => chooseColor(e.target.value)}
                    className="sr-only"
                  />
                  <i className="absolute inset-1.5 rounded-full" style={{ background: color }} />
                </label>
              </div>

              <label className="grid grid-cols-[1fr_auto] gap-1.5 text-[11px] font-semibold text-[#776d7c]">
                Brush size <output>{brushSize}px</output>
                <input
                  type="range"
                  min="1"
                  max="24"
                  value={brushSize}
                  onChange={(e) => setBrushSize(Number(e.target.value))}
                  className="col-span-2 w-full"
                />
              </label>
            </section>

            <section className="border-b border-[#eee5ee] py-3.5">
              <h3 className="mb-2.5 text-[11px] font-bold tracking-[1px] text-[#74697a] uppercase">
                Add text
              </h3>
              <input
                value={textDraft}
                onChange={(e) => setTextDraft(e.target.value)}
                placeholder="Name, quote or message"
                maxLength={55}
                className="w-full rounded-lg border border-[#e3d7e4] bg-[#fff9f7] px-2.5 py-2 text-xs text-[#24183f]"
              />
              <div className="my-2 grid grid-cols-[1fr_50px_32px_32px] gap-1">
                <select
                  value={activeText?.font ?? font}
                  onChange={(e) => chooseFont(e.target.value)}
                  aria-label="Font family"
                  className="h-8 min-w-0 rounded-lg border border-[#e4d9e5] bg-[#fff9f7] px-1.5 text-xs"
                >
                  <option value={'"DM Serif Display", serif'}>Elegant serif</option>
                  <option value={'"Caveat", cursive'}>Handwritten</option>
                  <option value={'"DM Sans", sans-serif'}>Modern sans</option>
                </select>
                <input
                  type="number"
                  min="14"
                  max="72"
                  value={activeText?.size ?? fontSize}
                  onChange={(e) => chooseFontSize(Number(e.target.value))}
                  aria-label="Font size"
                  className="h-8 min-w-0 rounded-lg border border-[#e4d9e5] bg-[#fff9f7] px-1.5 text-center text-xs"
                />
                <button
                  type="button"
                  onClick={toggleBold}
                  aria-label="Bold"
                  className={`grid h-8 cursor-pointer place-items-center rounded-lg border border-[#e4d9e5] ${
                    (activeText?.bold ?? textBold)
                      ? "bg-[#eee2f8] text-[#8055c6]"
                      : "bg-[#fff9f7] text-[#24183f]"
                  }`}
                >
                  <Bold size={15} />
                </button>
                <button
                  type="button"
                  onClick={toggleItalic}
                  aria-label="Italic"
                  className={`grid h-8 cursor-pointer place-items-center rounded-lg border border-[#e4d9e5] ${
                    (activeText?.italic ?? textItalic)
                      ? "bg-[#eee2f8] text-[#8055c6]"
                      : "bg-[#fff9f7] text-[#24183f]"
                  }`}
                >
                  <Italic size={15} />
                </button>
              </div>
              <button
                type="button"
                onClick={addText}
                disabled={!textDraft.trim()}
                className="flex min-h-[36px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#24183f] text-xs font-bold text-white transition hover:bg-[#382652] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Type size={14} /> Add text
              </button>
            </section>

            <section className="py-3.5">
              <h3 className="mb-2.5 text-[11px] font-bold tracking-[1px] text-[#74697a] uppercase">
                Stickers
              </h3>
              <div className="grid grid-cols-5 gap-1.5 sm:grid-cols-3">
                {stickerKinds.map((sticker) => (
                  <button
                    key={sticker.id}
                    type="button"
                    onClick={() => addSticker(sticker.id)}
                    aria-label={`Add ${sticker.label} sticker`}
                    title={sticker.label}
                    className="flex min-h-[58px] cursor-pointer items-center justify-center rounded-xl border border-[#dac8ec] bg-gradient-to-br from-[#f3ebfa] to-[#e7daf4] p-1.5 transition hover:-translate-y-0.5 hover:border-[#9e74d4] hover:shadow-md"
                  >
                    <img
                      src={stickerDataUrl(sticker.id)}
                      alt=""
                      className="h-10 w-10 object-contain drop-shadow-sm"
                    />
                  </button>
                ))}
              </div>
            </section>
          </aside>

          {/* Center Interactive Cover Canvas */}
          <main
            className={`order-1 flex shrink-0 min-w-0 flex-col items-center px-4 pt-3 pb-6 lg:order-2 lg:min-h-0 lg:overflow-auto lg:px-6 ${
              mobileTab === "layers" ? "hidden lg:flex" : "flex"
            }`}
          >
            <div className="flex min-h-[38px] w-full items-center justify-between text-xs text-[#837787]">
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={undo}
                  disabled={!history.length}
                  aria-label="Undo"
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#e2d6e4] bg-[#fff9f7] disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <Undo2 size={16} />
                </button>
                <button
                  type="button"
                  onClick={redo}
                  disabled={!future.length}
                  aria-label="Redo"
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#e2d6e4] bg-[#fff9f7] disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <Redo2 size={16} />
                </button>
              </div>
              <span className="hidden text-[11px] font-medium text-[#7c6d88] sm:inline">
                Editing {side} cover
              </span>
              <button
                type="button"
                onClick={clearArtwork}
                disabled={!layers.length}
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-[#e2d6e4] bg-[#fff9f7] px-2.5 text-xs font-semibold text-[#24183f] disabled:cursor-not-allowed disabled:opacity-30"
              >
                <Trash2 size={14} /> Clear
              </button>
            </div>

            <div className="my-4 flex w-full max-w-[440px] items-center justify-center pt-2 lg:my-auto lg:max-w-[460px] lg:flex-1">
              <div className="relative aspect-[330/375] w-full max-w-[270px] sm:max-w-[350px] lg:max-w-[410px]">
                <div
                  className="pointer-events-none absolute -top-2 right-[5%] left-[5%] z-10 flex h-7 justify-between"
                  aria-hidden="true"
                >
                  {Array.from({ length: 12 }).map((_, index) => (
                    <i
                      key={index}
                      className="h-6 w-2 rounded-full border-2 border-[#474548] border-l-[#777477] shadow-sm"
                    />
                  ))}
                </div>
                <div
                  ref={wrapRef}
                  className="relative h-full w-full overflow-hidden rounded-md bg-[#fffaf3] shadow-[18px_24px_32px_rgba(52,31,64,0.18)]"
                >
                  <canvas
                    ref={canvasRef}
                    aria-label="Interactive diary front cover design canvas"
                    onPointerDown={pointerDown}
                    onPointerMove={pointerMove}
                    onPointerUp={pointerUp}
                    onPointerCancel={pointerUp}
                    className="block h-full w-full cursor-crosshair touch-none select-none"
                  />
                </div>
              </div>
            </div>
          </main>

          {/* Right Layers Panel */}
          <aside
            className={`order-3 shrink-0 border-[#eadfea] bg-[#fffdfc] p-4 lg:min-h-0 lg:overflow-y-auto lg:border-l ${
              mobileTab === "edit" ? "hidden lg:block" : "block"
            }`}
          >
            <section className="rounded-2xl border border-[#e8dde9] bg-[#fff9f7] p-3.5">
              <div className="flex items-center justify-between">
                <h3 className="flex items-center gap-1.5 text-[11px] font-bold tracking-[1px] text-[#74697a] uppercase">
                  <Layers3 size={15} /> Layers
                </h3>
                <span className="grid h-5 min-w-5 place-items-center rounded-full bg-[#f0e5f8] px-1.5 text-[11px] font-bold text-[#8055c6]">
                  {layers.length}
                </span>
              </div>
              {layers.length === 0 ? (
                <p className="mt-3 text-xs leading-relaxed text-[#948997]">
                  Draw, add text, or choose a sticker to begin.
                </p>
              ) : (
                <div className="mt-2.5 grid max-h-[150px] gap-1.5 overflow-y-auto">
                  {[...layers].reverse().map((layer) => (
                    <button
                      key={layer.id}
                      type="button"
                      onClick={() => selectLayer(layer)}
                      className={`flex w-full cursor-pointer items-center justify-between rounded-lg border px-2.5 py-2 text-left text-xs transition ${
                        selectedId === layer.id
                          ? "border-[#cfb4e8] bg-[#f2e8f9] font-semibold"
                          : "border-transparent bg-[#faf7fa] hover:bg-[#f5eff8]"
                      }`}
                    >
                      <span className="truncate pr-2">
                        {layer.type === "text"
                          ? layer.text
                          : layer.type === "sticker"
                            ? stickerDisplayName(layer.sticker)
                            : `${layer.tool} stroke`}
                      </span>
                      <small className="text-[10px] tracking-wider text-[#978c99] uppercase">
                        {layer.type}
                      </small>
                    </button>
                  ))}
                </div>
              )}

              {selected && (
                <div className="mt-3 grid gap-2.5 border-t border-[#eee5ef] pt-3">
                  {selected.type !== "stroke" && (
                    <>
                      <label className="grid grid-cols-[46px_1fr] items-center text-[11px] text-[#776c7c]">
                        Size
                        <input
                          type="range"
                          min="0.45"
                          max="2.3"
                          step="0.05"
                          value={selected.scale}
                          onChange={(e) => mutateSelected({ scale: Number(e.target.value) })}
                        />
                      </label>
                      <label className="grid grid-cols-[46px_1fr] items-center text-[11px] text-[#776c7c]">
                        Rotate
                        <input
                          type="range"
                          min="-180"
                          max="180"
                          value={selected.rotation}
                          onChange={(e) => mutateSelected({ rotation: Number(e.target.value) })}
                        />
                      </label>
                    </>
                  )}
                  {selected.type === "text" && (
                    <input
                      value={selected.text}
                      onChange={(e) => mutateSelected({ text: e.target.value })}
                      aria-label="Edit selected text"
                      className="w-full rounded-lg border border-[#e3d7e4] bg-[#fff9f7] px-2.5 py-1.5 text-xs"
                    />
                  )}
                  <div className="grid grid-cols-4 gap-1.5">
                    <button
                      type="button"
                      onClick={() => moveLayer("up")}
                      aria-label="Bring forward"
                      className="grid h-8 cursor-pointer place-items-center rounded-lg border border-[#e5dae6] bg-[#fff9f7] hover:bg-[#faf5fc]"
                    >
                      <ArrowUp size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveLayer("down")}
                      aria-label="Send backward"
                      className="grid h-8 cursor-pointer place-items-center rounded-lg border border-[#e5dae6] bg-[#fff9f7] hover:bg-[#faf5fc]"
                    >
                      <ArrowDown size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={duplicateSelected}
                      disabled={selected.type === "stroke"}
                      aria-label="Duplicate"
                      className="grid h-8 cursor-pointer place-items-center rounded-lg border border-[#e5dae6] bg-[#fff9f7] hover:bg-[#faf5fc] disabled:cursor-not-allowed disabled:opacity-35"
                    >
                      <Copy size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={deleteSelected}
                      aria-label="Delete selected"
                      className="grid h-8 cursor-pointer place-items-center rounded-lg border border-[#e5dae6] bg-[#fff9f7] text-[#a04d69] hover:bg-[#fff5f8]"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              )}
            </section>
          </aside>
        </div>

        {/* Footer Actions */}
        <footer className="flex min-h-[62px] items-center justify-between border-t border-[#e9dee9] bg-[#fff9f7] px-3 py-2.5 sm:px-5">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={resetDesign}
              className="hidden min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl border border-[#e3d8e4] bg-[#fff9f7] px-3 text-xs font-bold text-[#24183f] hover:bg-[#faf5fc] md:inline-flex"
            >
              <RotateCcw size={15} /> Reset design
            </button>
            <button
              type="button"
              onClick={saveLocally}
              aria-label="Save locally"
              className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl border border-[#e3d8e4] bg-[#fff9f7] px-3 text-xs font-bold text-[#24183f] hover:bg-[#faf5fc]"
            >
              <Save size={15} />
              <span className="hidden sm:inline">{saved ? "Saved" : "Save locally"}</span>
            </button>
            <button
              type="button"
              onClick={download}
              aria-label="Download PNG"
              className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl border border-[#e3d8e4] bg-[#fff9f7] px-3 text-xs font-bold text-[#24183f] hover:bg-[#faf5fc]"
            >
              <Download size={15} />
              <span className="hidden sm:inline">Download PNG</span>
            </button>
          </div>
          <button
            type="button"
            onClick={finish}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl bg-[#24183f] px-4 text-xs font-bold text-white shadow-[0_8px_20px_rgba(36,24,63,0.18)] transition hover:bg-[#382652] sm:px-5"
          >
            <Check size={16} /> Finish Design
          </button>
        </footer>
      </div>
    </div>
  );
}
