import { useMemo, useState } from 'react';
import { ArrowLeftRight, Bookmark, Check, Copy, Monitor, Smartphone } from 'lucide-react';
import type { SavedSensPreset } from '../../types';
import { copyToClipboard, formatShortDate } from '../../utils/storage';

interface GameSpec {
  id: string;
  name: string;
  yaw: number;
  defaultSens: number;
  decimals: number;
}

export const GAME_SPECS: GameSpec[] = [
  { id: 'valorant', name: 'Valorant', yaw: 0.07, defaultSens: 0.35, decimals: 3 },
  { id: 'cs2', name: 'Counter-Strike 2', yaw: 0.022, defaultSens: 1.11, decimals: 3 },
  { id: 'apex', name: 'Apex Legends', yaw: 0.022, defaultSens: 1.2, decimals: 3 },
  { id: 'overwatch2', name: 'Overwatch 2', yaw: 0.0066, defaultSens: 3.7, decimals: 2 },
  { id: 'cod', name: 'Call of Duty', yaw: 0.0066, defaultSens: 3.7, decimals: 2 },
  { id: 'fortnite', name: 'Fortnite', yaw: 0.5555, defaultSens: 0.044, decimals: 3 },
  { id: 'r6', name: 'Rainbow Six Siege', yaw: 0.005729578, defaultSens: 4.3, decimals: 2 },
];

const DPI_PRESETS = [400, 800, 1200, 1600, 3200];

interface SensitivityConverterProps {
  onSavePreset: (preset: SavedSensPreset) => void;
  initialPreset?: SavedSensPreset | null;
}

