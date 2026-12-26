import { useMemo, useState } from 'react';
import { Check, Copy, Plus, Trash2 } from 'lucide-react';
import { copyToClipboard } from '../../utils/storage';

interface TimezoneOption {
  id: string;
  label: string;
  short: string;
  offsetHours: number;
}

const TIMEZONES: TimezoneOption[] = [
  { id: 'dhaka', label: 'Dhaka (BST)', short: 'BST', offsetHours: 6 },
  { id: 'ist', label: 'India (IST)', short: 'IST', offsetHours: 5.5 },
  { id: 'sg', label: 'Singapore (SGT)', short: 'SGT', offsetHours: 8 },
  { id: 'tokyo', label: 'Tokyo (JST)', short: 'JST', offsetHours: 9 },
  { id: 'london', label: 'London (GMT)', short: 'GMT', offsetHours: 0 },
  { id: 'ny', label: 'New York (EST)', short: 'EST', offsetHours: -5 },
  { id: 'la', label: 'Los Angeles (PST)', short: 'PST', offsetHours: -8 },
];

interface TimeSlot {
  id: string;
  day: string;
  time24: string;
  votes: number;
  voted: boolean;
}

function convertTimeLabel(time24: string, fromOffset: number, toOffset: number): string {
  const [hStr, mStr] = time24.split(':');
  const baseMinutes = (parseInt(hStr, 10) || 0) * 60 + (parseInt(mStr, 10) || 0);
  const diffMinutes = Math.round((toOffset - fromOffset) * 60);
  let total = baseMinutes + diffMinutes;
  let dayShift = '';
  if (total < 0) {
    total += 1440;
    dayShift = ' (prev day)';
  } else if (total >= 1440) {
    total -= 1440;
    dayShift = ' (next day)';
  }
  const hh = Math.floor(total / 60);
  const mm = total % 60;
  const period = hh >= 12 ? 'PM' : 'AM';
  const hh12 = hh % 12 === 0 ? 12 : hh % 12;
  return `${hh12}:${String(mm).padStart(2, '0')} ${period}${dayShift}`;
}

