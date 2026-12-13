import React, { useState } from 'react';
import './index.css';

const App = () => {
  const [username, setUsername] = useState("");
  const [user, setUser] = useState(null);
  const [repos, setRepos] = useState([]);
  const [followers, setFollowers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSearch = async () => {
    if (!username.trim()) {
      setError("Please enter a username.");
      return;
    }

    setLoading(true);
    setError("");
    setUser(null);

    try {
      const url = `https://api.github.com/users/${encodeURIComponent(username.trim())}`;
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

  const languages = [...new Set(repos.map((repo) => repo.language).filter(Boolean))];

  return (
    <div className="container">
      <section className="card">
        <h1>GitHub Profile Finder</h1>
        <p>Search for a developer by username</p>

        <input
          type="text"
          value={username}
          placeholder="e.g. octocat"
          aria-label="GitHub username"
          onChange={(e) => setUsername(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && !loading && handleSearch()}
        />

        <button className="search-btn" onClick={handleSearch} disabled={loading}>
          {loading ? "Searching..." : "Search"}
        </button>

        {error && <p className="error">{error}</p>}

        {user && (
          <div className="result">
            <img className="avatar" src={user.avatar_url} alt={`${user.login}'s profile`} />
            <h2>{user.name || user.login}</h2>
            <p>
              <strong>{user.public_repos}</strong> repositories ·{" "}
              <strong>{user.followers}</strong> followers
            </p>

            <h3>Languages</h3>
            <p>{languages.join(", ") || "None found"}</p>

            <h3>Recent repositories</h3>
            {repos.length === 0 && <p>No public repositories.</p>}
            {repos.slice(0, 5).map((repo) => (
              <a key={repo.id} href={repo.html_url} target="_blank" rel="noreferrer">
                {repo.name}
              </a>
            ))}

            <h3>Followers</h3>
            {followers.length === 0 && <p>No followers yet.</p>}
            {followers.map((follower) => (
              <a key={follower.id} href={follower.html_url} target="_blank" rel="noreferrer">
                {follower.login}
              </a>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default App;
