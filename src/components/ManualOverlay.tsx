import { absAudio } from '../audio/absAudio';
import { getProjectById } from '../data/portfolioData';
import { useSceneStore } from '../store/useSceneStore';
import { ManualFigureGraphic, ManualPartIcon } from './ManualSchematics';

export function ManualOverlay() {
  const activeScreen = useSceneStore((s) => s.activeScreen);
  const activeProjectId = useSceneStore((s) => s.activeProjectId);
  const activeStepIndex = useSceneStore((s) => s.activeStepIndex);
  const pageTurnDirection = useSceneStore((s) => s.pageTurnDirection);
  const pageTurnNonce = useSceneStore((s) => s.pageTurnNonce);
  const setStepIndex = useSceneStore((s) => s.setStepIndex);
  const stepManual = useSceneStore((s) => s.stepManual);

  if (activeScreen !== 'case-study') return null;

  const project = getProjectById(activeProjectId);
  const step = project.steps[activeStepIndex] ?? project.steps[0];

  return (
    <div
      className="manual-overlay"
      aria-label={`${project.title} Instruction Manual`}
    >
      {/* Subtle Open-Booklet Center Crease (Desktop Only) */}
      <div className="manual-crease" aria-hidden="true" />

      {/* Spine-Hinged Turning Paper Leaf (Non-blocking, Interruptible) */}
      {pageTurnNonce > 0 && (
        <div
          key={`leaf-${pageTurnNonce}`}
          className={`manual-turn-leaf ${pageTurnDirection === 'next' ? 'flip-next' : 'flip-prev'}`}
          aria-hidden="true"
        >
          <div className="manual-turn-leaf-shadow" />
        </div>
      )}

      {/* Right Manual Page Content Printed Directly on #CFE0EE Paper */}
      <section
        key={`${activeProjectId}-${pageTurnNonce}`}
        className={`manual-page-right ${pageTurnNonce === 0 ? 'manual-unfold' : `manual-reveal-${pageTurnDirection}`}`}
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
        <button
          type="button"
          className="manual-page-btn"
          disabled={activeStepIndex === 0}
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
          disabled={activeStepIndex === project.steps.length - 1}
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
