import { useState } from 'react';
import { Bookmark, Check, Download } from 'lucide-react';
import type { SavedPlayerCard } from '../../types';
import { formatShortDate } from '../../utils/storage';

const CARD_ACCENTS = [
  { name: 'Amber', hex: '#E87A35' },
  { name: 'Emerald', hex: '#34D399' },
  { name: 'Sky', hex: '#38BDF8' },
  { name: 'Rose', hex: '#FB7185' },
  { name: 'Sand', hex: '#D4B483' },
];

const GAME_CARD_PRESETS = [
  {
    label: 'Valorant',
    region: 'Asia · Mumbai / Singapore',
    primaryGame: 'Valorant',
    rank: 'Ascendant II',
    role: 'Controller · IGL',
    secondaryGames: 'CS2, Apex Legends',
    accent: '#E87A35',
  },
  {
    label: 'BGMI',
    region: 'India · Asia Server',
    primaryGame: 'BGMI',
    rank: 'Ace Dominator',
    role: '4-Finger Assaulter',
    secondaryGames: 'Valorant, Clash Royale',
    accent: '#34D399',
  },
  {
    label: 'Free Fire',
    region: 'BD / IND Server',
    primaryGame: 'Free Fire',
    rank: 'Heroic · Grandmaster Push',
    role: 'Rusher · One-Tap',
    secondaryGames: 'BGMI, Minecraft',
    accent: '#38BDF8',
  },
];

interface PlayerCardBuilderProps {
  onSaveCard: (card: SavedPlayerCard) => void;
}

