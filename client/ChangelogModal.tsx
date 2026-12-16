import type { ChangelogEntry } from '../shared/changelog';

export function ChangelogModal({
  entries,
  version,
  onClose,
}: {
  entries: ChangelogEntry[];
  version: string;
  onClose: () => void;
}) {
  return (
    <div className="legal-overlay" role="dialog" aria-modal="true" aria-labelledby="changelog-title">
      <div className="legal-card">
        <div className="legal-head">
          <h2 id="changelog-title">Changelog</h2>
          <button className="ghost-btn ghost-btn--sm" type="button" onClick={onClose}>
            Close
          </button>
        </div>
        <div className="legal-body">
          <p>
            Current version: <b>v{version}</b>
          </p>
          {entries.map(entry => (
            <section key={entry.version} className="changelog-entry">
              <h3>
                v{entry.version} <span className="changelog-date">{entry.date}</span>
              </h3>
              <ul>
                {entry.changes.map((change, index) => (
                  <li key={index}>{change}</li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
