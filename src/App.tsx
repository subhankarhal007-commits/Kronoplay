import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, Menu, X } from 'lucide-react';
import {
  HUB_IMAGES,
  TOOLS,
  type ReactionRecord,
  type SavedPlayerCard,
  type SavedSensPreset,
  type SavedTagItem,
  type ToolCategory,
  type ToolId,
  type VaultData,
} from './types';
import { loadVault, saveVault } from './utils/storage';
import { SafeImage } from './components/SafeImage';
import { SensitivityConverter } from './components/tools/SensitivityConverter';
import { CrosshairStudio } from './components/tools/CrosshairStudio';
import { SquadBalancer } from './components/tools/SquadBalancer';
import { TournamentBracket } from './components/tools/TournamentBracket';
import { ReactionWarmup } from './components/tools/ReactionWarmup';
import { TagDesigner } from './components/tools/TagDesigner';
import { SessionScheduler } from './components/tools/SessionScheduler';
import { PlayerCardBuilder } from './components/tools/PlayerCardBuilder';
import { SavedVault } from './components/SavedVault';

const SPOTLIGHTS: {
  id: string;
  title: string;
  meta: string;
  summary: string;
  image: string;
  toolId: ToolId;
  category: 'gaming' | 'social';
  spanClass: string;
}[] = [
  {
    id: 'spot-aim',
    title: 'PC & mobile sensitivity lab',
    meta: 'Gaming · Valorant, CS2, BGMI & Free Fire',
    summary: 'Convert exact mouse sensitivity across seven PC shooters or dial in BGMI gyro and Free Fire drag presets.',
    image: HUB_IMAGES.aimLab,
    toolId: 'sensitivity',
    category: 'gaming',
    spanClass: 'lg:col-span-7',
  },
  {
    id: 'spot-squad',
    title: 'Balanced custom nights',
    meta: 'Gaming · Valorant, BGMI & Free Fire Lobbies',
    summary: 'Split friend lobbies into even Alpha vs. Bravo teams and roll maps from Erangel, Bermuda, Ascent, or Mirage.',
    image: HUB_IMAGES.squadNight,
    toolId: 'squad',
    category: 'gaming',
    spanClass: 'lg:col-span-5',
  },
  {
    id: 'spot-arena',
    title: 'Weekend tournament brackets',
    meta: 'Gaming · 4 & 8 Team Brackets',
    summary: 'Seed teams quickly, randomize matchups, and advance winners cleanly all the way to the final.',
    image: HUB_IMAGES.tournamentArena,
    toolId: 'bracket',
    category: 'gaming',
    spanClass: 'lg:col-span-5',
  },
  {
    id: 'spot-creator',
    title: 'Social tags, schedules & cards',
    meta: 'Social · Profile & Community Suite',
    summary: 'Craft readable Unicode handles, align game nights across timezones, and download crisp PNG player cards.',
    image: HUB_IMAGES.creatorStudio,
    toolId: 'player-card',
    category: 'social',
    spanClass: 'lg:col-span-7',
  },
];

const WORKFLOWS = [
  {
    index: '01.',
    title: 'Calibrate before you queue',
    detail:
      'Convert mouse sensitivity in seconds, preview your crosshair on bright or dark walls, and run a 20-second grid warmup before locking in ranked.',
    actionLabel: 'Open Warmup',
    toolId: 'reaction' as ToolId,
    category: 'gaming' as ToolCategory,
  },
  {
    index: '02.',
    title: 'Organize uneven friend lobbies',
    detail:
      'Paste tonight’s roster with quick skill ratings to keep custom games competitive, roll a fresh map, and build a single-elimination bracket when more squads join.',
    actionLabel: 'Open Squad Balancer',
    toolId: 'squad' as ToolId,
    category: 'gaming' as ToolCategory,
  },
  {
    index: '03.',
    title: 'Share one clean profile everywhere',
    detail:
      'Generate crisp display names within character limits, coordinate squad availability across global timezones, and export a minimalist player card as a ready-to-share PNG.',
    actionLabel: 'Build Player Card',
    toolId: 'player-card' as ToolId,
    category: 'social' as ToolCategory,
  },
];

