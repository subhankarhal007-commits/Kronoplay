import type { VaultData } from '../types';

const STORAGE_KEY = 'kronoplay_vault_v1';

export const DEFAULT_VAULT: VaultData = {
  sensPresets: [
    {
      id: 'preset-default-1',
      label: 'Tactical Rifle Main',
      fromGame: 'valorant',
      toGame: 'cs2',
      dpi: 800,
      sourceSens: 0.35,
      targetSens: 1.114,
      cm360: 46.65,
      createdAt: 'Sample preset',
    },
  ],
  savedTags: [],
  playerCards: [],
  reaction: {
    bestMs: null,
    history: [],
    bestTrainerHits: 0,
  },
};

export function loadVault(): VaultData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_VAULT;
    const parsed = JSON.parse(raw) as Partial<VaultData>;
    return {
      sensPresets: Array.isArray(parsed.sensPresets) ? parsed.sensPresets : DEFAULT_VAULT.sensPresets,
      savedTags: Array.isArray(parsed.savedTags) ? parsed.savedTags : [],
      playerCards: Array.isArray(parsed.playerCards) ? parsed.playerCards : [],
      reaction: parsed.reaction && typeof parsed.reaction === 'object'
        ? {
            bestMs: typeof parsed.reaction.bestMs === 'number' ? parsed.reaction.bestMs : null,
            history: Array.isArray(parsed.reaction.history) ? parsed.reaction.history : [],
            bestTrainerHits: typeof parsed.reaction.bestTrainerHits === 'number' ? parsed.reaction.bestTrainerHits : 0,
          }
        : DEFAULT_VAULT.reaction,
    };
  } catch {
    return DEFAULT_VAULT;
  }
}

export function saveVault(data: VaultData): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Storage quota full or unavailable — fail silently
  }
}

export function formatShortDate(date = new Date()): string {
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall back below
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
