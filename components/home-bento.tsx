import Link from 'next/link'
import { ArrowUpRight, Code2, Sparkles, Terminal } from 'lucide-react'
import { LinkedInIcon } from '@/components/linkedin-icon'
import { GITHUB_URL, LINKEDIN_URL } from '@/lib/portfolio-data'

const technologies = [
  { name: 'TypeScript', mark: 'TS' },
  { name: 'React', mark: 'R' },
  { name: 'Next.js', mark: 'N' },
  { name: 'Tailwind', mark: 'TW' },
  { name: 'Python', mark: 'PY' },
  { name: 'C++', mark: 'C++' },
  { name: 'Java', mark: 'JV' },
  { name: 'Git', mark: 'GT' },
  { name: 'Linux', mark: 'LX' },
  { name: 'SQL', mark: 'SQL' },
]

export function HomeBento() {
  return <section className="home-bento-section" aria-labelledby="home-bento-title">
    <div className="section-head"><div><div className="kicker">Why work with me?</div><h2 id="home-bento-title">How I Build</h2></div></div>
    <div className="home-bento-grid">
      <article className="bento-card bento-card-wide bento-build-card">
        <div className="bento-copy">
          <span className="bento-index">01 / BUILD PRINCIPLE</span>
          <h3>Clean UI &amp; Practical Systems</h3>
          <p>Turning coursework and ideas into fast, responsive web apps and practical systems—with a clear purpose, readable structure, and thoughtful details.</p>
          <div className="bento-inline-note"><Code2 size={14}/> Small scope. Useful outcome.</div>
        </div>
        <div className="bento-preview-stage" aria-hidden="true">
        <div className="bento-wireframe">
          <div className="bento-wireframe-top"><span className="bento-light"/><span className="bento-light"/><span className="bento-light"/><span className="bento-file-name">workspace / overview.tsx</span></div>
          <div className="bento-wireframe-body">
            <div className="bento-wireframe-sidebar"><i/><i/><i/><i/></div>
            <div className="bento-wireframe-content"><div className="bento-wireframe-title"/><div className="bento-wireframe-copy"/><div className="bento-wireframe-copy short"/><div className="bento-wireframe-panels"><i/><i/><i/></div><div className="bento-wireframe-terminal"><span>asish@kiit:~$</span> ship --small<span className="bento-cursor"/></div></div>
          </div>
        </div>
        <div className="bento-phone-preview">
          <div className="bento-phone-status"><span>09:41</span><i/></div>
          <div className="bento-phone-header"><span>KIIT Drive</span><span className="bento-phone-avatar"/></div>
          <div className="bento-phone-hero"><span className="bento-phone-vehicle"/><span>Explore your next drive</span></div>
          <div className="bento-phone-highlight"><i/><i/></div>
          <span className="bento-phone-action">Explore cars</span>
        </div>
        </div>
      </article>
      <article className="bento-card bento-stack-card">
        <span className="bento-index">02 / TOOLBOX</span>
        <h3>Modern stack</h3>
        <p>Tools I’m building with and learning every week.</p>
        <div className="bento-tech-grid">{technologies.map((technology, index) => <div className="bento-tech" key={technology.name} style={{ animationDelay: `${index * 90}ms` }} title={technology.name}><span>{technology.mark}</span><small>{technology.name}</small></div>)}</div><Link className="bento-text-link" href="/toolbox">See the full toolbox <ArrowUpRight size={14}/></Link>
      </article>
      <article className="bento-card bento-community-card">
        <span className="bento-index">03 / OPEN SOURCE</span>
        <div className="bento-icon-orbit"><Sparkles size={18}/></div>
        <h3>Learning in Public</h3>
        <p>Consistently shipping on <a href={GITHUB_URL} target="_blank" rel="noreferrer">@Stonefaced</a>, sharing the learning loop, and open to thoughtful open-source collaboration.</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14 }}>
          <a className="bento-text-link" href={GITHUB_URL} target="_blank" rel="noreferrer">Explore GitHub <ArrowUpRight size={14}/></a>
          <a className="bento-text-link" href={LINKEDIN_URL} target="_blank" rel="noreferrer"><LinkedInIcon size={13}/> LinkedIn <ArrowUpRight size={14}/></a>
        </div>
      </article>
      <article className="bento-card bento-card-wide bento-cta-card">
        <div><span className="bento-index">04 / NEXT CHAPTER</span><h3>Open to Collaborations &amp; Summer ’27</h3><p>Have a thoughtful project, a student team, or an opportunity to learn by doing? Let’s connect.</p></div>
        <div className="bento-cta-actions"><Link className="bento-primary-link" href="/contact">Start a conversation <ArrowUpRight size={14}/></Link><Link className="bento-secondary-link" href="/experience">View experience</Link><Terminal className="bento-cta-mark" size={25}/></div>
      </article>
    </div>
  </section>
}
