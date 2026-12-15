import { type PointerEvent as ReactPointerEvent, useRef, useState } from 'react';
import { absAudio } from '../audio/absAudio';
import { getProjectById } from '../data/portfolioData';
import { useSceneStore } from '../store/useSceneStore';
import { ManualFigureGraphic, ManualPartIcon } from './ManualSchematics';

interface DragTurnState {
  dir: 'next' | 'prev';
  progress: number; // 0..1
  blocked: boolean;
}

export function ManualOverlay() {
  const activeScreen = useSceneStore((s) => s.activeScreen);
  const activeProjectId = useSceneStore((s) => s.activeProjectId);
  const activeStepIndex = useSceneStore((s) => s.activeStepIndex);
  const pageTurnDirection = useSceneStore((s) => s.pageTurnDirection);
  const pageTurnNonce = useSceneStore((s) => s.pageTurnNonce);
  const setStepIndex = useSceneStore((s) => s.setStepIndex);
  const stepManual = useSceneStore((s) => s.stepManual);

  const pageRef = useRef<HTMLElement>(null);
  const pointerMeta = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    lastX: number;
    lastTime: number;
    vx: number;
    locked: boolean;
  } | null>(null);

  const [dragState, setDragState] = useState<DragTurnState | null>(null);

  if (activeScreen !== 'case-study') return null;

  const project = getProjectById(activeProjectId);
  const stepCount = project.steps.length;
  const step = project.steps[activeStepIndex] ?? project.steps[0];
  const canGoNext = activeStepIndex < stepCount - 1;
  const canGoPrev = activeStepIndex > 0;

  const handlePointerDown = (e: ReactPointerEvent<HTMLElement>) => {
    if (e.button !== 0) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest('button, a, input, textarea')) return;

    const now = performance.now();
    pointerMeta.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastTime: now,
      vx: 0,
      locked: false,
    };
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLElement>) => {
    const meta = pointerMeta.current;
    if (!meta || meta.pointerId !== e.pointerId) return;

    const dx = e.clientX - meta.startX;
    const dy = e.clientY - meta.startY;

    if (!meta.locked) {
      // Wait for intentional horizontal drag so vertical scrolling stays smooth
      if (Math.abs(dx) < 10) return;
      if (Math.abs(dy) > Math.abs(dx) * 0.9) {
        pointerMeta.current = null;
        return;
      }
      meta.locked = true;
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if capture is unavailable
      }
    }

    const now = performance.now();
    const dt = Math.max(1, now - meta.lastTime);
    meta.vx = (e.clientX - meta.lastX) / dt;
    meta.lastX = e.clientX;
    meta.lastTime = now;

    const pageWidth = Math.max(
      260,
      pageRef.current?.getBoundingClientRect().width ?? window.innerWidth * 0.45,
    );
    const dir: 'next' | 'prev' = dx < 0 ? 'next' : 'prev';
    const blocked = (dir === 'next' && !canGoNext) || (dir === 'prev' && !canGoPrev);
    const rawProgress = Math.min(1, Math.abs(dx) / (pageWidth * 0.62));
    const progress = blocked ? rawProgress * 0.14 : rawProgress;

    setDragState({ dir, progress, blocked });
  };

  const finishDrag = (e: ReactPointerEvent<HTMLElement>) => {
    const meta = pointerMeta.current;
    if (!meta || meta.pointerId !== e.pointerId) return;

    if (meta.locked) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore if not captured
      }

      if (dragState && !dragState.blocked) {
        const isFastFlick =
          dragState.dir === 'next' ? meta.vx < -0.42 : meta.vx > 0.42;
        const shouldCommit =
          dragState.progress >= 0.26 ||
          (isFastFlick && dragState.progress >= 0.08);

        if (shouldCommit) {
          absAudio.playPageTurn(dragState.dir);
          stepManual(dragState.dir === 'next' ? 1 : -1);
        }
      }
    }

    pointerMeta.current = null;
    setDragState(null);
  };

  // Compute interactive 3D fold angle while dragging across the center spine
  const dragAngle = dragState
    ? dragState.dir === 'next'
      ? -dragState.progress * 105
      : -(1 - dragState.progress) * 105
    : 0;
  const dragShadowOpacity = dragState
    ? Math.sin(dragState.progress * Math.PI) * 0.34 + 0.08
    : 0;

  return (
    <div
      className="manual-overlay"
      aria-label={`${project.title} Instruction Manual`}
    >
      {/* Subtle Open-Booklet Center Crease (Desktop Only) */}
      <div className="manual-crease" aria-hidden="true" />

      {/* Interactive Live-Dragged Paper Leaf */}
      {dragState && (
        <div
          className="manual-turn-leaf dragging"
          style={{
            transform: `rotateY(${dragAngle.toFixed(2)}deg)`,
            opacity: dragState.blocked ? 0.55 : 0.94,
          }}
          aria-hidden="true"
        >
          <div
            className="manual-turn-leaf-shadow"
            style={{ opacity: dragShadowOpacity }}
          />
        </div>
      )}

      {/* Non-blocking Follow-Through Leaf on Click / Keyboard / Commit */}
      {!dragState && pageTurnNonce > 0 && (
        <div
          key={`leaf-${pageTurnNonce}`}
          className={`manual-turn-leaf ${pageTurnDirection === 'next' ? 'flip-next' : 'flip-prev'}`}
          aria-hidden="true"
        >
          <div className="manual-turn-leaf-shadow" />
        </div>
      )}

      {/* Right Manual Page Content Printed Directly on #CFE0EE Paper (Draggable!) */}
      <section
        ref={pageRef}
        key={`${activeProjectId}-${pageTurnNonce}`}
        className={`manual-page-right ${dragState ? 'is-dragging' : ''} ${pageTurnNonce === 0 ? 'manual-unfold' : `manual-reveal-${pageTurnDirection}`}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
      >
        <div className="manual-step-header">
          <div className="manual-step-title-col">
            <span className="manual-step-number">{step.stepNumber}</span>
            <h2 className="manual-step-heading">{step.title}</h2>
          </div>

          {/* Authentic Flat White LEGO Parts Callout Box */}
          <div className="manual-parts-box" aria-label="Parts and Deliverables">
            {step.parts.map((part, idx) => (
              <div key={`${part.label}-${idx}`} className="manual-part-cell">
                <ManualPartIcon icon={part.icon} />
                <span className="manual-part-qty">
                  <strong>{part.qty}</strong> {part.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Pale Cream Sub-Assembly Inset Frame (#FFF8DC) */}
        <div
          className={`manual-substep-box ${step.figures.length > 1 ? 'two-col' : 'one-col'}`}
        >
          {step.figures.map((fig) => (
            <figure key={fig.stamp} className="manual-figure">
              <span className="manual-figure-stamp">{fig.stamp}</span>
              <ManualFigureGraphic figure={fig} />
              <figcaption className="manual-figure-caption">
                {fig.caption}
              </figcaption>
            </figure>
          ))}
        </div>

        {/* Crisp Editorial Print Copy Directly on Paper */}
        <div className="manual-copy-block">
          <p>{step.copy}</p>
          {project.externalUrl && (
            <a
              href={project.externalUrl}
              target="_blank"
              rel="noreferrer"
              className="manual-ext-link"
            >
              Open full presentation on Behance ↗
            </a>
          )}
        </div>
      </section>

      {/* Raw Printed Page Numbers & Flip Controls Directly on Corners */}
      <div className="manual-corner-left" aria-hidden="true">
        {step.pageLeft}
      </div>

      <nav className="manual-corner-right" aria-label="Manual Steps">
        <span className="manual-drag-hint" aria-hidden="true">
          Drag page
        </span>

        <button
          type="button"
          className="manual-page-btn"
          disabled={!canGoPrev}
          aria-label="Previous step"
          onClick={() => {
            absAudio.playPageTurn('prev');
            stepManual(-1);
          }}
        >
          ‹ Prev
        </button>

        <div className="manual-page-nums">
          {project.steps.map((s, idx) => (
            <button
              key={s.stepNumber}
              type="button"
              className={`manual-num-btn ${idx === activeStepIndex ? 'active' : ''}`}
              aria-current={idx === activeStepIndex ? 'step' : undefined}
              onClick={() => {
                if (idx === activeStepIndex) return;
                absAudio.playPageTurn(idx > activeStepIndex ? 'next' : 'prev');
                setStepIndex(idx);
              }}
            >
              {s.stepNumber}
            </button>
          ))}
        </div>

        <button
          type="button"
          className="manual-page-btn"
          disabled={!canGoNext}
          aria-label="Next step"
          onClick={() => {
            absAudio.playPageTurn('next');
            stepManual(1);
          }}
        >
          Next ›
        </button>

        <span className="manual-page-total">{step.pageRight}</span>
      </nav>
    </div>
  );
}
