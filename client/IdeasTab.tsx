import { useCallback, useEffect, useLayoutEffect, useRef, useState, type FormEvent, type PointerEvent } from 'react';

import type { CardType } from '../shared/types';

import { CRACK_SVG, PILL_ICON_SVG, type PillIcon } from './cardArt';
import { SvgDefs } from './cards';

const MAX_FUNCTIONALITY = 150;
const MAX_NAME = 40;
const MAX_DESCRIPTION = 500;

const CANVAS_W = 240;
const CANVAS_H = 160;
const HISTORY_LIMIT = 30;
const PEN_WIDTH = 6;
const ERASER_WIDTH = 14;

const COLORS = ['#fff3cf', '#ffd166', '#ff6b6b', '#7ee08a', '#6cb8ff', '#c79bff'];

const TYPE_OPTIONS: { value: '' | CardType; label: string }[] = [
  { value: '', label: 'No type' },
  { value: 'attack', label: 'Attack' },
  { value: 'skill', label: 'Skill' },
  { value: 'power', label: 'Power' },
  { value: 'aside', label: 'Aside' },
  { value: 'instant', label: 'Instant' },
];

interface Idea {
  id: number;
  name: string | null;
  type: CardType | null;
  cost: number | null;
  description: string | null;
  functionality: string;
  icon: string | null;
  status: 'pending' | 'added' | 'rejected';
  score: number;
  myVote: number;
  createdAt: number;
  authorId: string | null;
  authorName: string | null;
}

function FittedText({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement | null>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    const parent = el?.parentElement;
    if (!el || !parent) return;
    el.style.fontSize = '';
    const style = getComputedStyle(parent);
    const maxH = parent.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
    let size = 1;
    while (size > 0.45) {
      if (el.getBoundingClientRect().height <= maxH) break;
      size -= 0.05;
      el.style.fontSize = `${size}em`;
    }
  }, [text]);

  return <span ref={ref}>{text}</span>;
}

const TYPE_PILL: Record<CardType | 'untyped', PillIcon> = {
  attack: 'sword',
  skill: 'shield',
  power: 'strength',
  aside: 'leaf',
  instant: 'bolt',
  untyped: 'cards',
};

function IdeaCard({
  name,
  type,
  cost,
  functionality,
  icon,
  preview,
}: {
  name: string | null;
  type: CardType | null;
  cost: number | null;
  functionality: string;
  icon: string | null;
  preview?: boolean;
}) {
  const previewText = functionality.trim() || 'Card functionality appears here.';
  const pill = TYPE_PILL[type ?? 'untyped'];
  return (
    <div className={`card card--${type ?? 'untyped'} idea-card${preview ? ' idea-card--preview' : ''}`}>
      <div className="card__cost">{cost ?? '?'}</div>
      <div className="card__frame">
        <div className="card__art">
          {icon ? <img src={icon} alt="" /> : <span className="idea-card__placeholder">Draw an icon</span>}
        </div>
        <div className="card__title">{name?.trim() || 'Untitled card'}</div>
        <div className="card__desc">
          <FittedText text={previewText} />
        </div>
      </div>
      <div className="card__pill">
        <span className="card__pill-icon" dangerouslySetInnerHTML={{ __html: PILL_ICON_SVG[pill] }} />
        <span className="card__pill-value">?</span>
      </div>
      <div className="card__cracks" dangerouslySetInnerHTML={{ __html: CRACK_SVG }} />
      <div className="card__flash" />
    </div>
  );
}

function isCanvasBlank(ctx: CanvasRenderingContext2D): boolean {
  const data = ctx.getImageData(0, 0, CANVAS_W, CANVAS_H).data;
  for (let i = 3; i < data.length; i += 4) if (data[i] !== 0) return false;
  return true;
}

