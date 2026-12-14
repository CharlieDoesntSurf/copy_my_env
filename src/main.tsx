import { useEffect, useRef, useState, StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowRight, ArrowUpRight, Download, Check, ChevronDown, RotateCcw } from 'lucide-react'
import { BrandIcon, CopyButton, DownloadZip, External, PluginIcons } from './Tools'
import { FileBrowser, PromptLibrary } from './Resources'
import { asset, promptText, repo } from './library'
import { steps } from './steps'
import './style.css'

const storageKey =
  'copy-my-env/checklist/v1:' + location.pathname.replace(/\/(?:index|guide)\.html$/, '/')
function readProgress(): string[] {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? '[]')
    if (Array.isArray(saved)) return steps.map((s) => s.id).filter((id) => saved.includes(id))
  } catch {
    /* Private browsing may restrict storage. */
  }
  return []
}

function Header({ view }: { view: string }) {
  return (
    <header>
      <div className="shell topbar">
        <a className="brand" href="#setup">
          <img src={asset('nixon.webp')} alt="Nixon" width="18" height="46" />
          CharlieDoesntSurf
        </a>
        <nav aria-label="Main">
          {[
            ['setup', 'Setup guide'],
            ['files', 'Starter files'],
            ['prompts', 'Prompts'],
          ].map(([page, label]) => (
            <a key={page} href={'#' + page} aria-current={page === view ? 'page' : undefined}>
              {label}
            </a>
          ))}
        </nav>
        <a className="github-link" href={repo} target="_blank" rel="noopener noreferrer">
          <BrandIcon name="github" />
          GitHub
          <ArrowUpRight size={15} aria-hidden />
        </a>
      </div>
    </header>
  )
}

function Hero() {
  return (
    <section className="hero">
      <div className="intro">
        <h1>
          Copy my env<span aria-hidden>_</span>
        </h1>
        <p>
          Set up Codex on your Mac with the tools, permissions, and prompts to build an app in one
          shot.
        </p>
        <div className="actions flex flex-wrap gap-3">
          <CopyButton
            value={promptText('setup')}
            label="Copy setup prompt"
            className="button primary"
          />
          <DownloadZip />
        </div>
      </div>
      <div className="hero-art" aria-hidden>
        <img src={asset('mac.webp')} width="1536" height="1024" alt="" fetchPriority="high" />
      </div>
    </section>
  )
}

