const identityItems = ['Learner', 'Builder', 'Problem Solver', "KIIT CSE '29", 'Open Source']

export function HeroIdentityMarquee() {
  return <div className="hero-identity-marquee" role="region" aria-label={identityItems.join(' · ')}>
    <p className="sr-only">{identityItems.join(' · ')}</p>
    <div className="hero-marquee-track" aria-hidden="true">
      {[0, 1].map((copy) => <div className={`hero-marquee-group${copy ? ' is-duplicate' : ''}`} key={copy}>
        {identityItems.map((item) => <span className="hero-marquee-item" key={item}><span>{item}</span><i/></span>)}
      </div>)}
    </div>
  </div>
}
