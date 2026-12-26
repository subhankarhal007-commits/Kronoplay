import { useEffect, useRef, useState } from 'react';
import { RotateCcw, Target, Zap } from 'lucide-react';
import type { ReactionRecord } from '../../types';

type ReactionPhase = 'idle' | 'waiting' | 'ready' | 'early' | 'result';

interface ReactionWarmupProps {
  record: ReactionRecord;
  onUpdateRecord: (next: ReactionRecord) => void;
}

const GRID_SIZE = 25;

export function ReactionWarmup({ record, onUpdateRecord }: ReactionWarmupProps) {
  const [mode, setMode] = useState<'reaction' | 'grid'>('reaction');

  // Reaction test state
  const [phase, setPhase] = useState<ReactionPhase>('idle');
  const [lastMs, setLastMs] = useState<number | null>(null);
  const timerRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);

  // Grid drill state
  const [gridRunning, setGridRunning] = useState(false);
  const [timeLeft, setTimeLeft] = useState(20);
  const [activeCells, setActiveCells] = useState<number[]>([6, 12, 18]);
  const [hits, setHits] = useState(0);
  const [misses, setMisses] = useState(0);
  const countdownRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      if (countdownRef.current) window.clearInterval(countdownRef.current);
    };
  }, []);

  const pickNextCell = (current: number[]): number => {
    let candidate = Math.floor(Math.random() * GRID_SIZE);
    while (current.includes(candidate)) {
      candidate = Math.floor(Math.random() * GRID_SIZE);
    }
    return candidate;
  };

  const startReactionRound = () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setPhase('waiting');
    const delay = 1400 + Math.random() * 2400;
    timerRef.current = window.setTimeout(() => {
      startTimeRef.current = performance.now();
      setPhase('ready');
    }, delay);
  };

  const handleReactionClick = () => {
    if (phase === 'idle' || phase === 'result' || phase === 'early') {
      startReactionRound();
      return;
    }
    if (phase === 'waiting') {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      setPhase('early');
      return;
    }
    if (phase === 'ready') {
      const elapsed = Math.max(1, Math.round(performance.now() - startTimeRef.current));
      setLastMs(elapsed);
      setPhase('result');
      const nextHistory = [elapsed, ...record.history].slice(0, 8);
      const nextBest = record.bestMs === null ? elapsed : Math.min(record.bestMs, elapsed);
      onUpdateRecord({
        ...record,
        bestMs: nextBest,
        history: nextHistory,
      });
    }
  };

  const startGridDrill = () => {
    if (countdownRef.current) window.clearInterval(countdownRef.current);
    setHits(0);
    setMisses(0);
    setTimeLeft(20);
    setGridRunning(true);

    const initial: number[] = [];
    while (initial.length < 3) {
      const c = Math.floor(Math.random() * GRID_SIZE);
      if (!initial.includes(c)) initial.push(c);
    }
    setActiveCells(initial);

    countdownRef.current = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          if (countdownRef.current) window.clearInterval(countdownRef.current);
          setGridRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  useEffect(() => {
    if (!gridRunning && timeLeft === 0 && hits > record.bestTrainerHits) {
      onUpdateRecord({
        ...record,
        bestTrainerHits: hits,
      });
    }
  }, [gridRunning, timeLeft, hits, record, onUpdateRecord]);

  const handleCellClick = (index: number) => {
    if (!gridRunning) return;
    if (activeCells.includes(index)) {
      setHits((h) => h + 1);
      setActiveCells((prev) => {
        const next = prev.filter((i) => i !== index);
        next.push(pickNextCell(next));
        return next;
      });
    } else {
      setMisses((m) => m + 1);
    }
  };

  const avgMs =
    record.history.length > 0
      ? Math.round(record.history.reduce((a, b) => a + b, 0) / record.history.length)
      : null;

  const accuracy = hits + misses > 0 ? Math.round((hits / (hits + misses)) * 100) : 100;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-[#1A1E26] rounded-lg">
          <button
            type="button"
            onClick={() => setMode('reaction')}
            className={`px-3.5 py-1.5 rounded-md text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
              mode === 'reaction' ? 'bg-[#E87A35] text-[#0B0D11]' : 'text-[#98A0AC] hover:text-white'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            Reaction test
          </button>
          <button
            type="button"
            onClick={() => setMode('grid')}
            className={`px-3.5 py-1.5 rounded-md text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
              mode === 'grid' ? 'bg-[#E87A35] text-[#0B0D11]' : 'text-[#98A0AC] hover:text-white'
            }`}
          >
            <Target className="w-3.5 h-3.5" />
            Target grid (20s)
          </button>
        </div>

        <button
          type="button"
          onClick={() =>
            onUpdateRecord({
              bestMs: null,
              history: [],
              bestTrainerHits: 0,
            })
          }
          className="inline-flex items-center gap-1.5 text-xs text-[#98A0AC] hover:text-white transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Clear personal bests
        </button>
      </div>

      {mode === 'reaction' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8">
            <button
              type="button"
              onClick={handleReactionClick}
              className={`w-full h-[280px] sm:h-[310px] rounded-xl border transition-colors select-none flex flex-col items-center justify-center p-6 text-center cursor-pointer ${
                phase === 'waiting'
                  ? 'bg-[#2C1A17] border-[#B44C38]/50 text-[#FDE8E4]'
                  : phase === 'ready'
                    ? 'bg-[#193529] border-[#34D399]/60 text-white'
                    : phase === 'early'
                      ? 'bg-[#2B2214] border-[#F59E0B]/50 text-[#FEF3C7]'
                      : 'bg-[#0B0D11] border-white/12 text-[#F2F3F5] hover:border-[#E87A35]/60'
              }`}
            >
              {phase === 'idle' && (
                <>
                  <p className="text-2xl sm:text-3xl font-semibold tracking-tight">Click to start test</p>
                  <p className="text-sm text-[#98A0AC] mt-2">Wait until the panel turns green, then click immediately.</p>
                </>
              )}
              {phase === 'waiting' && (
                <>
                  <p className="text-2xl sm:text-3xl font-semibold tracking-tight">Wait for green</p>
                  <p className="text-sm text-[#F5B7AB] mt-2">Do not click yet.</p>
                </>
              )}
              {phase === 'ready' && (
                <>
                  <p className="text-3xl sm:text-4xl font-semibold tracking-tight">Click now</p>
                </>
              )}
              {phase === 'early' && (
                <>
                  <p className="text-2xl sm:text-3xl font-semibold tracking-tight">Too early</p>
                  <p className="text-sm text-[#FCD34D] mt-2">Click anywhere to try again.</p>
                </>
              )}
              {phase === 'result' && (
                <>
                  <p className="text-4xl sm:text-5xl font-semibold font-mono tabular-nums tracking-tight text-white">
                    {lastMs} ms
                  </p>
                  <p className="text-sm text-[#98A0AC] mt-2">Click anywhere for the next round.</p>
                </>
              )}
            </button>
          </div>

          <div className="lg:col-span-4 space-y-5">
            <div className="grid grid-cols-2 gap-4 pb-5 border-b border-white/8">
              <div>
                <p className="text-xs text-[#6C7482]">Personal best</p>
                <p className="text-2xl font-mono tabular-nums text-white mt-0.5">
                  {record.bestMs !== null ? `${record.bestMs} ms` : '—'}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#6C7482]">Recent average</p>
                <p className="text-2xl font-mono tabular-nums text-[#F2F3F5] mt-0.5">
                  {avgMs !== null ? `${avgMs} ms` : '—'}
                </p>
              </div>
            </div>

            <div>
              <p className="text-xs text-[#98A0AC] mb-2">Recent rounds</p>
              {record.history.length === 0 ? (
                <p className="text-xs text-[#6C7482]">Complete a round to track your baseline.</p>
              ) : (
                <ul className="divide-y divide-white/6">
                  {record.history.map((ms, idx) => (
                    <li key={`${ms}-${idx}`} className="flex items-center justify-between py-1.5 text-xs font-mono tabular-nums">
                      <span className="text-[#6C7482]">Round {record.history.length - idx}</span>
                      <span className={ms === record.bestMs ? 'text-[#E87A35] font-semibold' : 'text-[#CBD0D8]'}>
                        {ms} ms
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-4">
            <div className="grid grid-cols-5 gap-2.5 bg-[#0B0D11] border border-white/10 rounded-xl p-4 max-w-[440px] mx-auto lg:mx-0">
              {Array.from({ length: GRID_SIZE }).map((_, idx) => {
                const isTarget = activeCells.includes(idx) && gridRunning;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleCellClick(idx)}
                    aria-label={isTarget ? 'Hit target' : 'Empty cell'}
                    className={`aspect-square rounded-lg transition-transform duration-100 active:scale-95 ${
                      isTarget
                        ? 'bg-[#E87A35] hover:bg-[#F28A48]'
                        : 'bg-[#1A1E26] hover:bg-[#232833]'
                    }`}
                  />
                );
              })}
            </div>

            {!gridRunning && (
              <button
                type="button"
                onClick={startGridDrill}
                className="h-10 px-5 rounded-lg bg-[#E87A35] text-[#0B0D11] text-xs font-semibold hover:bg-[#F28A48] transition-colors whitespace-nowrap shrink-0"
              >
                {timeLeft === 0 ? 'Play Again' : 'Start 20-Second Drill'}
              </button>
            )}
          </div>

          <div className="lg:col-span-4 space-y-5">
            <div className="grid grid-cols-2 gap-x-6 gap-y-5">
              <div>
                <p className="text-xs text-[#6C7482]">Time left</p>
                <p className="text-2xl font-mono tabular-nums text-white mt-0.5">{timeLeft}s</p>
              </div>
              <div>
                <p className="text-xs text-[#6C7482]">Hits</p>
                <p className="text-2xl font-mono tabular-nums text-[#E87A35] mt-0.5">{hits}</p>
              </div>
              <div>
                <p className="text-xs text-[#6C7482]">Accuracy</p>
                <p className="text-2xl font-mono tabular-nums text-[#F2F3F5] mt-0.5">{accuracy}%</p>
              </div>
              <div>
                <p className="text-xs text-[#6C7482]">Best hits</p>
                <p className="text-2xl font-mono tabular-nums text-[#F2F3F5] mt-0.5">
                  {record.bestTrainerHits || '—'}
                </p>
              </div>
            </div>
            <p className="text-xs text-[#98A0AC] leading-relaxed">
              Click lit tiles as cleanly as possible for 20 seconds. Three active targets remain on the grid at all times to warm up tracking and flick transitions.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
