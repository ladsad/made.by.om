import { type FormEvent, useEffect, useRef, useState } from 'react';
import { absAudio } from '../audio/absAudio';
import {
  CASE_STUDY_TIMELINE,
  DESIGNER_PROFILE,
  HERO_CARDS,
  PLAYTEST_NOTES,
  type ProjectFilter,
  type ScreenId,
} from '../data/portfolioData';
import { SCREEN_ORDER, useSceneStore } from '../store/useSceneStore';

const SCREEN_META: Record<ScreenId, { index: string; label: string }> = {
  hero: { index: '01', label: 'HERO' },
  shelf: { index: '02', label: 'SELECTED WORKS' },
  'case-study': { index: '03', label: 'HEXA-FOUNDRY' },
};

const FILTERS: { key: ProjectFilter; label: string; dot: string }[] = [
  { key: 'all', label: 'ALL', dot: '#1A9948' },
  { key: 'board-games', label: 'BOARD GAMES', dot: '#D92B2B' },
  { key: 'toys', label: 'TOYS', dot: '#1B64D0' },
  { key: 'puzzles', label: 'PUZZLES', dot: '#F2C200' },
];

export function PortfolioHud() {
  const activeScreen = useSceneStore((s) => s.activeScreen);
  const activeFilter = useSceneStore((s) => s.activeFilter);
  const exploded = useSceneStore((s) => s.exploded);
  const activeTimeline = useSceneStore((s) => s.activeTimeline);
  const audioEnabled = useSceneStore((s) => s.audioEnabled);
  const activeModal = useSceneStore((s) => s.activeModal);
  const selectedCardId = useSceneStore((s) => s.selectedCardId);
  const hoveredLabel = useSceneStore((s) => s.hoveredLabel);
  const componentCallout = useSceneStore((s) => s.selectedComponentCallout);

  const setScreen = useSceneStore((s) => s.setScreen);
  const stepScreen = useSceneStore((s) => s.stepScreen);
  const setFilter = useSceneStore((s) => s.setFilter);
  const toggleExploded = useSceneStore((s) => s.toggleExploded);
  const setActiveTimeline = useSceneStore((s) => s.setActiveTimeline);
  const toggleAudio = useSceneStore((s) => s.toggleAudio);
  const openModal = useSceneStore((s) => s.openModal);
  const closeModal = useSceneStore((s) => s.closeModal);
  const triggerDiceSpin = useSceneStore((s) => s.triggerDiceSpin);

  const [contactSent, setContactSent] = useState(false);
  const [contactError, setContactError] = useState('');
  const lastWheelAt = useRef(0);

  // Scroll-wheel + keyboard navigation between the 3 baseplate screens
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      if (useSceneStore.getState().activeModal) return;
      const now = performance.now();
      if (now - lastWheelAt.current < 680) return;
      if (Math.abs(e.deltaY) < 28 && Math.abs(e.deltaX) < 28) return;

      const delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      lastWheelAt.current = now;
      absAudio.playSnap();
      stepScreen(delta > 0 ? 1 : -1);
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

      if (e.key === 'Escape') {
        closeModal();
        return;
      }
      if (useSceneStore.getState().activeModal) return;

      if (e.key === '1') {
        absAudio.playSnap();
        setScreen('hero');
      } else if (e.key === '2') {
        absAudio.playSnap();
        setScreen('shelf');
      } else if (e.key === '3') {
        absAudio.playSnap();
        setScreen('case-study');
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        absAudio.playSnap();
        stepScreen(1);
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        absAudio.playSnap();
        stepScreen(-1);
      }
    };

    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [closeModal, setScreen, stepScreen]);

  const activeTimelineNode =
    CASE_STUDY_TIMELINE.find((t) => t.id === activeTimeline) ??
    CASE_STUDY_TIMELINE[0];

  const selectedCard =
    HERO_CARDS.find((c) => c.id === selectedCardId) ?? HERO_CARDS[0];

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
    setTimeout(() => setContactSent(false), 3600);
  };

  return (
    <div className="hud-layer" aria-label="Portfolio Navigation and Controls">
      {/* Screen-reader semantic H1 */}
      <h1 className="sr-only">
        {DESIGNER_PROFILE.brand} — {DESIGNER_PROFILE.name}: {DESIGNER_PROFILE.headline}
      </h1>

      {/* TOP BAR */}
      <header className="hud-header">
        <div className="hud-brand-group">
          <button
            id="brand-home-btn"
            type="button"
            className="brand-pill"
            onClick={() => {
              absAudio.playSnap();
              setScreen('hero');
            }}
          >
            <span className="brand-made">made</span>
            <span className="brand-dot">.</span>
            <span className="brand-by">by</span>
            <span className="brand-dot">.</span>
            <span className="brand-om">om</span>
          </button>

          <nav className="screen-rail" aria-label="3D Baseplate Screens">
            {SCREEN_ORDER.map((id) => {
              const meta = SCREEN_META[id];
              const isCurrent = activeScreen === id;
              return (
                <button
                  key={id}
                  id={`nav-screen-${id}`}
                  type="button"
                  className={`rail-btn ${isCurrent ? 'active' : ''}`}
                  aria-current={isCurrent ? 'page' : undefined}
                  onClick={() => {
                    absAudio.playSnap();
                    setScreen(id);
                  }}
                >
                  <span className="rail-idx">{meta.index}</span>
                  <span>{meta.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="hud-actions">
          <button
            id="hud-about-btn"
            type="button"
            className="hud-chip"
            onClick={() => {
              absAudio.playClick();
              openModal('about');
            }}
          >
            <span className="dot" style={{ background: '#F2C200' }} />
            ABOUT
          </button>

          <button
            id="hud-audio-toggle"
            type="button"
            className={`hud-chip ${audioEnabled ? 'active' : ''}`}
            aria-pressed={audioEnabled}
            onClick={() => {
              toggleAudio();
              setTimeout(() => absAudio.playClick(1.15), 20);
            }}
          >
            <span>{audioEnabled ? 'SFX: ON' : 'SFX: OFF'}</span>
          </button>

          <button
            id="hud-contact-btn"
            type="button"
            className="hud-cta-orange"
            onClick={() => {
              absAudio.playClick(0.95);
              openModal('contact');
            }}
          >
            CONTACT
          </button>
        </div>
      </header>

      {/* HOVER / COMPONENT INSPECTION TOAST */}
      {(hoveredLabel || (activeScreen === 'case-study' && componentCallout)) && (
        <div className="hud-tooltip" role="status" aria-live="polite">
          <span className="tooltip-stud" />
          <span>{hoveredLabel ?? componentCallout}</span>
        </div>
      )}

      {/* BOTTOM CONTEXTUAL DOCK */}
      <footer className="hud-footer">
        {activeScreen === 'hero' && (
          <div className="dock-bar">
            <div className="dock-caption">
              <strong>{DESIGNER_PROFILE.name}</strong> · {DESIGNER_PROFILE.role}
            </div>
            <div className="dock-controls">
              <span className="dock-hint">Scroll or click bricks to navigate</span>
              <button
                id="hero-explore-btn"
                type="button"
                className="hud-cta-orange"
                onClick={() => {
                  absAudio.playSnap();
                  setScreen('shelf');
                }}
              >
                EXPLORE WORKS →
              </button>
            </div>
          </div>
        )}

        {activeScreen === 'shelf' && (
          <div className="dock-bar">
            <div className="filter-group" role="group" aria-label="Filter projects">
              {FILTERS.map((f) => (
                <button
                  key={f.key}
                  id={`filter-${f.key}`}
                  type="button"
                  className={`hud-chip ${activeFilter === f.key ? 'active' : ''}`}
                  aria-pressed={activeFilter === f.key}
                  onClick={() => {
                    absAudio.playClick(1.05);
                    setFilter(f.key);
                  }}
                >
                  <span className="dot" style={{ background: f.dot }} />
                  {f.label}
                </button>
              ))}
            </div>
            <button
              id="shelf-case-study-btn"
              type="button"
              className="hud-cta-orange"
              onClick={() => {
                absAudio.playSnap();
                setScreen('case-study');
              }}
            >
              VIEW HEXA-FOUNDRY CASE STUDY →
            </button>
          </div>
        )}

        {activeScreen === 'case-study' && (
          <div className="dock-bar dock-case-study">
            <div className="dock-controls">
              <button
                id="cs-back-btn"
                type="button"
                className="hud-chip"
                onClick={() => {
                  absAudio.playSnap();
                  setScreen('shelf');
                }}
              >
                ← WORK
              </button>
              <button
                id="cs-explode-btn"
                type="button"
                className={`hud-chip ${exploded ? 'active' : ''}`}
                aria-pressed={exploded}
                onClick={() => {
                  absAudio.playSnap();
                  toggleExploded();
                }}
              >
                <span
                  className="dot"
                  style={{ background: exploded ? '#1A9948' : '#D92B2B' }}
                />
                {exploded ? 'ASSEMBLE PROTOTYPE' : 'EXPLODE PROTOTYPE'}
              </button>
              <button
                id="cs-roll-dice-btn"
                type="button"
                className="hud-chip"
                onClick={() => {
                  absAudio.playSnap();
                  triggerDiceSpin();
                }}
              >
                ROLL DICE
              </button>
            </div>

            {/* Active 3-Node Timeline Callout */}
            <div className="timeline-hud-card">
              <div className="timeline-tabs">
                {CASE_STUDY_TIMELINE.map((node) => (
                  <button
                    key={node.id}
                    id={`timeline-${node.id}`}
                    type="button"
                    className={`tl-tab ${activeTimeline === node.id ? 'active' : ''}`}
                    onClick={() => {
                      absAudio.playClick(1.1);
                      setActiveTimeline(node.id);
                    }}
                  >
                    <span className="dot" style={{ background: node.color }} />
                    {node.label}
                  </button>
                ))}
              </div>
              <p className="tl-desc">
                <strong>{activeTimelineNode.title}</strong> ({activeTimelineNode.duration}) —{' '}
                {activeTimelineNode.description}
              </p>
            </div>

            <button
              id="cs-playtest-notes-btn"
              type="button"
              className="hud-cta-orange"
              onClick={() => {
                absAudio.playClick(0.95);
                openModal('playtest');
              }}
            >
              PLAYTEST NOTES →
            </button>
          </div>
        )}
      </footer>

      {/* TACTILE ABS MODALS */}
      {activeModal && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={closeModal}
        >
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="modal-close"
              aria-label="Close dialog"
              onClick={() => {
                absAudio.playClick(0.9);
                closeModal();
              }}
            >
              ✕
            </button>

            {activeModal === 'about' && (
              <div className="modal-body">
                <div className="modal-eyebrow">/ ABOUT ME · {DESIGNER_PROFILE.brand}</div>
                <h2>Beyond the Grid</h2>
                <p className="modal-sub">{DESIGNER_PROFILE.role} · {DESIGNER_PROFILE.university}</p>

                <div className="stats-row">
                  {DESIGNER_PROFILE.stats.map((st) => (
                    <div key={st.label} className="stat-brick">
                      <span className="stat-num">{st.number}</span>
                      <span className="stat-lbl">{st.label}</span>
                    </div>
                  ))}
                </div>

                <div className="bio-paragraphs">
                  {DESIGNER_PROFILE.bio.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>

                <div className="modal-footer-row">
                  <span className="avail-badge">{DESIGNER_PROFILE.availability}</span>
                  <button
                    type="button"
                    className="hud-cta-orange"
                    onClick={() => {
                      absAudio.playSnap();
                      closeModal();
                      setScreen('shelf');
                    }}
                  >
                    VIEW SELECTED WORKS →
                  </button>
                </div>
              </div>
            )}

            {activeModal === 'contact' && (
              <div className="modal-body">
                <div className="modal-eyebrow">/ CONTACT · {DESIGNER_PROFILE.brand}</div>
                <h2>Let’s Build Something Tactile</h2>
                <p className="modal-sub">{DESIGNER_PROFILE.availability}</p>

                <form className="contact-form" onSubmit={handleContactSubmit} noValidate>
                  <label className="field">
                    <span>NAME</span>
                    <input name="name" type="text" placeholder="Your name" required />
                  </label>
                  <label className="field">
                    <span>EMAIL</span>
                    <input name="email" type="email" placeholder="you@studio.com" required />
                  </label>
                  <label className="field">
                    <span>MESSAGE</span>
                    <textarea
                      name="message"
                      rows={4}
                      placeholder="Tell me about your game, toy, or collaboration idea..."
                      required
                    />
                  </label>

                  {contactError && <p className="form-err">{contactError}</p>}
                  {contactSent && (
                    <p className="form-ok">
                      Message sent! Om will get back to you soon.
                    </p>
                  )}

                  <button type="submit" className="hud-cta-orange">
                    SEND MESSAGE →
                  </button>
                </form>
              </div>
            )}

            {activeModal === 'playtest' && (
              <div className="modal-body">
                <div className="modal-eyebrow">/ HEXA-FOUNDRY · PLAYTEST LOG</div>
                <h2>24 Live DTU Tabletop Sessions</h2>
                <div className="notes-list">
                  {PLAYTEST_NOTES.map((note) => (
                    <div key={note.session} className="note-item">
                      <h3>{note.session}</h3>
                      <p><strong>Finding:</strong> {note.finding}</p>
                      <p><strong>Iteration:</strong> {note.fix}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeModal === 'card-preview' && (
              <div className="modal-body">
                <div className="modal-eyebrow">
                  / {selectedCard.category.toUpperCase()} · {selectedCard.year}
                </div>
                <h2>{selectedCard.title}</h2>
                <p className="modal-sub">{selectedCard.subtitle}</p>
                <p className="card-desc">{selectedCard.description}</p>
                <div className="modal-footer-row">
                  <button
                    type="button"
                    className="hud-chip"
                    onClick={() => {
                      absAudio.playSnap();
                      closeModal();
                      setScreen('shelf');
                    }}
                  >
                    OPEN PROJECT SHELF
                  </button>
                  <button
                    type="button"
                    className="hud-cta-orange"
                    onClick={() => {
                      absAudio.playSnap();
                      closeModal();
                      setScreen('case-study');
                    }}
                  >
                    OPEN HEXA-FOUNDRY CASE STUDY →
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