export function PlayerCardBuilder({ onSaveCard }: PlayerCardBuilderProps) {
  const [displayName, setDisplayName] = useState('Subha Halder');
  const [handle, setHandle] = useState('@subhaplay');
  const [region, setRegion] = useState('Asia · Singapore / Mumbai');
  const [primaryGame, setPrimaryGame] = useState('Valorant');
  const [rank, setRank] = useState('Ascendant II');
  const [role, setRole] = useState('Controller · IGL');
  const [secondaryGames, setSecondaryGames] = useState('CS2, Apex Legends, Minecraft');
  const [availability, setAvailability] = useState('Daily · 9:00 PM – 12:30 AM BST');
  const [note, setNote] = useState('Calm comms, team-first ranked queues, always open for weekend customs.');
  const [accent, setAccent] = useState('#E87A35');
  const [savedNotice, setSavedNotice] = useState(false);

  const applyPreset = (preset: (typeof GAME_CARD_PRESETS)[number]) => {
    setRegion(preset.region);
    setPrimaryGame(preset.primaryGame);
    setRank(preset.rank);
    setRole(preset.role);
    setSecondaryGames(preset.secondaryGames);
    setAccent(preset.accent);
  };

  const handleSave = () => {
    onSaveCard({
      id: `card-${Date.now()}`,
      displayName: displayName.trim() || 'Player',
      handle: handle.trim() || '@player',
      region: region.trim(),
      primaryGame: primaryGame.trim(),
      rank: rank.trim(),
      role: role.trim(),
      secondaryGames: secondaryGames.trim(),
      availability: availability.trim(),
      note: note.trim(),
      accent,
      createdAt: formatShortDate(),
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1800);
  };

  const handleDownloadPng = () => {
    const width = 1080;
    const height = 600;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Background
    ctx.fillStyle = '#0D1016';
    ctx.fillRect(0, 0, width, height);

    // Subtle geometric accent bar at top
    ctx.fillStyle = accent;
    ctx.fillRect(0, 0, width, 8);

    // Subtle inner border
    ctx.strokeStyle = 'rgba(255,255,255,0.10)';
    ctx.lineWidth = 2;
    ctx.strokeRect(48, 48, width - 96, height - 96);

    // Top row: wordmark & region
    ctx.fillStyle = accent;
    ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('KRONOPLAY CARD', 88, 108);

    ctx.fillStyle = '#98A0AC';
    ctx.font = '500 20px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(region || 'Global', width - 88, 108);
    ctx.textAlign = 'left';

    // Display name & handle
    ctx.fillStyle = '#F2F3F5';
    ctx.font = '700 62px "Bricolage Grotesque", sans-serif';
    ctx.fillText(displayName || 'Player', 88, 210);

    ctx.fillStyle = '#98A0AC';
    ctx.font = '500 26px "JetBrains Mono", monospace';
    ctx.fillText(handle || '@player', 88, 254);

    // Divider
    ctx.fillStyle = 'rgba(255,255,255,0.1)';
    ctx.fillRect(88, 294, width - 176, 1.5);

    // Stats columns
    const cols = [
      { label: 'PRIMARY GAME', value: primaryGame || '—' },
      { label: 'CURRENT RANK', value: rank || '—' },
      { label: 'MAIN ROLE', value: role || '—' },
    ];
    cols.forEach((col, i) => {
      const x = 88 + i * 310;
      ctx.fillStyle = '#6C7482';
      ctx.font = '500 16px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(col.label, x, 344);
      ctx.fillStyle = i === 1 ? accent : '#F2F3F5';
      ctx.font = '600 26px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(col.value, x, 382);
    });

    // Note
    ctx.fillStyle = '#CBD0D8';
    ctx.font = '400 22px "Plus Jakarta Sans", sans-serif';
    const maxLine = (note || '').slice(0, 78);
    ctx.fillText(maxLine, 88, 452);

    // Footer meta
    ctx.fillStyle = '#98A0AC';
    ctx.font = '500 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`Also playing: ${secondaryGames || '—'}`, 88, 506);
    ctx.textAlign = 'right';
    ctx.fillText(availability || '', width - 88, 506);

    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    const safeName = (displayName || 'player').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    a.href = url;
    a.download = `${safeName}-kronoplay-card.png`;
    a.click();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <div className="lg:col-span-5 space-y-4">
        <div className="space-y-1.5">
          <span className="block text-xs font-medium text-[#98A0AC]">Load game preset</span>
          <div className="flex flex-wrap gap-1.5">
            {GAME_CARD_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => applyPreset(preset)}
                className={`px-3 py-1.5 rounded-md border text-xs transition-colors whitespace-nowrap shrink-0 ${
                  primaryGame === preset.primaryGame
                    ? 'border-[#E87A35] bg-[#1A1E26] text-white'
                    : 'border-white/10 bg-[#0B0D11] text-[#98A0AC] hover:text-white'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <Field label="Display name" value={displayName} onChange={setDisplayName} />
          <Field label="Handle / Tag" value={handle} onChange={setHandle} />
          <Field label="Primary game" value={primaryGame} onChange={setPrimaryGame} />
          <Field label="Rank / Tier" value={rank} onChange={setRank} />
          <Field label="Role" value={role} onChange={setRole} />
          <Field label="Server region" value={region} onChange={setRegion} />
        </div>
        <Field label="Secondary games" value={secondaryGames} onChange={setSecondaryGames} />
        <Field label="Usual availability" value={availability} onChange={setAvailability} />
        <div>
          <label className="block text-xs font-medium text-[#98A0AC] mb-1.5">Short note</label>
          <textarea
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={120}
            className="w-full rounded-lg bg-[#0B0D11] border border-white/12 px-3 py-2 text-sm text-[#F2F3F5] focus:border-[#E87A35] resize-none"
          />
        </div>

        <div>
          <span className="block text-xs font-medium text-[#98A0AC] mb-2">Card accent</span>
          <div className="flex flex-wrap gap-2">
            {CARD_ACCENTS.map((c) => (
              <button
                key={c.hex}
                type="button"
                onClick={() => setAccent(c.hex)}
                className={`h-8 px-3 rounded-lg border text-xs inline-flex items-center gap-2 transition-colors ${
                  accent === c.hex
                    ? 'border-white/50 bg-[#1A1E26] text-white'
                    : 'border-white/10 bg-[#0B0D11] text-[#98A0AC] hover:text-white'
                }`}
              >
                <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: c.hex }} />
                {c.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="lg:col-span-7 space-y-5">
        <div className="bg-[#0B0D11] border border-white/12 rounded-xl overflow-hidden">
          <div className="h-1.5 w-full" style={{ backgroundColor: accent }} />
          <div className="p-7 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#98A0AC]">
              <span className="font-semibold tracking-wide" style={{ color: accent }}>
                Kronoplay Player Card
              </span>
              <span>{region || 'Global'}</span>
            </div>

            <div>
              <h3 className="text-3xl sm:text-4xl font-semibold tracking-tight text-white">
                {displayName || 'Player Name'}
              </h3>
              <p className="font-mono text-sm text-[#98A0AC] mt-1">{handle || '@player'}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-5 border-t border-b border-white/8">
              <div>
                <p className="text-xs text-[#6C7482]">Primary game</p>
                <p className="text-base font-medium text-[#F2F3F5] mt-0.5">{primaryGame || '—'}</p>
              </div>
              <div>
                <p className="text-xs text-[#6C7482]">Rank</p>
                <p className="text-base font-medium mt-0.5" style={{ color: accent }}>
                  {rank || '—'}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#6C7482]">Role</p>
                <p className="text-base font-medium text-[#F2F3F5] mt-0.5">{role || '—'}</p>
              </div>
            </div>

            <p className="text-sm text-[#CBD0D8] leading-relaxed">{note}</p>

            <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#98A0AC] pt-1">
              <span>Also playing: {secondaryGames || '—'}</span>
              <span>{availability}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleDownloadPng}
            className="h-10 px-5 rounded-lg bg-[#E87A35] text-[#0B0D11] text-xs font-semibold hover:bg-[#F28A48] transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4" />
            Download PNG Card
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="h-10 px-4 rounded-lg bg-[#1A1E26] border border-white/12 text-xs font-medium text-[#F2F3F5] hover:border-[#E87A35]/70 transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            {savedNotice ? <Check className="w-3.5 h-3.5 text-[#4ADE80]" /> : <Bookmark className="w-3.5 h-3.5" />}
            {savedNotice ? 'Saved to Vault' : 'Save Card'}
          </button>
        </div>
      </div>
    </div>
  );
}

interface FieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
}

function Field({ label, value, onChange }: FieldProps) {
  return (
    <div>
      <label className="block text-xs font-medium text-[#98A0AC] mb-1.5">{label}</label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full h-10 rounded-lg bg-[#0B0D11] border border-white/12 px-3 text-sm text-[#F2F3F5] focus:border-[#E87A35]"
      />
    </div>
  );
}
