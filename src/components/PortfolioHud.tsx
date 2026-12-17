import { type FormEvent, useEffect, useRef, useState } from 'react';
import { absAudio } from '../audio/absAudio';
import { DESIGNER_PROFILE, getProjectById } from '../data/portfolioData';
import { useSceneStore } from '../store/useSceneStore';

function TinyBrickMark({ dark = false }: { dark?: boolean }) {
  const stroke = dark ? '#CBD5E1' : '#1C2632';
  return (
    <svg
      width="18"
      height="16"
      viewBox="0 0 18 16"
      fill="none"
      aria-hidden="true"
      className="brand-brick-svg"
    >
      <rect x="3" y="1" width="4" height="3" fill="#D01012" stroke={stroke} strokeWidth="1.2" />
      <rect x="11" y="1" width="4" height="3" fill="#D01012" stroke={stroke} strokeWidth="1.2" />
      <rect x="1" y="4" width="16" height="10" fill="#D01012" stroke={stroke} strokeWidth="1.3" />
    </svg>
  );
}

function SpeakerIcon({ enabled }: { enabled: boolean }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      {enabled ? (
        <>
          <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
          <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
        </>
      ) : (
        <>
          <line x1="22" y1="9" x2="16" y2="15" />
          <line x1="16" y1="9" x2="22" y2="15" />
        </>
      )}
    </svg>
  );
}

