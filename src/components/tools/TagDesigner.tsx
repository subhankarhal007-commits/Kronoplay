import { useMemo, useState } from 'react';
import { Bookmark, Check, Copy } from 'lucide-react';
import type { SavedTagItem } from '../../types';
import { copyToClipboard, formatShortDate } from '../../utils/storage';

const NORMAL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';

function makeMap(targetChars: string[]): Record<string, string> {
  const map: Record<string, string> = {};
  for (let i = 0; i < NORMAL.length; i++) {
    if (targetChars[i]) map[NORMAL[i]] = targetChars[i];
  }
  return map;
}

function rangeChars(upperStart: number, lowerStart: number, digitStart?: number): string[] {
  const out: string[] = [];
  for (let i = 0; i < 26; i++) out.push(String.fromCodePoint(upperStart + i));
  for (let i = 0; i < 26; i++) out.push(String.fromCodePoint(lowerStart + i));
  for (let i = 0; i < 10; i++) {
    out.push(digitStart !== undefined ? String.fromCodePoint(digitStart + i) : String(i));
  }
  return out;
}

const SMALL_CAPS_MAP: Record<string, string> = {
  a: 'ᴀ', b: 'ʙ', c: 'ᴄ', d: 'ᴅ', e: 'ᴇ', f: 'ꜰ', g: 'ɢ', h: 'ʜ', i: 'ɪ',
  j: 'ᴊ', k: 'ᴋ', l: 'ʟ', m: 'ᴍ', n: 'ɴ', o: 'ᴏ', p: 'ᴘ', q: 'ǫ', r: 'ʀ',
  s: 'ꜱ', t: 'ᴛ', u: 'ᴜ', v: 'ᴠ', w: 'ᴡ', x: 'x', y: 'ʏ', z: 'ᴢ',
};

const FONT_STYLES: { id: string; name: string; convert: (text: string) => string }[] = [
  {
    id: 'bold-sans',
    name: 'Bold Sans',
    convert: (t) => {
      const m = makeMap(rangeChars(0x1d5d4, 0x1d5ee, 0x1d7ec));
      return [...t].map((ch) => m[ch] ?? ch).join('');
    },
  },
  {
    id: 'italic-bold',
    name: 'Bold Italic',
    convert: (t) => {
      const m = makeMap(rangeChars(0x1d63c, 0x1d656));
      return [...t].map((ch) => m[ch] ?? ch).join('');
    },
  },
  {
    id: 'mono',
    name: 'Monospace',
    convert: (t) => {
      const m = makeMap(rangeChars(0x1d670, 0x1d68a, 0x1d7f6));
      return [...t].map((ch) => m[ch] ?? ch).join('');
    },
  },
  {
    id: 'small-caps',
    name: 'Small Caps',
    convert: (t) => [...t].map((ch) => SMALL_CAPS_MAP[ch.toLowerCase()] ?? ch).join(''),
  },
  {
    id: 'double',
    name: 'Outline Serif',
    convert: (t) => {
      const m = makeMap(rangeChars(0x1d538, 0x1d552, 0x1d7d8));
      // Fix BMP reserved code points in Mathematical Double-Struck
      m.C = 'ℂ'; m.H = 'ℍ'; m.N = 'ℕ'; m.P = 'ℙ'; m.Q = 'ℚ'; m.R = 'ℝ'; m.Z = 'ℤ';
      return [...t].map((ch) => m[ch] ?? ch).join('');
    },
  },
  {
    id: 'wide',
    name: 'Fullwidth',
    convert: (t) =>
      [...t]
        .map((ch) => {
          const code = ch.charCodeAt(0);
          if (code >= 33 && code <= 126) return String.fromCodePoint(code + 0xfee0);
          return ch;
        })
        .join(''),
  },
  {
    id: 'spaced',
    name: 'Tracked Out',
    convert: (t) => [...t].join(' '),
  },
];

const FRAMES = [
  { id: 'none', label: 'Plain', wrap: (s: string) => s },
  { id: 'brackets', label: '[ ] Brackets', wrap: (s: string) => `[ ${s} ]` },
  { id: 'corner', label: '「 」 Corner', wrap: (s: string) => `「 ${s} 」` },
  { id: 'dot', label: '· Centered', wrap: (s: string) => `· ${s} ·` },
  { id: 'slash', label: '— Dash', wrap: (s: string) => `— ${s} —` },
];

const BIO_LIMITS = [
  { name: 'X / Twitter', limit: 160 },
  { name: 'Instagram', limit: 150 },
  { name: 'Discord About', limit: 190 },
  { name: 'Twitch Bio', limit: 300 },
];

const GAME_TEMPLATES: {
  id: string;
  label: string;
  sampleTag: string;
  frame: string;
  bio: string;
}[] = [
  {
    id: 'valorant',
    label: 'Valorant',
    sampleTag: 'KuroAim',
    frame: 'corner',
    bio: 'Mumbai / SG server · Controller & IGL · Clean comms and nightly 5-stacks.',
  },
  {
    id: 'bgmi',
    label: 'BGMI',
    sampleTag: 'IND×Rohan',
    frame: 'dot',
    bio: '4-finger gyro · Assaulter · Looking for classic grind & evening scrims.',
  },
  {
    id: 'freefire',
    label: 'Free Fire',
    sampleTag: 'BD×Kabir',
    frame: 'brackets',
    bio: 'Rush & Sniper · Guild customs every Friday · One-tap practice daily.',
  },
];

