import { useRef, useState, type ReactNode } from 'react'
import { ArrowUpRight, Check, Copy, Download, FileCode2, Folder, Maximize2, X } from 'lucide-react'
import { asset, folders, plugins, zip } from './library'

export function External({
  href,
  children,
  className,
}: {
  href: string
  children: ReactNode
  className?: string
}) {
  return (
    <a className={className ?? 'text-link'} href={href} target="_blank" rel="noopener noreferrer">
      {children}
      <ArrowUpRight aria-hidden size={15} />
    </a>
  )
}

export function BrandIcon({ name }: { name: string }) {
  const ext = ['github', 'supabase', 'openai', 'vercel'].includes(name) ? '.svg' : '.png'
  return <img className={'brand-icon ' + name} src={asset('icons/' + name + ext)} alt="" />
}

export function PluginIcons() {
  return (
    <span className="plugin-icons" aria-hidden>
      {plugins.map((p) => (
        <BrandIcon key={p.icon} name={p.icon} />
      ))}
    </span>
  )
}

export function CopyButton({
  value,
  label = 'Copy',
  className = 'copy-small',
}: {
  value: string
  label?: string
  className?: string
}) {
  const [copied, setCopied] = useState(false)
  const timer = useRef<number | undefined>(undefined)
  const manual = useRef<HTMLDialogElement>(null)
  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => setCopied(false), 2200)
    } catch {
      manual.current?.showModal()
      manual.current?.querySelector('textarea')?.select()
    }
  }
  return (
    <>
      <button className={className} onClick={copy} aria-live="polite">
        {copied ? <Check size={17} aria-hidden /> : <Copy size={17} aria-hidden />}
        {copied ? 'Copied!' : label}
      </button>
      {copied && className.includes('primary') && (
        <span className="copy-notice" role="status">
          Paste into a new Codex chat to check your Mac.
        </span>
      )}
      <dialog ref={manual} aria-label="Manual copy" className="copy-modal">
        <button className="close" aria-label="Close" onClick={() => manual.current?.close()}>
          <X />
        </button>
        <h2>Copy this text</h2>
        <p>Clipboard access is unavailable. Select the text and press ⌘C or Ctrl+C.</p>
        <textarea
          readOnly
          aria-label="Text to copy"
          value={value}
          onFocus={(e) => e.target.select()}
        />
      </dialog>
    </>
  )
}

export function DownloadZip() {
  return (
    <a href={zip} className="button secondary">
      <Download size={18} aria-hidden />
      Download ZIP
    </a>
  )
}

export function Snippet({ text, label = 'Terminal' }: { text: string; label?: string }) {
  return (
    <div className="snippet">
      <div className="snippet-top">
        <span>{label}</span>
        <CopyButton value={text} />
      </div>
      <pre tabIndex={0}>
        <code>{text}</code>
      </pre>
    </div>
  )
}

export function FileLink({ path, children }: { path: string; children: ReactNode }) {
  return (
    <a className="text-link" href={'#files/' + path}>
      <FileCode2 size={16} />
      {children}
    </a>
  )
}

export function FolderList() {
  return (
    <div className="folder-list">
      {folders.map(([path, , description]) => (
        <a href={'#files/' + path + '/README.md'} key={path}>
          <Folder size={20} />
          <div>
            <strong>{path}/</strong>
            <p>{description}</p>
          </div>
          <ArrowUpRight size={17} />
        </a>
      ))}
    </div>
  )
}

export function Diagram() {
  const full = useRef<HTMLDialogElement>(null)
  const alt =
    'Supabase access by folder, from Codex OAuth to the workspace, app repository, browser and example data policies.'
  return (
    <figure className="diagram">
      <figcaption>
        <strong>Supabase access by folder</strong>
        <div className="flex flex-wrap gap-x-5 gap-y-2">
          <button className="text-link" onClick={() => full.current?.showModal()}>
            <Maximize2 size={15} />
            Enlarge
          </button>
          <a
            className="text-link"
            download="Supabase-Access.svg"
            href={asset('supabase-access.svg')}
          >
            <Download size={16} />
            SVG
          </a>
        </div>
      </figcaption>
      <button
        className="diagram-open"
        aria-label="Enlarge the permissions diagram"
        onClick={() => full.current?.showModal()}
      >
        <img
          src={asset('supabase-access.svg')}
          alt={alt}
          width="1440"
          height="1598"
          loading="lazy"
        />
      </button>
      <dialog
        ref={full}
        className="image-modal"
        aria-label="Supabase permissions diagram"
        onClick={(e) => {
          if (e.target === full.current) full.current?.close()
        }}
      >
        <div className="image-bar">
          <span>Supabase access by folder</span>
          <button aria-label="Close diagram" onClick={() => full.current?.close()}>
            <X />
          </button>
        </div>
        <div className="image-scroll" tabIndex={0}>
          <img src={asset('supabase-access.svg')} alt={alt} />
        </div>
      </dialog>
    </figure>
  )
}