export function SessionScheduler() {
  const [title, setTitle] = useState('Friday Custom Lobby');
  const [game, setGame] = useState('Valorant');
  const [hostTz, setHostTz] = useState('dhaka');
  const [newDay, setNewDay] = useState('Saturday');
  const [newTime, setNewTime] = useState('21:30');
  const [copied, setCopied] = useState(false);

  const [slots, setSlots] = useState<TimeSlot[]>([
    { id: 's1', day: 'Friday', time24: '21:00', votes: 4, voted: true },
    { id: 's2', day: 'Friday', time24: '22:30', votes: 2, voted: false },
    { id: 's3', day: 'Saturday', time24: '20:00', votes: 3, voted: false },
  ]);

  const hostZone = TIMEZONES.find((z) => z.id === hostTz) ?? TIMEZONES[0];

  const displayZones = useMemo(
    () => TIMEZONES.filter((z) => z.id === 'dhaka' || z.id === 'ist' || z.id === 'london' || z.id === 'ny').slice(0, 4),
    []
  );

  const addSlot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTime) return;
    setSlots((prev) => [
      ...prev,
      { id: `s-${Date.now()}`, day: newDay, time24: newTime, votes: 1, voted: true },
    ]);
  };

  const toggleVote = (id: string) => {
    setSlots((prev) =>
      prev.map((s) =>
        s.id === id ? { ...s, voted: !s.voted, votes: s.voted ? Math.max(0, s.votes - 1) : s.votes + 1 } : s
      )
    );
  };

  const removeSlot = (id: string) => {
    setSlots((prev) => prev.filter((s) => s.id !== id));
  };

  const topSlot = useMemo(() => {
    if (slots.length === 0) return null;
    return [...slots].sort((a, b) => b.votes - a.votes)[0];
  }, [slots]);

  const handleCopyInvite = async () => {
    const lines = [
      `${title} — ${game}`,
      `Host timezone: ${hostZone.label}`,
      '',
      ...slots.map((s) => {
        const local = convertTimeLabel(s.time24, hostZone.offsetHours, hostZone.offsetHours);
        const london = convertTimeLabel(s.time24, hostZone.offsetHours, 0);
        const ny = convertTimeLabel(s.time24, hostZone.offsetHours, -5);
        return `• ${s.day} ${local} ${hostZone.short} (${london} GMT / ${ny} EST) — ${s.votes} vote${s.votes === 1 ? '' : 's'}`;
      }),
    ];
    if (topSlot) {
      lines.push('', `Leading pick: ${topSlot.day} at ${convertTimeLabel(topSlot.time24, hostZone.offsetHours, hostZone.offsetHours)} ${hostZone.short}`);
    }
    const ok = await copyToClipboard(lines.join('\n'));
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label htmlFor="session-title" className="block text-xs font-medium text-[#98A0AC] mb-2">
            Session title
          </label>
          <input
            id="session-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full h-10 rounded-lg bg-[#0B0D11] border border-white/12 px-3.5 text-sm text-[#F2F3F5] focus:border-[#E87A35]"
          />
        </div>
        <div>
          <label htmlFor="session-game" className="block text-xs font-medium text-[#98A0AC] mb-2">
            Game
          </label>
          <input
            id="session-game"
            type="text"
            value={game}
            onChange={(e) => setGame(e.target.value)}
            className="w-full h-10 rounded-lg bg-[#0B0D11] border border-white/12 px-3.5 text-sm text-[#F2F3F5] focus:border-[#E87A35]"
          />
        </div>
        <div>
          <label htmlFor="host-tz" className="block text-xs font-medium text-[#98A0AC] mb-2">
            Host timezone
          </label>
          <select
            id="host-tz"
            value={hostTz}
            onChange={(e) => setHostTz(e.target.value)}
            className="w-full h-10 rounded-lg bg-[#0B0D11] border border-white/12 px-3.5 text-sm text-[#F2F3F5]"
          >
            {TIMEZONES.map((z) => (
              <option key={z.id} value={z.id}>
                {z.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <form onSubmit={addSlot} className="flex flex-wrap items-end gap-3 pb-6 border-b border-white/8">
        <div>
          <label htmlFor="slot-day" className="block text-xs font-medium text-[#98A0AC] mb-1.5">
            Day
          </label>
          <select
            id="slot-day"
            value={newDay}
            onChange={(e) => setNewDay(e.target.value)}
            className="h-10 rounded-lg bg-[#0B0D11] border border-white/12 px-3 text-sm text-[#F2F3F5]"
          >
            {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="slot-time" className="block text-xs font-medium text-[#98A0AC] mb-1.5">
            Time ({hostZone.short})
          </label>
          <input
            id="slot-time"
            type="time"
            value={newTime}
            onChange={(e) => setNewTime(e.target.value)}
            className="h-10 rounded-lg bg-[#0B0D11] border border-white/12 px-3 text-sm font-mono tabular-nums text-[#F2F3F5]"
          />
        </div>
        <button
          type="submit"
          className="h-10 px-4 rounded-lg bg-[#1A1E26] border border-white/12 text-xs font-medium text-[#F2F3F5] hover:border-[#E87A35]/70 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Time Slot
        </button>

        <button
          type="button"
          onClick={handleCopyInvite}
          className="h-10 px-4 rounded-lg bg-[#E87A35] text-[#0B0D11] text-xs font-semibold hover:bg-[#F28A48] transition-colors inline-flex items-center gap-1.5 sm:ml-auto whitespace-nowrap shrink-0"
        >
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? 'Invite Copied' : 'Copy Discord Invite'}
        </button>
      </form>

      <div className="overflow-x-auto">
        <table className="w-full text-sm border-collapse min-w-[620px]">
          <thead>
            <tr className="border-b border-white/10 text-left text-xs text-[#6C7482]">
              <th className="py-2.5 pr-4 font-medium">Option</th>
              {displayZones.map((z) => (
                <th key={z.id} className="py-2.5 px-3 font-medium">
                  {z.short}
                </th>
              ))}
              <th className="py-2.5 px-3 font-medium text-right">Votes</th>
              <th className="py-2.5 pl-3 font-medium text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/6">
            {slots.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-xs text-[#6C7482]">
                  Add a candidate day and time above to build your squad poll.
                </td>
              </tr>
            ) : (
              slots.map((slot) => {
                const isTop = topSlot?.id === slot.id && slot.votes > 0;
                return (
                  <tr key={slot.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="py-3 pr-4">
                      <span className="text-[#F2F3F5] font-medium">{slot.day}</span>
                      {isTop && <span className="ml-2 text-xs text-[#E87A35]">Leading</span>}
                    </td>
                    {displayZones.map((z) => (
                      <td key={z.id} className="py-3 px-3 font-mono tabular-nums text-xs text-[#CBD0D8]">
                        {convertTimeLabel(slot.time24, hostZone.offsetHours, z.offsetHours)}
                      </td>
                    ))}
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-[#F2F3F5]">
                      {slot.votes}
                    </td>
                    <td className="py-3 pl-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => toggleVote(slot.id)}
                          className={`px-3 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                            slot.voted
                              ? 'bg-[#E87A35]/15 text-[#E87A35] border border-[#E87A35]/40'
                              : 'bg-[#1A1E26] text-[#CBD0D8] hover:text-white'
                          }`}
                        >
                          {slot.voted ? 'Voted' : 'Vote'}
                        </button>
                        <button
                          type="button"
                          onClick={() => removeSlot(slot.id)}
                          aria-label={`Remove ${slot.day} slot`}
                          className="p-1 text-[#6C7482] hover:text-rose-400 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