function IconCanvas({ onChange }: { onChange: (dataUrl: string | null) => void }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const lastRef = useRef<{ x: number; y: number } | null>(null);
  const historyRef = useRef<ImageData[]>([]);
  const futureRef = useRef<ImageData[]>([]);
  const [tool, setTool] = useState<'pen' | 'eraser'>('pen');
  const [color, setColor] = useState(COLORS[0]!);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);

  const syncFlags = () => {
    setCanUndo(historyRef.current.length > 0);
    setCanRedo(futureRef.current.length > 0);
  };

  const currentSnapshot = (): ImageData | null => {
    const ctx = canvasRef.current?.getContext('2d');
    return ctx ? ctx.getImageData(0, 0, CANVAS_W, CANVAS_H) : null;
  };

  const pushHistory = () => {
    const snap = currentSnapshot();
    if (!snap) return;
    historyRef.current.push(snap);
    if (historyRef.current.length > HISTORY_LIMIT) historyRef.current.shift();
    futureRef.current = [];
    syncFlags();
  };

  const restore = (snap: ImageData) => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    ctx.putImageData(snap, 0, 0);
    onChange(isCanvasBlank(ctx) ? null : canvasRef.current!.toDataURL('image/png'));
  };

  const undo = () => {
    const snap = currentSnapshot();
    const prev = historyRef.current.pop();
    if (!snap || !prev) return;
    futureRef.current.push(snap);
    restore(prev);
    syncFlags();
  };

  const redo = () => {
    const snap = currentSnapshot();
    const next = futureRef.current.pop();
    if (!snap || !next) return;
    historyRef.current.push(snap);
    restore(next);
    syncFlags();
  };

  const pointFrom = (e: PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * CANVAS_W,
      y: ((e.clientY - rect.top) / rect.height) * CANVAS_H,
    };
  };

  const strokeTo = (x: number, y: number) => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const last = lastRef.current;
    ctx.globalCompositeOperation = tool === 'eraser' ? 'destination-out' : 'source-over';
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = tool === 'eraser' ? ERASER_WIDTH : PEN_WIDTH;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (last) {
      ctx.beginPath();
      ctx.moveTo(last.x, last.y);
      ctx.lineTo(x, y);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(x, y, ctx.lineWidth / 2, 0, Math.PI * 2);
      ctx.fill();
    }
    lastRef.current = { x, y };
  };

  const onPointerDown = (e: PointerEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    pushHistory();
    drawingRef.current = true;
    lastRef.current = null;
    const p = pointFrom(e);
    strokeTo(p.x, p.y);
  };

  const onPointerMove = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const p = pointFrom(e);
    strokeTo(p.x, p.y);
  };

  const finish = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    lastRef.current = null;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    ctx.globalCompositeOperation = 'source-over';
    onChange(isCanvasBlank(ctx) ? null : canvasRef.current!.toDataURL('image/png'));
  };

  return (
    <div className="ideas-canvas-wrap">
      <canvas
        ref={canvasRef}
        className="ideas-canvas"
        width={CANVAS_W}
        height={CANVAS_H}
        aria-label="Draw a card icon"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={finish}
        onPointerCancel={finish}
      />
      <div className="ideas-toolbar">
        <button
          className={`ideas-tool${tool === 'pen' ? ' ideas-tool--active' : ''}`}
          type="button"
          aria-label="Pen"
          aria-pressed={tool === 'pen'}
          onClick={() => setTool('pen')}
        >
          Pen
        </button>
        <button
          className={`ideas-tool${tool === 'eraser' ? ' ideas-tool--active' : ''}`}
          type="button"
          aria-label="Eraser"
          aria-pressed={tool === 'eraser'}
          onClick={() => setTool('eraser')}
        >
          Eraser
        </button>
        <span className="ideas-toolbar__sep" />
        {COLORS.map(c => (
          <button
            key={c}
            className={`ideas-swatch${color === c ? ' ideas-swatch--active' : ''}`}
            type="button"
            aria-label={`Color ${c}`}
            style={{ background: c }}
            onClick={() => {
              setColor(c);
              setTool('pen');
            }}
          />
        ))}
        <span className="ideas-toolbar__sep" />
        <button className="ideas-tool" type="button" disabled={!canUndo} onClick={undo}>
          Undo
        </button>
        <button className="ideas-tool" type="button" disabled={!canRedo} onClick={redo}>
          Redo
        </button>
      </div>
    </div>
  );
}

