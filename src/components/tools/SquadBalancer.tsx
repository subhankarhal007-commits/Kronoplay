import { useState } from 'react';
import { Check, Copy, Plus, Shuffle, Trash2 } from 'lucide-react';
import { copyToClipboard } from '../../utils/storage';

interface PlayerEntry {
  id: string;
  name: string;
  rating: number;
  role: string;
}

const ROLES = ['Flex', 'Entry', 'Assaulter', 'Rusher', 'Support', 'Controller', 'Sniper', 'IGL'];

const MAP_POOLS: Record<string, string[]> = {
  Valorant: ['Ascent', 'Bind', 'Haven', 'Split', 'Lotus', 'Sunset', 'Pearl'],
  BGMI: ['Erangel', 'Miramar', 'Sanhok', 'Vikendi', 'Livik', 'Rondo'],
  'Free Fire': ['Bermuda', 'Purgatory', 'Kalahari', 'Alpine', 'Nexterra'],
  CS2: ['Mirage', 'Inferno', 'Dust II', 'Nuke', 'Anubis', 'Ancient', 'Vertigo'],
  'Apex Legends': ['Worlds Edge', 'Olympus', 'Storm Point', 'Broken Moon', 'E-District'],
  Custom: ['Arena A', 'Harbor Dock', 'Ridge Line', 'Night Foundry', 'Canal District'],
};

const INITIAL_PLAYERS: PlayerEntry[] = [
  { id: 'p1', name: 'Arif', rating: 84, role: 'Entry' },
  { id: 'p2', name: 'Riya', rating: 78, role: 'Controller' },
  { id: 'p3', name: 'Tanvir', rating: 72, role: 'IGL' },
  { id: 'p4', name: 'Nabil', rating: 66, role: 'Support' },
  { id: 'p5', name: 'Sadia', rating: 81, role: 'Sniper' },
  { id: 'p6', name: 'Karan', rating: 69, role: 'Flex' },
  { id: 'p7', name: 'Farhan', rating: 75, role: 'Entry' },
  { id: 'p8', name: 'Maya', rating: 63, role: 'Support' },
];

