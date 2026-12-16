import { useState } from 'react';

interface SurveyModalProps {
  mandatory: boolean;
  onClose: () => void;
}

function RatingQuestion({
  label,
  value,
  onChange,
  lowLabel,
  highLabel,
  required,
}: {
  label: string;
  value: number | null;
  onChange: (value: number) => void;
  lowLabel: string;
  highLabel: string;
  required?: boolean;
}) {
  return (
    <div className="survey-q">
      <div className="survey-q__label">
        {label}
        {required && <span className="survey-req">Required</span>}
      </div>
      <div className="survey-scale" role="radiogroup" aria-label={label}>
        {Array.from({ length: 11 }, (_, n) => n).map(n => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={value === n}
            className={`survey-scale__btn${value === n ? ' survey-scale__btn--active' : ''}`}
            onClick={() => onChange(n)}
          >
            {n}
          </button>
        ))}
      </div>
      <div className="survey-scale__ends">
        <span>{lowLabel}</span>
        <span>{highLabel}</span>
      </div>
    </div>
  );
}

function FreehandQuestion({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <div className="survey-q">
      <label className="survey-q__label">
        {label}
        <textarea
          className="survey-textarea"
          value={value}
          maxLength={2000}
          rows={3}
          placeholder={placeholder}
          onChange={e => onChange(e.target.value)}
        />
      </label>
    </div>
  );
}

export function SurveyModal({ mandatory, onClose }: SurveyModalProps) {
  const [q1, setQ1] = useState<number | null>(null);
  const [q2, setQ2] = useState<number | null>(null);
  const [q3, setQ3] = useState('');
  const [q4, setQ4] = useState('');
  const [q5, setQ5] = useState('');
  const [q6, setQ6] = useState('');
  const [q7, setQ7] = useState<number | null>(null);
  const [q8, setQ8] = useState('');
  const [q9, setQ9] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canSubmit = !mandatory || (q1 !== null && q7 !== null);

  const submit = async () => {
    if (busy || !canSubmit) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/survey/response', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          q1,
          q2,
          q3: q3.trim() || null,
          q4: q4.trim() || null,
          q5: q5.trim() || null,
          q6: q6.trim() || null,
          q7,
          q8: q8.trim() || null,
          q9: q9.trim() || null,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? 'Could not submit the survey.');
        return;
      }
      onClose();
    } catch {
      setError('Could not submit the survey.');
    } finally {
      setBusy(false);
    }
  };

  const skip = async () => {
    if (busy || mandatory) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/survey/skip', { method: 'POST' });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? 'Could not skip the survey.');
        return;
      }
      onClose();
    } catch {
      setError('Could not skip the survey.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="survey-overlay" role="dialog" aria-modal="true" aria-labelledby="survey-title">
      <div className="survey-card">
        <div className="survey-head">
          <h2 id="survey-title">Cardlash player survey</h2>
          <p>
            Thanks for playing Cardlash! These answers help us decide what to build next.{' '}
            {mandatory ? 'Questions 1 and 7 are required; everything else is optional.' : 'Every question is optional.'}
          </p>
        </div>

        <div className="survey-body">
          <RatingQuestion
            label="1. How much did you enjoy Cardlash so far?"
            value={q1}
            onChange={setQ1}
            lowLabel="Not at all"
            highLabel="Loved it"
            required={mandatory}
          />
          <RatingQuestion
            label="2. How interesting and fun is the core game idea — a 1v1 PvP card battler with Slay the Spire-style combat (energy, draw/discard, wards/block, status effects) played against another person instead of an AI?"
            value={q2}
            onChange={setQ2}
            lowLabel="Not at all"
            highLabel="Extremely"
          />
          <FreehandQuestion label="3. What do you think of the core game idea?" value={q3} onChange={setQ3} />
          <FreehandQuestion
            label="4. Which parts of the game made it more fun?"
            value={q4}
            onChange={setQ4}
            placeholder="e.g. card effects, wards, asides, comebacks, card art, quick matches"
          />
          <FreehandQuestion
            label="5. Which parts of the game made it less fun or frustrated you?"
            value={q5}
            onChange={setQ5}
            placeholder="e.g. waiting, confusing rules, balance, RNG, UI"
          />
          <FreehandQuestion
            label="6. What would you improve, add, remove or change?"
            value={q6}
            onChange={setQ6}
          />
          <RatingQuestion
            label="7. How likely would you be to play a full handmade (AI-free) version of Cardlash in the future?"
            value={q7}
            onChange={setQ7}
            lowLabel="Definitely not"
            highLabel="Definitely yes"
            required={mandatory}
          />
          <FreehandQuestion
            label="8. What would make you more likely to play a handmade version?"
            value={q8}
            onChange={setQ8}
          />
          <FreehandQuestion label="9. Anything else you’d like us to know?" value={q9} onChange={setQ9} />
        </div>

        {error && <div className="lobby__error" role="alert">{error}</div>}

        <div className="survey-actions">
          {!mandatory && (
            <button className="ghost-btn" type="button" onClick={() => void skip()} disabled={busy}>
              Skip
            </button>
          )}
          <button className="gold-btn" type="button" onClick={() => void submit()} disabled={busy || !canSubmit}>
            {busy ? 'Please wait…' : 'Submit'}
          </button>
        </div>
      </div>
    </div>
  );
}
