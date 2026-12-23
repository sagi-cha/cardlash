import { useEffect, useMemo, useState } from 'react';

import { CARDS } from '../shared/cards';
import { CLASSES } from '../shared/classes';
import type {
  AnalyticsCardRow,
  AnalyticsDraftCardRow,
  AnalyticsMatchDetail,
  AnalyticsMatchesPayload,
  AnalyticsSummaryPayload,
  StatSummary,
} from '../shared/analytics';
import type { CardId, GameMode } from '../shared/types';

const MODE_LABELS: Record<GameMode, string> = { quicks: 'Quick play', duels: 'Duels', drafts: 'Drafts', timed: 'Timed', ranked: 'Ranked' };

const TYPE_COLORS: Record<string, string> = {
  attack: '#ff8a73',
  skill: '#8fc6ff',
  power: '#ffe294',
  aside: '#b48ef0',
  instant: '#7fe0a0',
};

const REASON_LABELS: Record<string, string> = { hp: 'HP kill', surrender: 'Surrender', forfeit: 'Forfeit', timeout: 'Timeout' };
const REASON_COLORS: Record<string, string> = { hp: '#ff8a73', surrender: '#8fc6ff', forfeit: '#98a2c7', timeout: '#c9a6ff' };

type RangeKey = '24h' | '7d' | '30d' | '90d' | 'all' | 'custom';

const RANGE_LABELS: Record<RangeKey, string> = {
  '24h': '24h',
  '7d': '7d',
  '30d': '30d',
  '90d': '90d',
  all: 'All time',
  custom: 'Custom',
};

type AnalyticsSection = 'overview' | 'cards' | 'drafts' | 'matches' | 'meta';

function fmtDuration(ms: number | null | undefined): string {
  if (ms == null) return '—';
  const sec = ms / 1000;
  if (sec < 60) return `${sec.toFixed(sec < 10 ? 1 : 0)}s`;
  const m = Math.floor(sec / 60);
  const s = Math.round(sec % 60);
  return `${m}m ${String(s).padStart(2, '0')}s`;
}

function fmtPct(v: number | null | undefined, digits = 1): string {
  if (v == null) return '—';
  return `${(v * 100).toFixed(digits)}%`;
}

function fmtNum(v: number | null | undefined, digits = 1): string {
  if (v == null) return '—';
  return Number.isInteger(v) ? String(v) : v.toFixed(digits);
}

function signedPct(v: number | null | undefined): string {
  if (v == null) return '—';
  const s = (v * 100).toFixed(1);
  return `${v > 0 ? '+' : ''}${s}%`;
}

function statCell(s: StatSummary | undefined, fmt: (v: number | null) => string): string {
  if (!s || s.avg == null) return '—';
  return `${fmt(s.avg)} / ${fmt(s.median)}`;
}

function modeLabel(mode: GameMode): string {
  return MODE_LABELS[mode] ?? mode;
}

/* ================= chart primitives ================= */

interface BarDatum {
  label: string;
  value: number;
  color?: string;
  hint?: string;
}

function VBarChart({ data, height = 160, format = fmtNum, color = '#ffe294' }: { data: BarDatum[]; height?: number; format?: (v: number) => string; color?: string }) {
  const max = Math.max(1, ...data.map(d => d.value));
  if (data.length === 0) return <div className="an-empty">No data</div>;
  return (
    <div className="an-vbars" style={{ height }}>
      {data.map((d, i) => (
        <div key={`${d.label}-${i}`} className="an-vbar" title={d.hint ?? `${d.label}: ${format(d.value)}`}>
          <div className="an-vbar__value">{d.value > 0 ? format(d.value) : ''}</div>
          <div className="an-vbar__track">
            <div
              className="an-vbar__fill"
              style={{ height: `${Math.max(d.value > 0 ? 2 : 0, (d.value / max) * 100)}%`, background: d.color ?? color }}
            />
          </div>
          <div className="an-vbar__label">{d.label}</div>
        </div>
      ))}
    </div>
  );
}

function HBarChart({ data, format = fmtNum, maxRows = 20, color = '#ffe294' }: { data: BarDatum[]; format?: (v: number) => string; maxRows?: number; color?: string }) {
  const rows = data.slice(0, maxRows);
  const max = Math.max(1, ...rows.map(d => d.value));
  if (rows.length === 0) return <div className="an-empty">No data</div>;
  return (
    <div className="an-hbars">
      {rows.map((d, i) => (
        <div key={`${d.label}-${i}`} className="an-hbar" title={d.hint ?? `${d.label}: ${format(d.value)}`}>
          <div className="an-hbar__label">{d.label}</div>
          <div className="an-hbar__track">
            <div className="an-hbar__fill" style={{ width: `${(d.value / max) * 100}%`, background: d.color ?? color }} />
          </div>
          <div className="an-hbar__value">{format(d.value)}</div>
        </div>
      ))}
    </div>
  );
}