interface TagDesignerProps {
  onSaveTag: (item: SavedTagItem) => void;
}

export function TagDesigner({ onSaveTag }: TagDesignerProps) {
  const [handle, setHandle] = useState('SubhaPlay');
  const [frameId, setFrameId] = useState('none');
  const [bio, setBio] = useState('FPS & co-op nights · Always down for clean comms and custom lobbies.');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);

  const activeFrame = FRAMES.find((f) => f.id === frameId) ?? FRAMES[0];

  const variations = useMemo(() => {
    const clean = handle.trim() || 'PlayerName';
    return FONT_STYLES.map((style) => ({
      id: style.id,
      name: style.name,
      output: activeFrame.wrap(style.convert(clean)),
    }));
  }, [handle, activeFrame]);

  const handleCopy = async (id: string, text: string) => {
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1600);
    }
  };

  const handleSave = (id: string, text: string, styleName: string) => {
    onSaveTag({
      id: `tag-${Date.now()}-${id}`,
      text,
      styleName,
      bio: bio.trim(),
      createdAt: formatShortDate(),
    });
    setSavedId(id);
    setTimeout(() => setSavedId(null), 1800);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <div className="lg:col-span-5 space-y-6">
        <div className="space-y-2">
          <span className="block text-xs font-medium text-[#98A0AC]">Quick game starter</span>
          <div className="flex flex-wrap gap-1.5">
            {GAME_TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => {
                  setHandle(tpl.sampleTag);
                  setFrameId(tpl.frame);
                  setBio(tpl.bio);
                }}
                className="px-3 py-1.5 rounded-md bg-[#1A1E26] border border-white/10 text-xs text-[#CBD0D8] hover:text-white hover:border-[#E87A35]/70 transition-colors whitespace-nowrap shrink-0"
              >
                {tpl.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <label htmlFor="tag-input" className="block text-xs font-medium text-[#98A0AC]">
            Display name or gamer tag
          </label>
          <input
            id="tag-input"
            type="text"
            value={handle}
            onChange={(e) => setHandle(e.target.value)}
            maxLength={32}
            placeholder="Type your handle"
            className="w-full h-11 rounded-lg bg-[#0B0D11] border border-white/12 px-3.5 text-sm text-[#F2F3F5] focus:border-[#E87A35]"
          />
        </div>

        <div className="space-y-2">
          <span className="block text-xs font-medium text-[#98A0AC]">Subtle frame</span>
          <div className="flex flex-wrap gap-1.5">
            {FRAMES.map((frame) => (
              <button
                key={frame.id}
                type="button"
                onClick={() => setFrameId(frame.id)}
                className={`px-3 py-1.5 rounded-md text-xs transition-colors whitespace-nowrap shrink-0 ${
                  frameId === frame.id
                    ? 'bg-[#E87A35] text-[#0B0D11] font-semibold'
                    : 'bg-[#1A1E26] text-[#98A0AC] hover:text-white'
                }`}
              >
                {frame.label}
              </button>
            ))}
          </div>
        </div>

        <div className="pt-4 border-t border-white/8 space-y-3">
          <label htmlFor="bio-input" className="block text-xs font-medium text-[#98A0AC]">
            Profile bio &amp; character check
          </label>
          <textarea
            id="bio-input"
            rows={4}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Write your gaming or creator bio..."
            className="w-full rounded-lg bg-[#0B0D11] border border-white/12 px-3.5 py-2.5 text-sm text-[#F2F3F5] focus:border-[#E87A35] resize-none"
          />
          <div className="grid grid-cols-2 gap-3">
            {BIO_LIMITS.map((p) => {
              const over = bio.length > p.limit;
              return (
                <div key={p.name} className="flex items-center justify-between text-xs py-1 border-b border-white/6">
                  <span className="text-[#98A0AC]">{p.name}</span>
                  <span className={`font-mono tabular-nums ${over ? 'text-rose-400' : 'text-[#F2F3F5]'}`}>
                    {bio.length}/{p.limit}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="lg:col-span-7">
        <div className="flex items-baseline justify-between mb-3">
          <h4 className="text-sm font-semibold text-[#F2F3F5]">Styled variations</h4>
          <span className="text-xs text-[#6C7482]">Unicode safe for Discord, Steam &amp; social profiles</span>
        </div>

        <ul className="divide-y divide-white/8 border-t border-b border-white/8">
          {variations.map((v) => (
            <li key={v.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs text-[#6C7482] mb-0.5">{v.name}</p>
                <p className="text-lg text-white truncate">{v.output}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleSave(v.id, v.output, v.name)}
                  className="h-8 px-3 rounded-lg bg-[#1A1E26] border border-white/10 text-xs text-[#CBD0D8] hover:text-white hover:border-[#E87A35]/60 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  {savedId === v.id ? <Check className="w-3.5 h-3.5 text-[#4ADE80]" /> : <Bookmark className="w-3.5 h-3.5" />}
                  {savedId === v.id ? 'Saved' : 'Save'}
                </button>
                <button
                  type="button"
                  onClick={() => handleCopy(v.id, v.output)}
                  className="h-8 px-3 rounded-lg bg-[#E87A35] text-[#0B0D11] text-xs font-semibold hover:bg-[#F28A48] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  {copiedId === v.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedId === v.id ? 'Copied' : 'Copy'}
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
