import { macChip, macDownloads } from './components/mac-download.mjs';
// Con landing — Tasklayer-inspired composition with OS-detecting install card, pilot center, providers strip.

const REPO = 'nowledge-co/con-terminal';
const LAB_PROJECTS = [
  { name: 'Nowledge Mem', url: 'https://mem.nowledge.co/', icon: 'nowledge-mem.webp',
    detail: 'Shared memory for Claude Code, Codex and other AI tools.' },
  { name: 'Ducter', url: 'https://ducter.ai/', icon: 'ducter.webp',
    detail: 'An open-source personal AI agent and workspace for builders.' },
  { name: 'HawDB', url: 'https://hawdb.ai/', icon: 'hawdb.svg',
    detail: 'An open-source context layer database for AI agents and robots.' },
];
const PROVIDER_ICON_BASE = '/assets/provider-icons';
const INSTALL_CMDS = {
  macOS:   'curl -fsSL https://nowled.ge/con-sh | sh',
  Windows: 'irm https://nowled.ge/con-ps1 | iex',
  Linux:   'curl -fsSL https://nowled.ge/con-sh | sh',
};
const OS_STATUS = {
  macOS:   { prompt: '$',   note: 'Apple Silicon and Intel' },
  Windows: { prompt: 'PS>', note: 'Early access' },
  Linux:   { prompt: '$',   note: 'Early access, x86_64' },
};
const WINDOWS_SVG = `data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%23f7f1ea"><path d="M0 3.449L9.75 2.1v9.451H0m10.949-9.602L24 0v11.4H10.949M0 12.6h9.75v9.451L0 20.699M10.949 12.6H24V24l-12.9-1.801"/></svg>'.replace(/%23/g,'#'))}`;
const OS_ICONS = {
  macOS:   '/assets/os-icons/apple.svg',
  Windows: WINDOWS_SVG,
  Linux:   '/assets/os-icons/linux.svg',
};

function formatStars(count) {
  if (typeof count !== 'number') return null;
  return count >= 1000
    ? (count / 1000).toFixed(1).replace(/\.0$/, '') + 'k'
    : String(count);
}

function isAgentContributor(login) {
  const name = String(login || '').toLowerCase().replace(/\[bot\]$/, '');
  return name === 'claude'
    || name.startsWith('claude-')
    || name.startsWith('cursor')
    || name.includes('codex');
}

function detectOS() {
  if (typeof navigator === 'undefined') return 'macOS';
  if (/android/i.test(navigator.userAgent)) return 'Android';
  if (/iPhone|iPad|iPod/i.test(navigator.userAgent)
    || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) return 'iOS';
  const p = (navigator.userAgentData?.platform || navigator.platform || navigator.userAgent || '').toLowerCase();
  if (p.includes('mac')) return 'macOS';
  if (p.includes('win')) return 'Windows';
  if (p.includes('linux') || p.includes('x11')) return 'Linux';
  return 'macOS';
}