function IdeaForm({ onClose, onSubmitted }: { onClose: () => void; onSubmitted: () => void }) {
  const [name, setName] = useState('');
  const [type, setType] = useState<'' | CardType>('');
  const [cost, setCost] = useState('');
  const [description, setDescription] = useState('');
  const [functionality, setFunctionality] = useState('');
  const [icon, setIcon] = useState<string | null>(null);
  const [canvasKey, setCanvasKey] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const text = functionality.trim();
    if (!text) {
      setError('Functionality is required.');
      return;
    }
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/card-ideas', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          name: name.trim() || null,
          type: type || null,
          cost: cost === '' ? null : Number(cost),
          description: description.trim() || null,
          functionality: text,
          icon,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error ?? 'Could not submit idea.');
        return;
      }
      setCanvasKey(k => k + 1);
      onSubmitted();
    } catch {
      setError('Could not submit idea.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="ideas-overlay" role="dialog" aria-modal="true" aria-label="Submit a card idea">
      <div className="ideas-modal">
        <div className="ideas-modal__head">
          <h2 className="home-panel__title">Submit a card idea</h2>
          <button className="ghost-btn ghost-btn--sm" type="button" onClick={onClose}>
            Close
          </button>
        </div>
        <p className="home-panel__sub">
          Pitch a new card for Cardlash. Only functionality is required; everything else is optional.
        </p>
        <div className="ideas-layout">
          <form className="ideas-form" onSubmit={e => void submit(e)}>
            <div className="lobby__field">
              <label className="lobby__label" htmlFor="ideaFunctionality">
                Functionality <span className="ideas-req">Required</span>
              </label>
              <textarea
                id="ideaFunctionality"
                className="survey-textarea ideas-textarea"
                value={functionality}
                maxLength={MAX_FUNCTIONALITY}
                required
                placeholder="Deal 6 damage. Draw a card."
                onChange={e => setFunctionality(e.target.value)}
              />
              <div className="ideas-counter">
                {functionality.length}/{MAX_FUNCTIONALITY}
              </div>
            </div>
            <div className="ideas-row">
              <div className="lobby__field">
                <label className="lobby__label" htmlFor="ideaName">
                  Name
                </label>
                <input
                  id="ideaName"
                  className="lobby__input"
                  type="text"
                  value={name}
                  maxLength={MAX_NAME}
                  placeholder="Optional"
                  onChange={e => setName(e.target.value)}
                />
              </div>
              <div className="lobby__field">
                <label className="lobby__label" htmlFor="ideaType">
                  Card type
                </label>
                <select
                  id="ideaType"
                  className="lobby__input ideas-select"
                  value={type}
                  onChange={e => setType(e.target.value as '' | CardType)}
                >
                  {TYPE_OPTIONS.map(opt => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="lobby__field">
                <label className="lobby__label" htmlFor="ideaCost">
                  Cost
                </label>
                <input
                  id="ideaCost"
                  className="lobby__input ideas-cost-input"
                  type="text"
                  inputMode="numeric"
                  value={cost}
                  placeholder="?"
                  onChange={e => setCost(e.target.value.replace(/[^0-9]/g, '').slice(0, 1))}
                />
              </div>
            </div>
            <div className="lobby__field">
              <label className="lobby__label" htmlFor="ideaDescription">
                Description
              </label>
              <textarea
                id="ideaDescription"
                className="survey-textarea ideas-textarea"
                value={description}
                maxLength={MAX_DESCRIPTION}
                placeholder="Optional notes, flavour or balance thoughts."
                onChange={e => setDescription(e.target.value)}
              />
            </div>
            <div className="lobby__field">
              <label className="lobby__label">Icon design</label>
              <IconCanvas key={canvasKey} onChange={setIcon} />
            </div>
            <button className="gold-btn" type="submit" disabled={busy || functionality.trim().length === 0}>
              {busy ? 'Submitting…' : 'Submit idea'}
            </button>
            {error && (
              <div className="lobby__error" role="alert">
                {error}
              </div>
            )}
          </form>
          <section className="ideas-preview-panel">
            <h3 className="ideas-preview-title">Preview</h3>
            <IdeaCard
              name={name}
              type={type || null}
              cost={cost === '' ? null : Number(cost)}
              functionality={functionality}
              icon={icon}
              preview
            />
            {description.trim() && <p className="ideas-preview-desc">{description.trim()}</p>}
          </section>
        </div>
      </div>
    </div>
  );
}

function IconCopy() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="9" y="9" width="11" height="12" rx="2" />
      <path d="M5 15V5a2 2 0 0 1 2-2h9" />
    </svg>
  );
}

