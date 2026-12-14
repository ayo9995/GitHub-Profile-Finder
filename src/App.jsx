import React, { useState } from 'react';
import './App.css';

const popular = ["torvalds", "gaearon", "sindresorhus", "yyx990803"];

const features = [
  ["👤", "Profiles", "See a developer's picture, repositories and follower count."],
  ["💻", "Languages", "Find out which programming languages they use."],
  ["📦", "Repositories", "Open their most recently updated projects."],
];

const App = () => {
  const [username, setUsername] = useState("");
  const [user, setUser] = useState(null);
  const [repos, setRepos] = useState([]);
  const [followers, setFollowers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSearch = async (name = username) => {
    if (loading) return;

    if (!name.trim()) {
      setError("Please enter a username.");
      return;
    }

    setUsername(name);
    setLoading(true);
    setError("");
    setUser(null);

    try {
      const url = `https://api.github.com/users/${encodeURIComponent(name.trim())}`;
      const responses = await Promise.all([
        fetch(url),
        fetch(`${url}/repos?per_page=100&sort=updated`),
        fetch(`${url}/followers?per_page=5`),
      ]);
      if (responses[0].status === 404) {
        setError("Developer not found.");
        return;
      }
      if (responses.some((response) => !response.ok)) {
        throw new Error("Failed to fetch profile.");
      }
      const [userData, repoData, followerData] = await Promise.all(
        responses.map((response) => response.json())
      );
      setUser(userData);
      setRepos(repoData);
      setFollowers(followerData);
    } catch (err) {
      setError("Error fetching profile. Please wait a while and try again.");
    } finally {
      setLoading(false);
    }
  };

  const goHome = () => {
    setUsername("");
    setUser(null);
    setError("");
  };

  const languages = [...new Set(repos.map((repo) => repo.language).filter(Boolean))];

  return (
    <div className="container">
      <header className="hero">
        <span className="badge">Developer search</span>
        <h1>GitHub Profile Finder</h1>
        <p>Discover developers, explore their projects and see what they build with.</p>
      </header>

      <main className="content">
        <div className="search-box">
          <input
            type="text"
            value={username}
            placeholder="Enter a GitHub username..."
            aria-label="GitHub username"
            onChange={(e) => setUsername(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          />
          <button className="search-btn" onClick={() => handleSearch()} disabled={loading}>
            {loading ? "Searching..." : "Search"}
          </button>
        </div>

        {error && <p className="error">{error}</p>}

        {!user && !loading && (
          <>
            <div className="popular">
              <span>Try:</span>
              {popular.map((name) => (
                <button key={name} className="chip" onClick={() => handleSearch(name)}>
                  {name}
                </button>
              ))}
            </div>

            <div className="features">
              {features.map(([icon, title, text]) => (
                <section key={title} className="feature">
                  <span className="icon">{icon}</span>
                  <h2>{title}</h2>
                  <p>{text}</p>
                </section>
              ))}
            </div>
          </>
        )}

        {user && (
          <section className="result">
            <button className="chip" onClick={goHome}>← Back to home</button>
            <img className="avatar" src={user.avatar_url} alt={`${user.login}'s profile`} />
            <h2>{user.name || user.login}</h2>
            <p className="counts">
              <strong>{user.public_repos}</strong> repositories ·{" "}
              <strong>{user.followers}</strong> followers
            </p>

            <h3>Languages</h3>
            <p>{languages.join(", ") || "None found"}</p>

            <h3>Recent repositories</h3>
            {repos.length === 0 && <p>No public repositories.</p>}
            <div className="list">
              {repos.slice(0, 6).map((repo) => (
                <a key={repo.id} href={repo.html_url} target="_blank" rel="noreferrer">
                  {repo.name}
                </a>
              ))}
            </div>

            <h3>Followers</h3>
            {followers.length === 0 && <p>No followers yet.</p>}
            <div className="list">
              {followers.map((follower) => (
                <a key={follower.id} href={follower.html_url} target="_blank" rel="noreferrer">
                  {follower.login}
                </a>
              ))}
            </div>
          </section>
        )}
      </main>

      <footer>Data from the GitHub REST API</footer>
    </div>
  );
};

export default App;