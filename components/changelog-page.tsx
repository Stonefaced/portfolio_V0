const releases = [
  { date: '2026-11-30', label: 'Nov 30, 2026', title: 'Live activity & command palette', detail: 'Added live GitHub contribution snake, Ctrl+K terminal, and Giscus guestbook.' },
  { date: '2026-11-29', label: 'Nov 29, 2026', title: 'Live repository sync', detail: "Connected live repo sync for @Stonefaced's 5 repositories." },
  { date: '2026-11-28', label: 'Nov 28, 2026', title: 'Portfolio launch', detail: 'Initial dark terminal portfolio launch.' },
]

export function ChangelogPage() {
  return <main className="wrap page-shell changelog-page">
    <div className="kicker">A small record of progress</div>
    <h1 className="page-title">Changelog</h1>
    <p className="page-intro">A dated trail of the ideas, iterations, and details behind this portfolio.</p>
    <ol className="changelog-list">{releases.map((release) => <li className="changelog-entry" key={release.date}>
      <time dateTime={release.date}>{release.label}</time>
      <span className="changelog-node" aria-hidden="true"/>
      <div className="changelog-card"><h2>{release.title}</h2><p>{release.detail}</p></div>
    </li>)}</ol>
  </main>
}
