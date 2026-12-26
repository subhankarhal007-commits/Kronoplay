import { useState } from 'react';
import { RotateCcw, Shuffle, Trophy } from 'lucide-react';

type BracketSize = 4 | 8;

const DEFAULT_EIGHT = [
  'Kite Club',
  'North Lantern',
  'Iron Cedar',
  'Velvet Ace',
  'Dusk Harbor',
  'Cinder Five',
  'Glass Rook',
  'Tide Works',
];

function createEmptyRounds(size: BracketSize, seeds: string[]): string[][][] {
  if (size === 4) {
    return [
      [
        [seeds[0] || 'Seed 1', seeds[1] || 'Seed 2'],
        [seeds[2] || 'Seed 3', seeds[3] || 'Seed 4'],
      ],
      [['', '']],
    ];
  }
  return [
    [
      [seeds[0] || 'Seed 1', seeds[1] || 'Seed 2'],
      [seeds[2] || 'Seed 3', seeds[3] || 'Seed 4'],
      [seeds[4] || 'Seed 5', seeds[5] || 'Seed 6'],
      [seeds[6] || 'Seed 7', seeds[7] || 'Seed 8'],
    ],
    [
      ['', ''],
      ['', ''],
    ],
    [['', '']],
  ];
}

export function TournamentBracket() {
  const [size, setSize] = useState<BracketSize>(4);
  const [rawTeams, setRawTeams] = useState(DEFAULT_EIGHT.slice(0, 4).join('\n'));
  const [rounds, setRounds] = useState<string[][][]>(() =>
    createEmptyRounds(4, DEFAULT_EIGHT.slice(0, 4))
  );
  const [champion, setChampion] = useState<string>('');

  const applyTeams = (nextSize: BracketSize, text: string, shuffle = false) => {
    let lines = text
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean)
      .slice(0, nextSize);

    while (lines.length < nextSize) {
      lines.push(DEFAULT_EIGHT[lines.length] || `Team ${lines.length + 1}`);
    }
    if (shuffle) {
      lines = [...lines].sort(() => Math.random() - 0.5);
    }

    setSize(nextSize);
    setRawTeams(lines.join('\n'));
    setRounds(createEmptyRounds(nextSize, lines));
    setChampion('');
  };

  const advanceWinner = (roundIdx: number, matchIdx: number, team: string) => {
    if (!team) return;
    const isFinal = roundIdx === rounds.length - 1;
    if (isFinal) {
      setChampion(team);
      return;
    }

    setRounds((prev) => {
      const next = prev.map((r) => r.map((m) => [...m]));
      const nextMatch = Math.floor(matchIdx / 2);
      const slot = matchIdx % 2;
      next[roundIdx + 1][nextMatch][slot] = team;

      // Clear downstream slots if they held a changed contender
      for (let r = roundIdx + 2; r < next.length; r++) {
        for (let m = 0; m < next[r].length; m++) {
          for (let s = 0; s < 2; s++) {
            const feeder = next[r - 1][m * 2 + s];
            if (!feeder.includes(next[r][m][s])) {
              next[r][m][s] = '';
            }
          }
        }
      }
      return next;
    });
    setChampion('');
  };

  const roundLabel = (idx: number) => {
    if (idx === rounds.length - 1) return 'Final';
    if (idx === rounds.length - 2) return 'Semifinals';
    return 'Quarterfinals';
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div className="space-y-2 flex-1 min-w-[260px] max-w-md">
          <div className="flex items-center justify-between">
            <label htmlFor="bracket-teams" className="text-xs font-medium text-[#98A0AC]">
              Team names (one per line)
            </label>
            <div className="flex items-center gap-1 bg-[#1A1E26] p-1 rounded-lg">
              {([4, 8] as BracketSize[]).map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => applyTeams(n, n === 8 ? DEFAULT_EIGHT.join('\n') : rawTeams)}
                  className={`px-2.5 py-1 rounded-md text-xs font-mono tabular-nums transition-colors whitespace-nowrap shrink-0 ${
                    size === n ? 'bg-[#E87A35] text-[#0B0D11] font-semibold' : 'text-[#98A0AC] hover:text-white'
                  }`}
                >
                  {n} teams
                </button>
              ))}
            </div>
          </div>
          <textarea
            id="bracket-teams"
            rows={size === 4 ? 4 : 6}
            value={rawTeams}
            onChange={(e) => setRawTeams(e.target.value)}
            className="w-full rounded-lg bg-[#0B0D11] border border-white/12 px-3.5 py-2.5 text-sm text-[#F2F3F5] focus:border-[#E87A35] resize-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => applyTeams(size, rawTeams, false)}
            className="h-10 px-4 rounded-lg bg-[#E87A35] text-[#0B0D11] text-xs font-semibold hover:bg-[#F28A48] transition-colors whitespace-nowrap shrink-0"
          >
            Update Bracket
          </button>
          <button
            type="button"
            onClick={() => applyTeams(size, rawTeams, true)}
            className="h-10 px-4 rounded-lg bg-[#1A1E26] border border-white/12 text-xs font-medium text-[#F2F3F5] hover:border-[#E87A35]/70 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Shuffle className="w-3.5 h-3.5" />
            Randomize Seeds
          </button>
          <button
            type="button"
            onClick={() => applyTeams(size, rawTeams, false)}
            className="h-10 px-3.5 rounded-lg bg-[#1A1E26] border border-white/12 text-xs text-[#98A0AC] hover:text-white transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>
      </div>

      <div className="overflow-x-auto pb-2">
        <div
          className={`grid gap-6 min-w-[640px] items-stretch ${
            size === 8 ? 'grid-cols-4' : 'grid-cols-3'
          }`}
        >
          {rounds.map((matches, rIdx) => (
            <div key={rIdx} className="flex flex-col">
              <p className="text-xs font-medium text-[#6C7482] mb-3">{roundLabel(rIdx)}</p>
              <div className="flex-1 flex flex-col justify-around gap-4">
                {matches.map((pair, mIdx) => (
                  <div
                    key={mIdx}
                    className="bg-[#0B0D11] border border-white/10 rounded-xl overflow-hidden divide-y divide-white/8"
                  >
                    {pair.map((team, sIdx) => {
                      const isWinner =
                        rIdx === rounds.length - 1
                          ? Boolean(team) && champion === team
                          : Boolean(team) &&
                            rounds[rIdx + 1]?.[Math.floor(mIdx / 2)]?.[mIdx % 2] === team;
                      return (
                        <button
                          key={sIdx}
                          type="button"
                          disabled={!team}
                          onClick={() => advanceWinner(rIdx, mIdx, team)}
                          className={`w-full px-3.5 py-2.5 text-left text-sm flex items-center justify-between transition-colors ${
                            !team
                              ? 'text-[#4B5260] cursor-not-allowed'
                              : isWinner
                                ? 'bg-[#E87A35]/15 text-white font-medium'
                                : 'text-[#CBD0D8] hover:bg-white/[0.04]'
                          }`}
                        >
                          <span className="truncate">{team || 'TBD'}</span>
                          {isWinner && <span className="text-xs text-[#E87A35] shrink-0 ml-2">Win</span>}
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          ))}

          <div className="flex flex-col">
            <p className="text-xs font-medium text-[#6C7482] mb-3">Champion</p>
            <div className="flex-1 flex items-center">
              <div className="w-full bg-[#0B0D11] border border-white/12 rounded-xl p-5 text-center space-y-2">
                <Trophy
                  className={`w-6 h-6 mx-auto ${champion ? 'text-[#E87A35]' : 'text-[#4B5260]'}`}
                  aria-hidden="true"
                />
                <p className={`text-lg font-semibold ${champion ? 'text-white' : 'text-[#6C7482]'}`}>
                  {champion || 'Click winners to crown'}
                </p>
                {champion && (
                  <p className="text-xs text-[#98A0AC]">Single-elimination winner</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
