import { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Bold,
  Check,
  Copy,
  Download,
  Eraser,
  Italic,
  ImagePlus,
  Layers3,
  MousePointer2,
  PenLine,
  Pencil,
  Redo2,
  RotateCcw,
  Save,
  Sparkles,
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
  | "heart"
  | "star"
  | "flower"
  | "bow"
  | "butterfly"
  | "cloud"
  | "sparkle"
  | "smile"
  | "doodle";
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
const stickerKinds: Array<{ id: StickerKind; label: string; mark: string }> = [
  { id: "heart", label: "Heart", mark: "♡" },
  { id: "star", label: "Star", mark: "★" },
  { id: "flower", label: "Flower", mark: "✿" },
  { id: "bow", label: "Bow", mark: "⋈" },
  { id: "butterfly", label: "Butterfly", mark: "∞" },
  { id: "cloud", label: "Cloud", mark: "☁" },
  { id: "sparkle", label: "Sparkle", mark: "✦" },
  { id: "smile", label: "Smiley", mark: "◡" },
  { id: "doodle", label: "Doodle", mark: "〰" },
];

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
  const [previewRotation, setPreviewRotation] = useState(-18);
  const [texture, setTexture] = useState("");
  const [textures, setTextures] = useState<Record<CoverSide, string>>({ front: "", back: "" });
  const [saved, setSaved] = useState(false);
  const [mobileView, setMobileView] = useState<"edit" | "preview">("edit");

  const selected = layers.find((layer) => layer.id === selectedId);
  const activeText = selected?.type === "text" ? selected : null;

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
    if (!cached.complete) return;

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
    const size = Math.min(width, height) * 0.1 * sticker.scale;
    ctx.save();
    ctx.translate(sticker.x * width, sticker.y * height);
    ctx.rotate((sticker.rotation * Math.PI) / 180);
    ctx.strokeStyle = sticker.color;
    ctx.fillStyle = sticker.color;
    ctx.lineWidth = Math.max(2, size * 0.06);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    if (sticker.sticker === "heart") {
      ctx.beginPath();
      ctx.moveTo(0, size * 0.35);
      ctx.bezierCurveTo(-size * 0.75, -size * 0.1, -size * 0.45, -size * 0.75, 0, -size * 0.35);
      ctx.bezierCurveTo(size * 0.45, -size * 0.75, size * 0.75, -size * 0.1, 0, size * 0.35);
      ctx.fill();
    } else if (sticker.sticker === "star" || sticker.sticker === "sparkle") {
      const points = sticker.sticker === "star" ? 5 : 4;
      ctx.beginPath();
      for (let index = 0; index < points * 2; index += 1) {
        const radius = index % 2 === 0 ? size * 0.55 : size * 0.2;
        const angle = -Math.PI / 2 + (Math.PI * index) / points;
        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * radius;
        if (index === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
    } else if (sticker.sticker === "flower") {
      for (let petal = 0; petal < 6; petal += 1) {
        const angle = (Math.PI * 2 * petal) / 6;
        ctx.beginPath();
        ctx.ellipse(
          Math.cos(angle) * size * 0.28,
          Math.sin(angle) * size * 0.28,
          size * 0.2,
          size * 0.32,
          angle,
          0,
          Math.PI * 2,
        );
        ctx.fill();
      }
      ctx.fillStyle = "#f2bd68";
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.16, 0, Math.PI * 2);
      ctx.fill();
    } else if (sticker.sticker === "bow") {
      ctx.beginPath();
      ctx.ellipse(-size * 0.28, 0, size * 0.35, size * 0.22, -0.25, 0, Math.PI * 2);
      ctx.ellipse(size * 0.28, 0, size * 0.35, size * 0.22, 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(-size * 0.12, -size * 0.12, size * 0.24, size * 0.24);
    } else if (sticker.sticker === "butterfly") {
      ctx.beginPath();
      ctx.ellipse(-size * 0.25, -size * 0.08, size * 0.28, size * 0.4, -0.35, 0, Math.PI * 2);
      ctx.ellipse(size * 0.25, -size * 0.08, size * 0.28, size * 0.4, 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(-size * 0.04, -size * 0.35, size * 0.08, size * 0.7);
    } else if (sticker.sticker === "cloud") {
      ctx.beginPath();
      ctx.arc(-size * 0.28, 0, size * 0.28, Math.PI, 0);
      ctx.arc(0, -size * 0.17, size * 0.36, Math.PI, 0);
      ctx.arc(size * 0.32, 0, size * 0.26, Math.PI, 0);
      ctx.lineTo(-size * 0.55, size * 0.2);
      ctx.closePath();
      ctx.fill();
    } else if (sticker.sticker === "smile") {
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, size * 0.02, size * 0.25, 0.15, Math.PI - 0.15);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-size * 0.17, -size * 0.13, size * 0.04, 0, Math.PI * 2);
      ctx.arc(size * 0.17, -size * 0.13, size * 0.04, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.moveTo(-size * 0.55, 0);
      ctx.bezierCurveTo(-size * 0.3, -size * 0.45, -size * 0.08, size * 0.45, size * 0.15, 0);
      ctx.bezierCurveTo(size * 0.34, -size * 0.4, size * 0.5, size * 0.2, size * 0.6, -size * 0.1);
      ctx.stroke();
    }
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
            : Math.min(rect.width, rect.height) * 0.13 * layer.scale;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate((layer.rotation * Math.PI) / 180);
        ctx.strokeStyle = "#7d52bb";
        ctx.lineWidth = 1.5;
        ctx.setLineDash([5, 4]);
        ctx.strokeRect(-size / 2 - 8, -size * 0.32 - 8, size + 16, size * 0.64 + 16);
        ctx.restore();
      }
    });
    if (draft) drawStroke(draft);
    return capture ? canvas.toDataURL("image/png") : "";
  };

  const publishTexture = () => {
    const nextTexture = renderCanvas(layersRef.current, null, false, true);
    if (!nextTexture) return;
    setTexture(nextTexture);
    setTextures((current) => ({ ...current, [side]: nextTexture }));
    onTextureChange(nextTexture, baseCoverId(base), side);
    renderCanvas();
  };

  useEffect(() => {
    layersRef.current = layers;
    renderCanvas(layers);
    const frame = window.requestAnimationFrame(publishTexture);
    return () => window.cancelAnimationFrame(frame);
  }, [layers, base, coverImage, side]);

  useEffect(() => {
    if (!open) return;
    const canvas = canvasRef.current;
    const wrapper = wrapRef.current;
    if (!canvas || !wrapper) return;
    const resize = () => {
      const rect = wrapper.getBoundingClientRect();
      const ratio = window.devicePixelRatio || 1;
      canvas.width = Math.max(1, Math.round(rect.width * ratio));
      canvas.height = Math.max(1, Math.round(rect.height * ratio));
      publishTexture();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(wrapper);
    resize();
    return () => observer.disconnect();
  }, [open]);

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
    setPreviewRotation(nextSide === "back" ? 162 : -18);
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
        const reach = layer.type === "text" ? 0.24 * layer.scale : 0.1 * layer.scale;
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

  const mutateSelected = (updates: Partial<TextLayer & StickerLayer>) => {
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
    const payload: CustomDesignPayload = {
      texture: frontTexture,
      frontTexture,
      backTexture,
      serialized: JSON.stringify(designs),
      baseCoverId: baseCoverId(designs.front.base),
      savedAt: Date.now(),
    };
    onFinish(payload);
  };

  if (!open) return null;

  return (
    <div
      className="customizer-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Design your own diary cover"
    >
      <div className="customizer-shell">
        <header className="customizer-header">
          <div>
            <p>
              <Sparkles size={13} /> Cover Studio
            </p>
            <h2>Design Your Own Diary</h2>
          </div>
          <div className="customizer-header-actions">
            <button onClick={loadSaved}>
              <Save size={15} /> Load saved
            </button>
            <button className="customizer-close" onClick={onClose} aria-label="Close customizer">
              <X size={20} />
            </button>
          </div>
        </header>

        <div className="customizer-mobile-tabs">
          <button
            className={mobileView === "edit" ? "active" : ""}
            onClick={() => setMobileView("edit")}
          >
            2D Editor
          </button>
          <button
            className={mobileView === "preview" ? "active" : ""}
            onClick={() => setMobileView("preview")}
          >
            3D Preview
          </button>
        </div>

        <div className={`customizer-grid mobile-${mobileView}`}>
          <aside className="customizer-tools">
            <section>
              <h3>Editing side</h3>
              <div className="cover-side-switch" role="group" aria-label="Choose cover side">
                <button
                  className={side === "front" ? "active" : ""}
                  onClick={() => switchSide("front")}
                >
                  Front cover
                </button>
                <button
                  className={side === "back" ? "active" : ""}
                  onClick={() => switchSide("back")}
                >
                  Back cover
                </button>
              </div>
            </section>

            <section>
              <h3>Base cover</h3>
              <div className="base-options">
                {bases.map((item) => (
                  <button
                    key={item.id}
                    className={base === item.id ? "active" : ""}
                    onClick={() => switchBase(item.id)}
                  >
                    <i style={{ background: item.color }} />
                    <span>{item.label}</span>
                    {base === item.id && <Check size={13} />}
                  </button>
                ))}
              </div>
            </section>

            <section>
              <h3>Cover photo</h3>
              <label className="cover-image-upload">
                <ImagePlus size={16} />
                <span>{coverImage ? "Replace image" : "Upload from device"}</span>
                <input type="file" accept="image/*" onChange={uploadCoverImage} />
              </label>
              {coverImage && (
                <div className="cover-image-controls">
                  <div className="image-fit-options">
                    <button
                      className={coverImage.fit === "cover" ? "active" : ""}
                      onClick={() => mutateCoverImage({ fit: "cover" })}
                    >
                      Fill cover
                    </button>
                    <button
                      className={coverImage.fit === "contain" ? "active" : ""}
                      onClick={() => mutateCoverImage({ fit: "contain" })}
                    >
                      Fit image
                    </button>
                  </div>
                  <label>
                    Zoom <output>{Math.round(coverImage.scale * 100)}%</output>
                    <input
                      type="range"
                      min="0.5"
                      max="2.5"
                      step="0.01"
                      value={coverImage.scale}
                      onChange={(event) => mutateCoverImage({ scale: Number(event.target.value) })}
                    />
                  </label>
                  <label>
                    Move left / right
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.01"
                      value={coverImage.x}
                      onChange={(event) => mutateCoverImage({ x: Number(event.target.value) })}
                    />
                  </label>
                  <label>
                    Move up / down
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.01"
                      value={coverImage.y}
                      onChange={(event) => mutateCoverImage({ y: Number(event.target.value) })}
                    />
                  </label>
                  <label>
                    Rotate <output>{coverImage.rotation}°</output>
                    <input
                      type="range"
                      min="-180"
                      max="180"
                      value={coverImage.rotation}
                      onChange={(event) =>
                        mutateCoverImage({ rotation: Number(event.target.value) })
                      }
                    />
                  </label>
                  <button className="remove-cover-image" onClick={removeCoverImage}>
                    <Trash2 size={13} /> Remove image
                  </button>
                </div>
              )}
            </section>

            <section>
              <h3>Draw</h3>
              <div className="editor-tool-row">
                {[
                  ["select", MousePointer2, "Select"],
                  ["pen", PenLine, "Pen"],
                  ["pencil", Pencil, "Pencil"],
                  ["eraser", Eraser, "Eraser"],
                ].map(([id, Icon, label]) => (
                  <button
                    key={id as string}
                    className={tool === id ? "active" : ""}
                    onClick={() => setTool(id as EditorTool)}
                    aria-label={`${label} tool`}
                  >
                    <Icon size={16} />
                    <small>{label as string}</small>
                  </button>
                ))}
              </div>
              <div className="editor-palette">
                {palette.map((ink) => (
                  <button
                    key={ink}
                    className={color === ink ? "active" : ""}
                    style={{ background: ink }}
                    onClick={() => chooseColor(ink)}
                    aria-label={`Use ${ink}`}
                  />
                ))}
                <label>
                  <input
                    type="color"
                    value={color}
                    onChange={(event) => chooseColor(event.target.value)}
                  />
                  <i style={{ background: color }} />
                </label>
              </div>
              <label className="editor-range">
                Brush size <output>{brushSize}px</output>
                <input
                  type="range"
                  min="1"
                  max="24"
                  value={brushSize}
                  onChange={(event) => setBrushSize(Number(event.target.value))}
                />
              </label>
            </section>

            <section>
              <h3>Add text</h3>
              <input
                className="editor-text-input"
                value={textDraft}
                onChange={(event) => setTextDraft(event.target.value)}
                placeholder="Name, quote or message"
                maxLength={55}
              />
              <div className="text-options">
                <select
                  value={activeText?.font ?? font}
                  onChange={(event) => chooseFont(event.target.value)}
                  aria-label="Font family"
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
                  onChange={(event) => chooseFontSize(Number(event.target.value))}
                  aria-label="Font size"
                />
                <button
                  className={(activeText?.bold ?? textBold) ? "active" : ""}
                  onClick={toggleBold}
                  aria-label="Bold"
                >
                  <Bold size={15} />
                </button>
                <button
                  className={(activeText?.italic ?? textItalic) ? "active" : ""}
                  onClick={toggleItalic}
                  aria-label="Italic"
                >
                  <Italic size={15} />
                </button>
              </div>
              <button className="add-layer-button" onClick={addText} disabled={!textDraft.trim()}>
                <Type size={14} /> Add text
              </button>
            </section>

            <section>
              <h3>Stickers</h3>
              <div className="sticker-library">
                {stickerKinds.map((sticker) => (
                  <button
                    key={sticker.id}
                    onClick={() => addSticker(sticker.id)}
                    aria-label={`Add ${sticker.label} sticker`}
                  >
                    <span>{sticker.mark}</span>
                    <small>{sticker.label}</small>
                  </button>
                ))}
              </div>
            </section>
          </aside>

          <main className="cover-workspace">
            <div className="workspace-topline">
              <div>
                <button onClick={undo} disabled={!history.length} aria-label="Undo">
                  <Undo2 size={16} />
                </button>
                <button onClick={redo} disabled={!future.length} aria-label="Redo">
                  <Redo2 size={16} />
                </button>
              </div>
              <button onClick={clearArtwork} disabled={!layers.length}>
                <Trash2 size={14} /> Clear
              </button>
            </div>
            <div className="cover-canvas-stage">
              <div className="cover-editor-book">
                <div className="cover-editor-binding" aria-hidden="true">
                  {Array.from({ length: 12 }).map((_, index) => (
                    <i key={index} />
                  ))}
                </div>
                <div className="cover-canvas-wrap" ref={wrapRef}>
                  <canvas
                    ref={canvasRef}
                    aria-label="Interactive diary front cover design canvas"
                    onPointerDown={pointerDown}
                    onPointerMove={pointerMove}
                    onPointerUp={pointerUp}
                    onPointerCancel={pointerUp}
                  />
                </div>
              </div>
            </div>
            <p className="workspace-hint">
              Editing the {side} cover. Draw directly or layer text and stickers over your photo.
            </p>
          </main>

          <aside className="customizer-preview-panel">
            <section className="live-cover-preview">
              <div className="preview-panel-heading">
                <span>Live 3D preview</span>
                <b>Front + back</b>
              </div>
              <div className="custom-mini-stage">
                <div
                  className="custom-mini-diary"
                  style={{ transform: `rotateX(-8deg) rotateY(${previewRotation}deg)` }}
                >
                  <div className="custom-mini-front">
                    {(textures.front || (side === "front" ? texture : "")) && (
                      <img src={textures.front || texture} alt="" />
                    )}
                  </div>
                  <div className="custom-mini-back">
                    {textures.back && <img src={textures.back} alt="" />}
                  </div>
                  <div className="custom-mini-edge" />
                  <div className="custom-mini-bottom" />
                  <div className="custom-mini-rings">
                    {Array.from({ length: 10 }).map((_, index) => (
                      <i key={index} />
                    ))}
                  </div>
                </div>
              </div>
              <label className="preview-rotation">
                Rotate preview
                <input
                  type="range"
                  min="-180"
                  max="180"
                  value={previewRotation}
                  onChange={(event) => setPreviewRotation(Number(event.target.value))}
                />
              </label>
            </section>

            <section className="layer-panel">
              <div className="layer-heading">
                <h3>
                  <Layers3 size={15} /> Layers
                </h3>
                <span>{layers.length}</span>
              </div>
              {layers.length === 0 ? (
                <p className="empty-layers">Draw, add text, or choose a sticker to begin.</p>
              ) : (
                <div className="layer-list">
                  {[...layers].reverse().map((layer) => (
                    <button
                      key={layer.id}
                      className={selectedId === layer.id ? "active" : ""}
                      onClick={() => selectLayer(layer)}
                    >
                      <span>
                        {layer.type === "text"
                          ? layer.text
                          : layer.type === "sticker"
                            ? layer.sticker
                            : `${layer.tool} stroke`}
                      </span>
                      <small>{layer.type}</small>
                    </button>
                  ))}
                </div>
              )}
              {selected && (
                <div className="selected-layer-controls">
                  {selected.type !== "stroke" && (
                    <>
                      <label>
                        Size{" "}
                        <input
                          type="range"
                          min="0.45"
                          max="2.3"
                          step="0.05"
                          value={selected.scale}
                          onChange={(event) =>
                            mutateSelected({ scale: Number(event.target.value) })
                          }
                        />
                      </label>
                      <label>
                        Rotate{" "}
                        <input
                          type="range"
                          min="-180"
                          max="180"
                          value={selected.rotation}
                          onChange={(event) =>
                            mutateSelected({ rotation: Number(event.target.value) })
                          }
                        />
                      </label>
                    </>
                  )}
                  {selected.type === "text" && (
                    <input
                      value={selected.text}
                      onChange={(event) => mutateSelected({ text: event.target.value })}
                      aria-label="Edit selected text"
                    />
                  )}
                  <div>
                    <button onClick={() => moveLayer("up")} aria-label="Bring forward">
                      <ArrowUp size={14} />
                    </button>
                    <button onClick={() => moveLayer("down")} aria-label="Send backward">
                      <ArrowDown size={14} />
                    </button>
                    <button
                      onClick={duplicateSelected}
                      disabled={selected.type === "stroke"}
                      aria-label="Duplicate"
                    >
                      <Copy size={14} />
                    </button>
                    <button onClick={deleteSelected} aria-label="Delete selected">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              )}
            </section>
          </aside>
        </div>

        <footer className="customizer-footer">
          <div>
            <button onClick={resetDesign}>
              <RotateCcw size={15} /> Reset design
            </button>
            <button onClick={saveLocally}>
              <Save size={15} /> {saved ? "Saved" : "Save locally"}
            </button>
            <button onClick={download}>
              <Download size={15} /> Download PNG
            </button>
          </div>
          <button className="finish-design" onClick={finish}>
            <Check size={16} /> Finish Design
          </button>
        </footer>
      </div>
    </div>
  );
}
