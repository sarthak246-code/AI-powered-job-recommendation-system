function Navbar({ theme, onToggleTheme }) {
  return (
    <header className="site-header">
      <nav className="navigation content-width" aria-label="Main navigation">
        <a className="brand" href="#home" aria-label="Career Compass home">
          <span className="brand-mark" aria-hidden="true">C</span>
          <span className="brand-copy">
            <strong>Career Compass</strong>
            <small>AI Powered Job Recommendation System</small>
          </span>
        </a>

        <div className="navigation-links">
          <a href="#analysis">Skill analysis</a>
          <a href="#interview-preparation">Interview prep</a>
          <a href="#jobs">Job listings</a>
          <a
            href="https://github.com/sarthak246-code/AI-powered-job-recommendation-system"
            target="_blank"
            rel="noreferrer"
          >
            GitHub
          </a>
          <button
            className="theme-toggle"
            type="button"
            onClick={onToggleTheme}
            aria-label={`Switch to ${theme === "light" ? "dark" : "light"} theme`}
          >
            <span aria-hidden="true">{theme === "light" ? "◐" : "☼"}</span>
            {theme === "light" ? "Dark mode" : "Light mode"}
          </button>
        </div>
      </nav>
    </header>
  );
}

export default Navbar;
