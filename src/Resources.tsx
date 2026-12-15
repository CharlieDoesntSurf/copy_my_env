import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { ArrowLeft, ChevronRight, FileCode, FolderOpen, Terminal } from 'lucide-react'
import { files, promptText, prompts, repo } from './library'
import { CopyButton, DownloadZip, External, Snippet } from './Tools'

const groups = ['project_context', 'prompt_styles', 'retrieving_data', 'supabase']

export function OriginalPrompt() {
  const text = promptText('original')
  return (
    <section className="library original-prompt">
      <a className="back" href="#setup">
        <ArrowLeft size={16} />
        Setup checklist
      </a>
      <div className="library-heading">
        <h1>Original prompt</h1>
        <CopyButton value={text} label="Copy prompt" className="button primary" />
      </div>
      <article className="file-panel readme">
        <Markdown>{text}</Markdown>
      </article>
    </section>
  )
}

export function FileBrowser({ path }: { path: string }) {
  const file = Object.hasOwn(files, path) ? path : 'project_context/README.md'
  const section = file.split('/')[0]
  const source = files[file]
  function link(href: string) {
    if (/^https?:/.test(href)) return href
    const target = new URL(href, 'https://guide.local/' + file).pathname.slice(1)
    return '#files/' + target + (target.endsWith('/') ? 'README.md' : '')
  }
  return (
    <section className="library">
      <div className="library-heading">
        <div>
          <a className="back" href="#setup">
            <ArrowLeft size={16} />
            Setup checklist
          </a>
          <h1>Starter files</h1>
        </div>
        <DownloadZip />
      </div>
      <div className="library-grid">
        <nav aria-label="Starter files" className="file-tree">
          {groups.map((group) => (
            <details key={group} open={section === group}>
              <summary>
                <ChevronRight size={14} />
                <FolderOpen size={17} />
                {group}/
              </summary>
              {Object.keys(files)
                .filter((p) => p.startsWith(group + '/'))
                .sort((a, b) =>
                  a === group + '/README.md'
                    ? -1
                    : b === group + '/README.md'
                      ? 1
                      : a.localeCompare(b),
                )
                .map((p) => (
                  <a key={p} href={'#files/' + p} aria-current={p === file ? 'page' : undefined}>
                    <FileCode size={14} />
                    {p.slice(group.length + 1)}
                  </a>
                ))}
            </details>
          ))}
        </nav>
        <div className="file-panel">
          <div className="file-bar">
            <External href={repo + '/blob/main/' + file}>{file}</External>
            <CopyButton value={source} label="Copy file" />
          </div>
          <article className="readme">
            {file.endsWith('.md') ? (
              <Markdown
                remarkPlugins={[remarkGfm]}
                components={{
                  a: ({ href, children }) =>
                    href?.startsWith('http') ? (
                      <External href={href}>{children}</External>
                    ) : (
                      <a href={link(href || '')}>{children}</a>
                    ),
                  pre: ({ node, children }) => {
                    const code = node?.children[0]
                    const body = code?.type === 'element' && code.children[0]
                    const lang =
                      code?.type === 'element' &&
                      String(code.properties.className ?? '').replace('language-', '')
                    return body && body.type === 'text' ? (
                      <Snippet label={lang || 'Code'} text={body.value.trimEnd()} />
                    ) : (
                      <pre>{children}</pre>
                    )
                  },
                  table: ({ children }) => (
                    <div className="table-scroll">
                      <table>{children}</table>
                    </div>
                  ),
                }}
              >
                {source}
              </Markdown>
            ) : (
              <pre className="file-source" tabIndex={0}>
                {source}
              </pre>
            )}
          </article>
        </div>
      </div>
    </section>
  )
}

export function PromptLibrary({ slug }: { slug: string }) {
  const [id, title, description] = prompts.find((p) => p[0] === slug) ?? prompts[0]
  return (
    <section className="library">
      <div className="library-heading">
        <div>
          <a href="#setup" className="back">
            <ArrowLeft size={16} />
            Setup checklist
          </a>
          <h1>Prompts</h1>
        </div>
      </div>
      <div className="library-grid">
        <nav className="prompt-nav" aria-label="Choose a prompt">
          {prompts.map(([key, label]) => (
            <a key={key} aria-current={key === id ? 'page' : undefined} href={'#prompts/' + key}>
              <Terminal size={17} />
              {label}
            </a>
          ))}
        </nav>
        <article className="file-panel prompt-body">
          <h2>{title}</h2>
          <p>{description}</p>
          <Snippet label="Paste into Codex" text={promptText(id)} />
          {id === 'setup' && (
            <a href="#prompts/one-shot" className="text-link">
              Next up · Build the app
              <ChevronRight size={16} />
            </a>
          )}
        </article>
      </div>
    </section>
  )
}