const Page = ({ tweaks }) => {
  const headline = tweaks.headline;
  const [h1, h2Pre, h2Italic, h2Post] = headline.split('||');
  const [detected] = React.useState(() => detectOS());
  const [osTab, setOsTab] = React.useState(detected);
  const [repoMeta, setRepoMeta] = React.useState({ stars: null, version: null });
  const [contributors, setContributors] = React.useState([]);
  const versionLabel = repoMeta.version || 'v1.0.0';

  React.useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [repoRes, relRes] = await Promise.allSettled([
          fetch(`https://api.github.com/repos/${REPO}`),
          fetch(`https://api.github.com/repos/${REPO}/releases/latest`),
        ]);
        const next = {};
        if (repoRes.status === 'fulfilled' && repoRes.value.ok) {
          const d = await repoRes.value.json();
          const stars = formatStars(d.stargazers_count);
          if (stars) next.stars = stars;
        }
        if (relRes.status === 'fulfilled' && relRes.value.ok) {
          const d = await relRes.value.json();
          next.mac = macDownloads(d);
          if (d.tag_name) next.version = d.tag_name.startsWith('v') ? d.tag_name : `v${d.tag_name}`;
        }
        if (!cancelled && (next.stars || next.version)) {
          setRepoMeta((current) => ({ ...current, ...next }));
        }
      } catch (e) { /* keep fallback */ }
    })();
    return () => { cancelled = true; };
  }, []);

  React.useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch('/assets/contributors.json');
        if (!res.ok) return;
        const data = await res.json();
        if (!Array.isArray(data) || cancelled) return;
        setContributors(data.filter(person => person?.login && !isAgentContributor(person.login)));
      } catch (e) { /* the section stays hidden */ }
    })();
    return () => { cancelled = true; };
  }, []);

  return (
    <div className="world">
      <div className="sky" style={{ backgroundImage: `url(${tweaks.bgImage})` }}>

      {/* NAV */}
      <header className="nav">
        <div className="brand">
          <img src="/assets/icon_con_192.png?v=20261012" alt="con" className="brand-icon" width="24" height="24" />
          <span className="brand-name">con</span>
          <a href="/news/1-0/" title="Read the con 1.0 announcement" className="brand-version" data-live={repoMeta.version ? 'true' : 'false'}>{versionLabel}</a>
        </div>
        <nav className="nav-links" aria-label="Main">
          <a className="nav-link-btn" href="/docs/">Docs</a>
          <a className="nav-link-btn" href="/changelog/">Changelog</a>
          <a className="nav-link-btn" href="#contributors">Contributors</a>
        </nav>
        <a className="gh-pill" aria-label="con on GitHub" href={`https://github.com/${REPO}`} target="_blank" rel="noreferrer">
          <GitHubGlyph />
          <span className="gh-label">GitHub</span>
          {repoMeta.stars ? (
            <>
              <span className="gh-sep" />
              <span className="gh-star" data-live="true"><StarGlyph /> {repoMeta.stars}</span>
            </>
          ) : null}
        </a>
      </header>

      {/* HERO: copy (left) + install card (right), pilot centered below, providers at foot */}
      <section className="hero" data-screen-label="01 Hero">
        <div className="hero-top">
          <div className="hero-copy">
            <h1 className="headline">
              <span>{h1}</span>
              <span>{h2Pre}<em>{h2Italic}</em>{h2Post}</span>
            </h1>
            <p className="subhead">
              Run your shell and coding agents side by side.
            </p>
          </div>

          <InstallCard mac={repoMeta.mac} osTab={osTab} setOsTab={setOsTab} />
        </div>

        {/* vertical breathing room — the raccoon lives in the background image */}
        <div className="hero-spacer" aria-hidden="true" />

        <div className="providers-strip" id="providers">
          <span className="providers-label">Works with</span>
          <div className="providers-row">
            <Provider id="claude-color"  label="Anthropic" />
            <Provider id="openai"        label="OpenAI" />
            <Provider id="gemini-color"  label="Gemini" />
            <Provider id="deepseek-color" label="DeepSeek" />
            <Provider id="xai"           label="xAI" />
            <Provider id="githubcopilot" label="GitHub Copilot" />
            <Provider id="ollama"        label="Ollama" />
            <Provider id="openrouter"    label="OpenRouter" />
            <Provider id="kimi-color"    label="Moonshot" />
            <Provider id="minimax-color" label="MiniMax" />
            <Provider id="zhipu-color"   label="Z.ai" />
          </div>
        </div>
      </section>
      </div>{/* /sky */}

      {/* TERMINAL DEMO */}
      <div className="ground">
      <section className="demo" id="terminal" data-screen-label="02 Terminal">
        <div className="section-eyebrow">The terminal</div>
        <h2 className="section-title">
          <span>One workspace,</span>
          <em>from desk to phone.</em>
        </h2>
        <p className="section-sub">Switch panes, then open the phone preview to follow the same session.</p>
        <TerminalDemo tweaks={tweaks} />
      </section>

      <section className="ecosystem" id="mandara" aria-labelledby="ecosystem-title">
        <div className="meeting" aria-hidden="true">
          <img src="/assets/icon_con_192.png" alt="" loading="lazy" />
          <span>×</span>
          <img src="/assets/mandara.png" alt="" loading="lazy" />
        </div>
        <div className="ecosystem-copy">
          <div className="section-eyebrow">Ecosystem</div>
          <h2 id="ecosystem-title">con on <em>Mandara</em></h2>
          <p>Install con from Mandara Studio and let your terminal follow your desktop colors.</p>
          <div className="ecosystem-links">
            <a href="/news/mandara/">Read the announcement <span aria-hidden="true">→</span></a>
            <a href="https://mandara.sh/">Meet Mandara <span aria-hidden="true">↗</span></a>
          </div>
        </div>
      </section>

      {contributors.length > 0 && (
        <section className="contributors" id="contributors" aria-label="Contributors">
          <div className="section-eyebrow">Contributors</div>
          <h2 className="section-title contributors-title">
            <span>The people</span>
            <em>who built it.</em>
          </h2>
          <ul className="contrib-faces">
            {contributors.map(person => (
              <li key={person.id || person.login}>
                <a
                  className="contrib-face"
                  href={person.url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`${person.login} on GitHub`}
                >
                  {person.avatar ? <img src={person.avatar} alt="" width="48" height="48" decoding="async" onError={(event) => event.currentTarget.remove()} /> : null}
                  <b className="contrib-fallback" aria-hidden="true">{person.login.slice(0, 1).toUpperCase()}</b>
                  <span>{person.login}</span>
                </a>
              </li>
            ))}
          </ul>
          <a className="contrib-more" href={`https://github.com/${REPO}/blob/main/HACKING.md`} target="_blank" rel="noreferrer">
            How to contribute
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 256 256" fill="currentColor"><path d="M205.66,117.66a8,8,0,0,1-11.32,0L136,59.31V216a8,8,0,0,1-16,0V59.31L61.66,117.66a8,8,0,0,1-11.32-11.32l72-72a8,8,0,0,1,11.32,0l72,72A8,8,0,0,1,205.66,117.66Z"/></svg>
          </a>
        </section>
      )}

      <footer className="site-foot" id="footer">
        <div className="foot-inner">
          <div className="foot-brand">
            <div className="foot-brand-row">
              <img src="/assets/icon_con_192.png?v=20261012" alt="" className="foot-icon" width="24" height="24" />
              <span className="foot-name">con</span>
              <span className="foot-version" data-live={repoMeta.version ? 'true' : 'false'}>{versionLabel}</span>
            </div>
            <p className="foot-tag">A fast, humane terminal for the agent era.</p>
            <div className="foot-badges">
              <span className="foot-badge">MIT</span>
              <span className="foot-badge">Rust</span>
              <span className="foot-badge">libGhostty Powered</span>
            </div>
          </div>

          <div className="foot-cols">
            <div className="foot-col">
              <div className="foot-col-label">Product</div>
              <a href={`https://github.com/${REPO}/releases/latest`} target="_blank" rel="noreferrer">Download</a>
              <a href="/docs/mobile-access/">Mobile access</a>
              <a href="/docs/">Docs</a>
              <a href="/news/1-0/">Introducing con 1.0</a>
              <a href="/news/mandara/">con on Mandara</a>
              <a href="/changelog/">Changelog</a>
              <a href={`https://github.com/${REPO}/issues/665`} target="_blank" rel="noreferrer">Roadmap</a>
            </div>
            <div className="foot-col">
              <div className="foot-col-label">Source</div>
              <a href={`https://github.com/${REPO}`} target="_blank" rel="noreferrer">GitHub</a>
              <a href="#contributors">Contributors</a>
              <a href={`https://github.com/${REPO}/issues/new/choose`} target="_blank" rel="noreferrer">Report a bug</a>
              <a href={`https://github.com/${REPO}/blob/main/HACKING.md`} target="_blank" rel="noreferrer">Contribute</a>
              <a href={`https://github.com/${REPO}/blob/main/LICENSE`} target="_blank" rel="noreferrer">License</a>
            </div>
            <div className="foot-col">
              <div className="foot-col-label">Company</div>
              <a href="https://nowledge-labs.ai" target="_blank" rel="noreferrer">Nowledge Labs</a>
              <a href="https://nowledge-labs.ai/blog" target="_blank" rel="noreferrer">Blog</a>
              <a href="https://x.com/nowledgelabs" target="_blank" rel="noreferrer">X / Twitter</a>
            </div>
          </div>
        </div>
        <nav id="projects" className="lab-projects" aria-labelledby="lab-projects-title">
          <h2 id="lab-projects-title" className="foot-col-label">More from Nowledge Labs</h2>
          {LAB_PROJECTS.map(({ name, url, icon, detail }) => (
            <a key={name} href={url} target="_blank" rel="noopener noreferrer">
              <img src={`/assets/${icon}`} alt="" width="40" height="40" loading="lazy" />
              <span>
                <strong>{name}
                  <svg aria-hidden="true" width="13" height="13" viewBox="0 0 16 16" fill="none">
                    <path d="M4 12 12 4M4.75 4H12v7.25" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </strong>
                {detail}
              </span>
            </a>
          ))}
        </nav>
        <div className="foot-legal">
          <a className="foot-maker" href="https://nowledge-labs.ai" target="_blank" rel="noreferrer">
            <img src="/assets/nowledge-labs-icon.png" alt="" className="foot-maker-icon" />
            <span className="foot-maker-copy">
              <span className="foot-maker-name">Nowledge Labs</span>
              <span className="foot-maker-slogan">we build the knowledge layer.</span>
            </span>
          </a>
          <span>© 2026</span>
          <span>Built in the open</span>
        </div>
      </footer>
      </div>{/* /ground */}
    </div>
  );
};

