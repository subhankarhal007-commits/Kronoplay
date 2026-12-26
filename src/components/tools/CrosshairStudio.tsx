import { useMemo, useState } from 'react';
import { Check, Copy, RotateCcw } from 'lucide-react';
import { copyToClipboard } from '../../utils/storage';

interface CrosshairConfig {
  color: string;
  length: number;
  thickness: number;
  gap: number;
  opacity: number;
  outline: boolean;
  outlineThickness: number;
  centerDot: boolean;
  dotSize: number;
  tStyle: boolean;
}

const DEFAULT_CONFIG: CrosshairConfig = {
  color: '#34D399',
  length: 8,
  thickness: 2,
  gap: 4,
  opacity: 0.95,
  outline: true,
  outlineThickness: 1,
  centerDot: false,
  dotSize: 2,
  tStyle: false,
};

const COLOR_OPTIONS = [
  { name: 'Mint', value: '#34D399' },
  { name: 'White', value: '#F8FAFC' },
  { name: 'Amber', value: '#F59E0B' },
  { name: 'Cyan', value: '#38BDF8' },
  { name: 'Coral', value: '#FB7185' },
  { name: 'Lime', value: '#A3E635' },
];

const BACKDROPS = [
  { id: 'dark', label: 'Mid Corridor', className: 'bg-gradient-to-br from-[#1C212A] via-[#2A303B] to-[#12161D]' },
  { id: 'sand', label: 'Desert Wall', className: 'bg-gradient-to-br from-[#A68A64] via-[#B89D77] to-[#7D6447]' },
  { id: 'sky', label: 'Bright Sky', className: 'bg-gradient-to-br from-[#648EB8] via-[#89B0D4] to-[#4F7296]' },
  { id: 'grid', label: 'Range Grid', className: 'bg-[#161920]' },
];

const PRO_PRESETS: { name: string; config: Partial<CrosshairConfig> }[] = [
  { name: 'Crisp Dot', config: { color: '#F8FAFC', length: 0, thickness: 2, gap: 0, centerDot: true, dotSize: 3, outline: true, outlineThickness: 1, tStyle: false } },
  { name: 'Compact Plus', config: { color: '#34D399', length: 5, thickness: 2, gap: 2, centerDot: false, outline: false, tStyle: false } },
  { name: 'T-Tapper', config: { color: '#38BDF8', length: 6, thickness: 2, gap: 3, centerDot: false, outline: true, outlineThickness: 1, tStyle: true } },
  { name: 'Wide Focus', config: { color: '#F59E0B', length: 10, thickness: 2, gap: 6, centerDot: true, dotSize: 2, outline: true, outlineThickness: 1, tStyle: false } },
];

