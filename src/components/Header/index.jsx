function Header() {
  return (
    <section className="hero-section" id="home">
      <div className="hero-glow hero-glow-one" aria-hidden="true" />
      <div className="hero-glow hero-glow-two" aria-hidden="true" />
      <div className="hero-content content-width">
        <p className="hero-kicker">
          <span className="hero-kicker-dot" aria-hidden="true" />
          Your next career move, made clearer
        </p>
        <h1>
          Turn your skills into
          <span> your next opportunity.</span>
        </h1>
        <p className="hero-description">
          Compare your strengths with the role you want, understand the gaps,
          and get a practical plan to move forward.
        </p>
        <a className="button button-light" href="#analysis">
          Start your analysis <span aria-hidden="true">→</span>
        </a>
        <div className="hero-trust-row" aria-label="Dashboard features">
          <span><b aria-hidden="true">✓</b> Skill gap insights</span>
          <span><b aria-hidden="true">✓</b> Personalized learning path</span>
          <span><b aria-hidden="true">✓</b> Job discovery</span>
        </div>
      </div>
      <div className="hero-art" aria-hidden="true">
        <div className="hero-art-card hero-art-card-main">
          <span className="hero-art-spark">✦</span>
          <span className="hero-art-label">Career fit</span>
          <strong>Build your path</strong>
          <div className="hero-art-bars">
            <i /><i /><i /><i /><i />
          </div>
        </div>
        <div className="hero-art-card hero-art-card-float">
          <span className="hero-art-check">✓</span>
          <span><strong>Skills aligned</strong><small>One step at a time</small></span>
        </div>
        <div className="hero-art-orbit" />
      </div>
    </section>
  );
}

export default Header;