// ---------- Install card ----------
const InstallCard = ({ mac, osTab, setOsTab }) => {
  const [detectedChip, setDetectedChip] = React.useState(null);
  const [choice, setChoice] = React.useState(null);
  const chip = choice || detectedChip || 'arm64';
  const direct = osTab === 'macOS' && mac;
  React.useEffect(() => {
    if (direct) macChip(navigator.userAgentData).then(setDetectedChip);
  }, [direct]);
  const [feedback, setFeedback] = React.useState('');
  const copyAttempt = React.useRef(0);
  React.useEffect(() => {
    if (!feedback) return;
    const timer = setTimeout(() => setFeedback(''), 2200);
    return () => clearTimeout(timer);
  }, [feedback]);
  const selectOS = os => {
    copyAttempt.current++;
    setFeedback('');
    setOsTab(os);
  };
  if (osTab === 'Android' || osTab === 'iOS') {
    const android = osTab === 'Android';
    return (
      <div className="install-card">
        <div className="install-card-head">
          <span className="label">Mobile access</span>
          <span className="install-head-right">{android ? 'Android 9+' : 'iPhone & iPad'}</span>
        </div>
        <p className="install-mobile-copy">{android
          ? 'Open the phone icon in con on your computer. Scan the pairing code in the app or with your camera.'
          : 'Choose the phone icon in con on your computer. Scan the pairing code with Camera to open your session in Safari.'}</p>
        <div className="install-cta-row">
          {android ? <>
            <a className="cta-primary" href="/download/android">Download Android APK</a>
            <a className="cta-secondary" href="/docs/mobile-access/">Pair a device</a>
          </> : <>
            <a className="cta-primary" href="/docs/mobile-access/">Safari pairing guide</a>
            <a className="cta-secondary" href="https://testflight.apple.com/join/am1WZ2dx" aria-describedby="ios-beta-availability">TestFlight beta</a>
          </>}
        </div>
        {!android && <p id="ios-beta-availability" className="install-beta-note">Safari works even when TestFlight is full.</p>}
      </div>
    );
  }
  const cmd = INSTALL_CMDS[osTab];
  const status = OS_STATUS[osTab];
  const copy = async () => {
    const attempt = ++copyAttempt.current;
    try {
      await navigator.clipboard.writeText(cmd);
      if (attempt === copyAttempt.current) setFeedback('Copied');
    } catch {
      if (attempt === copyAttempt.current) setFeedback('Select the command and copy it manually.');
    }
  };
  return (
    <div className="install-card">
      <div className="install-card-head">
        <span className="label">Install</span>
        {direct ? (
          <label className="install-head-right mac-chip">
            Chip
            <select value={chip} onChange={e => setChoice(e.target.value)} aria-label="Mac chip">
              <option value="arm64">Apple Silicon</option>
              <option value="x86_64">Intel</option>
            </select>
          </label>
        ) : <span className="install-head-right">{status.note}</span>}
      </div>
      <div className="os-tabs" role="tablist" aria-label="Operating system">
        {['macOS', 'Windows', 'Linux'].map((os) => {
          const isActive = osTab === os;
          return (
            <button
              key={os}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`os-tab${isActive ? ' active' : ''}`}
              tabIndex={isActive ? 0 : -1}
              aria-controls="install-command"
              onKeyDown={event => moveSelection(event, '[role="tab"]')}
              onClick={() => selectOS(os)}
            >
              <img src={OS_ICONS[os]} alt="" className="os-icon" />
              <span>{os}</span>
            </button>
          );
        })}
      </div>

      <div id="install-command" className="install-cmd-row" role="tabpanel" aria-label={`${osTab} install command`}>
        <p className="install-cmd">
          <span className="dollar" aria-hidden="true">{status.prompt}</span>
          <code>
            {cmd.includes(' | ') ? cmd.slice(0, cmd.lastIndexOf(' | ')) : cmd}
            {cmd.includes(' | ') ? <><wbr />{cmd.slice(cmd.lastIndexOf(' | '))}</> : null}
          </code>
        </p>
        <button type="button" className="copy-btn" onClick={copy} aria-live="polite">
          <CopyGlyph />
          <span>{feedback === 'Copied' ? feedback : 'Copy'}</span>
        </button>
      </div>
      {feedback && feedback !== 'Copied' && <span role="status" className="install-beta-note">{feedback}</span>}
      <div className="install-cta-row">
        <a className="cta-primary" href={direct ? mac[chip] : `https://github.com/${REPO}/releases/latest`}
          target={direct ? undefined : '_blank'} rel="noreferrer"
          aria-label={direct ? `Download macOS DMG for ${chip === 'arm64' ? 'Apple Silicon' : 'Intel'}` : undefined}>
          <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 3v12m-5-5 5 5 5-5M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>
          </svg>
          {direct ? 'Download DMG' : osTab === 'macOS' ? 'View releases' : `Download for ${osTab}`}
        </a>
        <a className="cta-secondary" href="#terminal">Try the demo <span aria-hidden="true">↓</span></a>
      </div>
      <a className="install-pair" href="/docs/mobile-access/">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
          <rect x="6.5" y="2.5" width="11" height="19" rx="3" />
          <path d="M10.5 18.5h3" />
        </svg>
        <span>
          <strong>Pair a phone or tablet</strong>
          <span>Follow a running session or type from your phone.</span>
        </span>
        <span className="install-pair-arrow" aria-hidden="true">→</span>
      </a>
    </div>
  );
};