function LineChart({
  points,
  height = 170,
  format = fmtNum,
  color = '#ffe294',
  labels,
}: {
  points: Array<{ x: number; y: number; tip?: string }>;
  height?: number;
  format?: (v: number) => string;
  color?: string;
  labels?: [string, string];
}) {
  if (points.length === 0) return <div className="an-empty">No data</div>;
  const w = 600;
  const h = height;
  const padL = 42;
  const padR = 8;
  const padT = 10;
  const padB = 22;
  const xs = points.map(p => p.x);
  const ys = points.map(p => p.y);
  const xMin = Math.min(...xs);
  const xMax = Math.max(...xs);
  const yMax = Math.max(1, ...ys);
  const sx = (x: number) => padL + ((x - xMin) / Math.max(1, xMax - xMin)) * (w - padL - padR);
  const sy = (y: number) => h - padB - (y / yMax) * (h - padT - padB);
  const path = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${sx(p.x).toFixed(1)},${sy(p.y).toFixed(1)}`).join(' ');
  const area = `${path} L ${sx(points[points.length - 1]!.x).toFixed(1)},${h - padB} L ${sx(points[0]!.x).toFixed(1)},${h - padB} Z`;
  const ticks = [0, 0.5, 1];
  return (
    <svg className="an-line" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" role="img">
      {ticks.map(t => (
        <g key={t}>
          <line x1={padL} x2={w - padR} y1={h - padB - t * (h - padT - padB)} y2={h - padB - t * (h - padT - padB)} stroke="#3b426b" strokeDasharray="2 4" strokeWidth="1" />
          <text x={padL - 6} y={h - padB - t * (h - padT - padB) + 3} textAnchor="end" fontSize="9" fill="#6f7aa3">
            {format(t * yMax)}
          </text>
        </g>
      ))}
      <path d={area} fill={color} opacity="0.12" />
      <path d={path} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
      {points.map((p, i) => (
        <circle key={i} cx={sx(p.x)} cy={sy(p.y)} r={points.length > 40 ? 1.4 : 2.4} fill={color}>
          <title>{p.tip ?? `${format(p.y)}`}</title>
        </circle>
      ))}
      {labels && (
        <>
          <text x={padL} y={h - 5} fontSize="9" fill="#6f7aa3">{labels[0]}</text>
          <text x={w - padR} y={h - 5} fontSize="9" fill="#6f7aa3" textAnchor="end">{labels[1]}</text>
        </>
      )}
    </svg>
  );
}

function ScatterChart({
  points,
  xLabel,
  yLabel,
  height = 220,
  formatX = (v: number) => v.toFixed(1),
  formatY = (v: number) => `${(v * 100).toFixed(0)}%`,
}: {
  points: Array<{ x: number; y: number; label: string; color?: string; r?: number }>;
  xLabel: string;
  yLabel: string;
  height?: number;
  formatX?: (v: number) => string;
  formatY?: (v: number) => string;
}) {
  if (points.length === 0) return <div className="an-empty">No data</div>;
  const w = 600;
  const h = height;
  const padL = 44;
  const padR = 12;
  const padT = 10;
  const padB = 28;
  const xMax = Math.max(...points.map(p => p.x)) * 1.05;
  const ys = points.map(p => p.y);
  const yMin = Math.min(0, ...ys);
  const yMax = Math.max(0.01, ...ys) * 1.05;
  void yMin;
  const sx = (x: number) => padL + (x / Math.max(xMax, 1e-9)) * (w - padL - padR);
  const sy = (y: number) => h - padB - ((y - 0) / Math.max(yMax, 1e-9)) * (h - padT - padB);
  return (
    <svg className="an-line" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" role="img">
      <line x1={padL} x2={w - padR} y1={h - padB} y2={h - padB} stroke="#3b426b" />
      <line x1={padL} x2={padL} y1={padT} y2={h - padB} stroke="#3b426b" />
      {[0, 0.5, 1].map(t => (
        <g key={t}>
          <line x1={padL} x2={w - padR} y1={h - padB - t * (h - padT - padB)} y2={h - padB - t * (h - padT - padB)} stroke="#2a3050" strokeDasharray="2 4" />
          <text x={padL - 6} y={h - padB - t * (h - padT - padB) + 3} textAnchor="end" fontSize="9" fill="#6f7aa3">
            {formatY(t * yMax)}
          </text>
        </g>
      ))}
      {points.map((p, i) => (
        <circle key={i} cx={sx(p.x)} cy={sy(p.y)} r={p.r ?? 4} fill={p.color ?? '#ffe294'} opacity="0.8">
          <title>{p.label}</title>
        </circle>
      ))}
      <text x={(padL + w - padR) / 2} y={h - 4} fontSize="9" fill="#6f7aa3" textAnchor="middle">{xLabel}</text>
      <text x={10} y={padT + 4} fontSize="9" fill="#6f7aa3">{yLabel}</text>
      <text x={w - padR} y={h - 8} fontSize="9" fill="#6f7aa3" textAnchor="end">{formatX(xMax)}</text>
    </svg>
  );
}

function Sparkline({ values, color = '#8fc6ff', width = 96, height = 22 }: { values: number[]; color?: string; width?: number; height?: number }) {
  const max = Math.max(1, ...values);
  const n = Math.max(1, values.length - 1);
  const pts = values.map((v, i) => `${(i / n) * width},${height - (v / max) * (height - 2) - 1}`).join(' ');
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
      <polyline points={pts} fill="none" stroke={color} strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

function Heatmap({ rows, maxRounds }: { rows: Array<{ label: string; values: number[]; color?: string }>; maxRounds: number }) {
  const maxVal = Math.max(1, ...rows.flatMap(r => r.values.slice(0, maxRounds)));
  if (rows.length === 0) return <div className="an-empty">No data</div>;
  return (
    <div className="an-heat" style={{ gridTemplateColumns: `120px repeat(${maxRounds}, minmax(0, 1fr))` }}>
      <div className="an-heat__corner" />
      {Array.from({ length: maxRounds }, (_, i) => (
        <div key={i} className="an-heat__col">{i + 1}</div>
      ))}
      {rows.map(r => (
        <div key={r.label} style={{ display: 'contents' }}>
          <div className="an-heat__rowlabel">{r.label}</div>
          {Array.from({ length: maxRounds }, (_, i) => {
            const v = r.values[i] ?? 0;
            const alpha = v > 0 ? 0.12 + (v / maxVal) * 0.8 : 0;
            return (
              <div
                key={i}
                className="an-heat__cell"
                title={`${r.label} · round ${i + 1}: ${v} plays`}
                style={{ background: v > 0 ? `rgba(255, 226, 148, ${alpha.toFixed(2)})` : 'rgba(10,12,24,.5)' }}
              >
                {v > 0 ? v : ''}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

function StackedBar({ segments, height = 16 }: { segments: Array<{ label: string; value: number; color: string }>; height?: number }) {
  const total = Math.max(1, segments.reduce((s, x) => s + x.value, 0));
  return (
    <div className="an-stack" style={{ height }} title={segments.map(s => `${s.label}: ${s.value}`).join(' · ')}>
      {segments.map(s =>
        s.value > 0 ? (
          <div key={s.label} style={{ width: `${(s.value / total) * 100}%`, background: s.color, height }} title={`${s.label}: ${s.value}`} />
        ) : null,
      )}
    </div>
  );
}

/* ================= panels ================= */

function Kpi({ label, value, unit, hint }: { label: string; value: string; unit?: string; hint?: string }) {
  return (
    <div className="admin-kpi">
      <div className="admin-kpi__label">{label}</div>
      <div className="admin-kpi__value-row">
        <span className="admin-kpi__value">{value}</span>
        {unit && <span className="admin-kpi__unit">{unit}</span>}
      </div>
      {hint && <div className="admin-kpi__hint" title={hint}>{hint}</div>}
    </div>
  );
}

function Panel({ title, sub, children, wide }: { title: string; sub?: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <section className={`an-panel${wide ? ' an-panel--wide' : ''}`}>
      <div className="an-panel__head">
        <h3 className="an-panel__title">{title}</h3>
        {sub && <p className="an-panel__sub">{sub}</p>}
      </div>
      {children}
    </section>
  );
}

function SortHeader({ label, active, dir, onClick }: { label: string; active: boolean; dir: 'asc' | 'desc'; onClick: () => void }) {
  return (
    <th>
      <button type="button" className={`an-sort${active ? ' is-active' : ''}`} onClick={onClick}>
        {label}
        {active ? (dir === 'asc' ? ' ▲' : ' ▼') : ''}
      </button>
    </th>
  );
}

function MatchDetailView({ id }: { id: string }) {
  const [detail, setDetail] = useState<AnalyticsMatchDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showBot, setShowBot] = useState(true);

  useEffect(() => {
    let alive = true;
    setDetail(null);
    setError(null);
    void fetch(`/api/admin/analytics/matches/${encodeURIComponent(id)}`)
      .then(res => (res.ok ? (res.json() as Promise<AnalyticsMatchDetail>) : Promise.reject(new Error(`HTTP ${res.status}`))))
      .then(d => {
        if (alive) setDetail(d);
      })
      .catch(err => {
        if (alive) setError(String(err));
      });
    return () => {
      alive = false;
    };
  }, [id]);

  const hpSeries = useMemo(() => {
    if (!detail) return null;
    const pts0: Array<{ x: number; y: number; tip?: string }> = [];
    const pts1: Array<{ x: number; y: number; tip?: string }> = [];
    let x = 0;
    for (const ev of detail.timeline) {
      if (ev.kind === 'start') {
        const seats = ev.data.seats as Array<{ type: string }> | undefined;
        void seats;
        const hp = (ev.data as { hp?: number[] }).hp;
        if (hp) {
          pts0.push({ x, y: hp[0] ?? 0 });
          pts1.push({ x, y: hp[1] ?? 0 });
        }
        continue;
      }
      if (ev.kind === 'play' || ev.kind === 'hpLost' || ev.kind === 'end' || ev.kind === 'turn') {
        const hp = ev.data.hp as number[] | undefined;
        const hpAfter = ev.data.hpAfter as number | undefined;
        x += 1;
        if (hp) {
          pts0.push({ x, y: hp[0] ?? 0, tip: `R${ev.round} ${hp[0]}/${hp[1]}` });
          pts1.push({ x, y: hp[1] ?? 0 });
        } else if (hpAfter != null && typeof ev.data.target === 'number') {
          void hpAfter;
        }
      }
    }
    // fall back to final HP from seats when the timeline had no snapshots
    if (pts0.length === 0) {
      pts0.push({ x: 0, y: detail.match.hp[0] });
      pts1.push({ x: 0, y: detail.match.hp[1] });
    }
    const lastx = pts0[pts0.length - 1]!.x;
    pts0.push({ x: lastx + 0.001, y: detail.match.hp[0] });
    pts1.push({ x: lastx + 0.001, y: detail.match.hp[1] });
    return { pts0, pts1 };
  }, [detail]);

  if (error) return <div className="lobby__error">Failed to load match: {error}</div>;
  if (!detail) return <div className="an-empty">Loading match…</div>;
  const { match, timeline } = detail;
  const seatName = (i: number): string => `Seat ${i + 1}${match.seatTypes[i] === 'bot' ? ' (bot)' : ''}`;

  // Group timeline by round for the inspector list.
  const rounds: Array<{ round: number; entries: typeof timeline }> = [];
  for (const ev of timeline) {
    const last = rounds[rounds.length - 1];
    if (last && last.round === ev.round) last.entries.push(ev);
    else rounds.push({ round: ev.round, entries: [ev] });
  }

  const describe = (ev: (typeof timeline)[number]): string => {
    const d = ev.data as Record<string, unknown>;
    switch (ev.kind) {
      case 'turn':
        return `Turn start — HP ${(d.hp as number[] | undefined)?.join('/') ?? ''}`;
      case 'play': {
        const name = CARDS[ev.cardId as CardId]?.name ?? ev.cardId;
        const parts: string[] = [];
        if (Number(d.damage) > 0) parts.push(`${d.damage} dmg`);
        if (Number(d.absorbed) > 0) parts.push(`${d.absorbed} blocked`);
        if (Number(d.ward) > 0) parts.push(`${d.ward} ward`);
        if (Number(d.healed) > 0) parts.push(`heal ${d.healed}`);
        if (Number(d.drawn) > 0) parts.push(`draw ${d.drawn}`);
        if (Number(d.vuln) > 0) parts.push(`+${d.vuln} vuln`);
        if (Number(d.weak) > 0) parts.push(`+${d.weak} weak`);
        if (Number(d.strength) > 0) parts.push(`+${d.strength} str`);
        if (Number(d.selfDamage) > 0) parts.push(`${d.selfDamage} self dmg`);
        if (Number(d.shattered) > 0) parts.push(`shattered ${d.shattered}`);
        if (Number(d.stolen) > 0) parts.push(`stole ${d.stolen}`);
        const aside = d.aside as { kind?: string; amount?: number; rounds?: number } | null;
        if (aside?.kind) parts.push(`aside ${aside.kind} ${aside.amount}×${aside.rounds}`);
        const hp = d.hp as number[] | undefined;
        return `${name ?? ''}${parts.length ? ` — ${parts.join(', ')}` : ''}${hp ? ` · HP ${hp.join('/')}` : ''}${d.bot ? ' · BOT' : ''}`;
      }
      case 'hpLost':
        return `HP lost — ${d.amount} dmg${d.absorbed ? ` (${d.absorbed} absorbed)` : ''} → ${d.hpAfter}${d.lethal ? ' (lethal)' : ''}`;
      case 'wardHit':
        return `Ward hit — ${d.absorbed} absorbed, ward ${d.hpBefore}→${d.hpAfter}${d.destroyed ? ' (destroyed)' : ''}`;
      case 'ward':
        return `Ward placed — ${d.hp} HP`;
      case 'wardShattered':
        return 'Ward shattered';
      case 'wardStolen':
        return 'Ward stolen';
      case 'wardReinforced':
        return `Ward reinforced +${d.amount}`;
      case 'status':
        return d.removed != null ? `Status removed — ${d.effect} ${d.removed}` : `Status applied — ${d.effect} +${d.amount} (now ${d.after ?? '?'})`;
      case 'tick':
        return `Status tick — ${d.effect} ${d.from}→${d.to}`;
      case 'heal':
        return `Healed ${d.amount} → ${d.hpAfter}`;
      case 'poison':
        return `Poison — ${d.amount} dmg → ${d.hpAfter}${d.lethal ? ' (lethal)' : ''}`;
      case 'aside':
        return `Aside placed — ${d.kind} ${d.amount}×${d.rounds}`;
      case 'asideTicked':
        return `Aside tick — ${d.kind} ${d.amount}`;
      case 'asideExpired':
        return 'Aside expired';
      case 'draw':
        return `Drew ${d.count}${Array.isArray(d.cards) && d.cards.length > 0 ? `: ${(d.cards as string[]).map(c => CARDS[c as CardId]?.name ?? c).join(', ')}` : ''}${d.bot ? ' · BOT' : ''}`;
      case 'mulligan':
        return `Mulligan — discarded ${Array.isArray(d.cards) ? (d.cards as string[]).map(c => CARDS[c as CardId]?.name ?? c).join(', ') : ''}, drew ${d.drawn}`;
      case 'discard':
        return `Discarded ${d.count} card(s)`;
      case 'start':
        return `Match start — ${d.mode}${d.draft ? ' (drafted deck)' : ''}`;
      case 'end':
        return `Match over — ${REASON_LABELS[String(d.reason)] ?? d.reason}, winner ${typeof d.winner === 'number' ? seatName(d.winner) : '—'}`;
      default:
        return ev.kind;
    }
  };

  return (
    <div className="an-detail">
      <div className="an-detail__head">
        <div>
          <div className="an-detail__title">
            {modeLabel(match.mode)} · {match.ruleset} · {fmtDuration(match.durationMs)} · {match.rounds} rounds · {match.version}
          </div>
          <div className="an-detail__sub">
            {new Date(match.endedAt).toLocaleString()} · ended by {REASON_LABELS[match.endReason] ?? match.endReason} · winner{' '}
            {match.winnerSeat != null ? seatName(match.winnerSeat) : '—'}
          </div>
        </div>
        <div className="an-detail__seats">
          {match.seats.map((s, i) => (
            <div key={i} className="an-detail__seat">
              <div className="an-detail__seatname">
                {seatName(i)}
                {s.classId ? ` · ${CLASSES[s.classId].name}` : ''}
                {s.recorded ? '' : ' · not counted'}
              </div>
              <div>{s.hp}/{s.maxHp} HP · {s.cardsPlayed} cards · {s.damageDealt} dmg · {s.energySpent} energy</div>
            </div>
          ))}
        </div>
      </div>
      {hpSeries && (
        <div className="an-detail__chart">
          <LineChart points={hpSeries.pts0} color="#ffe294" height={140} format={(v) => String(Math.round(v))} labels={['start', 'end']} />
          <LineChart points={hpSeries.pts1} color="#8fc6ff" height={140} format={(v) => String(Math.round(v))} labels={['start', 'end']} />
          <div className="an-detail__legend"><span style={{ color: '#ffe294' }}>■ Seat 1</span> <span style={{ color: '#8fc6ff' }}>■ Seat 2</span></div>
        </div>
      )}
      <label className="an-check">
        <input type="checkbox" checked={showBot} onChange={e => setShowBot(e.target.checked)} /> show bot entries
      </label>
      <div className="an-timeline">
        {rounds.map(r => (
          <div key={r.round} className="an-timeline__round">
            <div className="an-timeline__roundlabel">Round {r.round}</div>
            <div className="an-timeline__entries">
              {r.entries
                .filter(ev => showBot || !(ev.data as { bot?: boolean }).bot)
                .map(ev => (
                  <div key={ev.seq} className={`an-timeline__entry an-timeline__entry--${ev.kind}`} title={new Date(ev.atMs).toLocaleTimeString()}>
                    <span className="an-timeline__seat">{ev.kind === 'start' || ev.kind === 'end' ? '·' : seatName(ev.seat)}</span>
                    <span>{ev.kind === 'play' && ev.cardId ? <b style={{ color: TYPE_COLORS[CARDS[ev.cardId as CardId]?.type ?? 'skill'] }}>{describe(ev)}</b> : describe(ev)}</span>
                  </div>
                ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminAnalytics() {
  const [summary, setSummary] = useState<AnalyticsSummaryPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [section, setSection] = useState<AnalyticsSection>('overview');
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  const [mode, setMode] = useState<GameMode | ''>('');
  const [version, setVersion] = useState('');
  const [range, setRange] = useState<RangeKey>('all');
  const [customFrom, setCustomFrom] = useState('');
  const [customTo, setCustomTo] = useState('');

  const [cardSort, setCardSort] = useState<{ key: string; dir: 'asc' | 'desc' }>({ key: 'plays', dir: 'desc' });
  const [cardQuery, setCardQuery] = useState('');
  const [cardType, setCardType] = useState<string>('');
  const [selectedCard, setSelectedCard] = useState<CardId | null>(null);
  const [draftSort, setDraftSort] = useState<{ key: string; dir: 'asc' | 'desc' }>({ key: 'pickRate', dir: 'desc' });

  const [mSort, setMSort] = useState<'ended' | 'duration' | 'rounds'>('ended');
  const [mDir, setMDir] = useState<'asc' | 'desc'>('desc');
  const [mEndReason, setMEndReason] = useState<string>('');
  const [mSeat, setMSeat] = useState<string>('');
  const [mPage, setMPage] = useState(1);
  const [matches, setMatches] = useState<AnalyticsMatchesPayload | null>(null);
  const [selectedMatch, setSelectedMatch] = useState<string | null>(null);

  const filterQuery = useMemo(() => {
    const params = new URLSearchParams();
    if (mode) params.set('mode', mode);
    if (version) params.set('version', version);
    const now = Date.now();
    let from: number | null = null;
    let to: number | null = null;
    if (range === '24h') from = now - 86_400_000;
    else if (range === '7d') from = now - 7 * 86_400_000;
    else if (range === '30d') from = now - 30 * 86_400_000;
    else if (range === '90d') from = now - 90 * 86_400_000;
    else if (range === 'custom') {
      if (customFrom) from = new Date(`${customFrom}T00:00:00`).getTime();
      if (customTo) to = new Date(`${customTo}T23:59:59.999`).getTime();
    }
    if (from != null) params.set('from', String(from));
    if (to != null) params.set('to', String(to));
    return params.toString();
  }, [mode, version, range, customFrom, customTo]);

  const exportAnalytics = async () => {
    setExporting(true);
    setExportError(null);
    try {
      const params = new URLSearchParams(filterQuery);
      params.set('timeline', '1');
      const res = await fetch(`/api/admin/analytics/export?${params.toString()}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
      const link = document.createElement('a');
      link.href = url;
      link.download = `cardlash-analytics-${stamp}.json`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setExportError(String(err));
    } finally {
      setExporting(false);
    }
  };

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError(null);
    void fetch(`/api/admin/analytics${filterQuery ? `?${filterQuery}` : ''}`)
      .then(res => (res.ok ? (res.json() as Promise<AnalyticsSummaryPayload>) : Promise.reject(new Error(`HTTP ${res.status}`))))
      .then(data => {
        if (!alive) return;
        setSummary(data);
        setLoading(false);
      })
      .catch(err => {
        if (!alive) return;
        setError(String(err));
        setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [filterQuery]);

  useEffect(() => {
    let alive = true;
    const params = new URLSearchParams(filterQuery);
    params.set('sort', mSort);
    params.set('dir', mDir);
    params.set('page', String(mPage));
    if (mEndReason) params.set('endReason', mEndReason);
    if (mSeat) params.set('seat', mSeat);
    void fetch(`/api/admin/analytics/matches?${params.toString()}`)
      .then(res => (res.ok ? (res.json() as Promise<AnalyticsMatchesPayload>) : Promise.reject(new Error(`HTTP ${res.status}`))))
      .then(data => {
        if (alive) setMatches(data);
      })
      .catch(() => {
        if (alive) setMatches(null);
      });
    return () => {
      alive = false;
    };
  }, [filterQuery, mSort, mDir, mPage, mEndReason, mSeat]);

  const cards = summary?.cards ?? [];
  const filteredCards = useMemo(() => {
    const q = cardQuery.trim().toLowerCase();
    const list = cards.filter(c => {
      if (cardType && c.type !== cardType) return false;
      if (q && !c.name.toLowerCase().includes(q) && !c.cardId.toLowerCase().includes(q)) return false;
      return true;
    });
    const dir = cardSort.dir === 'asc' ? 1 : -1;
    return [...list].sort((a, b) => {
      const av = cardSortValue(a, cardSort.key);
      const bv = cardSortValue(b, cardSort.key);
      if (av == null && bv == null) return 0;
      if (av == null) return 1;
      if (bv == null) return -1;
      return (av < bv ? -1 : av > bv ? 1 : 0) * dir;
    });
  }, [cards, cardQuery, cardType, cardSort]);

  const draftCards = useMemo(() => {
    const list = summary?.drafts.cards ?? [];
    const dir = draftSort.dir === 'asc' ? 1 : -1;
    return [...list].sort((a, b) => {
      const av = draftSortValue(a, draftSort.key);
      const bv = draftSortValue(b, draftSort.key);
      if (av == null && bv == null) return 0;
      if (av == null) return 1;
      if (bv == null) return -1;
      return (av < bv ? -1 : av > bv ? 1 : 0) * dir;
    });
  }, [summary, draftSort]);

  const toggleCardSort = (key: string) => {
    setCardSort(s => ({ key, dir: s.key === key && s.dir === 'desc' ? 'asc' : 'desc' }));
  };
  const toggleDraftSort = (key: string) => {
    setDraftSort(s => ({ key, dir: s.key === key && s.dir === 'desc' ? 'asc' : 'desc' }));
  };
  const toggleMatchSort = (key: 'ended' | 'duration' | 'rounds') => {
    setMPage(1);
    if (mSort === key) setMDir(d => (d === 'desc' ? 'asc' : 'desc'));
    else {
      setMSort(key);
      setMDir(key === 'duration' || key === 'rounds' ? 'asc' : 'desc');
    }
  };
  const changeSort = (key: 'ended' | 'duration' | 'rounds', dir: 'asc' | 'desc') => {
    setMPage(1);
    setMSort(key);
    setMDir(dir);
  };

  const topPlayed = useMemo(() => [...cards].sort((a, b) => b.plays - a.plays).slice(0, 14), [cards]);
  const leastPlayed = useMemo(() => [...cards].sort((a, b) => a.plays - b.plays).slice(0, 14), [cards]);
  const winDeltaCards = useMemo(
    () =>
      cards
        .filter(c => c.plays >= 3 && c.winDelta !== null)
        .sort((a, b) => (b.winDelta ?? 0) - (a.winDelta ?? 0)),
    [cards],
  );

  const selectedCardRow = selectedCard ? cards.find(c => c.cardId === selectedCard) ?? null : null;

  if (error && !summary) return <div className="lobby__error" role="alert">{error}</div>;

  return (
    <div className="admin-panel an-root">
      <div className="an-filterbar">
        <div className="an-filterbar__group">
          <span className="an-filterbar__label">Mode</span>
          <div className="admin-segmented">
            {([['', 'All'], ['quicks', 'Quick'], ['duels', 'Duels'], ['drafts', 'Drafts']] as Array<[string, string]>).map(([id, label]) => (
              <button key={id} type="button" className={`admin-seg-btn${mode === id ? ' active' : ''}`} onClick={() => { setMode(id as GameMode | ''); setMPage(1); }}>
                {label}
              </button>
            ))}
          </div>
        </div>
        <div className="an-filterbar__group">
          <span className="an-filterbar__label">Version</span>
          <select className="admin-search an-select" value={version} onChange={e => { setVersion(e.target.value); setMPage(1); }}>
            <option value="">All versions</option>
            {(summary?.options.versions ?? []).map(v => (
              <option key={v} value={v}>{v}</option>
            ))}
          </select>
        </div>
        <div className="an-filterbar__group">
          <span className="an-filterbar__label">Time frame</span>
          <div className="admin-segmented">
            {(Object.keys(RANGE_LABELS) as RangeKey[]).map(k => (
              <button key={k} type="button" className={`admin-seg-btn${range === k ? ' active' : ''}`} onClick={() => { setRange(k); setMPage(1); }}>
                {RANGE_LABELS[k]}
              </button>
            ))}
          </div>
          {range === 'custom' && (
            <span className="an-daterange">
              <input type="date" className="admin-search an-date" value={customFrom} onChange={e => setCustomFrom(e.target.value)} />
              <span>→</span>
              <input type="date" className="admin-search an-date" value={customTo} onChange={e => setCustomTo(e.target.value)} />
            </span>
          )}
        </div>
        {loading && <span className="an-loading">Loading…</span>}
        {summary && <span className="an-filterbar__meta">{summary.totals.matches} matches · {summary.totals.botMatches} vs bot</span>}
        <button type="button" className="admin-chip" disabled={exporting} onClick={() => void exportAnalytics()} title="Download the filtered analytics data as a JSON file">
          {exporting ? 'Exporting…' : 'Export JSON'}
        </button>
        {exportError && <span className="lobby__error">Export failed: {exportError}</span>}
      </div>

      <div className="admin-subtabs">
        <div className="admin-segmented">
          {([['overview', 'Overview'], ['cards', 'Cards'], ['drafts', 'Drafts'], ['matches', 'Match inspector'], ['meta', 'Modes & versions']] as Array<[AnalyticsSection, string]>).map(([id, label]) => (
            <button key={id} type="button" role="tab" aria-selected={section === id} className={`admin-seg-btn${section === id ? ' active' : ''}`} onClick={() => setSection(id)}>
              {label}
            </button>
          ))}
        </div>
      </div>

      {!summary ? (
        <div className="an-empty">Loading analytics…</div>
      ) : (
        <>
          {section === 'overview' && (
            <>
              {summary.insights.length > 0 && (
                <Panel title="Balance flags" sub="Automatically derived from the current filter selection.">
                  <div className="an-insights">
                    {summary.insights.map((ins, i) => (
                      <div key={i} className={`an-insight an-insight--${ins.tone}`}>
                        <div className="an-insight__title">{ins.title}</div>
                        <div className="an-insight__detail">{ins.detail}</div>
                      </div>
                    ))}
                  </div>
                </Panel>
              )}

              <div className="an-kpis">
                <Kpi label="Matches" value={String(summary.totals.matches)} hint={`${summary.totals.botMatches} vs bot`} />
                <Kpi label="Avg duration" value={fmtDuration(summary.totals.duration.avg)} hint={`median ${fmtDuration(summary.totals.duration.median)} · p90 ${fmtDuration(summary.totals.duration.p90)}`} />
                <Kpi label="Avg rounds" value={fmtNum(summary.totals.rounds.avg)} hint={`median ${fmtNum(summary.totals.rounds.median)} · max ${fmtNum(summary.totals.rounds.max)}`} />
                <Kpi label="Seat 1 win rate" value={fmtPct(summary.totals.firstSeatWinRate)} hint="first player advantage" />
                <Kpi label="Avg cards / seat" value={fmtNum(summary.totals.avgCardsPlayed)} hint={`energy ${fmtNum(summary.totals.avgEnergySpent)} · mulligans ${fmtNum(summary.totals.avgMulligans, 2)}`} />
                <Kpi label="Avg damage / seat" value={fmtNum(summary.totals.avgDamageDealt)} hint={`winner HP left ${fmtNum(summary.totals.avgWinnerHp)}`} />
                <Kpi label="Avg duration (no forfeits)" value={fmtDuration(summary.totals.durationExcludingForfeit.avg)} hint={`${summary.totals.endReasons.hp} HP kills`} />
                <Kpi label="Non-lethal endings" value={fmtPct(summary.totals.matches > 0 ? (summary.totals.endReasons.surrender + summary.totals.endReasons.forfeit) / summary.totals.matches : null)} hint={`${summary.totals.endReasons.surrender} surrenders · ${summary.totals.endReasons.forfeit} forfeits`} />
              </div>

              <div className="an-grid">
                <Panel title="Matches over time" sub={`bucket ${fmtDuration(summary.bucketMs)}`} wide>
                  <LineChart
                    points={summary.timeSeries.map(p => ({ x: p.bucket, y: p.matches, tip: `${new Date(p.bucket).toLocaleDateString()} — ${p.matches} matches` }))}
                    color="#8fc6ff"
                    labels={[
                      summary.timeSeries.length > 0 ? new Date(summary.timeSeries[0]!.bucket).toLocaleDateString() : '',
                      summary.timeSeries.length > 0 ? new Date(summary.timeSeries[summary.timeSeries.length - 1]!.bucket).toLocaleDateString() : '',
                    ]}
                  />
                </Panel>
                <Panel title="Average duration over time" sub="ms, per bucket" wide>
                  <LineChart
                    points={summary.timeSeries.map(p => ({ x: p.bucket, y: p.avgDurationMs / 1000, tip: `${new Date(p.bucket).toLocaleDateString()} — ${fmtDuration(p.avgDurationMs)}` }))}
                    color="#ffe294"
                    format={v => `${v.toFixed(0)}s`}
                    labels={[
                      summary.timeSeries.length > 0 ? new Date(summary.timeSeries[0]!.bucket).toLocaleDateString() : '',
                      summary.timeSeries.length > 0 ? new Date(summary.timeSeries[summary.timeSeries.length - 1]!.bucket).toLocaleDateString() : '',
                    ]}
                  />
                </Panel>
                <Panel title="Match duration distribution" sub="all matches in filter">
                  <VBarChart data={summary.durationHistogram.map(b => ({ label: b.label, value: b.count }))} />
                </Panel>
                <Panel title="Rounds per match" sub="round count histogram">
                  <VBarChart data={summary.roundsHistogram.map(b => ({ label: `R${b.rounds}`, value: b.count }))} />
                </Panel>
                <Panel title="End reasons by mode">
                  <div className="an-reasons">
                    {summary.endReasonByMode.map(r => (
                      <div key={r.mode} className="an-reason">
                        <div className="an-reason__head">
                          <span>{modeLabel(r.mode)}</span>
                          <span>{r.hp + r.surrender + r.forfeit + r.timeout} matches</span>
                        </div>
                        <StackedBar segments={[{ label: 'HP kill', value: r.hp, color: REASON_COLORS.hp! }, { label: 'Surrender', value: r.surrender, color: REASON_COLORS.surrender! }, { label: 'Forfeit', value: r.forfeit, color: REASON_COLORS.forfeit! }, { label: 'Timeout', value: r.timeout, color: REASON_COLORS.timeout! }]} />
                        <div className="an-reason__legend">
                          <span><i style={{ background: REASON_COLORS.hp }} /> HP kill {r.hp}</span>
                          <span><i style={{ background: REASON_COLORS.surrender }} /> Surrender {r.surrender}</span>
                          <span><i style={{ background: REASON_COLORS.forfeit }} /> Forfeit {r.forfeit}</span>
                          <span><i style={{ background: REASON_COLORS.timeout }} /> Timeout {r.timeout}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </Panel>
                <Panel title="Winner HP remaining" sub="per recorded seat">
                  <VBarChart data={summary.hpRemainingHistogram.map(b => ({ label: `${b.from}${b.to >= 999 ? '+' : `-${b.to}`}`, value: b.count }))} />
                </Panel>
                <Panel title="Damage dealt per match" sub="recorded seats combined">
                  <VBarChart data={summary.damageHistogram.map(b => ({ label: `${b.from}${b.to >= 999 ? '+' : `-${b.to}`}`, value: b.count }))} />
                </Panel>
                <Panel title="Surrender / forfeit timing" sub="round in which a match ended non-lethally">
                  <VBarChart data={summary.surrenderRounds.map(b => ({ label: `R${b.round}`, value: b.count }))} />
                </Panel>
              </div>
            </>
          )}

          {section === 'cards' && (
            <>
              <div className="an-grid">
                <Panel title="Most-played cards" sub="non-bot plays in filter" wide>
                  <HBarChart data={topPlayed.map(c => ({ label: c.name, value: c.plays, color: TYPE_COLORS[c.type], hint: `${c.name}: ${c.plays} plays (${fmtPct(c.playShare)})` }))} />
                </Panel>
                <Panel title="Least-played cards" sub="includes cards never played" wide>
                  <HBarChart data={leastPlayed.map(c => ({ label: c.name, value: c.plays, color: TYPE_COLORS[c.type], hint: `${c.name}: ${c.plays} plays` }))} />
                </Panel>
                <Panel title="Win-rate delta when played" sub="win rate with card minus win rate without it" wide>
                  {winDeltaCards.length === 0 ? (
                    <div className="an-empty">Not enough plays yet.</div>
                  ) : (
                    <div className="an-deltas">
                      {winDeltaCards.slice(0, 8).map(c => (
                        <div key={c.cardId} className="an-delta" title={`${c.name}: ${fmtPct(c.winRateWith)} with · ${fmtPct(c.winRateWithout)} without · ${c.plays} plays`}>
                          <span className="an-delta__name">{c.name}</span>
                          <span className="an-delta__val" style={{ color: (c.winDelta ?? 0) >= 0 ? '#7fe0a0' : '#ff8a73' }}>{signedPct(c.winDelta)}</span>
                        </div>
                      ))}
                      <div className="an-delta-sep">worst</div>
                      {winDeltaCards.slice(-8).reverse().map(c => (
                        <div key={c.cardId} className="an-delta" title={`${c.name}: ${fmtPct(c.winRateWith)} with · ${fmtPct(c.winRateWithout)} without · ${c.plays} plays`}>
                          <span className="an-delta__name">{c.name}</span>
                          <span className="an-delta__val" style={{ color: (c.winDelta ?? 0) >= 0 ? '#7fe0a0' : '#ff8a73' }}>{signedPct(c.winDelta)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </Panel>
                <Panel title="Play rate by round" sub="top 15 most-played cards · plays per round" wide>
                  <Heatmap
                    maxRounds={Math.min(14, Math.max(1, ...summary.cards.map(c => c.rounds.length)))}
                    rows={topPlayed.slice(0, 15).map(c => ({ label: c.name, values: c.rounds, color: TYPE_COLORS[c.type] }))}
                  />
                </Panel>
                <Panel title="Card win rate vs play rate" sub="each dot is a card · x = plays per match · y = win rate when played">
                  <ScatterChart
                    points={cards.filter(c => c.plays > 0 && c.winRateWith !== null).map(c => ({
                      x: c.playsPerMatch,
                      y: c.winRateWith ?? 0,
                      label: `${c.name}: ${fmtPct(c.winRateWith)} win, ${c.plays} plays`,
                      color: TYPE_COLORS[c.type],
                    }))}
                    xLabel="plays per match"
                    yLabel="win rate"
                    formatX={v => v.toFixed(2)}
                  />
                </Panel>
              </div>

              {selectedCardRow && (
                <Panel title={`Card drill-down: ${selectedCardRow.name}`} sub={`${CARDS[selectedCardRow.cardId].text}`} wide>
                  <div className="an-carddetail">
                    <div className="an-carddetail__stats">
                      <div><span>Plays</span><b>{selectedCardRow.plays}</b></div>
                      <div><span>Play share</span><b>{fmtPct(selectedCardRow.playShare)}</b></div>
                      <div><span>In matches</span><b>{fmtPct(selectedCardRow.matchesPlayedShare)}</b></div>
                      <div><span>Win rate with</span><b>{fmtPct(selectedCardRow.winRateWith)}</b></div>
                      <div><span>Win rate without</span><b>{fmtPct(selectedCardRow.winRateWithout)}</b></div>
                      <div><span>Win delta</span><b>{signedPct(selectedCardRow.winDelta)}</b></div>
                      <div><span>Avg damage / play</span><b>{fmtNum(selectedCardRow.avgDamage)}</b></div>
                      <div><span>Avg ward / heal</span><b>{fmtNum(selectedCardRow.avgWard)} / {fmtNum(selectedCardRow.avgHeal)}</b></div>
                      <div><span>Avg round played</span><b>{fmtNum(selectedCardRow.avgRound)}</b></div>
                      <div><span>Copies in decks</span><b>{selectedCardRow.copiesInDeck}</b></div>
                      <div><span>Plays per copy</span><b>{fmtNum(selectedCardRow.playsPerCopy, 2)}</b></div>
                      <div><span>Draft pick rate</span><b>{fmtPct(selectedCardRow.pickRate)} ({selectedCardRow.draftPicks}/{selectedCardRow.draftOffers})</b></div>
                    </div>
                    <div className="an-carddetail__chart">
                      <LineChart
                        points={selectedCardRow.rounds.map((v, i) => ({ x: i + 1, y: v, tip: `Round ${i + 1}: ${v} plays` }))}
                        color={TYPE_COLORS[selectedCardRow.type]}
                        labels={['R1', `R${selectedCardRow.rounds.length}`]}
                      />
                    </div>
                  </div>
                </Panel>
              )}

              <Panel title="All cards" sub="click a column header to sort · click a row for the drill-down" wide>
                <div className="an-toolbar">
                  <input className="admin-search" placeholder="Search cards…" value={cardQuery} onChange={e => setCardQuery(e.target.value)} />
                  <div className="admin-segmented">
                    {(['', 'attack', 'skill', 'power', 'aside', 'instant'] as const).map(t => (
                      <button key={t} type="button" className={`admin-seg-btn${cardType === t ? ' active' : ''}`} onClick={() => setCardType(t)}>
                        {t === '' ? 'All' : t}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="lb-table-wrap an-table-wrap">
                  <table className="lb-table an-table">
                    <thead>
                      <tr>
                        <SortHeader label="Card" active={cardSort.key === 'name'} dir={cardSort.dir} onClick={() => toggleCardSort('name')} />
                        <SortHeader label="Type" active={cardSort.key === 'type'} dir={cardSort.dir} onClick={() => toggleCardSort('type')} />
                        <SortHeader label="Cost" active={cardSort.key === 'cost'} dir={cardSort.dir} onClick={() => toggleCardSort('cost')} />
                        <SortHeader label="Plays" active={cardSort.key === 'plays'} dir={cardSort.dir} onClick={() => toggleCardSort('plays')} />
                        <SortHeader label="Share" active={cardSort.key === 'playShare'} dir={cardSort.dir} onClick={() => toggleCardSort('playShare')} />
                        <SortHeader label="Plays/match" active={cardSort.key === 'playsPerMatch'} dir={cardSort.dir} onClick={() => toggleCardSort('playsPerMatch')} />
                        <SortHeader label="Win w/" active={cardSort.key === 'winRateWith'} dir={cardSort.dir} onClick={() => toggleCardSort('winRateWith')} />
                        <SortHeader label="Win w/o" active={cardSort.key === 'winRateWithout'} dir={cardSort.dir} onClick={() => toggleCardSort('winRateWithout')} />
                        <SortHeader label="Δ win" active={cardSort.key === 'winDelta'} dir={cardSort.dir} onClick={() => toggleCardSort('winDelta')} />
                        <SortHeader label="Avg dmg" active={cardSort.key === 'avgDamage'} dir={cardSort.dir} onClick={() => toggleCardSort('avgDamage')} />
                        <SortHeader label="Avg round" active={cardSort.key === 'avgRound'} dir={cardSort.dir} onClick={() => toggleCardSort('avgRound')} />
                        <SortHeader label="Pick rate" active={cardSort.key === 'pickRate'} dir={cardSort.dir} onClick={() => toggleCardSort('pickRate')} />
                        <th>Plays by round</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredCards.map(c => (
                        <tr key={c.cardId} className={`an-row${selectedCard === c.cardId ? ' is-selected' : ''}`} onClick={() => setSelectedCard(c.cardId)}>
                          <td><span className="an-typename"><i style={{ background: TYPE_COLORS[c.type] }} />{c.name}</span></td>
                          <td>{c.type}</td>
                          <td>{c.cost}</td>
                          <td>{c.plays}</td>
                          <td>{fmtPct(c.playShare)}</td>
                          <td>{fmtNum(c.playsPerMatch, 2)}</td>
                          <td>{fmtPct(c.winRateWith)}</td>
                          <td>{fmtPct(c.winRateWithout)}</td>
                          <td style={{ color: (c.winDelta ?? 0) > 0.02 ? '#7fe0a0' : (c.winDelta ?? 0) < -0.02 ? '#ff8a73' : undefined }}>{signedPct(c.winDelta)}</td>
                          <td>{fmtNum(c.avgDamage)}</td>
                          <td>{fmtNum(c.avgRound)}</td>
                          <td>{fmtPct(c.pickRate)}</td>
                          <td><Sparkline values={c.rounds} color={TYPE_COLORS[c.type]} /></td>
                        </tr>
                      ))}
                      {filteredCards.length === 0 && (
                        <tr><td colSpan={13} className="an-empty">No cards match.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </Panel>
            </>
          )}

          {section === 'drafts' && (
            <>
              <div className="an-kpis">
                <Kpi label="Draft sessions" value={String(summary.drafts.sessions)} />
                <Kpi label="Draft picks" value={String(summary.drafts.picks)} hint="non-bot seats only" />
                <Kpi label="Card offers" value={String(summary.drafts.offers)} />
              </div>
              <div className="an-grid">
                <Panel title="Pick rate vs drafted win rate" sub="dot = card · x = pick rate · y = win rate of decks that picked it">
                  <ScatterChart
                    points={draftCards.filter(c => c.offers > 0 && c.draftedWinRate !== null).map(c => ({
                      x: c.pickRate ?? 0,
                      y: c.draftedWinRate ?? 0,
                      label: `${c.name}: ${fmtPct(c.pickRate)} pick rate, ${fmtPct(c.draftedWinRate)} win rate (${c.picks}/${c.offers})`,
                      color: TYPE_COLORS[c.type],
                    }))}
                    xLabel="pick rate"
                    yLabel="drafted win rate"
                    formatX={v => `${(v * 100).toFixed(0)}%`}
                  />
                </Panel>
                <Panel title="Most-picked draft cards" sub="pick rate of offers">
                  <HBarChart data={draftCards.filter(c => c.offers > 0).sort((a, b) => (b.pickRate ?? 0) - (a.pickRate ?? 0)).slice(0, 12).map(c => ({ label: c.name, value: (c.pickRate ?? 0) * 100, color: TYPE_COLORS[c.type] }))} format={v => `${v.toFixed(0)}%`} />
                </Panel>
                <Panel title="Least-picked draft cards" sub="offers > 0">
                  <HBarChart data={draftCards.filter(c => c.offers > 0).sort((a, b) => (a.pickRate ?? 0) - (b.pickRate ?? 0)).slice(0, 12).map(c => ({ label: c.name, value: (c.pickRate ?? 0) * 100, color: TYPE_COLORS[c.type] }))} format={v => `${v.toFixed(0)}%`} />
                </Panel>
                <Panel title="Co-picked pairs" sub="pairs picked together in the same draft">
                  {summary.drafts.pairs.length === 0 ? (
                    <div className="an-empty">No draft data yet.</div>
                  ) : (
                    <table className="lb-table an-table an-table--compact">
                      <tbody>
                        {summary.drafts.pairs.slice(0, 15).map(p => (
                          <tr key={`${p.a}-${p.b}`}>
                            <td>{CARDS[p.a].name}</td>
                            <td>{CARDS[p.b].name}</td>
                            <td>{p.count}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </Panel>
              </div>
              <Panel title="Draft cards" sub="offers, picks, pick rate and drafted win rate · click to sort" wide>
                <div className="lb-table-wrap an-table-wrap">
                  <table className="lb-table an-table">
                    <thead>
                      <tr>
                        <SortHeader label="Card" active={draftSort.key === 'name'} dir={draftSort.dir} onClick={() => toggleDraftSort('name')} />
                        <SortHeader label="Type" active={draftSort.key === 'type'} dir={draftSort.dir} onClick={() => toggleDraftSort('type')} />
                        <SortHeader label="Cost" active={draftSort.key === 'cost'} dir={draftSort.dir} onClick={() => toggleDraftSort('cost')} />
                        <SortHeader label="Offers" active={draftSort.key === 'offers'} dir={draftSort.dir} onClick={() => toggleDraftSort('offers')} />
                        <SortHeader label="Picks" active={draftSort.key === 'picks'} dir={draftSort.dir} onClick={() => toggleDraftSort('picks')} />
                        <SortHeader label="Pick rate" active={draftSort.key === 'pickRate'} dir={draftSort.dir} onClick={() => toggleDraftSort('pickRate')} />
                        <SortHeader label="Drafted win rate" active={draftSort.key === 'draftedWinRate'} dir={draftSort.dir} onClick={() => toggleDraftSort('draftedWinRate')} />
                        <SortHeader label="Δ win" active={draftSort.key === 'winDelta'} dir={draftSort.dir} onClick={() => toggleDraftSort('winDelta')} />
                      </tr>
                    </thead>
                    <tbody>
                      {draftCards.filter(c => c.offers > 0 || c.picks > 0).map(c => (
                        <tr key={c.cardId}>
                          <td><span className="an-typename"><i style={{ background: TYPE_COLORS[c.type] }} />{c.name}</span></td>
                          <td>{c.type}</td>
                          <td>{c.cost}</td>
                          <td>{c.offers}</td>
                          <td>{c.picks}</td>
                          <td>{fmtPct(c.pickRate)}</td>
                          <td>{fmtPct(c.draftedWinRate)}</td>
                          <td style={{ color: (c.winDelta ?? 0) > 0.02 ? '#7fe0a0' : (c.winDelta ?? 0) < -0.02 ? '#ff8a73' : undefined }}>{signedPct(c.winDelta)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Panel>
            </>
          )}

          {section === 'matches' && (
            <Panel title="Match inspector" sub="sort by length to find the shortest or longest matches, then click one to see the full timeline." wide>
              <div className="an-toolbar">
                <button type="button" className={`admin-chip${mSort === 'duration' && mDir === 'asc' ? ' active' : ''}`} onClick={() => changeSort('duration', 'asc')}>Shortest first</button>
                <button type="button" className={`admin-chip${mSort === 'duration' && mDir === 'desc' ? ' active' : ''}`} onClick={() => changeSort('duration', 'desc')}>Longest first</button>
                <button type="button" className={`admin-chip${mSort === 'rounds' && mDir === 'asc' ? ' active' : ''}`} onClick={() => changeSort('rounds', 'asc')}>Fewest rounds</button>
                <button type="button" className={`admin-chip${mSort === 'rounds' && mDir === 'desc' ? ' active' : ''}`} onClick={() => changeSort('rounds', 'desc')}>Most rounds</button>
                <button type="button" className={`admin-chip${mSort === 'ended' && mDir === 'desc' ? ' active' : ''}`} onClick={() => changeSort('ended', 'desc')}>Newest</button>
                <select className="admin-search an-select" value={mEndReason} onChange={e => { setMEndReason(e.target.value); setMPage(1); }}>
                  <option value="">Any ending</option>
                  <option value="hp">HP kill</option>
                  <option value="surrender">Surrender</option>
                  <option value="forfeit">Forfeit</option>
                  <option value="timeout">Timeout</option>
                </select>
                <select className="admin-search an-select" value={mSeat} onChange={e => { setMSeat(e.target.value); setMPage(1); }}>
                  <option value="">Any opponent</option>
                  <option value="human">Human</option>
                  <option value="bot">Bot</option>
                </select>
                {matches && <span className="an-filterbar__meta">{matches.total} matches</span>}
              </div>
              {selectedMatch && <MatchDetailView id={selectedMatch} />}
              <div className="lb-table-wrap an-table-wrap">
                <table className="lb-table an-table">
                  <thead>
                    <tr>
                      <SortHeader label="Ended" active={mSort === 'ended'} dir={mDir} onClick={() => toggleMatchSort('ended')} />
                      <th>Mode</th>
                      <th>Version</th>
                      <SortHeader label="Duration" active={mSort === 'duration'} dir={mDir} onClick={() => toggleMatchSort('duration')} />
                      <SortHeader label="Rounds" active={mSort === 'rounds'} dir={mDir} onClick={() => toggleMatchSort('rounds')} />
                      <th>Ending</th>
                      <th>Seats</th>
                      <th>Final HP</th>
                      <th>Cards</th>
                      <th>Damage</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(matches?.matches ?? []).map(m => (
                      <tr key={m.id} className={`an-row${selectedMatch === m.id ? ' is-selected' : ''}`} onClick={() => setSelectedMatch(m.id)}>
                        <td>{new Date(m.endedAt).toLocaleString()}</td>
                        <td>{modeLabel(m.mode)} · {m.ruleset}</td>
                        <td>{m.version}</td>
                        <td>{fmtDuration(m.durationMs)}</td>
                        <td>{m.rounds}</td>
                        <td>{REASON_LABELS[m.endReason] ?? m.endReason}</td>
                        <td>{m.seatTypes.map((t, i) => `${i + 1}:${t}`).join(' ')}</td>
                        <td>{m.hp[0]}/{m.hp[1]}</td>
                        <td>{m.cardsPlayed}</td>
                        <td>{m.damageDealt}</td>
                      </tr>
                    ))}
                    {matches && matches.matches.length === 0 && (
                      <tr><td colSpan={10} className="an-empty">No matches for these filters.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
              {matches && matches.total > matches.pageSize && (
                <div className="an-pager">
                  <button type="button" className="admin-chip" disabled={mPage <= 1} onClick={() => setMPage(p => Math.max(1, p - 1))}>← Prev</button>
                  <span>Page {matches.page} / {Math.max(1, Math.ceil(matches.total / matches.pageSize))}</span>
                  <button type="button" className="admin-chip" disabled={mPage >= Math.ceil(matches.total / matches.pageSize)} onClick={() => setMPage(p => p + 1)}>Next →</button>
                </div>
              )}
            </Panel>
          )}

          {section === 'meta' && (
            <>
              <div className="an-grid">
                <Panel title="By mode" sub="matches · avg / median duration and rounds">
                  <table className="lb-table an-table an-table--compact">
                    <thead>
                      <tr><th>Mode</th><th>Matches</th><th>Duration (avg / med)</th><th>Rounds (avg / med)</th><th>Seat 1 win</th></tr>
                    </thead>
                    <tbody>
                      {summary.modes.map(m => (
                        <tr key={m.mode}>
                          <td>{modeLabel(m.mode)}</td>
                          <td>{m.matches}</td>
                          <td>{statCell(m.duration, fmtDuration)}</td>
                          <td>{statCell(m.rounds, fmtNum)}</td>
                          <td>{fmtPct(m.firstWinRate)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </Panel>
                <Panel title="Status effects" sub="recorded seats only · per match average">
                  <table className="lb-table an-table an-table--compact">
                    <thead>
                      <tr><th>Effect</th><th>Applied</th><th>Ticks</th><th>Removed</th><th>Per match</th></tr>
                    </thead>
                    <tbody>
                      {summary.statuses.map(s => (
                        <tr key={s.effect}>
                          <td>{s.effect === 'strength' ? 'Strength' : s.effect === 'vuln' ? 'Vulnerable' : 'Weak'}</td>
                          <td>{s.applied}</td>
                          <td>{s.ticked}</td>
                          <td>{s.removed}</td>
                          <td>{fmtNum(s.perMatch, 2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </Panel>
                <Panel title="Card play pairs" sub="cards played in the same match by the same seat">
                  {summary.cardPairs.length === 0 ? (
                    <div className="an-empty">No data yet.</div>
                  ) : (
                    <table className="lb-table an-table an-table--compact">
                      <tbody>
                        {summary.cardPairs.slice(0, 20).map(p => (
                          <tr key={`${p.a}-${p.b}`}>
                            <td>{CARDS[p.a].name}</td>
                            <td>{CARDS[p.b].name}</td>
                            <td>{p.count}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </Panel>
                <Panel title="By version" sub="release comparison" wide>
                  <div className="lb-table-wrap an-table-wrap">
                    <table className="lb-table an-table">
                      <thead>
                        <tr><th>Version</th><th>Matches</th><th>Duration (avg / med)</th><th>Rounds (avg / med)</th><th>Seat 1 win</th><th>Top cards</th></tr>
                      </thead>
                      <tbody>
                        {summary.versions.map(v => (
                          <tr key={v.version}>
                            <td>{v.version}</td>
                            <td>{v.matches}</td>
                            <td>{statCell(v.duration, fmtDuration)}</td>
                            <td>{statCell(v.rounds, fmtNum)}</td>
                            <td>{fmtPct(v.firstWinRate)}</td>
                            <td>{v.topCards.map(c => `${CARDS[c.cardId].name} (${c.plays})`).join(', ')}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Panel>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}

function cardSortValue(c: AnalyticsCardRow, key: string): number | string | null {
  switch (key) {
    case 'name': return c.name;
    case 'type': return c.type;
    case 'cost': return c.cost;
    case 'plays': return c.plays;
    case 'playShare': return c.playShare;
    case 'playsPerMatch': return c.playsPerMatch;
    case 'winRateWith': return c.winRateWith;
    case 'winRateWithout': return c.winRateWithout;
    case 'winDelta': return c.winDelta;
    case 'avgDamage': return c.avgDamage;
    case 'avgRound': return c.avgRound;
    case 'pickRate': return c.pickRate;
    default: return c.plays;
  }
}

function draftSortValue(c: AnalyticsDraftCardRow, key: string): number | string | null {
  switch (key) {
    case 'name': return c.name;
    case 'type': return c.type;
    case 'cost': return c.cost;
    case 'offers': return c.offers;
    case 'picks': return c.picks;
    case 'pickRate': return c.pickRate;
    case 'draftedWinRate': return c.draftedWinRate;
    case 'winDelta': return c.winDelta;
    default: return c.pickRate;
  }
}