export function PortfolioHud() {
  const activeScreen = useSceneStore((s) => s.activeScreen);
  const activeProjectId = useSceneStore((s) => s.activeProjectId);
  const audioEnabled = useSceneStore((s) => s.audioEnabled);
  const activeModal = useSceneStore((s) => s.activeModal);
  const hoveredLabel = useSceneStore((s) => s.hoveredLabel);

  const setScreen = useSceneStore((s) => s.setScreen);
  const stepManual = useSceneStore((s) => s.stepManual);
  const toggleAudio = useSceneStore((s) => s.toggleAudio);
  const openModal = useSceneStore((s) => s.openModal);
  const closeModal = useSceneStore((s) => s.closeModal);

  const [contactSent, setContactSent] = useState(false);
  const [contactError, setContactError] = useState('');
  const [copiedEmail, setCopiedEmail] = useState(false);
  const lastWheelAt = useRef(0);

  // Wheel navigation ONLY between hero <-> shelf (prevents overshoot into case-study)
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      const state = useSceneStore.getState();
      if (state.activeModal) return;
      if (state.activeScreen === 'case-study') return;

      const now = performance.now();
      if (now - lastWheelAt.current < 950) return;
      if (Math.abs(e.deltaY) < 45) return;

      if (e.deltaY > 0 && state.activeScreen === 'hero') {
        lastWheelAt.current = now;
        absAudio.playSnap();
        setScreen('shelf');
      } else if (e.deltaY < 0 && state.activeScreen === 'shelf') {
        lastWheelAt.current = now;
        absAudio.playSnap();
        setScreen('hero');
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      const state = useSceneStore.getState();
      if (e.key === 'Escape') {
        if (state.activeModal) {
          closeModal();
        } else if (state.activeScreen === 'case-study') {
          absAudio.playSnap();
          setScreen('shelf');
        }
        return;
      }
      if (state.activeModal) return;

      if (state.activeScreen === 'case-study') {
        if (e.key === 'ArrowRight') {
          absAudio.playPageTurn('next');
          stepManual(1);
        } else if (e.key === 'ArrowLeft') {
          absAudio.playPageTurn('prev');
          stepManual(-1);
        }
        return;
      }

      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        if (state.activeScreen === 'hero') {
          absAudio.playSnap();
          setScreen('shelf');
        }
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        if (state.activeScreen === 'shelf') {
          absAudio.playSnap();
          setScreen('hero');
        }
      }
    };

    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [closeModal, setScreen, stepManual]);

  const project = getProjectById(activeProjectId);

  const handleCopyEmail = () => {
    void navigator.clipboard?.writeText(DESIGNER_PROFILE.email);
    absAudio.playClick(1.1);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2400);
  };

  const handleContactSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const name = String(formData.get('name') ?? '').trim();
    const email = String(formData.get('email') ?? '').trim();
    const message = String(formData.get('message') ?? '').trim();
    if (!name || !email || !message) {
      setContactError('Please fill in your name, email, and message.');
      return;
    }
    setContactError('');
    absAudio.playSnap();
    setContactSent(true);
    e.currentTarget.reset();
    setTimeout(() => setContactSent(false), 3800);
  };

  return (
    <div className="hud-layer" aria-label="Portfolio Header and Manual Sheets">
      <h1 className="sr-only">
        {DESIGNER_PROFILE.brand} — {DESIGNER_PROFILE.name}: {DESIGNER_PROFILE.role}
      </h1>

      {/* MINIMAL PRINT-MARGIN TOP HEADER */}
      <header className={`manual-topbar ${activeScreen === 'hero' ? 'hero-dark' : ''}`}>
        {activeScreen === 'case-study' ? (
          <>
            <button
              id="back-to-sets-btn"
              type="button"
              className="topbar-link"
              onClick={() => {
                absAudio.playSnap();
                setScreen('shelf');
              }}
            >
              ← All Sets
            </button>

            <div className="topbar-center-title">
              <span className="topbar-set-title">
                {project.setNumber} — {project.title.toUpperCase()}
              </span>
            </div>

            <nav className="topbar-nav" aria-label="Primary Navigation">
              <button
                type="button"
                className="topbar-link muted-brand"
                onClick={() => {
                  absAudio.playSnap();
                  setScreen('hero');
                }}
              >
                made.by.om
              </button>
              <button
                id="hud-about-btn"
                type="button"
                className="topbar-link"
                onClick={() => {
                  absAudio.playClick(1.0);
                  openModal('about');
                }}
              >
                About
              </button>
              <button
                id="hud-contact-btn"
                type="button"
                className="topbar-link"
                onClick={() => {
                  absAudio.playClick(0.95);
                  openModal('contact');
                }}
              >
                Contact
              </button>
              <button
                id="hud-audio-toggle"
                type="button"
                className={`sound-icon-btn ${audioEnabled ? 'on' : ''}`}
                aria-pressed={audioEnabled}
                aria-label={audioEnabled ? 'Mute brick sound effects' : 'Enable brick sound effects'}
                title={audioEnabled ? 'Sound On' : 'Sound Off'}
                onClick={() => {
                  toggleAudio();
                  setTimeout(() => absAudio.playClick(1.15), 20);
                }}
              >
                <SpeakerIcon enabled={audioEnabled} />
              </button>
            </nav>
          </>
        ) : (
          <>
            <div className="topbar-brand-col">
              <button
                id="brand-home-btn"
                type="button"
                className="topbar-brand-btn"
                onClick={() => {
                  absAudio.playSnap();
                  setScreen('hero');
                }}
              >
                <TinyBrickMark dark={activeScreen === 'hero'} />
                <span className="brand-wordmark">made.by.om</span>
              </button>
              <span className="brand-set-stamp">{DESIGNER_PROFILE.setTag}</span>
            </div>

            <nav className="topbar-nav" aria-label="Primary Navigation">
              <button
                id="nav-work-btn"
                type="button"
                className={`topbar-link ${activeScreen === 'shelf' ? 'active' : ''}`}
                onClick={() => {
                  absAudio.playSnap();
                  setScreen('shelf');
                }}
              >
                Work
              </button>
              <button
                id="hud-about-btn"
                type="button"
                className="topbar-link"
                onClick={() => {
                  absAudio.playClick(1.0);
                  openModal('about');
                }}
              >
                About
              </button>
              <button
                id="hud-contact-btn"
                type="button"
                className="topbar-link"
                onClick={() => {
                  absAudio.playClick(0.95);
                  openModal('contact');
                }}
              >
                Contact
              </button>
              <button
                id="hud-audio-toggle"
                type="button"
                className={`sound-icon-btn ${audioEnabled ? 'on' : ''}`}
                aria-pressed={audioEnabled}
                aria-label={audioEnabled ? 'Mute brick sound effects' : 'Enable brick sound effects'}
                title={audioEnabled ? 'Sound On' : 'Sound Off'}
                onClick={() => {
                  toggleAudio();
                  setTimeout(() => absAudio.playClick(1.15), 20);
                }}
              >
                <SpeakerIcon enabled={audioEnabled} />
              </button>
            </nav>
          </>
        )}
      </header>

      {/* SUBTLE PRINTED HOVER CALLOUT (NO BOTTOM BAR, NO DARK GLASS) */}
      {hoveredLabel && !activeModal && (
        <div
          className={`manual-hover-tag ${activeScreen === 'hero' ? 'hero-dark' : ''} ${activeScreen === 'case-study' ? 'left-stage' : ''}`}
          role="status"
          aria-live="polite"
        >
          {hoveredLabel}
        </div>
      )}

      {/* AUTHENTIC FLAT MANUAL SHEETS: ABOUT & CONTACT */}
      {activeModal && (
        <div
          className="manual-sheet-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={closeModal}
        >
          <div className="manual-sheet" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="manual-sheet-close"
              aria-label="Close sheet"
              onClick={() => {
                absAudio.playClick(0.9);
                closeModal();
              }}
            >
              ✕
            </button>

            {activeModal === 'about' && (
              <div className="sheet-body">
                <div className="sheet-header-row">
                  <span className="sheet-step-num">00</span>
                  <div>
                    <p className="sheet-kicker">{DESIGNER_PROFILE.setTag}</p>
                    <h2>Meet the Builder</h2>
                  </div>
                </div>

                {/* Spec Grid Styled Like a LEGO Set Info Table */}
                <div className="set-spec-table">
                  <div className="spec-cell">
                    <span className="spec-lbl">BUILDER</span>
                    <span className="spec-val">{DESIGNER_PROFILE.name}</span>
                  </div>
                  <div className="spec-cell">
                    <span className="spec-lbl">SCHOOL</span>
                    <span className="spec-val">{DESIGNER_PROFILE.school}</span>
                  </div>
                  <div className="spec-cell">
                    <span className="spec-lbl">FOCUS</span>
                    <span className="spec-val">{DESIGNER_PROFILE.disciplines}</span>
                  </div>
                  <div className="spec-cell">
                    <span className="spec-lbl">BASE</span>
                    <span className="spec-val">{DESIGNER_PROFILE.location}</span>
                  </div>
                </div>

                <div className="sheet-about-split">
                  <div className="builder-portrait-box">
                    <span className="manual-figure-stamp">BUILDER</span>
                    <svg viewBox="0 0 120 120" className="builder-placeholder-svg" aria-hidden="true">
                      <rect x="34" y="24" width="52" height="44" fill="#F5CD2F" stroke="#1C2632" strokeWidth="2.2" />
                      <rect x="46" y="14" width="28" height="10" fill="#F5CD2F" stroke="#1C2632" strokeWidth="2" />
                      <circle cx="50" cy="44" r="3" fill="#1C2632" />
                      <circle cx="70" cy="44" r="3" fill="#1C2632" />
                      <path d="M50 55 Q60 63 70 55" fill="none" stroke="#1C2632" strokeWidth="2.2" strokeLinecap="round" />
                      <path d="M26 106 L34 72 H86 L94 106 Z" fill="#D01012" stroke="#1C2632" strokeWidth="2.2" />
                    </svg>
                    <span className="portrait-caption">Workshop photo slot (Placeholder)</span>
                  </div>

                  <div className="sheet-bio">
                    {DESIGNER_PROFILE.bio.map((p, idx) => (
                      <p key={idx}>{p}</p>
                    ))}
                  </div>
                </div>

                <div className="sheet-links-row">
                  <button
                    type="button"
                    className="manual-flat-btn yellow"
                    onClick={handleCopyEmail}
                  >
                    {copiedEmail ? 'Email Copied ✓' : `Copy ${DESIGNER_PROFILE.email}`}
                  </button>
                  <button
                    type="button"
                    className="manual-flat-btn"
                    onClick={() => {
                      absAudio.playSnap();
                      closeModal();
                      setScreen('shelf');
                    }}
                  >
                    Browse 7 Sets →
                  </button>
                </div>

                <div className="sheet-text-links">
                  {DESIGNER_PROFILE.links.map((lnk) => (
                    <a
                      key={lnk.label}
                      href={lnk.href}
                      target={lnk.href.startsWith('http') ? '_blank' : undefined}
                      rel={lnk.href.startsWith('http') ? 'noreferrer' : undefined}
                      className="sheet-ext-link"
                    >
                      {lnk.label} ↗
                    </a>
                  ))}
                </div>
              </div>
            )}

            {activeModal === 'contact' && (
              <div className="sheet-body">
                <div className="sheet-header-row">
                  <span className="sheet-step-num">✉</span>
                  <div>
                    <p className="sheet-kicker">PARTS &amp; COLLABORATION REQUEST</p>
                    <h2>Build Together</h2>
                  </div>
                </div>
                <p className="sheet-sub">{DESIGNER_PROFILE.availability}</p>

                <form className="manual-form" onSubmit={handleContactSubmit} noValidate>
                  <label className="manual-field">
                    <span>YOUR NAME</span>
                    <input name="name" type="text" placeholder="Studio or designer name" required />
                  </label>
                  <label className="manual-field">
                    <span>EMAIL</span>
                    <input name="email" type="email" placeholder="you@studio.com" required />
                  </label>
                  <label className="manual-field">
                    <span>PROJECT BRIEF</span>
                    <textarea
                      name="message"
                      rows={4}
                      placeholder="Toy prototype, tabletop card game, or internship inquiry..."
                      required
                    />
                  </label>

                  {contactError && <p className="manual-form-err">{contactError}</p>}
                  {contactSent && (
                    <p className="manual-form-ok">
                      Request logged. Om will reply soon.
                    </p>
                  )}

                  <div className="sheet-links-row">
                    <button type="submit" className="manual-flat-btn yellow">
                      Send Inquiry →
                    </button>
                    <button
                      type="button"
                      className="manual-flat-btn"
                      onClick={handleCopyEmail}
                    >
                      {copiedEmail ? 'Email Copied ✓' : DESIGNER_PROFILE.email}
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