function Checklist({ step }: { step: string }) {
  const [done, setDone] = useState(readProgress)
  const [unsaved, setUnsaved] = useState(false)
  const [open, setOpen] = useState<string[]>(step ? [step] : [])
  const reset = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (step) {
      setOpen((prev) => (prev.includes(step) ? prev : [...prev, step]))
      document.getElementById('step-' + step)?.scrollIntoView({ block: 'start' })
    }
  }, [step])
  function save(next: string[]) {
    setDone(next)
    try {
      localStorage.setItem(storageKey, JSON.stringify(next))
      setUnsaved(false)
    } catch {
      setUnsaved(true)
    }
  }
  return (
    <section className="checklist" id="checklist">
      <div className="list-header">
        <h2>Setup checklist</h2>
        <div className="progress">
          <span className="segments" aria-hidden>
            {steps.map((s, i) => (
              <i key={s.id} className={i < done.length ? 'filled' : ''} />
            ))}
          </span>
          <span className="count" aria-live="polite">
            <strong>{done.length}</strong> / {steps.length} complete
          </span>
          <button
            title="Reset progress"
            aria-label="Reset progress"
            disabled={!done.length}
            onClick={() => reset.current?.showModal()}
          >
            <RotateCcw size={16} />
          </button>
        </div>
      </div>
      {unsaved && (
        <p role="status">
          Your browser has blocked local storage. Progress only lasts until you leave this page.
        </p>
      )}
      <ol className="rows">
        {steps.map((s, index) => {
          const checked = done.includes(s.id)
          const expanded = open.includes(s.id)
          const toggle = () =>
            setOpen((prev) => (expanded ? prev.filter((id) => id !== s.id) : [...prev, s.id]))
          return (
            <li
              key={s.id}
              id={'step-' + s.id}
              className={(expanded ? 'expanded ' : '') + (checked ? 'done' : '')}
            >
              <div className="row">
                <label className="tick">
                  <input
                    type="checkbox"
                    checked={checked}
                    aria-label={'Complete step ' + (index + 1) + ', ' + s.label}
                    onChange={() =>
                      save(checked ? done.filter((id) => id !== s.id) : [...done, s.id])
                    }
                  />
                  <span>{checked && <Check size={15} strokeWidth={3} aria-hidden />}</span>
                </label>
                <button
                  className="row-button"
                  aria-controls={'body-' + s.id}
                  aria-expanded={expanded}
                  onClick={toggle}
                >
                  <span className={'step-icon icon-' + s.id} aria-hidden>
                    {s.icon}
                  </span>
                  <span className="step-title">{s.label}</span>
                  {s.id === 'plugins' && <PluginIcons />}
                  <ChevronDown aria-hidden className="chevron" size={19} />
                </button>
                {s.url && (
                  <External href={s.url} className="quick-download">
                    <span>Download</span>
                    <span className="sr-only">{' ' + s.label.replace('Install ', '')}</span>
                  </External>
                )}
              </div>
              <div id={'body-' + s.id} hidden={!expanded} className="step-body">
                {expanded && (
                  <>
                    {s.body}
                    <div className="step-bottom">
                      <span>
                        Step {index + 1} of {steps.length}
                      </span>
                      <button
                        className="text-link"
                        onClick={() => {
                          if (!checked) save([...done, s.id])
                          setOpen((prev) => prev.filter((id) => id !== s.id))
                          const next = steps[index + 1]
                          if (next) {
                            setOpen((prev) => (prev.includes(next.id) ? prev : [...prev, next.id]))
                            requestAnimationFrame(() => {
                              document
                                .getElementById('step-' + next.id)
                                ?.scrollIntoView({ block: 'start' })
                              document
                                .querySelector<HTMLButtonElement>(
                                  '#step-' + next.id + ' .row-button',
                                )
                                ?.focus({ preventScroll: true })
                            })
                          } else document.getElementById('checklist')?.scrollIntoView()
                        }}
                      >
                        {index === steps.length - 1
                          ? 'Finish'
                          : checked
                            ? 'Next step'
                            : 'Complete & continue'}
                        <ArrowRight size={16} />
                      </button>
                    </div>
                  </>
                )}
              </div>
            </li>
          )
        })}
      </ol>
      <div className="completion">
        {done.length === steps.length ? (
          <>
            <strong>All ten steps complete.</strong>{' '}
            <a className="text-link" href="#prompts/one-shot">
              Build Field Notes <ArrowRight size={16} />
            </a>
          </>
        ) : unsaved ? (
          'Progress is temporary.'
        ) : (
          'Progress is saved in this browser.'
        )}
      </div>
      <dialog ref={reset} aria-labelledby="reset-title" className="reset-dialog">
        <h2 id="reset-title">Reset your checklist?</h2>
        <p>This clears your checkmarks in this browser. Your project files stay as they are.</p>
        <div className="flex flex-wrap gap-3">
          <button className="button secondary" onClick={() => reset.current?.close()}>
            Cancel
          </button>
          <button
            className="button primary"
            onClick={() => {
              save([])
              reset.current?.close()
            }}
          >
            Reset checklist
          </button>
        </div>
      </dialog>
    </section>
  )
}

function App() {
  const [route, setRoute] = useState(() => location.hash.slice(1))
  useEffect(() => {
    const update = () => {
      setRoute(location.hash.slice(1))
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [])
  const [page, ...rest] = route.split('/')
  const view = ['files', 'prompts'].includes(page) ? page : 'setup'
  const path = rest.join('/')
  return (
    <>
      <Header view={view} />
      <main className="shell">
        {view === 'files' ? (
          <FileBrowser path={path} />
        ) : view === 'prompts' ? (
          <PromptLibrary slug={path} />
        ) : (
          <>
            <Hero />
            <Checklist step={path} />
          </>
        )}
      </main>
      <footer className="shell">
        <span>CharlieDoesntSurf</span>
        <div className="flex flex-wrap gap-5">
          {!window.guideImages && (
            <a href="./guide.html" download="copy-my-env.html">
              <Download size={14} />
              Save offline
            </a>
          )}
          <a href={repo} target="_blank" rel="noopener noreferrer">
            Source on GitHub <ArrowUpRight size={14} />
          </a>
        </div>
      </footer>
    </>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