export function SensitivityConverter({ onSavePreset, initialPreset }: SensitivityConverterProps) {
  const [platformMode, setPlatformMode] = useState<'pc' | 'bgmi' | 'freefire'>('pc');
  const [fromId, setFromId] = useState(initialPreset?.fromGame ?? 'valorant');
  const [toId, setToId] = useState(initialPreset?.toGame ?? 'cs2');
  const [dpi, setDpi] = useState<string>(String(initialPreset?.dpi ?? 800));
  const [sourceSens, setSourceSens] = useState<string>(String(initialPreset?.sourceSens ?? 0.35));
  const [targetDpi, setTargetDpi] = useState<string>(String(initialPreset?.dpi ?? 800));
  const [sameDpi, setSameDpi] = useState(true);
  const [presetLabel, setPresetLabel] = useState('');
  const [copied, setCopied] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  // Mobile calculator states (BGMI & Free Fire)
  const [bgmiDevice, setBgmiDevice] = useState<'low' | 'mid' | 'high'>('mid');
  const [bgmiClaw, setBgmiClaw] = useState<'2' | '3' | '4' | '5'>('4');
  const [bgmiGyro, setBgmiGyro] = useState<'always' | 'scope' | 'off'>('always');

  const [ffRam, setFfRam] = useState<'4gb' | '6gb' | '8gb'>('6gb');
  const [ffStyle, setFfStyle] = useState<'balanced' | 'onetap' | 'rush'>('onetap');
  const [ffScreen, setFfScreen] = useState<'compact' | 'standard' | 'large'>('standard');

  const fromGame = GAME_SPECS.find((g) => g.id === fromId) ?? GAME_SPECS[0];
  const toGame = GAME_SPECS.find((g) => g.id === toId) ?? GAME_SPECS[1];

  const metrics = useMemo(() => {
    const s = Math.max(0.0001, parseFloat(sourceSens) || 0);
    const d1 = Math.max(50, parseFloat(dpi) || 800);
    const d2 = sameDpi ? d1 : Math.max(50, parseFloat(targetDpi) || d1);
    const degPerCount = s * fromGame.yaw;
    const inches360 = degPerCount > 0 ? 360 / (degPerCount * d1) : 0;
    const cm360 = inches360 * 2.54;
    const converted = (s * fromGame.yaw * d1) / (toGame.yaw * d2);
    const edpiSource = s * d1;
    const edpiTarget = converted * d2;

    return {
      converted,
      cm360,
      inches360,
      edpiSource,
      edpiTarget,
      d1,
      d2,
      s,
    };
  }, [sourceSens, dpi, targetDpi, sameDpi, fromGame, toGame]);

  const bgmiValues = useMemo(() => {
    const deviceBoost = bgmiDevice === 'low' ? 1.08 : bgmiDevice === 'high' ? 0.96 : 1;
    const clawOffset = bgmiClaw === '2' ? 1.04 : bgmiClaw === '5' ? 0.95 : bgmiClaw === '4' ? 0.98 : 1.01;
    const scale = (base: number, min = 10, max = 400) => Math.min(max, Math.max(min, Math.round(base * deviceBoost * clawOffset)));
    const gyroMult = bgmiGyro === 'off' ? 0 : bgmiGyro === 'scope' ? 0.9 : 1;

    return {
      camera: [
        { label: 'TPP No Scope', value: scale(115, 60, 200) },
        { label: 'FPP No Scope', value: scale(102, 55, 180) },
        { label: 'Red Dot / Holo', value: scale(56, 30, 100) },
        { label: '2x Scope', value: scale(38, 20, 80) },
        { label: '3x Scope', value: scale(26, 15, 60) },
        { label: '4x Scope', value: scale(20, 10, 50) },
        { label: '6x Scope', value: scale(14, 8, 35) },
      ],
      ads: [
        { label: 'TPP No Scope', value: scale(105, 50, 180) },
        { label: 'Red Dot / Holo', value: scale(54, 25, 100) },
        { label: '2x Scope', value: scale(36, 20, 75) },
        { label: '3x Scope', value: scale(24, 14, 55) },
        { label: '4x Scope', value: scale(18, 10, 45) },
        { label: '6x Scope', value: scale(12, 8, 30) },
      ],
      gyro: [
        { label: 'TPP No Scope', value: gyroMult ? scale(320 * gyroMult, 120, 400) : 0 },
        { label: 'Red Dot / Holo', value: gyroMult ? scale(300 * gyroMult, 120, 400) : 0 },
        { label: '2x Scope', value: gyroMult ? scale(260 * gyroMult, 100, 380) : 0 },
        { label: '3x Scope', value: gyroMult ? scale(220 * gyroMult, 80, 340) : 0 },
        { label: '4x Scope', value: gyroMult ? scale(180 * gyroMult, 70, 300) : 0 },
        { label: '6x Scope', value: gyroMult ? scale(110 * gyroMult, 40, 220) : 0 },
      ],
    };
  }, [bgmiDevice, bgmiClaw, bgmiGyro]);

  const ffValues = useMemo(() => {
    const ramOffset = ffRam === '4gb' ? 12 : ffRam === '8gb' ? -6 : 2;
    const styleOffset = ffStyle === 'onetap' ? 10 : ffStyle === 'rush' ? 6 : 0;
    const screenOffset = ffScreen === 'compact' ? 5 : ffScreen === 'large' ? -5 : 0;
    const clamp = (v: number) => Math.min(200, Math.max(40, Math.round(v + ramOffset + styleOffset + screenOffset)));
    const fireBtn = ffScreen === 'compact' ? 42 : ffScreen === 'large' ? 52 : ffStyle === 'onetap' ? 45 : 49;

    return {
      rows: [
        { label: 'General', value: clamp(168), note: 'Fast drag headshots & 360° turns' },
        { label: 'Red Dot', value: clamp(152), note: 'Close-to-mid SMG & AR tracking' },
        { label: '2x Scope', value: clamp(134), note: 'Controlled mid-range spray' },
        { label: '4x Scope', value: clamp(118), note: 'Long-range tap shots' },
        { label: 'Sniper Scope', value: Math.min(120, Math.max(35, Math.round(68 + ramOffset * 0.5))), note: 'Quick-scope flick stability' },
        { label: 'Free Look', value: clamp(110), note: 'Awareness checks while rotating' },
      ],
      fireButtonSize: fireBtn,
      recommendedDpi: ffRam === '4gb' ? '480 – 540' : ffRam === '6gb' ? '450 – 500' : '411 – 460',
    };
  }, [ffRam, ffStyle, ffScreen]);

  const allGamesTable = useMemo(() => {
    const s = Math.max(0.0001, parseFloat(sourceSens) || 0);
    const d1 = Math.max(50, parseFloat(dpi) || 800);
    const d2 = sameDpi ? d1 : Math.max(50, parseFloat(targetDpi) || d1);
    return GAME_SPECS.map((game) => ({
      ...game,
      value: (s * fromGame.yaw * d1) / (game.yaw * d2),
    }));
  }, [sourceSens, dpi, targetDpi, sameDpi, fromGame]);

  const handleSwap = () => {
    const nextFrom = toId;
    const nextTo = fromId;
    setFromId(nextFrom);
    setToId(nextTo);
    setSourceSens(metrics.converted.toFixed(toGame.decimals));
  };

  const handleCopy = async () => {
    const text = `${toGame.name}: ${metrics.converted.toFixed(toGame.decimals)} (${metrics.d2} DPI · ${metrics.cm360.toFixed(2)} cm/360°)`;
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleCopyMobile = async (title: string, lines: string[]) => {
    const ok = await copyToClipboard([title, ...lines].join('\n'));
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleSave = () => {
    const label = presetLabel.trim() || `${fromGame.name} to ${toGame.name}`;
    onSavePreset({
      id: `sens-${Date.now()}`,
      label,
      fromGame: fromGame.id,
      toGame: toGame.id,
      dpi: metrics.d1,
      sourceSens: Number(metrics.s.toFixed(4)),
      targetSens: Number(metrics.converted.toFixed(toGame.decimals)),
      cm360: Number(metrics.cm360.toFixed(2)),
      createdAt: formatShortDate(),
    });
    setPresetLabel('');
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  const feelProfile =
    metrics.cm360 < 28 ? 'High sensitivity · Wrist aim' : metrics.cm360 < 48 ? 'Balanced · Hybrid arm & wrist' : 'Low sensitivity · Arm aim';

  return (
    <div className="space-y-8">
      {/* Platform switcher: PC / BGMI / Free Fire */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex items-center gap-1 p-1 bg-[#0B0D11] border border-white/10 rounded-lg">
          <button
            type="button"
            onClick={() => setPlatformMode('pc')}
            className={`px-3.5 py-1.5 rounded-md text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
              platformMode === 'pc' ? 'bg-[#E87A35] text-[#0B0D11] font-semibold' : 'text-[#98A0AC] hover:text-white'
            }`}
          >
            <Monitor className="w-3.5 h-3.5" />
            PC Shooters
          </button>
          <button
            type="button"
            onClick={() => setPlatformMode('bgmi')}
            className={`px-3.5 py-1.5 rounded-md text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
              platformMode === 'bgmi' ? 'bg-[#E87A35] text-[#0B0D11] font-semibold' : 'text-[#98A0AC] hover:text-white'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            BGMI Mobile
          </button>
          <button
            type="button"
            onClick={() => setPlatformMode('freefire')}
            className={`px-3.5 py-1.5 rounded-md text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
              platformMode === 'freefire' ? 'bg-[#E87A35] text-[#0B0D11] font-semibold' : 'text-[#98A0AC] hover:text-white'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            Free Fire
          </button>
        </div>
        <span className="text-xs text-[#6C7482]">
          {platformMode === 'pc'
            ? 'Valorant · CS2 · Apex · OW2 · CoD · Fortnite · R6'
            : platformMode === 'bgmi'
              ? 'Camera · ADS · Gyroscope tuning'
              : 'Headshot drag scale · Fire button & DPI guide'}
        </span>
      </div>

      {platformMode === 'bgmi' ? (
        <div className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-6 pb-6 border-b border-white/8">
            <div className="flex flex-wrap gap-6">
              <div>
                <span className="block text-xs text-[#98A0AC] mb-2">Device tier</span>
                <div className="flex gap-1.5">
                  {([
                    { id: 'low', label: '30–40 FPS' },
                    { id: 'mid', label: '60 FPS' },
                    { id: 'high', label: '90–120 FPS' },
                  ] as const).map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setBgmiDevice(d.id)}
                      className={`px-3 py-1.5 rounded-md text-xs transition-colors whitespace-nowrap shrink-0 ${
                        bgmiDevice === d.id ? 'bg-[#E87A35] text-[#0B0D11] font-semibold' : 'bg-[#1A1E26] text-[#98A0AC] hover:text-white'
                      }`}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="block text-xs text-[#98A0AC] mb-2">Control layout</span>
                <div className="flex gap-1.5">
                  {(['2', '3', '4', '5'] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setBgmiClaw(f)}
                      className={`px-3 py-1.5 rounded-md text-xs transition-colors whitespace-nowrap shrink-0 ${
                        bgmiClaw === f ? 'bg-[#E87A35] text-[#0B0D11] font-semibold' : 'bg-[#1A1E26] text-[#98A0AC] hover:text-white'
                      }`}
                    >
                      {f}-finger
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="block text-xs text-[#98A0AC] mb-2">Gyroscope</span>
                <div className="flex gap-1.5">
                  {([
                    { id: 'always', label: 'Always on' },
                    { id: 'scope', label: 'Scope on' },
                    { id: 'off', label: 'Off' },
                  ] as const).map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setBgmiGyro(g.id)}
                      className={`px-3 py-1.5 rounded-md text-xs transition-colors whitespace-nowrap shrink-0 ${
                        bgmiGyro === g.id ? 'bg-[#E87A35] text-[#0B0D11] font-semibold' : 'bg-[#1A1E26] text-[#98A0AC] hover:text-white'
                      }`}
                    >
                      {g.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                handleCopyMobile(
                  `BGMI Sensitivity (${bgmiClaw}-finger · ${bgmiDevice === 'low' ? '30-40' : bgmiDevice === 'high' ? '90-120' : '60'} FPS · Gyro ${bgmiGyro})`,
                  [
                    `Camera: ${bgmiValues.camera.map((r) => `${r.label} ${r.value}%`).join(' · ')}`,
                    `ADS: ${bgmiValues.ads.map((r) => `${r.label} ${r.value}%`).join(' · ')}`,
                    bgmiGyro === 'off' ? 'Gyroscope: Off' : `Gyro: ${bgmiValues.gyro.map((r) => `${r.label} ${r.value}%`).join(' · ')}`,
                  ]
                )
              }
              className="h-9 px-4 rounded-lg bg-[#E87A35] text-[#0B0D11] text-xs font-semibold hover:bg-[#F28A48] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy BGMI Settings'}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <MobileSensColumn title="Camera" rows={bgmiValues.camera} />
            <MobileSensColumn title="ADS (No-Recoil)" rows={bgmiValues.ads} />
            <MobileSensColumn
              title="Gyroscope"
              rows={bgmiValues.gyro}
              emptyNote={bgmiGyro === 'off' ? 'Gyroscope turned off' : undefined}
            />
          </div>
        </div>
      ) : platformMode === 'freefire' ? (
        <div className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-6 pb-6 border-b border-white/8">
            <div className="flex flex-wrap gap-6">
              <div>
                <span className="block text-xs text-[#98A0AC] mb-2">Device RAM</span>
                <div className="flex gap-1.5">
                  {([
                    { id: '4gb', label: '4 GB' },
                    { id: '6gb', label: '6 GB' },
                    { id: '8gb', label: '8+ GB' },
                  ] as const).map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setFfRam(r.id)}
                      className={`px-3 py-1.5 rounded-md text-xs transition-colors whitespace-nowrap shrink-0 ${
                        ffRam === r.id ? 'bg-[#E87A35] text-[#0B0D11] font-semibold' : 'bg-[#1A1E26] text-[#98A0AC] hover:text-white'
                      }`}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="block text-xs text-[#98A0AC] mb-2">Playstyle</span>
                <div className="flex gap-1.5">
                  {([
                    { id: 'balanced', label: 'Balanced' },
                    { id: 'onetap', label: 'One-tap' },
                    { id: 'rush', label: 'Close rush' },
                  ] as const).map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setFfStyle(s.id)}
                      className={`px-3 py-1.5 rounded-md text-xs transition-colors whitespace-nowrap shrink-0 ${
                        ffStyle === s.id ? 'bg-[#E87A35] text-[#0B0D11] font-semibold' : 'bg-[#1A1E26] text-[#98A0AC] hover:text-white'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="block text-xs text-[#98A0AC] mb-2">Screen size</span>
                <div className="flex gap-1.5">
                  {([
                    { id: 'compact', label: 'Compact' },
                    { id: 'standard', label: 'Standard' },
                    { id: 'large', label: 'Large' },
                  ] as const).map((sc) => (
                    <button
                      key={sc.id}
                      type="button"
                      onClick={() => setFfScreen(sc.id)}
                      className={`px-3 py-1.5 rounded-md text-xs transition-colors whitespace-nowrap shrink-0 ${
                        ffScreen === sc.id ? 'bg-[#E87A35] text-[#0B0D11] font-semibold' : 'bg-[#1A1E26] text-[#98A0AC] hover:text-white'
                      }`}
                    >
                      {sc.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                handleCopyMobile(
                  `Free Fire Sensitivity (${ffRam.toUpperCase()} · ${ffStyle} · ${ffScreen} screen)`,
                  [
                    ...ffValues.rows.map((r) => `${r.label}: ${r.value}`),
                    `Fire Button Size: ${ffValues.fireButtonSize}%`,
                    `Optional Android DPI: ${ffValues.recommendedDpi}`,
                  ]
                )
              }
              className="h-9 px-4 rounded-lg bg-[#E87A35] text-[#0B0D11] text-xs font-semibold hover:bg-[#F28A48] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy Free Fire Settings'}
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8">
              <ul className="divide-y divide-white/8 border-t border-b border-white/8">
                {ffValues.rows.map((row) => (
                  <li key={row.label} className="py-3.5 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-medium text-[#F2F3F5]">{row.label}</p>
                      <p className="text-xs text-[#6C7482]">{row.note}</p>
                    </div>
                    <div className="flex items-center gap-4 shrink-0">
                      <div className="w-28 h-1.5 rounded-full bg-white/10 overflow-hidden hidden sm:block">
                        <div
                          className="h-full bg-[#E87A35] rounded-full"
                          style={{ width: `${Math.min(100, (row.value / 200) * 100)}%` }}
                        />
                      </div>
                      <span className="font-mono tabular-nums text-lg font-semibold text-white w-10 text-right">
                        {row.value}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-4 bg-[#0B0D11] border border-white/10 rounded-xl p-6 space-y-5">
              <div>
                <p className="text-xs text-[#6C7482]">Suggested fire button size</p>
                <p className="text-4xl font-mono tabular-nums font-semibold text-[#E87A35] mt-1">
                  {ffValues.fireButtonSize}%
                </p>
              </div>
              <div className="pt-4 border-t border-white/8">
                <p className="text-xs text-[#6C7482]">Optional Android DPI range</p>
                <p className="text-lg font-mono tabular-nums text-white mt-0.5">{ffValues.recommendedDpi}</p>
                <p className="text-xs text-[#98A0AC] mt-2 leading-relaxed">
                  Only adjust DPI gently if you already use Developer Options; test inside Training Grounds before ranked matches.
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] gap-4 items-end">
            <div>
              <label htmlFor="from-game" className="block text-xs font-medium text-[#98A0AC] mb-2">
                Source game
              </label>
              <select
                id="from-game"
                value={fromId}
                onChange={(e) => setFromId(e.target.value)}
                className="w-full h-11 rounded-lg bg-[#0B0D11] border border-white/12 px-3.5 text-sm text-[#F2F3F5] focus:border-[#E87A35] transition-colors"
              >
                {GAME_SPECS.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={handleSwap}
              aria-label="Swap source and target games"
              className="h-11 w-11 rounded-lg bg-[#1A1E26] border border-white/12 flex items-center justify-center text-[#D4D8DF] hover:text-white hover:border-[#E87A35]/70 transition-colors shrink-0 self-end mx-auto sm:mx-0"
            >
              <ArrowLeftRight className="w-4 h-4" />
            </button>

            <div>
              <label htmlFor="to-game" className="block text-xs font-medium text-[#98A0AC] mb-2">
                Target game
              </label>
              <select
                id="to-game"
                value={toId}
                onChange={(e) => setToId(e.target.value)}
                className="w-full h-11 rounded-lg bg-[#0B0D11] border border-white/12 px-3.5 text-sm text-[#F2F3F5] focus:border-[#E87A35] transition-colors"
              >
                {GAME_SPECS.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="source-sens" className="block text-xs font-medium text-[#98A0AC] mb-2">
                In-game sensitivity ({fromGame.name})
              </label>
              <input
                id="source-sens"
                type="number"
                step="0.01"
                min="0.001"
                value={sourceSens}
                onChange={(e) => setSourceSens(e.target.value)}
                className="w-full h-11 rounded-lg bg-[#0B0D11] border border-white/12 px-3.5 text-sm font-mono tabular-nums text-[#F2F3F5] focus:border-[#E87A35]"
              />
            </div>

            <div>
              <label htmlFor="source-dpi" className="block text-xs font-medium text-[#98A0AC] mb-2">
                Mouse DPI
              </label>
              <input
                id="source-dpi"
                type="number"
                step="50"
                min="100"
                value={dpi}
                onChange={(e) => setDpi(e.target.value)}
                className="w-full h-11 rounded-lg bg-[#0B0D11] border border-white/12 px-3.5 text-sm font-mono tabular-nums text-[#F2F3F5] focus:border-[#E87A35]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
            <div className="flex flex-wrap items-center gap-1.5">
              {DPI_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setDpi(String(preset))}
                  className={`px-3 py-1.5 rounded-md text-xs font-mono tabular-nums transition-colors whitespace-nowrap shrink-0 ${
                    Number(dpi) === preset
                      ? 'bg-[#E87A35] text-[#0B0D11] font-semibold'
                      : 'bg-[#1A1E26] text-[#98A0AC] hover:text-white'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>

            <label className="inline-flex items-center gap-2 text-xs text-[#98A0AC] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={sameDpi}
                onChange={(e) => setSameDpi(e.target.checked)}
                className="accent-[#E87A35] w-4 h-4 rounded"
              />
              Use same DPI for target
            </label>
          </div>

          {!sameDpi && (
            <div className="max-w-xs">
              <label htmlFor="target-dpi" className="block text-xs font-medium text-[#98A0AC] mb-2">
                Target DPI ({toGame.name})
              </label>
              <input
                id="target-dpi"
                type="number"
                step="50"
                min="100"
                value={targetDpi}
                onChange={(e) => setTargetDpi(e.target.value)}
                className="w-full h-11 rounded-lg bg-[#0B0D11] border border-white/12 px-3.5 text-sm font-mono tabular-nums text-[#F2F3F5] focus:border-[#E87A35]"
              />
            </div>
          )}

          <div className="pt-4 border-t border-white/8 flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              placeholder="Optional preset name (e.g. Weekend Scrim)"
              value={presetLabel}
              onChange={(e) => setPresetLabel(e.target.value)}
              className="flex-1 h-10 rounded-lg bg-[#0B0D11] border border-white/12 px-3.5 text-sm text-[#F2F3F5] placeholder:text-[#6C7482] focus:border-[#E87A35]"
            />
            <button
              type="button"
              onClick={handleSave}
              className="h-10 px-4 rounded-lg bg-[#1A1E26] border border-white/12 text-xs font-medium text-[#F2F3F5] hover:border-[#E87A35]/70 transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
            >
              {savedNotice ? <Check className="w-3.5 h-3.5 text-[#4ADE80]" /> : <Bookmark className="w-3.5 h-3.5" />}
              {savedNotice ? 'Saved to Vault' : 'Save Preset'}
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 bg-[#0B0D11] border border-white/10 rounded-xl p-6 space-y-6">
          <div>
            <p className="text-xs text-[#98A0AC] mb-1">
              {toGame.name} · {metrics.d2} DPI
            </p>
            <div className="flex items-baseline justify-between gap-4">
              <p className="text-4xl sm:text-5xl font-semibold font-mono tabular-nums tracking-tight text-white">
                {metrics.converted.toFixed(toGame.decimals)}
              </p>
              <button
                type="button"
                onClick={handleCopy}
                className="h-9 px-3.5 rounded-lg bg-[#E87A35] text-[#0B0D11] text-xs font-semibold hover:bg-[#F28A48] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
            <p className="text-xs text-[#98A0AC] mt-2">{feelProfile}</p>
          </div>

          <div className="grid grid-cols-2 gap-x-6 gap-y-4 pt-5 border-t border-white/8">
            <div>
              <p className="text-xs text-[#6C7482]">cm per 360°</p>
              <p className="text-lg font-mono tabular-nums text-[#F2F3F5] mt-0.5">
                {metrics.cm360.toFixed(2)} cm
              </p>
            </div>
            <div>
              <p className="text-xs text-[#6C7482]">inches per 360°</p>
              <p className="text-lg font-mono tabular-nums text-[#F2F3F5] mt-0.5">
                {metrics.inches360.toFixed(2)} in
              </p>
            </div>
            <div>
              <p className="text-xs text-[#6C7482]">Source eDPI</p>
              <p className="text-lg font-mono tabular-nums text-[#F2F3F5] mt-0.5">
                {Math.round(metrics.edpiSource)}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#6C7482]">Target eDPI</p>
              <p className="text-lg font-mono tabular-nums text-[#F2F3F5] mt-0.5">
                {Math.round(metrics.edpiTarget)}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="pt-6 border-t border-white/8">
        <div className="flex items-baseline justify-between mb-4">
          <h4 className="text-sm font-semibold text-[#F2F3F5]">Matched sensitivity across supported titles</h4>
          <span className="text-xs text-[#6C7482] font-mono tabular-nums">
            {metrics.cm360.toFixed(1)} cm/360° baseline
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-white/10 text-left text-xs text-[#6C7482]">
                <th className="py-2.5 pr-4 font-medium">Game</th>
                <th className="py-2.5 px-4 font-medium text-right">Sensitivity</th>
                <th className="py-2.5 px-4 font-medium text-right">eDPI</th>
                <th className="py-2.5 pl-4 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/6">
              {allGamesTable.map((row) => (
                <tr
                  key={row.id}
                  className={`transition-colors hover:bg-white/[0.02] ${
                    row.id === toId ? 'text-white' : 'text-[#CBD0D8]'
                  }`}
                >
                  <td className="py-2.5 pr-4">
                    <span>{row.name}</span>
                    {row.id === fromId && (
                      <span className="ml-2 text-xs text-[#E87A35]">Source</span>
                    )}
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums">
                    {row.value.toFixed(row.decimals)}
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums text-[#98A0AC]">
                    {Math.round(row.value * metrics.d2)}
                  </td>
                  <td className="py-2.5 pl-4 text-right">
                    <button
                      type="button"
                      onClick={() => copyToClipboard(row.value.toFixed(row.decimals))}
                      className="text-xs text-[#98A0AC] hover:text-[#E87A35] transition-colors"
                    >
                      Copy value
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
        </>
      )}
    </div>
  );
}

function MobileSensColumn({
  title,
  rows,
  emptyNote,
}: {
  title: string;
  rows: { label: string; value: number }[];
  emptyNote?: string;
}) {
  return (
    <div className="bg-[#0B0D11] border border-white/10 rounded-xl p-5 space-y-3">
      <h4 className="text-sm font-semibold text-white border-b border-white/8 pb-2.5">{title}</h4>
      {emptyNote ? (
        <p className="text-xs text-[#6C7482] py-4">{emptyNote}</p>
      ) : (
        <ul className="divide-y divide-white/6">
          {rows.map((r) => (
            <li key={r.label} className="flex items-center justify-between py-2 text-xs">
              <span className="text-[#98A0AC]">{r.label}</span>
              <span className="font-mono tabular-nums text-sm text-[#F2F3F5]">{r.value}%</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