function IconCheck() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12l5 5 9-10" />
    </svg>
  );
}

function IconX() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

function IconTrash() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 7h16" />
      <path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
      <path d="M6 7l1 13a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-13" />
      <path d="M10 11v6M14 11v6" />
    </svg>
  );
}

export function IdeasTab({ isAdmin, signedIn, userId }: { isAdmin: boolean; signedIn: boolean; userId: string | null }) {
  const [ideas, setIdeas] = useState<Idea[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch('/api/card-ideas');
      if (!res.ok) throw new Error('load failed');
      const data = (await res.json()) as { ideas: Idea[] };
      setIdeas(data.ideas);
      setError(null);
    } catch {
      setError('Could not load card ideas.');
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const vote = async (idea: Idea, value: 1 | -1) => {
    const next = idea.myVote === value ? 0 : value;
    try {
      const res = await fetch(`/api/card-ideas/${idea.id}/vote`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ value: next }),
      });
      if (!res.ok) throw new Error('vote failed');
      const data = (await res.json()) as { score: number; myVote: number };
      setIdeas(prev =>
        prev
          ? prev
              .map(item => (item.id === idea.id ? { ...item, score: data.score, myVote: data.myVote } : item))
              .sort((a, b) => b.score - a.score || b.createdAt - a.createdAt || b.id - a.id)
          : prev,
      );
    } catch {
      setError('Could not record your vote.');
    }
  };

  const setStatus = async (idea: Idea, status: Idea['status']) => {
    const next = idea.status === status ? 'pending' : status;
    try {
      const res = await fetch(`/api/admin/card-ideas/${idea.id}/status`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ status: next }),
      });
      if (!res.ok) throw new Error('status failed');
      setIdeas(prev => (prev ? prev.map(item => (item.id === idea.id ? { ...item, status: next } : item)) : prev));
    } catch {
      setError('Could not update idea status.');
    }
  };

  const copyJson = async (idea: Idea) => {
    const payload = {
      id: idea.id,
      name: idea.name,
      type: idea.type,
      cost: idea.cost,
      functionality: idea.functionality,
      description: idea.description,
      icon: idea.icon,
    };
    try {
      await navigator.clipboard.writeText(JSON.stringify(payload, null, 2));
      setCopiedId(idea.id);
      window.setTimeout(() => setCopiedId(prev => (prev === idea.id ? null : prev)), 1500);
    } catch {
      setError('Could not copy to clipboard.');
    }
  };

  const removeIdea = async (idea: Idea) => {
    if (!window.confirm('Delete this card idea permanently? This cannot be undone.')) return;
    try {
      const res = await fetch(`/api/card-ideas/${idea.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('delete failed');
      setIdeas(prev => (prev ? prev.filter(item => item.id !== idea.id) : prev));
    } catch {
      setError('Could not delete the idea.');
    }
  };

  return (
    <div className="ideas-gallery-wrap">
      <SvgDefs />
      <section className="home-panel">
        <div className="ideas-top">
          <div>
            <h2 className="home-panel__title">Community card ideas</h2>
            <p className="home-panel__sub">
              Vote on ideas you want to see in Cardlash, or pitch your own.
              {!signedIn && ' Sign in from the Play tab to vote and submit ideas.'}
            </p>
          </div>
          <button
            className="gold-btn"
            type="button"
            disabled={!signedIn}
            title={signedIn ? undefined : 'Sign in to submit an idea'}
            onClick={() => setFormOpen(true)}
          >
            Submit your idea
          </button>
        </div>
      </section>
      {error && (
        <div className="lobby__error" role="alert">
          {error}
        </div>
      )}
      {!ideas && !error && <div className="home-panel__sub">Loading ideas…</div>}
      {ideas && ideas.length === 0 && (
        <div className="home-panel__sub">No card ideas yet. Be the first to submit one.</div>
      )}
      {ideas && ideas.length > 0 && (
        <div className="ideas-gallery">
          {ideas.map(idea => (
            <div key={idea.id} className="ideas-item">
              <IdeaCard
                name={idea.name}
                type={idea.type}
                cost={idea.cost}
                functionality={idea.functionality}
                icon={idea.icon}
              />
              <div className="ideas-votes">
                <button
                  className={`ideas-vote${idea.myVote === 1 ? ' ideas-vote--up' : ''}`}
                  type="button"
                  aria-label="Upvote"
                  aria-pressed={idea.myVote === 1}
                  disabled={!signedIn}
                  title={signedIn ? undefined : 'Sign in to vote'}
                  onClick={() => void vote(idea, 1)}
                >
                  ▲
                </button>
                <span className="ideas-score">{idea.score}</span>
                <button
                  className={`ideas-vote${idea.myVote === -1 ? ' ideas-vote--down' : ''}`}
                  type="button"
                  aria-label="Downvote"
                  aria-pressed={idea.myVote === -1}
                  disabled={!signedIn}
                  title={signedIn ? undefined : 'Sign in to vote'}
                  onClick={() => void vote(idea, -1)}
                >
                  ▼
                </button>
              </div>
              {idea.status !== 'pending' && (
                <span className={`ideas-status ideas-status--${idea.status}`}>{idea.status}</span>
              )}
              {(isAdmin || (userId != null && idea.authorId === userId)) && (
                <div className="ideas-admin-actions">
                  {isAdmin && (
                    <>
                      <button
                        className="ideas-admin-btn"
                        type="button"
                        title={copiedId === idea.id ? 'Copied!' : 'Copy JSON'}
                        aria-label="Copy card JSON"
                        onClick={() => void copyJson(idea)}
                      >
                        {copiedId === idea.id ? <IconCheck /> : <IconCopy />}
                      </button>
                      <button
                        className={`ideas-admin-btn ideas-admin-btn--added${idea.status === 'added' ? ' ideas-admin-btn--active' : ''}`}
                        type="button"
                        title="Mark as added"
                        aria-label="Mark as added"
                        aria-pressed={idea.status === 'added'}
                        onClick={() => void setStatus(idea, 'added')}
                      >
                        <IconCheck />
                      </button>
                      <button
                        className={`ideas-admin-btn ideas-admin-btn--rejected${idea.status === 'rejected' ? ' ideas-admin-btn--active' : ''}`}
                        type="button"
                        title="Mark as rejected"
                        aria-label="Mark as rejected"
                        aria-pressed={idea.status === 'rejected'}
                        onClick={() => void setStatus(idea, 'rejected')}
                      >
                        <IconX />
                      </button>
                    </>
                  )}
                  <button
                    className="ideas-admin-btn ideas-admin-btn--danger"
                    type="button"
                    title="Delete idea"
                    aria-label="Delete idea"
                    onClick={() => void removeIdea(idea)}
                  >
                    <IconTrash />
                  </button>
                </div>
              )}
              {idea.description && <p className="ideas-item__desc">{idea.description}</p>}
            </div>
          ))}
        </div>
      )}
      {formOpen && signedIn && (
        <IdeaForm
          onClose={() => setFormOpen(false)}
          onSubmitted={() => {
            setFormOpen(false);
            void load();
          }}
        />
      )}
    </div>
  );
}