export default function App() {
  const [activeCategory, setActiveCategory] = useState<ToolCategory>('gaming');
  const [activeToolId, setActiveToolId] = useState<ToolId>('sensitivity');
  const [vault, setVault] = useState<VaultData>(() => loadVault());
  const [loadedPreset, setLoadedPreset] = useState<SavedSensPreset | null>(null);
  const [presetKey, setPresetKey] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const hubRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    saveVault(vault);
  }, [vault]);

  useEffect(() => {
    const pageUrl = window.location.origin + window.location.pathname;
    let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = pageUrl;

    let ogUrl = document.querySelector('meta[property="og:url"]') as HTMLMetaElement | null;
    if (!ogUrl) {
      ogUrl = document.createElement('meta');
      ogUrl.setAttribute('property', 'og:url');
      document.head.appendChild(ogUrl);
    }
    ogUrl.content = pageUrl;

    let ogImage = document.querySelector('meta[property="og:image"]') as HTMLMetaElement | null;
    if (!ogImage) {
      ogImage = document.createElement('meta');
      ogImage.setAttribute('property', 'og:image');
      document.head.appendChild(ogImage);
    }
    ogImage.content = `${window.location.origin}${HUB_IMAGES.heroLounge}`;
  }, []);

  const categoryTools = useMemo(
    () => TOOLS.filter((t) => t.category === activeCategory),
    [activeCategory]
  );

  const activeTool = useMemo(
    () => TOOLS.find((t) => t.id === activeToolId) ?? TOOLS[0],
    [activeToolId]
  );

  const savedCount =
    vault.sensPresets.length + vault.savedTags.length + vault.playerCards.length;

  const openHubAt = (category: ToolCategory, toolId?: ToolId) => {
    setActiveCategory(category);
    if (toolId) {
      setActiveToolId(toolId);
    } else if (category === 'gaming') {
      setActiveToolId('sensitivity');
    } else if (category === 'social') {
      setActiveToolId('tag-designer');
    }
    setMobileMenuOpen(false);
    requestAnimationFrame(() => {
      hubRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const handleSavePreset = (preset: SavedSensPreset) => {
    setVault((prev) => ({
      ...prev,
      sensPresets: [preset, ...prev.sensPresets].slice(0, 30),
    }));
  };

  const handleSaveTag = (item: SavedTagItem) => {
    setVault((prev) => ({
      ...prev,
      savedTags: [item, ...prev.savedTags].slice(0, 30),
    }));
  };

  const handleSaveCard = (card: SavedPlayerCard) => {
    setVault((prev) => ({
      ...prev,
      playerCards: [card, ...prev.playerCards].slice(0, 20),
    }));
  };

  const handleUpdateReaction = (reaction: ReactionRecord) => {
    setVault((prev) => ({ ...prev, reaction }));
  };

  const handleDeletePreset = (id: string) => {
    setVault((prev) => ({
      ...prev,
      sensPresets: prev.sensPresets.filter((p) => p.id !== id),
    }));
  };

  const handleDeleteTag = (id: string) => {
    setVault((prev) => ({
      ...prev,
      savedTags: prev.savedTags.filter((t) => t.id !== id),
    }));
  };

  const handleDeleteCard = (id: string) => {
    setVault((prev) => ({
      ...prev,
      playerCards: prev.playerCards.filter((c) => c.id !== id),
    }));
  };

  const handleLoadPreset = (preset: SavedSensPreset) => {
    setLoadedPreset(preset);
    setPresetKey((k) => k + 1);
    setActiveCategory('gaming');
    setActiveToolId('sensitivity');
  };

  const handleCategorySwitch = (next: ToolCategory) => {
    setActiveCategory(next);
    if (next === 'gaming') {
      const stillGaming = TOOLS.some((t) => t.id === activeToolId && t.category === 'gaming');
      if (!stillGaming) setActiveToolId('sensitivity');
    } else if (next === 'social') {
      const stillSocial = TOOLS.some((t) => t.id === activeToolId && t.category === 'social');
      if (!stillSocial) setActiveToolId('tag-designer');
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0D11] text-[#F2F3F5] flex flex-col">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-40 bg-[#0B0D11]/92 backdrop-blur-md border-b border-white/8">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#overview"
            className="font-display text-xl font-semibold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            Kronoplay
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm text-[#98A0AC]"
          >
            <a
              href="#overview"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Overview
            </a>
            <button
              type="button"
              onClick={() => openHubAt('gaming', 'sensitivity')}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Gaming Tools
            </button>
            <button
              type="button"
              onClick={() => openHubAt('social', 'tag-designer')}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Social Tools
            </button>
            <a
              href="#spotlights"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Spotlights
            </a>
            <button
              type="button"
              onClick={() => openHubAt('saved')}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Saved
            </button>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => openHubAt('gaming', 'sensitivity')}
              className="hidden md:inline-flex items-center justify-center h-9 px-4 rounded-lg bg-[#E87A35] text-[#0B0D11] text-xs font-semibold hover:bg-[#F28A48] transition-colors whitespace-nowrap shrink-0"
            >
              Open Hub
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="md:hidden h-10 w-10 rounded-lg border border-white/12 flex items-center justify-center text-[#F2F3F5]"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-white/8 bg-[#0B0D11] px-5 py-4 flex flex-col gap-3 text-sm">
            <a
              href="#overview"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1.5 text-[#CBD0D8] hover:text-white"
            >
              Overview
            </a>
            <button
              type="button"
              onClick={() => openHubAt('gaming', 'sensitivity')}
              className="py-1.5 text-left text-[#CBD0D8] hover:text-white"
            >
              Gaming Tools
            </button>
            <button
              type="button"
              onClick={() => openHubAt('social', 'tag-designer')}
              className="py-1.5 text-left text-[#CBD0D8] hover:text-white"
            >
              Social Tools
            </button>
            <a
              href="#spotlights"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1.5 text-[#CBD0D8] hover:text-white"
            >
              Spotlights
            </a>
            <button
              type="button"
              onClick={() => openHubAt('saved')}
              className="py-1.5 text-left text-[#CBD0D8] hover:text-white"
            >
              Saved ({savedCount})
            </button>
            <button
              type="button"
              onClick={() => openHubAt('gaming', 'sensitivity')}
              className="mt-2 h-11 rounded-lg bg-[#E87A35] text-[#0B0D11] text-sm font-semibold"
            >
              Open Hub
            </button>
          </div>
        )}
      </header>

      <main className="flex-1">
        {/* Hero Section: Asymmetric 2-column split + full-width 4-column summary strip */}
        <section id="overview" className="max-w-[1240px] mx-auto px-5 sm:px-8 pt-12 pb-16 sm:pt-16 sm:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <p className="text-xs font-medium text-[#E87A35]">
                Gaming &amp; Social Utility Hub
              </p>

              <h1 className="text-[clamp(2.4rem,4.4vw,4rem)] leading-[1.06] font-semibold tracking-tight text-white">
                Every squad tool in one calm workspace.
              </h1>

              <p className="text-base sm:text-[17px] leading-relaxed text-[#98A0AC] max-w-[54ch]">
                Built for Valorant, BGMI, Free Fire, and CS2 squads. Tune sensitivities and crosshairs, balance custom rooms, run brackets, style tags, plan game nights, and export PNG player cards with zero ads.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => openHubAt('gaming', 'sensitivity')}
                  className="h-11 px-6 rounded-lg bg-[#E87A35] text-[#0B0D11] text-sm font-semibold hover:bg-[#F28A48] transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
                >
                  Launch Utility Hub
                  <ArrowRight className="w-4 h-4" />
                </button>
                <a
                  href="#spotlights"
                  className="h-11 px-4 rounded-lg text-sm font-medium text-[#CBD0D8] hover:text-white transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  Explore Spotlights
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-full min-h-[260px] sm:min-h-[340px] lg:min-h-[420px] rounded-2xl overflow-hidden border border-white/10 bg-[#13161C]">
                <SafeImage
                  src={HUB_IMAGES.heroLounge}
                  alt="Warmly lit modern dark gaming desk with walnut wood, mechanical keyboard, and frameless display"
                  className="w-full h-full object-cover"
                  fallbackTitle="Kronoplay Workspace"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D11]/65 via-transparent to-transparent pointer-events-none" />
                <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4 text-xs text-[#E5E7EB]">
                  <span>Sensitivity · Crosshairs · Lobbies · Profile Studio</span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-14 pt-8 border-t border-white/8 grid grid-cols-2 lg:grid-cols-4 gap-8">
            <div>
              <p className="text-2xl sm:text-3xl font-semibold font-mono tabular-nums text-white">8</p>
              <p className="text-xs text-[#98A0AC] mt-1">Interactive gaming &amp; social utilities</p>
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-semibold font-mono tabular-nums text-white">9</p>
              <p className="text-xs text-[#98A0AC] mt-1">PC &amp; mobile games supported</p>
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-semibold font-mono tabular-nums text-white">0</p>
              <p className="text-xs text-[#98A0AC] mt-1">Accounts, popups, or clutter required</p>
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-semibold font-mono tabular-nums text-white">Local</p>
              <p className="text-xs text-[#98A0AC] mt-1">Presets &amp; bests saved in your browser</p>
            </div>
          </div>
        </section>

        {/* Interactive Utility Hub Workbench */}
        <section
          id="hub"
          ref={hubRef}
          className="scroll-mt-20 max-w-[1240px] mx-auto px-5 sm:px-8 py-14 sm:py-20 border-t border-white/8"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
            <div className="space-y-2">
              <p className="text-xs font-medium text-[#E87A35]">Interactive Workbench</p>
              <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-white">
                Utility Hub
              </h2>
            </div>

            {/* Functional segmented suite filter */}
            <div
              role="tablist"
              aria-label="Utility suite filter"
              className="inline-flex items-center gap-1 p-1 bg-[#13161C] border border-white/10 rounded-xl self-start md:self-auto"
            >
              {(
                [
                  { id: 'gaming', label: 'Gaming Suite' },
                  { id: 'social', label: 'Social Suite' },
                  { id: 'saved', label: `Saved Vault (${savedCount})` },
                ] as { id: ToolCategory; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  role="tab"
                  type="button"
                  aria-selected={activeCategory === tab.id}
                  onClick={() => handleCategorySwitch(tab.id)}
                  className={`px-4 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    activeCategory === tab.id
                      ? 'bg-[#E87A35] text-[#0B0D11] font-semibold'
                      : 'text-[#98A0AC] hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {activeCategory !== 'saved' && (
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-4 mb-2 border-b border-white/8">
              {categoryTools.map((tool) => {
                const selected = tool.id === activeToolId;
                return (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => setActiveToolId(tool.id)}
                    className={`px-4 py-2 rounded-lg text-sm transition-colors whitespace-nowrap shrink-0 ${
                      selected
                        ? 'bg-[#1A1E26] text-white font-medium border border-white/14'
                        : 'text-[#98A0AC] hover:text-white border border-transparent'
                    }`}
                  >
                    {tool.label}
                  </button>
                );
              })}
            </div>
          )}

          {/* Active tool workspace surface (single elevation) */}
          <div className="mt-4 bg-[#13161C] border border-white/10 rounded-2xl p-6 sm:p-8 lg:p-10">
            {activeCategory === 'saved' ? (
              <div className="space-y-8">
                <div className="space-y-1.5">
                  <p className="text-xs text-[#98A0AC]">Local Vault · Saved in this browser</p>
                  <h3 className="text-2xl font-semibold text-white">Your saved items &amp; records</h3>
                </div>
                <SavedVault
                  vault={vault}
                  onDeletePreset={handleDeletePreset}
                  onDeleteTag={handleDeleteTag}
                  onDeleteCard={handleDeleteCard}
                  onLoadPreset={handleLoadPreset}
                  onJumpToTool={(toolId) => {
                    const tool = TOOLS.find((t) => t.id === toolId);
                    openHubAt(tool?.category ?? 'gaming', toolId);
                  }}
                />
              </div>
            ) : (
              <div className="space-y-8">
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-6 border-b border-white/8">
                  <div className="space-y-1">
                    <h3 className="text-2xl font-semibold text-white">{activeTool.shortTitle}</h3>
                    <p className="text-sm text-[#98A0AC]">{activeTool.description}</p>
                  </div>
                  <span className="text-xs text-[#6C7482] whitespace-nowrap shrink-0">
                    {activeTool.meta}
                  </span>
                </div>

                {activeToolId === 'sensitivity' && (
                  <SensitivityConverter
                    key={presetKey}
                    initialPreset={loadedPreset}
                    onSavePreset={handleSavePreset}
                  />
                )}
                {activeToolId === 'crosshair' && <CrosshairStudio />}
                {activeToolId === 'squad' && <SquadBalancer />}
                {activeToolId === 'bracket' && <TournamentBracket />}
                {activeToolId === 'reaction' && (
                  <ReactionWarmup record={vault.reaction} onUpdateRecord={handleUpdateReaction} />
                )}
                {activeToolId === 'tag-designer' && <TagDesigner onSaveTag={handleSaveTag} />}
                {activeToolId === 'scheduler' && <SessionScheduler />}
                {activeToolId === 'player-card' && <PlayerCardBuilder onSaveCard={handleSaveCard} />}
              </div>
            )}
          </div>
        </section>

        {/* Asymmetric Bento Spotlights */}
        <section id="spotlights" className="scroll-mt-20 max-w-[1240px] mx-auto px-5 sm:px-8 py-14 sm:py-20 border-t border-white/8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div className="space-y-2">
              <p className="text-xs font-medium text-[#E87A35]">Featured Workflows</p>
              <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-white">
                Built for daily play &amp; social nights
              </h2>
            </div>
            <p className="text-sm text-[#98A0AC] max-w-sm">
              Select any card to jump straight into its live tool inside the hub.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {SPOTLIGHTS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => openHubAt(item.category, item.toolId)}
                className={`group relative h-[290px] sm:h-[330px] rounded-2xl overflow-hidden border border-white/10 bg-[#13161C] text-left focus:outline-none ${item.spanClass}`}
              >
                <SafeImage
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  fallbackTitle={item.title}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D11]/92 via-[#0B0D11]/45 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6 sm:p-7 flex flex-col gap-2">
                  <p className="text-xs text-[#E87A35] font-medium">{item.meta}</p>
                  <div className="flex items-end justify-between gap-4">
                    <div className="space-y-1.5 max-w-xl">
                      <h3 className="text-xl sm:text-2xl font-semibold text-white tracking-tight">
                        {item.title}
                      </h3>
                      <p className="text-sm text-[#D1D5DB] leading-relaxed">
                        {item.summary}
                      </p>
                    </div>
                    <span className="h-10 w-10 rounded-lg bg-white/10 backdrop-blur-sm border border-white/15 flex items-center justify-center text-white group-hover:bg-[#E87A35] group-hover:text-[#0B0D11] group-hover:border-[#E87A35] transition-colors shrink-0">
                      <ArrowUpRight className="w-4 h-4" />
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Clean 3-row editorial workflow guide */}
        <section className="max-w-[1240px] mx-auto px-5 sm:px-8 py-14 sm:py-20 border-t border-white/8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-4 space-y-3">
              <p className="text-xs font-medium text-[#E87A35]">How it fits together</p>
              <h2 className="text-3xl font-semibold tracking-tight text-white">
                Less switching tabs. More time playing.
              </h2>
              <p className="text-sm text-[#98A0AC] leading-relaxed">
                Keep your core competitive utilities and community sharing tools in a single fast tab with automatic local saving.
              </p>
            </div>

            <div className="lg:col-span-8 divide-y divide-white/8 border-t border-b border-white/8">
              {WORKFLOWS.map((step) => (
                <div
                  key={step.index}
                  className="py-7 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                >
                  <div className="space-y-2 max-w-xl">
                    <h3 className="text-lg font-semibold text-white">
                      <span className="font-mono text-[#E87A35] mr-2.5 text-base">{step.index}</span>
                      {step.title}
                    </h3>
                    <p className="text-sm text-[#98A0AC] leading-relaxed">{step.detail}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openHubAt(step.category, step.toolId)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#F2F3F5] hover:text-[#E87A35] transition-colors whitespace-nowrap shrink-0 sm:mt-1"
                  >
                    {step.actionLabel}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-white/8 bg-[#0B0D11]">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8 py-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div className="space-y-1.5">
            <a href="#overview" className="font-display text-lg font-semibold text-white">
              Kronoplay
            </a>
            <p className="text-xs text-[#6C7482]">
              Gaming &amp; social utility hub · All presets stored locally in your browser.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-[#98A0AC]">
            <button
              type="button"
              onClick={() => openHubAt('gaming', 'sensitivity')}
              className="hover:text-white transition-colors"
            >
              Sensitivity
            </button>
            <button
              type="button"
              onClick={() => openHubAt('gaming', 'crosshair')}
              className="hover:text-white transition-colors"
            >
              Crosshair
            </button>
            <button
              type="button"
              onClick={() => openHubAt('gaming', 'squad')}
              className="hover:text-white transition-colors"
            >
              Squad Balancer
            </button>
            <button
              type="button"
              onClick={() => openHubAt('gaming', 'bracket')}
              className="hover:text-white transition-colors"
            >
              Bracket
            </button>
            <button
              type="button"
              onClick={() => openHubAt('social', 'tag-designer')}
              className="hover:text-white transition-colors"
            >
              Tags &amp; Bios
            </button>
            <button
              type="button"
              onClick={() => openHubAt('social', 'scheduler')}
              className="hover:text-white transition-colors"
            >
              Game Night
            </button>
            <button
              type="button"
              onClick={() => openHubAt('social', 'player-card')}
              className="hover:text-white transition-colors"
            >
              Player Card
            </button>
          </div>
        </div>
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8 py-5 border-t border-white/6 flex flex-wrap items-center justify-between gap-3 text-xs text-[#6C7482]">
          <span>© 2026 Kronoplay</span>
          <span>Built for clean competitive play and squad coordination</span>
        </div>
      </footer>
    </div>
  );
}
