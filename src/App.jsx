
import React, { useState } from 'react';
import './index.css';

const popular = ["torvalds", "gaearon", "sindresorhus", "yyx990803"];

const features = [
  ["👤", "Developer Profiles", "Explore developer profiles, biographies, locations and professional activity."],
  ["💻", "Programming Languages", "Discover the technologies and programming languages developers work with."],
  ["📦", "Project Repositories", "Explore projects, open-source contributions and recently updated repositories."],
];

const App = () => {
  const [username, setUsername] = useState("");
  const [user, setUser] = useState(null);
  const [repos, setRepos] = useState([]);
  const [followers, setFollowers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSearch = async (name = username) => {
    const searchName = name.trim();

    if (loading) return;

    if (!searchName) {
      setError("Please enter a GitHub username.");
      return;
    }

    setUsername(searchName);
    setLoading(true);
    setError("");
    setUser(null);
    setRepos([]);
    setFollowers([]);

    try {
      const url = `https://api.github.com/users/${encodeURIComponent(searchName)}`;

      const responses = await Promise.all([
        fetch(url),
        fetch(`${url}/repos?per_page=100&sort=updated`),
        fetch(`${url}/followers?per_page=6`),
      ]);

      if (responses[0].status === 404) {
        setError("Developer not found. Please check the username.");
        return;
      }

      if (responses.some(response => response.status === 403 || response.status === 429)) {
        throw new Error("LIMIT");
      }

      if (responses.some(response => !response.ok)) {
        throw new Error("FETCH");
      }

      const [userData, repoData, followerData] = await Promise.all(
        responses.map(response => response.json())
      );

      setUser(userData);
      setRepos(repoData);
      setFollowers(followerData);

    } catch (err) {
      if (err.message === "LIMIT") {
        setError("GitHub API rate limit reached. Please wait a few minutes and try again.");
      } else {
        setError("Unable to retrieve this profile. Please check your internet connection and try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const goHome = () => {
    setUsername("");
    setUser(null);
    setRepos([]);
    setFollowers([]);
    setError("");
  };

  const languages = [
    ...new Set(repos.map(repo => repo.language).filter(Boolean))
  ];

  const languageCounts = repos.reduce((acc, repo) => {
    if (repo.language) {
      acc[repo.language] = (acc[repo.language] || 0) + 1;
    }
    return acc;
  }, {});

  const languageStats = Object.entries(languageCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);

  return (
    <div className="app">

      {/* NAVIGATION */}

      <header className="hero">
        <nav className="navbar">
          <a href="#home" className="brand">
            <span className="brand-symbol">GH</span>
            Dev<span>Finder</span>
          </a>

          <div className="nav-links">
            <a href="#home">Home</a>
            <a href="#features">Features</a>
            <a href="#developers">Discover</a>
          </div>

          <a
            href="https://github.com"
            target="_blank"
            rel="noreferrer"
            className="nav-button"
          >
            Explore GitHub ↗
          </a>
        </nav>

        {/* HERO CONTENT */}

        <section className="hero-content" id="home">
          <span className="badge">
            ✦ DISCOVER THE WORLD OF DEVELOPERS
          </span>

          <h1>
            Find developers. <br />
            <span>Explore what they build.</span>
          </h1>

          <p>
            A smarter way to discover developers, explore
            open-source projects and learn about the people
            building technology around the world.
          </p>

          <form
            className="search-box"
            onSubmit={(e) => {
              e.preventDefault();
              handleSearch();
            }}
          >
            <span className="search-icon">⌕</span>

            <input
              type="search"
              value={username}
              placeholder="Search GitHub username..."
              aria-label="GitHub username"
              onChange={(e) => setUsername(e.target.value)}
            />

            <button type="submit" disabled={loading}>
              {loading ? "Searching..." : "Find Developer"}
            </button>
          </form>

          <div className="popular">
            <span>Try searching:</span>

            {popular.map(name => (
              <button
                key={name}
                className="popular-chip"
                type="button"
                onClick={() => handleSearch(name)}
              >
                {name}
              </button>
            ))}
          </div>
        </section>

        <div className="hero-bottom">
          <span>Powered by the GitHub REST API</span>
          <span>Discover. Connect. Build. ↗</span>
        </div>
      </header>

      {/* MAIN CONTENT */}

      <main className="main-content">

        {error && (
          <div className="error" role="alert">
            <span>⚠</span>
            {error}
          </div>
        )}

        {/* LOADING */}

        {loading && (
          <div className="loading">
            <div className="spinner"></div>
            <h3>Finding developer...</h3>
            <p>Gathering profile information and repositories.</p>
          </div>
        )}

        {/* INTRODUCTION */}

        {!user && !loading && (
          <>
            <section className="intro">
              <div>
                <span className="section-label">WELCOME TO DEVFINDER</span>
                <h2>Discover the people behind the code.</h2>
                <p>
                  Whether you're exploring open-source projects,
                  researching developers or looking for inspiration,
                  DevFinder makes discovering GitHub profiles easier.
                </p>
              </div>

              <div className="intro-art">
                <span>01</span>
                <span> {`{ }`} </span>
                <span>02</span>
              </div>
            </section>

            {/* FEATURES */}

            <section className="features-section" id="features">
              <div className="section-heading">
                <span className="section-label">WHAT YOU CAN DISCOVER</span>
                <h2>Everything starts with a profile.</h2>
                <p>
                  Explore developer information and discover
                  the work happening across GitHub.
                </p>
              </div>

              <div className="features">
                {features.map(([icon, title, text], index) => (
                  <article className="feature" key={title}>
                    <div className="feature-icon">{icon}</div>
                    <span className="feature-number">
                      0{index + 1}
                    </span>
                    <h3>{title}</h3>
                    <p>{text}</p>
                  </article>
                ))}
              </div>
            </section>

            {/* DISCOVERY SECTION */}

            <section className="discover-section" id="developers">
              <div>
                <span className="section-label">START EXPLORING</span>
                <h2>Curiosity leads to great discoveries.</h2>
                <p>
                  Search for a developer using their GitHub
                  username and explore their public work.
                </p>
              </div>

              <a href="#home" className="discover-button">
                Discover a Developer →
              </a>
            </section>
          </>
        )}

        {/* DEVELOPER PROFILE */}

        {user && !loading && (
          <section className="profile-section">

            <div className="profile-top">
              <div>
                <span className="section-label">DEVELOPER PROFILE</span>
                <h2>Discover the developer</h2>
              </div>

              <button className="back-button" onClick={goHome}>
                ← Back to search
              </button>
            </div>

            <div className="profile-card">

              <div className="profile-header">
                <img
                  className="avatar"
                  src={user.avatar_url}
                  alt={`${user.login}'s profile`}
                />

                <div className="profile-details">
                  <h2>{user.name || user.login}</h2>
                  <a
                    href={user.html_url}
                    target="_blank"
                    rel="noreferrer"
                    className="username"
                  >
                    @{user.login} ↗
                  </a>

                  <p className="bio">
                    {user.bio || "This developer hasn't added a biography yet."}
                  </p>

                  <div className="profile-meta">
                    {user.location && <span>📍 {user.location}</span>}
                    {user.company && <span>🏢 {user.company}</span>}
                    {user.blog && (
                      <a
                        href={
                          user.blog.startsWith("http")
                            ? user.blog
                            : `https://${user.blog}`
                        }
                        target="_blank"
                        rel="noreferrer"
                      >
                        🔗 Website
                      </a>
                    )}
                    {user.created_at && (
                      <span>
                        📅 Joined {new Date(user.created_at).getFullYear()}
                      </span>
                    )}
                  </div>
                </div>

                <a
                  href={user.html_url}
                  target="_blank"
                  rel="noreferrer"
                  className="github-button"
                >
                  View GitHub ↗
                </a>
              </div>

              {/* PROFILE STATISTICS */}

              <div className="stats-grid">
                <div className="stat-card">
                  <span>Repositories</span>
                  <h3>{user.public_repos}</h3>
                </div>

                <div className="stat-card">
                  <span>Followers</span>
                  <h3>{user.followers}</h3>
                </div>

                <div className="stat-card">
                  <span>Following</span>
                  <h3>{user.following}</h3>
                </div>

                <div className="stat-card">
                  <span>Public Gists</span>
                  <h3>{user.public_gists}</h3>
                </div>
              </div>
            </div>

            {/* PROGRAMMING LANGUAGES */}

            <section className="profile-content">
              <div className="section-heading">
                <span className="section-label">TECHNOLOGY STACK</span>
                <h2>Programming languages</h2>
                <p>
                  Languages identified from the developer's public repositories.
                </p>
              </div>

              {languageStats.length > 0 ? (
                <div className="languages-grid">
                  {languageStats.map(([language, count]) => (
                    <div className="language-card" key={language}>
                      <span className="language-dot"></span>
                      <div>
                        <h3>{language}</h3>
                        <p>{count} repositories</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="empty">No programming languages found.</p>
              )}

              {languages.length > 6 && (
                <p className="more-languages">
                  Also uses: {languages.slice(6).join(", ")}
                </p>
              )}
            </section>

            {/* REPOSITORIES */}

            <section className="profile-content">
              <div className="section-heading">
                <span className="section-label">OPEN SOURCE PROJECTS</span>
                <h2>Recent repositories</h2>
                <p>
                  Explore some of this developer's recently updated projects.
                </p>
              </div>

              {repos.length > 0 ? (
                <div className="repository-grid">
                  {repos.slice(0, 8).map(repo => (
                    <article className="repository-card" key={repo.id}>
                      <div className="repo-title">
                        <span>📁</span>
                        <a
                          href={repo.html_url}
                          target="_blank"
                          rel="noreferrer"
                        >
                          {repo.name} ↗
                        </a>
                      </div>

                      <p className="repo-description">
                        {repo.description || "No description provided for this repository."}
                      </p>

                      <div className="repo-meta">
                        {repo.language && (
                          <span>● {repo.language}</span>
                        )}
                        <span>★ {repo.stargazers_count}</span>
                        <span>⑂ {repo.forks_count}</span>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <p className="empty">This developer has no public repositories.</p>
              )}
            </section>

            {/* FOLLOWERS */}

            <section className="profile-content">
              <div className="section-heading">
                <span className="section-label">DEVELOPER COMMUNITY</span>
                <h2>Followers</h2>
                <p>Some developers following this account.</p>
              </div>

              {followers.length > 0 ? (
                <div className="followers-grid">
                  {followers.map(follower => (
                    <a
                      className="follower-card"
                      key={follower.id}
                      href={follower.html_url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <img
                        src={follower.avatar_url}
                        alt=""
                      />
                      <span>{follower.login}</span>
                      <span>↗</span>
                    </a>
                  ))}
                </div>
              ) : (
                <p className="empty">No followers to display.</p>
              )}
            </section>

          </section>
        )}
      </main>

      {/* FOOTER */}

      <footer className="footer">
        <div className="footer-top">
          <div>
            <a href="#home" className="brand">
              <span className="brand-symbol">GH</span>
              Dev<span>Finder</span>
            </a>

            <p>
              Connecting curiosity with code. Discover
              developers and explore the world of open source.
            </p>
          </div>

          <div className="footer-links">
            <a href="#home">Home</a>
            <a href="#features">Features</a>
            <a href="#developers">Discover</a>
            <a href="https://github.com" target="_blank" rel="noreferrer">
              GitHub ↗
            </a>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} DevFinder. All rights reserved.</span>
          <span>Data provided by the GitHub REST API.</span>
        
  <p>Exchange rates provided by Frankfurter API.</p>
  <p className="built-by">
    Built by <strong>Aremu Shaban Ayomide</strong>
  </p>
  </div>
      </footer>

    </div>
  );
};

export default App;