export function SquadBalancer() {
  const [players, setPlayers] = useState<PlayerEntry[]>(INITIAL_PLAYERS);
  const [newName, setNewName] = useState('');
  const [newRating, setNewRating] = useState('70');
  const [newRole, setNewRole] = useState('Flex');
  const [poolName, setPoolName] = useState('Valorant');
  const [pickedMap, setPickedMap] = useState('Ascent');
  const [teamA, setTeamA] = useState<PlayerEntry[]>(INITIAL_PLAYERS.filter((_, i) => i % 2 === 0));
  const [teamB, setTeamB] = useState<PlayerEntry[]>(INITIAL_PLAYERS.filter((_, i) => i % 2 === 1));
  const [copied, setCopied] = useState(false);

  const balanceTeams = (list: PlayerEntry[], randomizeTie = false) => {
    const scored = list.map((p) => ({
      ...p,
      sortKey: p.rating + (randomizeTie ? Math.random() * 8 - 4 : 0),
    }));
    scored.sort((a, b) => b.sortKey - a.sortKey);

    const a: PlayerEntry[] = [];
    const b: PlayerEntry[] = [];
    let sumA = 0;
    let sumB = 0;

    scored.forEach((item) => {
      const clean: PlayerEntry = { id: item.id, name: item.name, rating: item.rating, role: item.role };
      if ((sumA <= sumB && a.length <= b.length) || a.length < b.length) {
        if (a.length > b.length) {
          b.push(clean);
          sumB += clean.rating;
        } else {
          a.push(clean);
          sumA += clean.rating;
        }
      } else {
        b.push(clean);
        sumB += clean.rating;
      }
    });

    setTeamA(a);
    setTeamB(b);
  };

  const handleAddPlayer = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    const rating = Math.min(100, Math.max(10, parseInt(newRating, 10) || 70));
    const next = [...players, { id: `p-${Date.now()}`, name: trimmed, rating, role: newRole }];
    setPlayers(next);
    balanceTeams(next);
    setNewName('');
  };

  const handleRemove = (id: string) => {
    const next = players.filter((p) => p.id !== id);
    setPlayers(next);
    balanceTeams(next);
  };

  const handlePickMap = () => {
    const pool = MAP_POOLS[poolName] ?? MAP_POOLS.Valorant;
    const others = pool.filter((m) => m !== pickedMap);
    const chosen = others[Math.floor(Math.random() * others.length)] ?? pool[0];
    setPickedMap(chosen);
  };

  const avgA = teamA.length ? Math.round(teamA.reduce((acc, p) => acc + p.rating, 0) / teamA.length) : 0;
  const avgB = teamB.length ? Math.round(teamB.reduce((acc, p) => acc + p.rating, 0) / teamB.length) : 0;
  const diff = Math.abs(avgA - avgB);

  const handleCopyRoster = async () => {
    const lines = [
      `Custom Lobby · ${poolName} (${pickedMap})`,
      '',
      `Team Alpha (Avg ${avgA}): ${teamA.map((p) => `${p.name} (${p.role})`).join(', ') || 'Empty'}`,
      `Team Bravo (Avg ${avgB}): ${teamB.map((p) => `${p.name} (${p.role})`).join(', ') || 'Empty'}`,
    ];
    const ok = await copyToClipboard(lines.join('\n'));
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 space-y-5">
          <form onSubmit={handleAddPlayer} className="space-y-3">
            <label htmlFor="player-name" className="block text-xs font-medium text-[#98A0AC]">
              Add lobby player
            </label>
            <input
              id="player-name"
              type="text"
              placeholder="Player name"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="w-full h-10 rounded-lg bg-[#0B0D11] border border-white/12 px-3.5 text-sm text-[#F2F3F5] placeholder:text-[#6C7482] focus:border-[#E87A35]"
            />
            <div className="grid grid-cols-[1fr_1fr_auto] gap-2">
              <select
                value={newRole}
                onChange={(e) => setNewRole(e.target.value)}
                aria-label="Player role"
                className="h-10 rounded-lg bg-[#0B0D11] border border-white/12 px-3 text-sm text-[#F2F3F5]"
              >
                {ROLES.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
              <input
                type="number"
                min={10}
                max={100}
                value={newRating}
                onChange={(e) => setNewRating(e.target.value)}
                aria-label="Skill rating 10 to 100"
                placeholder="Rating"
                className="h-10 rounded-lg bg-[#0B0D11] border border-white/12 px-3 text-sm font-mono tabular-nums text-[#F2F3F5]"
              />
              <button
                type="submit"
                className="h-10 px-4 rounded-lg bg-[#E87A35] text-[#0B0D11] text-xs font-semibold hover:bg-[#F28A48] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                Add
              </button>
            </div>
          </form>

          <div className="border-t border-white/8 pt-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-[#98A0AC]">Lobby roster ({players.length})</span>
              <button
                type="button"
                onClick={() => balanceTeams(players, true)}
                className="inline-flex items-center gap-1.5 text-xs text-[#E87A35] hover:text-[#F28A48] transition-colors"
              >
                <Shuffle className="w-3.5 h-3.5" />
                Reshuffle balanced
              </button>
            </div>

            {players.length === 0 ? (
              <p className="py-6 text-xs text-[#6C7482]">
                Add at least two players to split teams evenly.
              </p>
            ) : (
              <ul className="divide-y divide-white/6 max-h-[260px] overflow-y-auto pr-1">
                {players.map((p) => (
                  <li key={p.id} className="flex items-center justify-between py-2 text-sm">
                    <div className="min-w-0 truncate">
                      <span className="text-[#F2F3F5]">{p.name}</span>
                      <span className="text-xs text-[#6C7482] ml-2">{p.role}</span>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-mono tabular-nums text-xs text-[#98A0AC]">{p.rating}</span>
                      <button
                        type="button"
                        onClick={() => handleRemove(p.id)}
                        aria-label={`Remove ${p.name}`}
                        className="text-[#6C7482] hover:text-rose-400 transition-colors p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="lg:col-span-7 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/8">
            <div className="flex items-center gap-3">
              <select
                value={poolName}
                onChange={(e) => {
                  const next = e.target.value;
                  setPoolName(next);
                  setPickedMap(MAP_POOLS[next][0]);
                }}
                aria-label="Map pool"
                className="h-9 rounded-lg bg-[#0B0D11] border border-white/12 px-3 text-xs text-[#F2F3F5]"
              >
                {Object.keys(MAP_POOLS).map((pool) => (
                  <option key={pool} value={pool}>
                    {pool}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handlePickMap}
                className="h-9 px-3.5 rounded-lg bg-[#1A1E26] border border-white/12 text-xs text-[#F2F3F5] hover:border-[#E87A35]/70 transition-colors whitespace-nowrap shrink-0"
              >
                Pick random map
              </button>
              <span className="text-xs text-[#98A0AC]">
                Map: <strong className="text-white font-medium">{pickedMap}</strong>
              </span>
            </div>

            <button
              type="button"
              onClick={handleCopyRoster}
              className="h-9 px-3.5 rounded-lg bg-[#1A1E26] border border-white/12 text-xs font-medium text-[#F2F3F5] hover:border-[#E87A35]/70 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[#4ADE80]" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy Roster'}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="bg-[#0B0D11] border border-white/10 rounded-xl p-5 space-y-4">
              <div className="flex items-baseline justify-between border-b border-white/8 pb-3">
                <h4 className="text-base font-semibold text-white">Team Alpha</h4>
                <span className="text-xs font-mono tabular-nums text-[#E87A35]">Avg {avgA}</span>
              </div>
              <ul className="space-y-2.5">
                {teamA.length === 0 ? (
                  <li className="text-xs text-[#6C7482]">No players assigned yet.</li>
                ) : (
                  teamA.map((p) => (
                    <li key={p.id} className="flex items-center justify-between text-sm">
                      <div>
                        <span className="text-[#F2F3F5]">{p.name}</span>
                        <span className="text-xs text-[#6C7482] ml-2">{p.role}</span>
                      </div>
                      <span className="font-mono tabular-nums text-xs text-[#98A0AC]">{p.rating}</span>
                    </li>
                  ))
                )}
              </ul>
            </div>

            <div className="bg-[#0B0D11] border border-white/10 rounded-xl p-5 space-y-4">
              <div className="flex items-baseline justify-between border-b border-white/8 pb-3">
                <h4 className="text-base font-semibold text-white">Team Bravo</h4>
                <span className="text-xs font-mono tabular-nums text-[#98A0AC]">Avg {avgB}</span>
              </div>
              <ul className="space-y-2.5">
                {teamB.length === 0 ? (
                  <li className="text-xs text-[#6C7482]">No players assigned yet.</li>
                ) : (
                  teamB.map((p) => (
                    <li key={p.id} className="flex items-center justify-between text-sm">
                      <div>
                        <span className="text-[#F2F3F5]">{p.name}</span>
                        <span className="text-xs text-[#6C7482] ml-2">{p.role}</span>
                      </div>
                      <span className="font-mono tabular-nums text-xs text-[#98A0AC]">{p.rating}</span>
                    </li>
                  ))
                )}
              </ul>
            </div>
          </div>

          <p className="text-xs text-[#98A0AC] font-mono tabular-nums">
            Rating balance delta: {diff} {diff <= 3 ? '(Even lobby)' : diff <= 7 ? '(Close lobby)' : '(Reshuffle recommended)'}
          </p>
        </div>
      </div>
    </div>
  );
}
