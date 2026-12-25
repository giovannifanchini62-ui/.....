import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Copy,
  Download,
  Eraser,
  MousePointer2,
  Pause,
  Play,
  PlusSquare,
  Redo2,
  Save,
  ShieldCheck,
  Sparkles,
  Trash2,
  Undo2,
  Upload,
  ZoomIn,
  ZoomOut,
  AlertTriangle,
} from './Icons';
import { TRACK_SCORES, audioEngine } from '../game/audio';
import { BIOMES, EDITOR_CATEGORIES, EDITOR_PALETTE, TILE } from '../game/constants';
import { generateLevelFromPrompt } from '../game/mapPromptGenerator';
import { validateLevel } from '../game/validator';
import type {
  BiomeId,
  DifficultyLabel,
  LevelData,
  LevelObject,
  ObjectType,
  TrackId,
  ValidationIssue,
} from '../game/types';

type EditorTool = 'place' | 'select' | 'erase';

interface LevelEditorProps {
  initialLevel: LevelData;
  onSave: (level: LevelData) => void;
  onPlaytest: (level: LevelData, startX: number) => void;
  onExit: () => void;
}

const DEFAULT_OBJECT_PROPS: Partial<Record<ObjectType, Partial<LevelObject>>> = {
  glow_platform: { w: 3 },
  pillar: { h: 3 },
  lantern_mace: { h: 2.6 },
  moving_block: { offsetY: -3, offsetX: 0, leadTime: 1.1 },
  pianist_slam: { leadTime: 1.1 },
  pianist_note: { leadTime: 1.25, value: 0.6 },
  cam_zoom: { value: 1.05 },
  cam_tilt: { value: 2.2 },
  biome_shift: { biome: 'sunset' },
};

