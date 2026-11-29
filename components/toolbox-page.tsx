const tools = [
  { group: 'Editor', name: 'Antigravity IDE / VS Code', mark: 'IDE', note: 'The editor setup for learning, prototyping, and shipping.' },
  { group: 'Version control', name: 'Git & GitHub', mark: 'GIT', note: 'Tracking work and sharing projects in public.' },
  { group: 'Terminal & OS', name: 'Linux / Windows Terminal', mark: '>_', note: 'A practical command line across daily environments.' },
  { group: 'Browser', name: 'Chrome', mark: 'WEB', note: 'Testing responsive interfaces and everyday web flows.' },
  { group: 'Web development', name: 'React / Next.js', mark: 'WEB', note: 'Building component-driven applications and pages.' },
  { group: 'Scripting', name: 'Python', mark: 'PY', note: 'Small tools, experiments, and programming practice.' },
]

export function ToolboxPage() {
  return <main className="wrap page-shell toolbox-page">
    <div className="kicker">Daily setup · practical tools</div>
    <h1 className="page-title">Toolbox</h1>
    <p className="page-intro">The editor, terminal, and technologies I reach for while learning and building at KIIT.</p>
    <div className="toolbox-grid">{tools.map((tool, index) => <article className="toolbox-card" key={tool.name}>
      <div className="toolbox-card-top"><span className="toolbox-mark">{tool.mark}</span><span className="toolbox-index">0{index + 1} / {tool.group}</span></div>
      <h2>{tool.name}</h2>
      <p>{tool.note}</p>
    </article>)}</div>
  </main>
}