// Provider icons are vendored from @lobehub/icons-static-svg@1.90.0.
const Provider = ({ id, label }) => (
  <span className="provider" data-provider={id}>
    <img
      src={`${PROVIDER_ICON_BASE}/${id}.svg`}
      alt=""
      className="provider-logo"
    />
    {label}
  </span>
);

// --- chrome glyphs ---
const GitHubGlyph = () => (
  <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M12 .5C5.73.5.75 5.48.75 11.76c0 4.96 3.22 9.16 7.69 10.65.56.1.76-.24.76-.54 0-.27-.01-1.17-.02-2.12-3.13.68-3.79-1.33-3.79-1.33-.51-1.31-1.25-1.65-1.25-1.65-1.02-.7.08-.69.08-.69 1.13.08 1.72 1.16 1.72 1.16 1 1.72 2.63 1.22 3.27.94.1-.73.39-1.22.71-1.5-2.5-.28-5.13-1.25-5.13-5.56 0-1.23.44-2.24 1.16-3.03-.12-.28-.5-1.43.11-2.98 0 0 .95-.3 3.11 1.16.9-.25 1.87-.37 2.83-.38.96 0 1.93.13 2.83.38 2.16-1.46 3.1-1.16 3.1-1.16.62 1.55.23 2.7.11 2.98.72.79 1.16 1.8 1.16 3.03 0 4.32-2.64 5.28-5.15 5.56.4.35.76 1.03.76 2.08 0 1.5-.01 2.72-.01 3.09 0 .3.2.65.77.54 4.46-1.49 7.68-5.69 7.68-10.65C23.25 5.48 18.27.5 12 .5z"/></svg>
);
const StarGlyph = () => (
  <svg viewBox="0 0 16 16" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M8 1.8l1.95 3.95 4.36.63-3.15 3.07.74 4.33L8 11.75l-3.9 2.05.74-4.33L1.69 6.4l4.36-.63z"/></svg>
);
const AppleGlyph = () => (
  <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor"><path d="M16.37 1.43c0 1.14-.41 2.24-1.23 3.06-.99 1.01-2.21 1.6-3.35 1.5-.15-1.09.41-2.24 1.23-3.14.99-1.08 2.32-1.6 3.35-1.42zM20.5 17.03c-.52 1.21-.77 1.75-1.45 2.83-.94 1.51-2.27 3.39-3.92 3.4-1.47.01-1.85-.95-3.83-.94-1.98.01-2.4.96-3.88.95-1.65-.01-2.91-1.71-3.85-3.22-2.64-4.23-2.92-9.19-1.29-11.83.94-1.57 2.51-2.49 3.96-2.49 1.47 0 2.39.96 3.83.96 1.39 0 2.25-.96 3.93-.96 1.27 0 2.62.69 3.58 1.89-3.15 1.72-2.64 6.22.92 7.41z"/></svg>
);
const WindowsGlyph = () => (
  <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor"><path d="M2 4.57L10 3.43V11.5H2V4.57zm0 7.93h8v7.43l-8-1.14V12.5zm9-9.22L22 1.86V11.5H11V3.28zM11 12.5h11v9.64l-11-1.64V12.5z"/></svg>
);
const LinuxGlyph = () => (
  <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor"><path d="M12 2c-2.5 0-4 2-4 5 0 1.7.5 3 1 4-1 1-2.5 2.5-2.5 4.5 0 .8-.3 1.5-.8 2-.7.7-.7 1.8 0 2.5.5.5 1.2.6 1.8.3.4.7 1.2 1.2 2 1.2h5c.8 0 1.6-.5 2-1.2.6.3 1.3.2 1.8-.3.7-.7.7-1.8 0-2.5-.5-.5-.8-1.2-.8-2 0-2-1.5-3.5-2.5-4.5.5-1 1-2.3 1-4 0-3-1.5-5-4-5zm-1.5 4c.3 0 .5.2.5.5s-.2.5-.5.5-.5-.2-.5-.5.2-.5.5-.5zm3 0c.3 0 .5.2.5.5s-.2.5-.5.5-.5-.2-.5-.5.2-.5.5-.5zm-1.5 3c.8 0 1.5.7 1.5 1.5S12.8 12 12 12s-1.5-.7-1.5-1.5S11.2 9 12 9z"/></svg>
);
const CopyGlyph = () => (
  <svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/></svg>
);

window.Page = Page;