export function LevelEditor({ initialLevel, onSave, onPlaytest, onExit }: LevelEditorProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [level, setLevel] = useState<LevelData>(() => structuredClone(initialLevel));
  const [history, setHistory] = useState<LevelData[]>([]);
  const [future, setFuture] = useState<LevelData[]>([]);
  const [tool, setTool] = useState<EditorTool>('place');
  const [category, setCategory] = useState<(typeof EDITOR_CATEGORIES)[number]['id']>('relief');
  const [activeType, setActiveType] = useState<ObjectType>('block');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [camX, setCamX] = useState(0); // tiles at left edge
  const [zoom, setZoom] = useState(0.9);
  const [isPreviewingAudio, setIsPreviewingAudio] = useState(false);
  const [playheadX, setPlayheadX] = useState<number | null>(null);
  const [issues, setIssues] = useState<ValidationIssue[] | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [promptOpen, setPromptOpen] = useState(false);
  const [promptText, setPromptText] = useState('');
  const [generating, setGenerating] = useState(false);

  const dragRef = useRef<{
    kind: 'pan' | 'move';
    startClientX: number;
    startClientY: number;
    origCamX: number;
    origObjX?: number;
    origObjY?: number;
    objId?: string;
    moved?: boolean;
  } | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((prev) => (prev === msg ? null : prev)), 2400);
  }, []);

  const pushHistory = useCallback((prev: LevelData) => {
    setHistory((h) => [...h.slice(-39), structuredClone(prev)]);
    setFuture([]);
  }, []);

  const mutateLevel = useCallback(
    (updater: (draft: LevelData) => LevelData, recordHistory = true) => {
      setLevel((prev) => {
        if (recordHistory) pushHistory(prev);
        return updater(prev);
      });
    },
    [pushHistory]
  );

  const handleUndo = useCallback(() => {
    setHistory((h) => {
      if (h.length === 0) return h;
      const last = h[h.length - 1];
      setFuture((f) => [structuredClone(level), ...f.slice(0, 39)]);
      setLevel(last);
      return h.slice(0, -1);
    });
  }, [level]);

  const handleRedo = useCallback(() => {
    setFuture((f) => {
      if (f.length === 0) return f;
      const next = f[0];
      setHistory((h) => [...h.slice(-39), structuredClone(level)]);
      setLevel(next);
      return f.slice(1);
    });
  }, [level]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedo();
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedId) {
          mutateLevel((d) => ({ ...d, objects: d.objects.filter((o) => o.id !== selectedId) }));
          setSelectedId(null);
        }
      } else if (e.key === 'ArrowRight') {
        setCamX((x) => Math.min(level.length, x + 4));
      } else if (e.key === 'ArrowLeft') {
        setCamX((x) => Math.max(0, x - 4));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleRedo, handleUndo, level.length, mutateLevel, selectedId]);

  // Audio preview playhead
  useEffect(() => {
    if (!isPreviewingAudio) return;
    let raf = 0;
    const startSec = camX / Math.max(1, level.speed);
    audioEngine.startTrack(level.trackId, startSec);
    const tick = () => {
      const s = audioEngine.getSongTimeSec();
      const x = s * level.speed;
      setPlayheadX(x);
      if (x > camX + 18) setCamX(x - 10);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      audioEngine.stop();
      setPlayheadX(null);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPreviewingAudio, level.trackId, level.speed]);

  const stopAudioIfNeeded = () => {
    if (isPreviewingAudio) setIsPreviewingAudio(false);
    audioEngine.stop();
  };

  // World-screen mapping helpers
  const getMetrics = useCallback(() => {
    const canvas = canvasRef.current;
    const w = canvas?.clientWidth || 1000;
    const h = canvas?.clientHeight || 520;
    const unit = TILE * zoom;
    const groundY = h - 72;
    return { w, h, unit, groundY };
  }, [zoom]);

  const screenToWorld = useCallback(
    (clientX: number, clientY: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return { x: 0, y: 0 };
      const rect = canvas.getBoundingClientRect();
      const { unit, groundY } = getMetrics();
      const sx = clientX - rect.left;
      const sy = clientY - rect.top;
      return {
        x: Math.max(0, Math.round((camX + sx / unit) * 2) / 2),
        y: Math.max(0, Math.round(((groundY - sy) / unit) * 2) / 2),
      };
    },
    [camX, getMetrics]
  );

  // Render editor grid & objects
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth || 1000;
    const h = canvas.clientHeight || 520;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const p = BIOMES[level.initialBiome];
    const unit = TILE * zoom;
    const groundY = h - 72;

    // Background tint
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, p.skyTop);
    bg.addColorStop(0.75, p.skyMid);
    bg.addColorStop(1, p.groundBody);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle tile grid
    const startTile = Math.max(0, Math.floor(camX));
    const endTile = Math.min(level.length + 12, Math.ceil(camX + w / unit) + 1);
    const beatSec = 60 / level.bpm;
    const tilesPerBeat = level.speed * beatSec;

    ctx.lineWidth = 1;
    for (let tx = startTile; tx <= endTile; tx++) {
      const sx = (tx - camX) * unit;
      ctx.strokeStyle = tx % 5 === 0 ? 'rgba(255,255,255,0.13)' : 'rgba(255,255,255,0.045)';
      ctx.beginPath();
      ctx.moveTo(sx, 0);
      ctx.lineTo(sx, groundY);
      ctx.stroke();

      if (tx % 5 === 0) {
        ctx.fillStyle = 'rgba(245,239,230,0.45)';
        ctx.font = '10px "JetBrains Mono", monospace';
        ctx.fillText(String(tx), sx + 4, groundY + 16);
      }
    }

    // BPM beat guide lines (golden thin measure ticks)
    const firstMeasure = Math.max(0, Math.floor(camX / (tilesPerBeat * 4)));
    for (let m = firstMeasure; m * tilesPerBeat * 4 <= endTile; m++) {
      const mx = (m * tilesPerBeat * 4 - camX) * unit;
      ctx.strokeStyle = 'rgba(240, 184, 75, 0.24)';
      ctx.beginPath();
      ctx.moveTo(mx, 0);
      ctx.lineTo(mx, groundY);
      ctx.stroke();
      ctx.fillStyle = 'rgba(240, 184, 75, 0.6)';
      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.fillText(`M${m + 1}`, mx + 3, 14);
    }

    // Horizontal grid lines
    const maxY = Math.ceil(groundY / unit);
    for (let ty = 0; ty <= maxY; ty++) {
      const sy = groundY - ty * unit;
      ctx.strokeStyle = ty === Math.round(level.ceiling ?? 10.5) ? 'rgba(255,140,100,0.35)' : 'rgba(255,255,255,0.045)';
      ctx.beginPath();
      ctx.moveTo(0, sy);
      ctx.lineTo(w, sy);
      ctx.stroke();
    }

    // Ground slab
    ctx.fillStyle = p.groundBody;
    ctx.fillRect(0, groundY, w, h - groundY);
    ctx.fillStyle = p.groundTop;
    ctx.fillRect(0, groundY - 2, w, 4);

    // Finish line marker
    const finX = (level.length - camX) * unit;
    if (finX >= -4 && finX <= w + 4) {
      ctx.strokeStyle = '#ffd978';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(finX, 0);
      ctx.lineTo(finX, groundY);
      ctx.stroke();
      ctx.fillStyle = '#ffd978';
      ctx.font = 'bold 11px "DM Sans", sans-serif';
      ctx.fillText('FIN', finX + 6, 28);
    }

    // Objects
    for (const obj of level.objects) {
      const sx = (obj.x - camX) * unit;
      if (sx < -160 || sx > w + 160) continue;
      const isSelected = obj.id === selectedId;

      if (obj.type === 'block' || obj.type === 'half_block' || obj.type === 'pillar' || obj.type === 'glow_platform' || obj.type === 'moving_block') {
        const bw = (obj.type === 'glow_platform' ? obj.w ?? 3 : obj.w ?? 1) * unit;
        const bh = (obj.type === 'half_block' ? 0.5 : obj.type === 'glow_platform' ? 0.48 : obj.type === 'pillar' ? obj.h ?? 3 : 1) * unit;
        const bx = sx - unit * 0.5;
        const by = groundY - obj.y * unit - bh;

        if (obj.type === 'moving_block') {
          const ox = bx + (obj.offsetX ?? 0) * unit;
          const oy = by - (obj.offsetY ?? -3) * unit;
          ctx.save();
          ctx.strokeStyle = 'rgba(255, 204, 96, 0.55)';
          ctx.setLineDash([4, 4]);
          ctx.strokeRect(ox, oy, bw, bh);
          ctx.beginPath();
          ctx.moveTo(ox + bw / 2, oy + bh / 2);
          ctx.lineTo(bx + bw / 2, by + bh / 2);
          ctx.stroke();
          ctx.restore();
        }

        ctx.fillStyle = obj.type === 'moving_block' ? 'rgba(240,184,75,0.28)' : p.blockFill;
        ctx.strokeStyle = isSelected ? '#ffffff' : obj.type === 'moving_block' ? '#ffd275' : p.blockEdge;
        ctx.lineWidth = isSelected ? 3 : 1.8;
        ctx.fillRect(bx + 1, by + 1, bw - 2, bh - 2);
        ctx.strokeRect(bx + 1, by + 1, bw - 2, bh - 2);
        if (obj.type === 'moving_block') {
          ctx.fillStyle = '#ffe59c';
          ctx.font = 'bold 10px "DM Sans", sans-serif';
          ctx.fillText('♪', bx + bw / 2 - 3, by + bh / 2 + 4);
        }
      } else if (obj.type === 'slope_up' || obj.type === 'slope_down') {
        const bx = sx - unit * 0.5;
        const by = groundY - obj.y * unit;
        ctx.fillStyle = p.blockFill;
        ctx.strokeStyle = isSelected ? '#ffffff' : p.blockEdge;
        ctx.lineWidth = isSelected ? 3 : 1.8;
        ctx.beginPath();
        if (obj.type === 'slope_up') {
          ctx.moveTo(bx, by);
          ctx.lineTo(bx + unit, by - unit);
          ctx.lineTo(bx + unit, by);
        } else {
          ctx.moveTo(bx, by - unit);
          ctx.lineTo(bx + unit, by);
          ctx.lineTo(bx, by);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (obj.type === 'spike' || obj.type === 'mini_spike' || obj.type === 'spike_down') {
        const hSp = (obj.type === 'mini_spike' ? 0.58 : 0.96) * unit;
        const by = groundY - obj.y * unit;
        ctx.fillStyle = '#222b32';
        ctx.strokeStyle = isSelected ? '#ffffff' : '#f28b78';
        ctx.lineWidth = isSelected ? 3 : 2;
        ctx.beginPath();
        if (obj.type === 'spike_down') {
          const topY = groundY - (obj.y + 1) * unit;
          ctx.moveTo(sx, topY + hSp);
          ctx.lineTo(sx + unit * 0.42, topY);
          ctx.lineTo(sx - unit * 0.42, topY);
        } else {
          ctx.moveTo(sx, by - hSp);
          ctx.lineTo(sx + unit * 0.42, by);
          ctx.lineTo(sx - unit * 0.42, by);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (obj.type === 'saw' || obj.type === 'lantern_mace') {
        const sy = groundY - obj.y * unit;
        if (obj.type === 'lantern_mace') {
          const chainTop = groundY - (obj.y + (obj.h ?? 2.6)) * unit;
          ctx.strokeStyle = 'rgba(255,180,100,0.5)';
          ctx.setLineDash([4, 3]);
          ctx.beginPath();
          ctx.moveTo(sx, chainTop);
          ctx.lineTo(sx, sy);
          ctx.stroke();
          ctx.setLineDash([]);
        }
        ctx.fillStyle = obj.type === 'lantern_mace' ? '#4a2113' : '#251a1c';
        ctx.strokeStyle = isSelected ? '#ffffff' : '#ff9a52';
        ctx.lineWidth = isSelected ? 3 : 2.2;
        ctx.beginPath();
        ctx.arc(sx, sy, 0.56 * unit, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (obj.type === 'orb_yellow' || obj.type === 'orb_pink' || obj.type === 'orb_blue') {
        const sy = groundY - obj.y * unit;
        const col = obj.type === 'orb_yellow' ? '#ffd94a' : obj.type === 'orb_pink' ? '#ff6fd2' : '#4ce4ff';
        ctx.strokeStyle = isSelected ? '#ffffff' : col;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(sx, sy, 0.36 * unit, 0, Math.PI * 2);
        ctx.stroke();
      } else if (obj.type === 'pad_yellow' || obj.type === 'pad_blue') {
        const sy = groundY - obj.y * unit;
        ctx.fillStyle = obj.type === 'pad_yellow' ? '#ffd94a' : '#4ce4ff';
        ctx.fillRect(sx - 0.38 * unit, sy - 6, 0.76 * unit, 6);
        if (isSelected) {
          ctx.strokeStyle = '#ffffff';
          ctx.strokeRect(sx - 0.42 * unit, sy - 10, 0.84 * unit, 12);
        }
      } else if (
        obj.type.startsWith('portal_') ||
        obj.type.startsWith('speed_')
      ) {
        const sy = groundY - obj.y * unit;
        ctx.strokeStyle = isSelected ? '#ffffff' : obj.type.includes('ship') ? '#ff75dc' : obj.type.includes('wave') ? '#55f2ff' : obj.type.includes('speed') ? '#ffbc42' : '#64f062';
        ctx.lineWidth = isSelected ? 4 : 3;
        ctx.beginPath();
        ctx.ellipse(sx, sy, 0.34 * unit, 1.15 * unit, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#f5efe6';
        ctx.font = 'bold 9px "DM Sans", sans-serif';
        const tag = obj.type.replace('portal_', '').replace('speed_', '').toUpperCase();
        ctx.fillText(tag, sx - 12, sy - 1.25 * unit);
      } else if (obj.type === 'pianist_slam') {
        ctx.fillStyle = 'rgba(255,92,66,0.18)';
        ctx.fillRect(sx - 0.4 * unit, 0, 0.8 * unit, groundY);
        ctx.strokeStyle = isSelected ? '#ffffff' : '#ff6b4f';
        ctx.lineWidth = 2;
        ctx.strokeRect(sx - 0.4 * unit, groundY - 2.6 * unit, 0.8 * unit, 2.6 * unit);
        ctx.fillStyle = '#ffb5a3';
        ctx.font = 'bold 10px "DM Sans", sans-serif';
        ctx.fillText('SLAM', sx - 13, groundY - 2.75 * unit);
      } else if (obj.type === 'pianist_note') {
        const sy = groundY - (obj.value ?? obj.y) * unit;
        ctx.fillStyle = '#ff6b4f';
        ctx.strokeStyle = isSelected ? '#ffffff' : '#ffe59c';
        ctx.lineWidth = isSelected ? 3 : 1.5;
        ctx.beginPath();
        ctx.arc(sx, sy, 0.34 * unit, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 12px sans-serif';
        ctx.fillText('♪', sx - 4, sy + 4);
      } else {
        // Camera / Biome trigger badge
        const sy = groundY - obj.y * unit;
        ctx.fillStyle = obj.type === 'biome_shift' ? 'rgba(98,232,198,0.28)' : 'rgba(240,184,75,0.28)';
        ctx.strokeStyle = isSelected ? '#ffffff' : obj.type === 'biome_shift' ? '#62e8c6' : '#f0b84b';
        ctx.lineWidth = isSelected ? 2.5 : 1.5;
        ctx.beginPath();
        ctx.roundRect(sx - 20, sy - 11, 40, 22, 4);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#f5efe6';
        ctx.font = 'bold 9px "DM Sans", sans-serif';
        const lbl =
          obj.type === 'cam_zoom'
            ? 'ZOOM'
            : obj.type === 'cam_tilt'
              ? 'TILT'
              : obj.type === 'cam_flash'
                ? 'FLASH'
                : 'DÉCOR';
        ctx.fillText(lbl, sx - 14, sy + 3);
      }
    }

    // Validation issue markers
    if (issues && issues.length > 0) {
      for (const issue of issues) {
        const ix = (issue.x - camX) * unit;
        const iy = groundY - issue.y * unit;
        ctx.save();
        ctx.strokeStyle = issue.severity === 'error' ? '#ff4f4f' : '#ffbf47';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(ix, iy, 18, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }

    // Audio playhead
    if (playheadX !== null) {
      const px = (playheadX - camX) * unit;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(px, 0);
      ctx.lineTo(px, h);
      ctx.stroke();
    }
  }, [camX, issues, level, playheadX, selectedId, zoom]);

  const findObjectAt = (wx: number, wy: number): LevelObject | undefined => {
    return [...level.objects].reverse().find((o) => {
      const w = o.type === 'glow_platform' ? o.w ?? 3 : o.w ?? 1;
      const h = o.type === 'pillar' ? o.h ?? 3 : o.type === 'half_block' ? 0.5 : 1;
      return wx >= o.x - 0.7 && wx <= o.x + w - 0.2 && wy >= o.y - 0.6 && wy <= o.y + h + 0.6;
    });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.button === 1 || e.shiftKey) {
      dragRef.current = { kind: 'pan', startClientX: e.clientX, startClientY: e.clientY, origCamX: camX };
      return;
    }
    const world = screenToWorld(e.clientX, e.clientY);
    const hit = findObjectAt(world.x, world.y);

    if (tool === 'erase') {
      if (hit) {
        mutateLevel((d) => ({ ...d, objects: d.objects.filter((o) => o.id !== hit.id) }));
        if (selectedId === hit.id) setSelectedId(null);
      }
      return;
    }

    if (tool === 'select') {
      if (hit) {
        setSelectedId(hit.id);
        dragRef.current = {
          kind: 'move',
          startClientX: e.clientX,
          startClientY: e.clientY,
          origCamX: camX,
          origObjX: hit.x,
          origObjY: hit.y,
          objId: hit.id,
          moved: false,
        };
      } else {
        setSelectedId(null);
        dragRef.current = { kind: 'pan', startClientX: e.clientX, startClientY: e.clientY, origCamX: camX };
      }
      return;
    }

    // Place tool
    const newObj: LevelObject = {
      id: `obj-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
      type: activeType,
      x: world.x,
      y: activeType === 'spike' || activeType === 'mini_spike' || activeType === 'pad_yellow' || activeType === 'pad_blue' ? Math.max(0, world.y) : world.y,
      ...(DEFAULT_OBJECT_PROPS[activeType] ?? {}),
    };
    if (activeType === 'pianist_note') newObj.value = world.y;
    mutateLevel((d) => ({ ...d, objects: [...d.objects, newObj] }));
    setSelectedId(newObj.id);
    setIssues(null);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    const { unit } = getMetrics();
    if (drag.kind === 'pan') {
      const dx = (e.clientX - drag.startClientX) / unit;
      setCamX(Math.max(0, Math.min(level.length, drag.origCamX - dx)));
    } else if (drag.kind === 'move' && drag.objId) {
      const dx = Math.round(((e.clientX - drag.startClientX) / unit) * 2) / 2;
      const dy = Math.round(((drag.startClientY - e.clientY) / unit) * 2) / 2;
      if (Math.abs(dx) > 0 || Math.abs(dy) > 0) {
        drag.moved = true;
        setLevel((prev) => ({
          ...prev,
          objects: prev.objects.map((o) =>
            o.id === drag.objId
              ? {
                  ...o,
                  x: Math.max(0, (drag.origObjX ?? o.x) + dx),
                  y: Math.max(0, (drag.origObjY ?? o.y) + dy),
                  ...(o.type === 'pianist_note' ? { value: Math.max(0, (drag.origObjY ?? o.y) + dy) } : {}),
                }
              : o
          ),
        }));
      }
    }
  };

  const handlePointerUp = () => {
    dragRef.current = null;
  };

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    setCamX((x) => Math.max(0, Math.min(level.length, x + delta * 0.025)));
  };

  const selectedObj = level.objects.find((o) => o.id === selectedId) ?? null;

  const updateSelected = (patch: Partial<LevelObject>) => {
    if (!selectedObj) return;
    mutateLevel(
      (d) => ({
        ...d,
        objects: d.objects.map((o) => (o.id === selectedObj.id ? { ...o, ...patch } : o)),
      }),
      false
    );
  };

  const duplicateSelected = () => {
    if (!selectedObj) return;
    const copy: LevelObject = {
      ...selectedObj,
      id: `obj-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
      x: selectedObj.x + 2,
    };
    mutateLevel((d) => ({ ...d, objects: [...d.objects, copy] }));
    setSelectedId(copy.id);
  };

  const handleValidate = () => {
    const found = validateLevel(level);
    setIssues(found);
    if (found.length === 0) {
      showToast('Niveau vérifié : 100 % jouable.');
    } else {
      showToast(`${found.length} point${found.length > 1 ? 's' : ''} à vérifier sur la grille.`);
    }
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(level, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${level.title.toLowerCase().replace(/\s+/g, '-')}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Fichier JSON exporté.');
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as LevelData;
        if (Array.isArray(parsed.objects) && parsed.title) {
          pushHistory(level);
          setLevel({ ...parsed, isOfficial: false });
          showToast('Niveau importé.');
        }
      } catch {
        showToast('Fichier JSON invalide.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="fixed inset-0 z-40 flex flex-col bg-[#0a1014] text-[#f5efe6]">
      {/* Top Toolbar */}
      <header className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 border-b border-white/10 bg-[#0d1419]">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={() => {
              stopAudioIfNeeded();
              onExit();
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-white/5 hover:bg-white/10 transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            Menu
          </button>
          <input
            value={level.title}
            onChange={(e) => setLevel((d) => ({ ...d, title: e.target.value }))}
            className="w-44 sm:w-56 px-2.5 py-1.5 text-sm font-display font-semibold bg-white/5 border border-white/10 rounded-lg text-[#f5efe6]"
            aria-label="Nom du niveau"
          />
          <select
            value={level.trackId}
            onChange={(e) => {
              const tid = e.target.value as TrackId;
              setLevel((d) => ({ ...d, trackId: tid, bpm: TRACK_SCORES[tid].bpm }));
            }}
            className="px-2.5 py-1.5 text-xs bg-white/5 border border-white/10 rounded-lg text-[#e8dfd2]"
            aria-label="Musique classique"
          >
            {Object.values(TRACK_SCORES).map((track) => (
              <option key={track.id} value={track.id} className="bg-[#0d1419]">
                {track.title} ({track.bpm} BPM)
              </option>
            ))}
          </select>
          <select
            value={level.difficulty}
            onChange={(e) => setLevel((d) => ({ ...d, difficulty: e.target.value as DifficultyLabel }))}
            className="hidden md:block px-2.5 py-1.5 text-xs bg-white/5 border border-white/10 rounded-lg text-[#e8dfd2]"
            aria-label="Difficulté"
          >
            <option value="Facile" className="bg-[#0d1419]">Facile</option>
            <option value="Moyen" className="bg-[#0d1419]">Moyen</option>
            <option value="Difficile" className="bg-[#0d1419]">Difficile</option>
            <option value="Virtuose" className="bg-[#0d1419]">Virtuose</option>
          </select>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleUndo}
            disabled={history.length === 0}
            title="Annuler (Ctrl+Z)"
            className="p-2 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-35 transition-colors"
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            onClick={handleRedo}
            disabled={future.length === 0}
            title="Rétablir (Ctrl+Y)"
            className="p-2 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-35 transition-colors"
          >
            <Redo2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => setIsPreviewingAudio((v) => !v)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-white/5 hover:bg-white/10 transition-colors whitespace-nowrap"
          >
            {isPreviewingAudio ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            Musique
          </button>
          <button
            onClick={() => setPromptOpen(true)}
            title="Décrire ta map en français pour la générer automatiquement"
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#6b33d6] hover:bg-[#8149eb] text-white transition-colors whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Décrire
          </button>
          <button
            onClick={handleValidate}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-white/5 hover:bg-white/10 transition-colors whitespace-nowrap"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-[#5de6a5]" />
            Vérifier
          </button>
          <button
            onClick={() => {
              onSave(level);
              showToast('Niveau sauvegardé.');
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-white/10 hover:bg-white/15 transition-colors whitespace-nowrap"
          >
            <Save className="w-3.5 h-3.5" />
            Sauvegarder
          </button>
          <button
            onClick={() => {
              stopAudioIfNeeded();
              onSave(level);
              onPlaytest(level, 0);
            }}
            className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-[#f0b84b] text-[#0c1116] hover:bg-[#f7c863] transition-colors whitespace-nowrap"
          >
            <Play className="w-3.5 h-3.5" />
            Tester
          </button>
          <button
            onClick={() => {
              stopAudioIfNeeded();
              onSave(level);
              onPlaytest(level, Math.max(0, camX));
            }}
            title="Tester depuis la vue actuelle"
            className="hidden lg:flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg bg-white/8 hover:bg-white/15 transition-colors whitespace-nowrap"
          >
            Ici ({Math.round(camX)})
          </button>
        </div>
      </header>

      {/* Main Editor Body */}
      <div className="flex-1 flex min-h-0">
        {/* Left Vertical Tool Rail */}
        <aside className="w-14 border-r border-white/10 bg-[#0b1116] flex flex-col items-center py-3 gap-2 shrink-0">
          {(
            [
              { id: 'place', icon: PlusSquare, label: 'Placer' },
              { id: 'select', icon: MousePointer2, label: 'Déplacer' },
              { id: 'erase', icon: Eraser, label: 'Gomme' },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            const active = tool === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setTool(t.id)}
                title={t.label}
                className={`p-2.5 rounded-lg transition-colors ${
                  active ? 'bg-[#f0b84b] text-[#0c1116]' : 'text-[#9aaab3] hover:text-white hover:bg-white/10'
                }`}
              >
                <Icon className="w-5 h-5" />
              </button>
            );
          })}
          <div className="h-px w-7 bg-white/10 my-2" />
          <button
            onClick={() => setZoom((z) => Math.min(1.6, z + 0.15))}
            title="Zoom avant"
            className="p-2 rounded-lg text-[#9aaab3] hover:text-white hover:bg-white/10"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={() => setZoom((z) => Math.max(0.45, z - 0.15))}
            title="Zoom arrière"
            className="p-2 rounded-lg text-[#9aaab3] hover:text-white hover:bg-white/10"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <div className="mt-auto flex flex-col gap-2">
            <button
              onClick={handleExport}
              title="Exporter en JSON"
              className="p-2 rounded-lg text-[#9aaab3] hover:text-white hover:bg-white/10"
            >
              <Download className="w-4 h-4" />
            </button>
            <button
              onClick={() => fileInputRef.current?.click()}
              title="Importer un JSON"
              className="p-2 rounded-lg text-[#9aaab3] hover:text-white hover:bg-white/10"
            >
              <Upload className="w-4 h-4" />
            </button>
            <input ref={fileInputRef} type="file" accept="application/json" className="hidden" onChange={handleImport} />
          </div>
        </aside>

        {/* Grid Canvas */}
        <div className="flex-1 flex flex-col min-w-0 relative">
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
            onWheel={handleWheel}
            className={`flex-1 w-full h-full block ${
              tool === 'erase' ? 'cursor-crosshair' : tool === 'select' ? 'cursor-grab' : 'cursor-cell'
            }`}
          />

          {/* Toast feedback */}
          {toast && (
            <div className="absolute top-3 left-1/2 -translate-x-1/2 px-4 py-2 rounded-lg bg-[#111b22]/95 border border-[#f0b84b]/45 text-xs font-medium text-[#f5efe6] shadow-lg flex items-center gap-2 pointer-events-none">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#f0b84b]" />
              {toast}
            </div>
          )}

          {/* Validation bar if issues exist */}
          {issues && issues.length > 0 && (
            <div className="border-t border-white/10 bg-[#1a1312] px-4 py-2 flex items-center gap-3 overflow-x-auto text-xs">
              <AlertTriangle className="w-4 h-4 text-[#ff9d4a] shrink-0" />
              {issues.slice(0, 4).map((iss) => (
                <button
                  key={iss.id}
                  onClick={() => setCamX(Math.max(0, iss.x - 5))}
                  className="text-left text-[#f0c7a5] hover:text-white underline-offset-2 hover:underline whitespace-nowrap shrink-0"
                >
                  [{Math.round(iss.x)}] {iss.message}
                </button>
              ))}
              <button
                onClick={() => setIssues(null)}
                className="ml-auto text-[#9aaab3] hover:text-white shrink-0"
              >
                Fermer
              </button>
            </div>
          )}

          {/* Horizontal Timeline Scrubber */}
          <div className="h-9 px-4 border-t border-white/10 bg-[#0b1116] flex items-center gap-4 text-xs text-[#9aaab3]">
            <span className="font-mono-nums whitespace-nowrap shrink-0">
              Pos {Math.round(camX)} / {level.length}
            </span>
            <input
              type="range"
              min={0}
              max={Math.max(20, level.length - 10)}
              step={1}
              value={camX}
              onChange={(e) => setCamX(Number(e.target.value))}
              className="flex-1 accent-[#f0b84b]"
              aria-label="Position horizontale"
            />
            <span className="font-mono-nums whitespace-nowrap shrink-0">
              {level.objects.length} objets
            </span>
          </div>
        </div>

        {/* Right Inspector Sidebar */}
        <aside className="w-60 border-l border-white/10 bg-[#0d1419] p-4 overflow-y-auto shrink-0 hidden md:flex flex-col gap-5">
          <div>
            <h3 className="text-xs font-semibold text-[#f5efe6] mb-3">Paramètres du niveau</h3>
            <div className="space-y-3 text-xs">
              <label className="block">
                <span className="text-[#9aaab3]">Ambiance de départ</span>
                <select
                  value={level.initialBiome}
                  onChange={(e) => setLevel((d) => ({ ...d, initialBiome: e.target.value as BiomeId }))}
                  className="mt-1 w-full px-2 py-1.5 bg-white/5 border border-white/10 rounded-lg text-[#f5efe6]"
                >
                  {Object.values(BIOMES).map((b) => (
                    <option key={b.id} value={b.id} className="bg-[#0d1419]">
                      {b.label}
                    </option>
                  ))}
                </select>
              </label>
              <div className="grid grid-cols-2 gap-2">
                <label className="block">
                  <span className="text-[#9aaab3]">Longueur</span>
                  <input
                    type="number"
                    min={60}
                    max={900}
                    value={level.length}
                    onChange={(e) => setLevel((d) => ({ ...d, length: Math.max(60, Number(e.target.value)) }))}
                    className="mt-1 w-full px-2 py-1.5 bg-white/5 border border-white/10 rounded-lg font-mono-nums"
                  />
                </label>
                <label className="block">
                  <span className="text-[#9aaab3]">Vitesse</span>
                  <input
                    type="number"
                    min={5}
                    max={14}
                    step={0.2}
                    value={level.speed}
                    onChange={(e) => setLevel((d) => ({ ...d, speed: Math.max(5, Math.min(14, Number(e.target.value))) }))}
                    className="mt-1 w-full px-2 py-1.5 bg-white/5 border border-white/10 rounded-lg font-mono-nums"
                  />
                </label>
              </div>
            </div>
          </div>

          <div className="h-px bg-white/10" />

          {selectedObj ? (
            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-[#f0b84b]">Objet sélectionné</h3>
                <div className="flex items-center gap-1">
                  <button
                    onClick={duplicateSelected}
                    title="Dupliquer"
                    className="p-1.5 rounded bg-white/5 hover:bg-white/15"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => {
                      mutateLevel((d) => ({ ...d, objects: d.objects.filter((o) => o.id !== selectedObj.id) }));
                      setSelectedId(null);
                    }}
                    title="Supprimer"
                    className="p-1.5 rounded bg-white/5 hover:bg-red-500/30 text-red-300"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <p className="text-[#a6b4bc]">
                {EDITOR_PALETTE.find((p) => p.type === selectedObj.type)?.label ?? selectedObj.type}
              </p>
              <div className="grid grid-cols-2 gap-2">
                <label>
                  <span className="text-[#9aaab3]">X</span>
                  <input
                    type="number"
                    step={0.5}
                    value={selectedObj.x}
                    onChange={(e) => updateSelected({ x: Math.max(0, Number(e.target.value)) })}
                    className="mt-1 w-full px-2 py-1 bg-white/5 border border-white/10 rounded font-mono-nums"
                  />
                </label>
                <label>
                  <span className="text-[#9aaab3]">Y</span>
                  <input
                    type="number"
                    step={0.5}
                    value={selectedObj.y}
                    onChange={(e) => updateSelected({ y: Math.max(0, Number(e.target.value)) })}
                    className="mt-1 w-full px-2 py-1 bg-white/5 border border-white/10 rounded font-mono-nums"
                  />
                </label>
              </div>
              {(selectedObj.type === 'glow_platform' || selectedObj.type === 'pillar' || selectedObj.type === 'lantern_mace') && (
                <div className="grid grid-cols-2 gap-2">
                  {selectedObj.type === 'glow_platform' && (
                    <label>
                      <span className="text-[#9aaab3]">Largeur</span>
                      <input
                        type="number"
                        min={1}
                        max={12}
                        value={selectedObj.w ?? 3}
                        onChange={(e) => updateSelected({ w: Number(e.target.value) })}
                        className="mt-1 w-full px-2 py-1 bg-white/5 border border-white/10 rounded font-mono-nums"
                      />
                    </label>
                  )}
                  {(selectedObj.type === 'pillar' || selectedObj.type === 'lantern_mace') && (
                    <label>
                      <span className="text-[#9aaab3]">Hauteur</span>
                      <input
                        type="number"
                        min={1}
                        max={8}
                        step={0.5}
                        value={selectedObj.h ?? 3}
                        onChange={(e) => updateSelected({ h: Number(e.target.value) })}
                        className="mt-1 w-full px-2 py-1 bg-white/5 border border-white/10 rounded font-mono-nums"
                      />
                    </label>
                  )}
                </div>
              )}
              {selectedObj.type === 'moving_block' && (
                <>
                  <label className="block">
                    <span className="text-[#9aaab3]">Décalage vertical initial</span>
                    <input
                      type="number"
                      step={0.5}
                      value={selectedObj.offsetY ?? -3}
                      onChange={(e) => updateSelected({ offsetY: Number(e.target.value) })}
                      className="mt-1 w-full px-2 py-1 bg-white/5 border border-white/10 rounded font-mono-nums"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[#9aaab3]">Anticipation (sec)</span>
                    <input
                      type="number"
                      min={0.6}
                      max={2.4}
                      step={0.1}
                      value={selectedObj.leadTime ?? 1.1}
                      onChange={(e) => updateSelected({ leadTime: Number(e.target.value) })}
                      className="mt-1 w-full px-2 py-1 bg-white/5 border border-white/10 rounded font-mono-nums"
                    />
                  </label>
                </>
              )}
              {(selectedObj.type === 'pianist_slam' || selectedObj.type === 'pianist_note') && (
                <label className="block">
                  <span className="text-[#9aaab3]">Temps d’alerte (sec)</span>
                  <input
                    type="number"
                    min={0.6}
                    max={2.5}
                    step={0.05}
                    value={selectedObj.leadTime ?? 1.15}
                    onChange={(e) => updateSelected({ leadTime: Number(e.target.value) })}
                    className="mt-1 w-full px-2 py-1 bg-white/5 border border-white/10 rounded font-mono-nums"
                  />
                </label>
              )}
              {selectedObj.type === 'cam_zoom' && (
                <label className="block">
                  <span className="text-[#9aaab3]">Facteur zoom (0.75–1.25)</span>
                  <input
                    type="number"
                    min={0.75}
                    max={1.25}
                    step={0.02}
                    value={selectedObj.value ?? 1.0}
                    onChange={(e) => updateSelected({ value: Number(e.target.value) })}
                    className="mt-1 w-full px-2 py-1 bg-white/5 border border-white/10 rounded font-mono-nums"
                  />
                </label>
              )}
              {selectedObj.type === 'cam_tilt' && (
                <label className="block">
                  <span className="text-[#9aaab3]">Inclinaison (°)</span>
                  <input
                    type="number"
                    min={-5}
                    max={5}
                    step={0.5}
                    value={selectedObj.value ?? 0}
                    onChange={(e) => updateSelected({ value: Number(e.target.value) })}
                    className="mt-1 w-full px-2 py-1 bg-white/5 border border-white/10 rounded font-mono-nums"
                  />
                </label>
              )}
              {selectedObj.type === 'biome_shift' && (
                <label className="block">
                  <span className="text-[#9aaab3]">Nouvelle ambiance</span>
                  <select
                    value={selectedObj.biome ?? 'sunset'}
                    onChange={(e) => updateSelected({ biome: e.target.value as BiomeId })}
                    className="mt-1 w-full px-2 py-1.5 bg-white/5 border border-white/10 rounded text-[#f5efe6]"
                  >
                    {Object.values(BIOMES).map((b) => (
                      <option key={b.id} value={b.id} className="bg-[#0d1419]">
                        {b.label}
                      </option>
                    ))}
                  </select>
                </label>
              )}
            </div>
          ) : (
            <p className="text-xs text-[#7f919b] leading-relaxed">
              Clique sur la grille pour placer l’objet actif. Maintiens Shift ou molette pour naviguer.
            </p>
          )}
        </aside>
      </div>

      {/* Bottom Object Palette Dock */}
      <div className="border-t border-white/10 bg-[#0d1419] px-4 py-2.5 flex flex-col gap-2">
        <div className="flex items-center gap-1.5 overflow-x-auto">
          {EDITOR_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setCategory(cat.id)}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                category === cat.id
                  ? 'bg-white/15 text-[#f0b84b]'
                  : 'text-[#9aaab3] hover:text-white'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
          {EDITOR_PALETTE.filter((p) => p.category === category).map((item) => {
            const active = tool === 'place' && activeType === item.type;
            return (
              <button
                key={item.type}
                onClick={() => {
                  setActiveType(item.type);
                  setTool('place');
                }}
                title={item.hint}
                className={`px-3.5 py-2 text-xs font-medium rounded-lg border transition-all whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#f0b84b] text-[#0c1116] border-[#f0b84b]'
                    : 'bg-white/[0.04] text-[#e6ddd0] border-white/10 hover:bg-white/10'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {promptOpen && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget && !generating) setPromptOpen(false);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
        >
          <div className="w-full max-w-lg rounded-2xl bg-[#120b2c] border-2 border-[#a86eff]/80 p-5 shadow-2xl space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-[#ffd84a]">
                <Sparkles className="w-5 h-5" />
                <h3 className="font-gd text-lg text-[#fff4c2]">Créer une map par description</h3>
              </div>
              <button
                onClick={() => !generating && setPromptOpen(false)}
                className="text-xs px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[#e0d4fa]"
              >
                Fermer
              </button>
            </div>
            <p className="text-xs text-[#cbbce8] leading-relaxed">
              Décris le style, la difficulté, la couleur, la musique (ex : Rush E, Winter Wind, Élise), les modes (cube, vaisseau, vague), les pièges (lustres, lasers, portes électriques, scies, pics jaillissants) et le boss final (piano tiles, ange, démon).
            </p>
            <textarea
              value={promptText}
              onChange={(e) => setPromptText(e.target.value)}
              rows={4}
              placeholder="Ex : Map légendaire rouge enfer sur la musique Rush E avec cube, vaisseau et vague, plein de lasers, lustres qui tombent, portes électriques, un moment noir complet et un boss piano tiles à la fin."
              className="w-full rounded-xl bg-black/45 border border-white/15 focus:border-[#ffd84a] outline-none p-3 text-sm text-white placeholder:text-white/35 resize-none"
            />
            <div className="flex flex-wrap gap-1.5">
              {[
                'Map rapide rouge enfer avec Rush E, lasers, lustres et boss piano tiles',
                'Niveau moyen forêt émeraude calme avec cube, vaisseau et 3 pièces',
                'Map extrême cauchemar noir avec gravité inversée, scies et boss ange',
              ].map((preset) => (
                <button
                  key={preset}
                  onClick={() => setPromptText(preset)}
                  className="text-[11px] px-2.5 py-1 rounded-lg bg-white/8 hover:bg-white/15 text-[#dcd0f5] text-left"
                >
                  {preset}
                </button>
              ))}
            </div>
            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                onClick={() => !generating && setPromptOpen(false)}
                className="px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-[#e6dcf8]"
              >
                Annuler
              </button>
              <button
                disabled={generating || !promptText.trim()}
                onClick={async () => {
                  const text = promptText.trim();
                  if (!text) return;
                  setGenerating(true);
                  try {
                    const generated = await generateLevelFromPrompt(text);
                    mutateLevel(() => ({
                      ...generated,
                      id: level.id,
                      isOfficial: level.isOfficial,
                    }));
                    setCamX(0);
                    setSelectedId(null);
                    setIssues(validateLevel(generated));
                    setPromptOpen(false);
                    showToast(`Map "${generated.title}" créée (${generated.objects.length} objets) !`);
                  } finally {
                    setGenerating(false);
                  }
                }}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#ffd84a] hover:bg-[#ffe478] text-[#120b2c] font-bold text-xs disabled:opacity-50"
              >
                <Sparkles className="w-3.5 h-3.5" />
                {generating ? 'Génération...' : 'Générer ma map'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
