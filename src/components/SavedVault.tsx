import { useState } from 'react';
import { ArrowUpRight, Check, Copy, Trash2 } from 'lucide-react';
import type { SavedSensPreset, ToolId, VaultData } from '../types';
import { copyToClipboard } from '../utils/storage';
import { GAME_SPECS } from './tools/SensitivityConverter';

interface SavedVaultProps {
  vault: VaultData;
  onDeletePreset: (id: string) => void;
  onDeleteTag: (id: string) => void;
  onDeleteCard: (id: string) => void;
  onLoadPreset: (preset: SavedSensPreset) => void;
  onJumpToTool: (tool: ToolId) => void;
}

export function SavedVault({
  vault,
  onDeletePreset,
  onDeleteTag,
  onDeleteCard,
  onLoadPreset,
  onJumpToTool,
}: SavedVaultProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const gameName = (id: string) => GAME_SPECS.find((g) => g.id === id)?.name ?? id;

  const handleCopy = async (id: string, text: string) => {
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1600);
    }
  };

  const avgReaction =
    vault.reaction.history.length > 0
      ? Math.round(vault.reaction.history.reduce((a, b) => a + b, 0) / vault.reaction.history.length)
      : null;

  return (
    <div className="space-y-10">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 pb-8 border-b border-white/8">
        <div>
          <p className="text-xs text-[#6C7482]">Saved presets</p>
          <p className="text-2xl font-mono tabular-nums text-white mt-1">{vault.sensPresets.length}</p>
        </div>
        <div>
          <p className="text-xs text-[#6C7482]">Bookmarked tags</p>
          <p className="text-2xl font-mono tabular-nums text-white mt-1">{vault.savedTags.length}</p>
        </div>
        <div>
          <p className="text-xs text-[#6C7482]">Best reaction</p>
          <p className="text-2xl font-mono tabular-nums text-[#E87A35] mt-1">
            {vault.reaction.bestMs !== null ? `${vault.reaction.bestMs} ms` : '—'}
          </p>
        </div>
        <div>
          <p className="text-xs text-[#6C7482]">Avg reaction</p>
          <p className="text-2xl font-mono tabular-nums text-white mt-1">
            {avgReaction !== null ? `${avgReaction} ms` : '—'}
          </p>
        </div>
      </div>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-base font-semibold text-white">Sensitivity presets</h4>
          <button
            type="button"
            onClick={() => onJumpToTool('sensitivity')}
            className="text-xs text-[#E87A35] hover:text-[#F28A48] inline-flex items-center gap-1"
          >
            Open converter <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {vault.sensPresets.length === 0 ? (
          <p className="text-sm text-[#6C7482] py-4 border-t border-white/8">
            No sensitivity presets saved yet. Convert a sensitivity and select Save Preset.
          </p>
        ) : (
          <ul className="divide-y divide-white/8 border-t border-b border-white/8">
            {vault.sensPresets.map((preset) => (
              <li key={preset.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-[#F2F3F5]">{preset.label}</p>
                  <p className="text-xs text-[#98A0AC] font-mono tabular-nums mt-0.5">
                    {gameName(preset.fromGame)} {preset.sourceSens} → {gameName(preset.toGame)} {preset.targetSens} · {preset.dpi} DPI · {preset.cm360} cm/360°
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onLoadPreset(preset)}
                    className="h-8 px-3 rounded-lg bg-[#1A1E26] border border-white/10 text-xs text-[#F2F3F5] hover:border-[#E87A35]/70 transition-colors"
                  >
                    Load
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopy(preset.id, String(preset.targetSens))}
                    className="h-8 px-3 rounded-lg bg-[#1A1E26] border border-white/10 text-xs text-[#CBD0D8] hover:text-white inline-flex items-center gap-1.5"
                  >
                    {copiedId === preset.id ? <Check className="w-3.5 h-3.5 text-[#4ADE80]" /> : <Copy className="w-3.5 h-3.5" />}
                    Copy
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeletePreset(preset.id)}
                    aria-label={`Delete ${preset.label}`}
                    className="p-1.5 text-[#6C7482] hover:text-rose-400 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-base font-semibold text-white">Saved gamer tags</h4>
          <button
            type="button"
            onClick={() => onJumpToTool('tag-designer')}
            className="text-xs text-[#E87A35] hover:text-[#F28A48] inline-flex items-center gap-1"
          >
            Open tag studio <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {vault.savedTags.length === 0 ? (
          <p className="text-sm text-[#6C7482] py-4 border-t border-white/8">
            Bookmark any styled handle in Tags &amp; Bios to keep it here for quick copying.
          </p>
        ) : (
          <ul className="divide-y divide-white/8 border-t border-b border-white/8">
            {vault.savedTags.map((tag) => (
              <li key={tag.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-lg text-white truncate">{tag.text}</p>
                  <p className="text-xs text-[#6C7482] mt-0.5">
                    {tag.styleName} · {tag.createdAt}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleCopy(tag.id, tag.text)}
                    className="h-8 px-3 rounded-lg bg-[#1A1E26] border border-white/10 text-xs text-[#CBD0D8] hover:text-white inline-flex items-center gap-1.5"
                  >
                    {copiedId === tag.id ? <Check className="w-3.5 h-3.5 text-[#4ADE80]" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedId === tag.id ? 'Copied' : 'Copy'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteTag(tag.id)}
                    aria-label="Delete saved tag"
                    className="p-1.5 text-[#6C7482] hover:text-rose-400 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-base font-semibold text-white">Saved player cards</h4>
          <button
            type="button"
            onClick={() => onJumpToTool('player-card')}
            className="text-xs text-[#E87A35] hover:text-[#F28A48] inline-flex items-center gap-1"
          >
            Open card builder <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {vault.playerCards.length === 0 ? (
          <p className="text-sm text-[#6C7482] py-4 border-t border-white/8">
            Save a player card configuration to revisit or download it later.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {vault.playerCards.map((card) => (
              <div key={card.id} className="bg-[#0B0D11] border border-white/10 rounded-xl overflow-hidden">
                <div className="h-1" style={{ backgroundColor: card.accent }} />
                <div className="p-5 flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-base font-semibold text-white truncate">{card.displayName}</p>
                    <p className="text-xs font-mono text-[#98A0AC]">{card.handle}</p>
                    <p className="text-xs text-[#CBD0D8] mt-2">
                      {card.primaryGame} · {card.rank} · {card.role}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteCard(card.id)}
                    aria-label={`Delete card for ${card.displayName}`}
                    className="p-1.5 text-[#6C7482] hover:text-rose-400 transition-colors shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