export function CrosshairStudio() {
  const [config, setConfig] = useState<CrosshairConfig>(DEFAULT_CONFIG);
  const [backdrop, setBackdrop] = useState('dark');
  const [exportFormat, setExportFormat] = useState<'valorant' | 'cs2'>('valorant');
  const [copied, setCopied] = useState(false);

  const activeBackdrop = BACKDROPS.find((b) => b.id === backdrop) ?? BACKDROPS[0];

  const exportCode = useMemo(() => {
    const colorMap: Record<string, { val: number; r: number; g: number; b: number }> = {
      '#34D399': { val: 1, r: 52, g: 211, b: 153 },
      '#F8FAFC': { val: 0, r: 248, g: 250, b: 252 },
      '#F59E0B': { val: 4, r: 245, g: 158, b: 11 },
      '#38BDF8': { val: 5, r: 56, g: 189, b: 248 },
      '#FB7185': { val: 6, r: 251, g: 113, b: 133 },
      '#A3E635': { val: 2, r: 163, g: 230, b: 53 },
    };
    const c = colorMap[config.color] ?? colorMap['#34D399'];

    if (exportFormat === 'valorant') {
      const parts = [
        '0',
        'P',
        `c;${c.val}`,
        `h;${config.outline ? 1 : 0}`,
        `t;${config.outlineThickness}`,
        `d;${config.centerDot ? 1 : 0}`,
        `z;${config.dotSize}`,
        `0t;${config.thickness}`,
        `0l;${config.length}`,
        `0o;${config.gap}`,
        `0a;${config.opacity.toFixed(2)}`,
        '0f;0',
        '1b;0',
      ];
      return parts.join(';');
    }

    return [
      `cl_crosshairsize ${(config.length * 0.5).toFixed(1)}`,
      `cl_crosshairthickness ${(config.thickness * 0.5).toFixed(1)}`,
      `cl_crosshairgap ${config.gap - 4}`,
      `cl_crosshairalpha ${Math.round(config.opacity * 255)}`,
      `cl_crosshairdot ${config.centerDot ? 1 : 0}`,
      `cl_crosshair_drawoutline ${config.outline ? 1 : 0}`,
      `cl_crosshair_outlinethickness ${config.outlineThickness}`,
      `cl_crosshair_t ${config.tStyle ? 1 : 0}`,
      `cl_crosshaircolor_r ${c.r}`,
      `cl_crosshaircolor_g ${c.g}`,
      `cl_crosshaircolor_b ${c.b}`,
    ].join('; ');
  }, [config, exportFormat]);

  const handleCopy = async () => {
    const ok = await copyToClipboard(exportCode);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const outlineShadow = config.outline
    ? `0 0 0 ${config.outlineThickness}px rgba(0, 0, 0, 0.85)`
    : 'none';

  const update = <K extends keyof CrosshairConfig>(key: K, value: CrosshairConfig[K]) => {
    setConfig((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <div className="lg:col-span-7 space-y-4">
        <div
          className={`relative h-[320px] sm:h-[360px] rounded-xl border border-white/10 overflow-hidden flex items-center justify-center ${activeBackdrop.className}`}
        >
          {backdrop === 'grid' && (
            <div
              className="absolute inset-0 opacity-25"
              style={{
                backgroundImage:
                  'linear-gradient(to right, rgba(255,255,255,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.16) 1px, transparent 1px)',
                backgroundSize: '28px 28px',
              }}
            />
          )}

          {/* Simulated head-level silhouette target */}
          <div className="absolute flex flex-col items-center opacity-20 pointer-events-none select-none">
            <div className="w-9 h-9 rounded-full bg-black" />
            <div className="w-16 h-20 rounded-t-2xl bg-black mt-1.5" />
          </div>

          {/* Live crosshair */}
          <div className="relative z-10 pointer-events-none" style={{ opacity: config.opacity }}>
            {config.length > 0 && !config.tStyle && (
              <span
                style={{
                  position: 'absolute',
                  width: `${config.thickness}px`,
                  height: `${config.length}px`,
                  backgroundColor: config.color,
                  boxShadow: outlineShadow,
                  left: '50%',
                  bottom: `${config.gap}px`,
                  transform: 'translateX(-50%)',
                }}
              />
            )}
            {config.length > 0 && (
              <>
                <span
                  style={{
                    position: 'absolute',
                    width: `${config.thickness}px`,
                    height: `${config.length}px`,
                    backgroundColor: config.color,
                    boxShadow: outlineShadow,
                    left: '50%',
                    top: `${config.gap}px`,
                    transform: 'translateX(-50%)',
                  }}
                />
                <span
                  style={{
                    position: 'absolute',
                    height: `${config.thickness}px`,
                    width: `${config.length}px`,
                    backgroundColor: config.color,
                    boxShadow: outlineShadow,
                    top: '50%',
                    right: `${config.gap}px`,
                    transform: 'translateY(-50%)',
                  }}
                />
                <span
                  style={{
                    position: 'absolute',
                    height: `${config.thickness}px`,
                    width: `${config.length}px`,
                    backgroundColor: config.color,
                    boxShadow: outlineShadow,
                    top: '50%',
                    left: `${config.gap}px`,
                    transform: 'translateY(-50%)',
                  }}
                />
              </>
            )}
            {config.centerDot && (
              <span
                style={{
                  position: 'absolute',
                  width: `${config.dotSize}px`,
                  height: `${config.dotSize}px`,
                  backgroundColor: config.color,
                  boxShadow: outlineShadow,
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                }}
              />
            )}
          </div>

          <div className="absolute bottom-3 left-3 flex flex-wrap gap-1 bg-black/50 backdrop-blur-sm p-1 rounded-lg">
            {BACKDROPS.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setBackdrop(b.id)}
                className={`px-2.5 py-1 rounded-md text-xs transition-colors whitespace-nowrap shrink-0 ${
                  backdrop === b.id ? 'bg-white text-[#0B0D11] font-medium' : 'text-white/80 hover:text-white'
                }`}
              >
                {b.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {PRO_PRESETS.map((preset) => (
              <button
                key={preset.name}
                type="button"
                onClick={() => setConfig({ ...DEFAULT_CONFIG, ...preset.config })}
                className="px-3 py-1.5 rounded-md bg-[#1A1E26] border border-white/8 text-xs text-[#CBD0D8] hover:text-white hover:border-[#E87A35]/60 transition-colors whitespace-nowrap shrink-0"
              >
                {preset.name}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setConfig(DEFAULT_CONFIG)}
            className="inline-flex items-center gap-1.5 text-xs text-[#98A0AC] hover:text-white transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>

        <div className="bg-[#0B0D11] border border-white/10 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-1 p-1 bg-[#1A1E26] rounded-lg">
              <button
                type="button"
                onClick={() => setExportFormat('valorant')}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  exportFormat === 'valorant' ? 'bg-[#E87A35] text-[#0B0D11]' : 'text-[#98A0AC] hover:text-white'
                }`}
              >
                Valorant code
              </button>
              <button
                type="button"
                onClick={() => setExportFormat('cs2')}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  exportFormat === 'cs2' ? 'bg-[#E87A35] text-[#0B0D11]' : 'text-[#98A0AC] hover:text-white'
                }`}
              >
                CS2 console
              </button>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="h-8 px-3 rounded-lg bg-[#1A1E26] border border-white/12 text-xs font-medium text-[#F2F3F5] hover:border-[#E87A35]/70 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[#4ADE80]" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy Code'}
            </button>
          </div>
          <p className="font-mono text-xs text-[#CBD0D8] break-all leading-relaxed select-all">
            {exportCode}
          </p>
        </div>
      </div>

      <div className="lg:col-span-5 space-y-5">
        <div>
          <span className="block text-xs font-medium text-[#98A0AC] mb-2.5">Color</span>
          <div className="flex flex-wrap gap-2">
            {COLOR_OPTIONS.map((c) => (
              <button
                key={c.value}
                type="button"
                onClick={() => update('color', c.value)}
                aria-label={`Select ${c.name} color`}
                className={`h-9 px-3 rounded-lg border text-xs inline-flex items-center gap-2 transition-colors ${
                  config.color === c.value
                    ? 'border-[#E87A35] bg-[#1A1E26] text-white'
                    : 'border-white/10 bg-[#0B0D11] text-[#98A0AC] hover:text-white'
                }`}
              >
                <span className="w-3 h-3 rounded-sm" style={{ backgroundColor: c.value }} />
                {c.name}
              </button>
            ))}
          </div>
        </div>

        <SliderField label="Line length" value={config.length} min={0} max={20} onChange={(v) => update('length', v)} unit="px" />
        <SliderField label="Thickness" value={config.thickness} min={1} max={6} onChange={(v) => update('thickness', v)} unit="px" />
        <SliderField label="Center gap" value={config.gap} min={0} max={16} onChange={(v) => update('gap', v)} unit="px" />
        <SliderField label="Opacity" value={Math.round(config.opacity * 100)} min={20} max={100} onChange={(v) => update('opacity', v / 100)} unit="%" />

        <div className="pt-4 border-t border-white/8 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <label className="flex items-center gap-2 text-xs text-[#CBD0D8] cursor-pointer">
            <input
              type="checkbox"
              checked={config.outline}
              onChange={(e) => update('outline', e.target.checked)}
              className="accent-[#E87A35] w-4 h-4 rounded"
            />
            Outline
          </label>
          <label className="flex items-center gap-2 text-xs text-[#CBD0D8] cursor-pointer">
            <input
              type="checkbox"
              checked={config.centerDot}
              onChange={(e) => update('centerDot', e.target.checked)}
              className="accent-[#E87A35] w-4 h-4 rounded"
            />
            Center dot
          </label>
          <label className="flex items-center gap-2 text-xs text-[#CBD0D8] cursor-pointer">
            <input
              type="checkbox"
              checked={config.tStyle}
              onChange={(e) => update('tStyle', e.target.checked)}
              className="accent-[#E87A35] w-4 h-4 rounded"
            />
            T-style
          </label>
        </div>

        {config.centerDot && (
          <SliderField label="Dot size" value={config.dotSize} min={1} max={6} onChange={(v) => update('dotSize', v)} unit="px" />
        )}
        {config.outline && (
          <SliderField label="Outline thickness" value={config.outlineThickness} min={1} max={3} onChange={(v) => update('outlineThickness', v)} unit="px" />
        )}
      </div>
    </div>
  );
}

interface SliderFieldProps {
  label: string;
  value: number;
  min: number;
  max: number;
  unit: string;
  onChange: (value: number) => void;
}

function SliderField({ label, value, min, max, unit, onChange }: SliderFieldProps) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="text-[#98A0AC]">{label}</span>
        <span className="font-mono tabular-nums text-[#F2F3F5]">
          {value}
          {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full"
      />
    </div>
  );
}
