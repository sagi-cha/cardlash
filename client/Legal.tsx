import type { LegalConfig } from '../shared/legal';

export type LegalPageId = 'terms' | 'privacy' | 'cookies';

const TITLES: Record<LegalPageId, string> = {
  terms: 'Terms of Service',
  privacy: 'Privacy Policy',
  cookies: 'Cookie Policy',
};

function entityName(config: LegalConfig): string {
  return config.entity || 'Cardlash';
}

function ContactLine({ config }: { config: LegalConfig }) {
  if (!config.contactEmail && !config.address) return null;
  return (
    <p>
      Contact:{' '}
      {config.contactEmail && <a href={`mailto:${config.contactEmail}`}>{config.contactEmail}</a>}
      {config.address ? ` · ${config.address}` : ''}
    </p>
  );
}

function Terms({ config }: { config: LegalConfig }) {
  const entity = entityName(config);
  const jurisdiction = config.jurisdiction || 'the country where the operator is established';
  return (
    <>
      <h3>1. About these terms</h3>
      <p>
        These Terms of Service govern your use of {entity}, a browser-based 1v1 card game. You need an account to play
        any match. By creating an account, joining the matchmaking queue or playing a match, you agree to these terms.
        If you do not agree, do not use the service.
      </p>

      <h3>2. Eligibility</h3>
      <p>
        You must be at least 16 years old, or the age of digital consent in your country, to create an account. If you
        are younger than that, you may only use the service with permission from a parent or legal guardian. The
        service is not intended for children under the digital-consent age.
      </p>

      <h3>3. Accounts</h3>
      <ul>
        <li>Provide a valid email address and keep your password secure.</li>
        <li>You are responsible for activity that happens under your account.</li>
        <li>Tell us promptly if you believe your account has been compromised.</li>
        <li>You can delete your account at any time from the Settings tab.</li>
      </ul>

      <h3>4. Acceptable use</h3>
      <p>You agree not to:</p>
      <ul>
        <li>cheat, use exploits, bots, scripts or unauthorised tools;</li>
        <li>harass, threaten or abuse other players;</li>
        <li>upload illegal, offensive or infringing profile pictures;</li>
        <li>submit illegal, offensive or infringing card ideas, text, icons or bug reports;</li>
        <li>impersonate another person or misrepresent your identity;</li>
        <li>disrupt, overload or attempt to gain unauthorised access to the service, including bypassing rate limits;</li>
        <li>scrape, copy or resell the service without permission.</li>
      </ul>

      <h3>5. Your content</h3>
      <p>
        You keep ownership of the profile picture, survey answers, bug reports, card ideas and custom decks you submit.
        You grant us a non-exclusive, worldwide, royalty-free licence to host, store, resize and display your profile
        picture, to use survey answers to improve the game, to use bug reports to diagnose and fix problems, to host,
        display, adapt and use your card ideas (name, type, cost, description, functionality and drawn icon) in the
        community gallery and in the game, and to store your custom decks and show them on your profile when you mark
        them public. Card ideas and their icons are shown publicly in the gallery; bug reports are visible
        to admins and are not shown publicly. Decks marked private are not shown on your profile, but an opponent can
        still inspect the deck you play during a match, and the deck you play can appear in public match history and in
        replays shared by link. You confirm that you have the rights needed to upload your
        picture and submit your ideas, decks and reports. Your author identity is not shown next to your idea in the
        gallery. We may remove or reject content that breaks these terms or the law.
      </p>

      <h3>6. Game changes and availability</h3>
      <p>
        The game is provided on an evolving basis. We may change cards, balance, features, matchmaking or the service
        itself, and may suspend or discontinue it. We do not guarantee that the service will always be available or
        error-free. Matches can run on a clock that keeps counting during your turn, including while you are
        disconnected. Your active matches are listed in the lobby on any device, where you can rejoin or resign from
        them. Ranked play keeps a rating, season history and badges; ratings reset between seasons as described in the
        game. To balance the game and let matches be replayed, we record pseudonymous match statistics and replay logs
        (cards played, draft picks, match length and outcome). They contain no account ID, name, email or IP address:
        the only links to an account are the separate replay-ownership and rating mappings, which are deleted when you
        delete your account, de-linking the logs. See the Privacy Policy for details.
      </p>

      <h3>7. Termination</h3>
      <p>
        You may stop using the service and delete your account at any time. We may suspend or terminate accounts that
        breach these terms or that we reasonably believe are being misused.
      </p>

      <h3>8. Disclaimers and liability</h3>
      <p>
        The service is provided “as is” and “as available”. To the extent permitted by law, we are not liable for
        indirect or consequential loss, loss of data, or loss of enjoyment. Nothing in these terms limits rights you
        have as a consumer under mandatory law.
      </p>

      <h3>9. Governing law</h3>
      <p>
        These terms are governed by the laws of {jurisdiction}. If you are a consumer, you also keep the protection of
        mandatory laws of your country of residence.
      </p>

      <h3>10. Changes to these terms</h3>
      <p>
        We may update these terms. The “last updated” date shows when they changed. Continued use after an update means
        you accept the updated terms.
      </p>

      <h3>11. Contact</h3>
      <ContactLine config={config} />
    </>
  );
}

function Privacy({ config }: { config: LegalConfig }) {
  const entity = entityName(config);
  return (
    <>
      <h3>1. Data controller</h3>
      <p>
        {entity} is the controller of the personal data described in this policy.
        {config.contactEmail && (
          <>
            {' '}For privacy requests, contact us at{' '}
            <a href={`mailto:${config.contactEmail}`}>{config.contactEmail}</a>.
          </>
        )}
      </p>

      <h3>2. What data we collect</h3>
      <ul>
        <li><b>Account data:</b> display name, email address and a hashed password.</li>
        <li><b>Session data:</b> session token, expiry time, IP address and browser user agent.</li>
        <li><b>Rate-limit data:</b> your IP address and recent request counts, used to keep the service available and prevent abuse. These entries are short-lived: stale ones are pruned automatically at startup and every hour while the server runs.</li>
        <li><b>Game data:</b> games played, wins, damage dealt and damage blocked, recorded per game mode and class; your saved class; the opening-seat record for each account pairing you played; and admin status where applicable.</li>
        <li><b>Ranked and season data:</b> your rating and peak rating, wins, losses and games per season, each rating change with the match it came from, season badges (exact placement or percentile) and the seasons they belong to.</li>
        <li><b>Custom deck data:</b> the decks you save (name, class, card list and power), whether each deck is public or private, and which deck you have selected as active.</li>
        <li><b>Daily challenge data:</b> one row per attempt with its score, win or loss, rounds, damage, remaining HP and time. The daily board shows your best attempt of the day.</li>
        <li><b>Match history and replay ownership:</b> the mapping from your account to the matches you played and your seat in them, which builds your match history. The replay log itself is anonymous and described below.</li>
        <li><b>Anonymous gameplay analytics:</b> information about each match — game mode, ruleset, app version, start and end time, duration, rounds, how the match ended, the winner's seat, each seat's type (human or bot), class and deck list, cards played, energy spent, damage, wards, status effects, draft offers and picks, a per-match event timeline, and a random match identifier. This data contains no account ID, display name, email address or IP address. It is pseudonymous match data: it can be linked to you only through the separate replay-ownership and rating mappings, which are removed when you delete your account, and the match logs themselves stay anonymous.</li>
        <li><b>Profile picture:</b> the image you upload, stored as a compressed WebP file.</li>
        <li><b>Survey data:</b> optional 0–10 ratings and freehand answers you choose to submit.</li>
        <li><b>Card idea data:</b> optional name, type, cost and description, the required functionality text and an optional drawn icon you submit, plus the up/down votes you cast on ideas. Submitted ideas and icons are shown publicly in the community gallery, but your account name is not shown with them.</li>
        <li><b>Bug report data:</b> the description text you submit when reporting a bug, its status and timestamps. Bug reports are visible to admins and are not shown publicly.</li>
        <li><b>Technical data:</b> standard server logs needed to operate and secure the service. Cardlash keeps no access logs of its own; standard logs, if any, are the hosting provider's.</li>
      </ul>
      <p>
        Your display name, avatar, favourite class, rating, badges, public decks and match history are
        shown on your profile page, which anyone can view, including guests, and other players can find
        you by searching your name. Your email address is never shown there. It is used to sign in and
        identify your account, and admins can see it to manage accounts and bug reports. We do not send
        verification, notification or marketing emails.
      </p>

      <h3>3. Why we use it and legal bases</h3>
      <ul>
        <li><b>Providing the game and account</b> (contract): sign-in, matchmaking, duels, ranked play with seasons and badges, custom decks, daily challenges, match clocks, stats, leaderboards, public profiles, match history, replays and profile pictures.</li>
        <li><b>Security and abuse prevention</b> (legitimate interests): rate limiting, session management, preventing cheating and attacks.</li>
        <li><b>Improving the game</b> (legitimate interests): understanding which parts are fun, which cards and drafts are over- or under-picked, and how matches play out, using anonymous gameplay analytics, survey feedback and playtest data.</li>
        <li><b>Survey responses</b> (consent): submitting the survey is optional and you can withdraw consent at any time by deleting your survey response in the Settings tab.</li>
        <li><b>Community card ideas</b> (legitimate interests): running the idea gallery, counting votes and deciding which ideas to add to the game. Submitting an idea or voting is optional.</li>
        <li><b>Bug reports</b> (legitimate interests): diagnosing and fixing problems reported by players. Submitting a bug report is optional.</li>
        <li><b>Legal obligations</b> (legal obligation): where we must keep or disclose data by law.</li>
      </ul>

      <h3>4. Cookies and local storage</h3>
      <p>
        We use a strictly necessary session cookie to keep you signed in, plus a small amount of browser storage for
        your colour theme, last selected class, match log preference and cookie choice. We do not use analytics,
        advertising or third-party tracking cookies. See the Cookie Policy for details.
      </p>

      <h3>5. Sharing</h3>
      <p>
        We share data with the hosting and infrastructure providers needed to run the game (for example, the server and
        reverse proxy). We do not sell your personal data. We may disclose data if required by law or to protect the
        service. Profile pages are public, and a replay share link can be opened by anyone who has it; the link
        contains a random match identifier, not your account details.
      </p>

      <h3>6. Retention</h3>
      <p>
        Account data, stats, ratings and season records, badges, decks, daily scores, profile pictures, survey
        responses, card ideas, votes, bug reports and replay ownership records are kept until you delete your account.
        Session records expire after 7 days, verification records expire with their one-time links, and stale entries
        are pruned continuously while the server runs (at startup and every hour): rate-limit rows older than 24 hours,
        expired sessions and expired verification records. Live match records (board, hands, seats, clocks and the
        action trail) are kept only while a match is active or waiting and are deleted when it ends. When you delete
        your account, we remove your account, sign-in credentials, sessions, stats per mode and class, per-class stats,
        saved class, opening-seat history, admin flag, ratings and rating history, season badges, saved decks and active
        deck, daily scores, replay ownership records, profile picture, survey response, card ideas, votes and bug
        reports from the live database.
      </p>
      <p>
        No database backups are kept: the SQLite database lives in the configured data directory (a single Docker
        volume in the standard deployment), so deleted rows are not retained in a backup copy. Anonymous analytics and
        replay logs are kept indefinitely, and their retention is reviewed at least once a year; logs no longer needed
        for balance or design are deleted.
      </p>
      <p>
        Anonymous gameplay analytics are kept indefinitely so balance and design decisions stay reproducible over time.
        They are pseudonymous match logs with no account ID inside: the only links to an account are the separate
        ownership and rating mappings, and those are deleted with your account. The logs themselves stay anonymous.
      </p>
      <p>
        Replays are anonymous gameplay logs: seed, action timeline, mode, version, timestamps, seat classes and bot
        flags, with no account ID, display name, email address or IP address inside. They are kept indefinitely so
        matches stay reproducible. Ownership is a separate mapping from an account to a match and seat; deleting your
        account removes that mapping together with your match history, but not the anonymous replay log. Share links
        can be opened by anyone who has the link.
      </p>

      <h3>7. Your rights</h3>
      <p>Under the GDPR you have the right to:</p>
      <ul>
        <li>access your personal data and receive a copy;</li>
        <li>correct inaccurate data;</li>
        <li>delete your data (right to erasure);</li>
        <li>receive your data in a portable format;</li>
        <li>restrict or object to processing;</li>
        <li>withdraw consent at any time;</li>
        <li>complain to your local data protection supervisory authority.</li>
      </ul>
      <p>
        Anonymous gameplay analytics and replay logs are pseudonymous match logs: they are linked to you only through
        the separate ownership and rating mappings, which are removed when you delete your account. The logs themselves
        stay anonymous, so they are not included in your data export and are not erased when you delete your account.
        Your account-based game data (games played, wins, damage dealt and blocked per mode and class), per-class stats,
        saved class, ratings, rating history, season badges, saved decks and active deck, daily scores and your
        opening-seat history per pairing are included in the export and deleted with your account, together with your
        admin flag. The export also includes your session records (creation and expiry times, IP address and browser
        user agent, never the session token) and your match history (opponent, result and rating change for each match
        you own); sessions are deleted with your account.
      </p>
      <p>
        You can exercise access, portability and erasure directly in the Settings tab with “Download my data” and
        “Delete account”, and withdraw survey consent by deleting your survey response there.
        {config.contactEmail && (
          <>
            , or contact us at <a href={`mailto:${config.contactEmail}`}>{config.contactEmail}</a>
          </>
        )}
        .
      </p>

      <h3>8. Security</h3>
      <p>
        Passwords are hashed, session cookies are httpOnly and SameSite-protected, and access to the database is
        restricted to the service. No method of transmission or storage is completely secure, but we take reasonable
        steps to protect your data.
      </p>

      <h3>9. International transfers</h3>
      <p>
        Our hosting provider may process data outside the European Economic Area. Where required, we rely on appropriate
        safeguards such as standard contractual clauses.
      </p>

      <h3>10. Children</h3>
      <p>
        You must be at least 16 years old, or the age of digital consent in your country, to create an account. If you
        are younger than that, you may only use the service with permission from a parent or legal guardian. The
        service is not intended for children under the digital-consent age. Contact us if you believe a child has
        created an account.
      </p>

      <h3>11. Changes</h3>
      <p>We may update this policy. The “last updated” date shows when it changed.</p>

      <h3>12. Contact</h3>
      <ContactLine config={config} />
    </>
  );
}

function Cookies({ config }: { config: LegalConfig }) {
  const entity = entityName(config);
  return (
    <>
      <h3>1. What we use</h3>
      <p>
        {entity} uses only the cookies and browser storage needed to run the game. We do not use analytics,
        advertising or third-party tracking cookies.
      </p>
      <p>
        Gameplay statistics, competitive ladder records (ratings, seasons and badges), custom decks, daily scores and
        replay logs are stored on the server. They use no cookies, browser storage, pixels or
        third-party scripts. Match statistics and replay logs are pseudonymous: they contain no account identifier or
        IP address, and the only links to an account are the separate ownership and rating mappings, which are deleted
        with the account. The logs themselves stay anonymous.
      </p>

      <h3>2. Essential cookies</h3>
      <ul>
        <li>
          <b>better-auth.session_token</b> (or <b>__Secure-better-auth.session_token</b> over HTTPS): keeps you signed
          in. HttpOnly, SameSite=Lax, Secure over HTTPS, lasts 7 days from the last refresh (refreshed at most once a
          day while in use). Strictly necessary.
        </li>
      </ul>

      <h3>3. Browser storage</h3>
      <ul>
        <li><b>localStorage “cardlash.theme”</b>: your chosen colour theme.</li>
        <li><b>localStorage “cardlash.class”</b>: your last selected class; it is also saved to your account when you are signed in.</li>
        <li><b>localStorage “cardlash.cookieConsent”</b>: remembers that you acknowledged this notice.</li>
        <li><b>sessionStorage “cardlash.logHidden”</b>: whether the match log is collapsed; cleared when the tab closes.</li>
      </ul>

      <h3>4. Consent</h3>
      <p>
        The session cookie is strictly necessary to provide the service, so it does not require consent. The cookie
        banner is a notice; clicking “Accept” records your acknowledgement. You can reopen it with “Cookie settings” in
        the lobby footer.
      </p>

      <h3>5. Managing cookies</h3>
      <p>
        You can delete or block cookies and site data in your browser settings. Blocking the session cookie will prevent
        you from signing in, and clearing storage may sign you out or reset your saved theme, class and log preferences.
      </p>

      <h3>6. Contact</h3>
      <ContactLine config={config} />
    </>
  );
}

export function LegalPage({
  page,
  onClose,
  config,
}: {
  page: LegalPageId;
  onClose: () => void;
  config: LegalConfig;
}) {
  return (
    <div className="legal-overlay" role="dialog" aria-modal="true" aria-labelledby="legal-title">
      <div className="legal-card">
        <div className="legal-head">
          <h2 id="legal-title">{TITLES[page]}</h2>
          <button className="ghost-btn ghost-btn--sm" type="button" onClick={onClose}>
            Close
          </button>
        </div>
        <div className="legal-body">
          {page === 'terms' && <Terms config={config} />}
          {page === 'privacy' && <Privacy config={config} />}
          {page === 'cookies' && <Cookies config={config} />}
        </div>
        {config.lastUpdated && <div className="legal-foot">Last updated: {config.lastUpdated}</div>}
      </div>
    </div>
  );
}
