
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import DashboardLayout from "../components/DashboardLayout";

const API_URL = "http://localhost:8081/api/v1/urls";
const STATS_API_URL = "http://localhost:8081/api/v1/dashboard/stats";

function Dashboard() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [generatedLink, setGeneratedLink] = useState(null);
  const [copied, setCopied] = useState(false);
  const [recentLinks, setRecentLinks] = useState([]);

  // Dashboard statistics
  const [stats, setStats] = useState({
    totalLinks: 0,
    totalClicks: 0
  });
  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState("");

  // Fetch dashboard statistics when the page loads
  useEffect(() => {
    const fetchDashboardStats = async () => {
      try {
        const token =
          localStorage.getItem("token") ||
          sessionStorage.getItem("token");

        if (!token) {
          throw new Error("Please log in to view your statistics.");
        }

        const response = await fetch(STATS_API_URL, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json"
          }
        });

        const data = await response.json();

        if (!response.ok) {
          if (response.status === 401 || response.status === 403) {
            throw new Error("Session expired. Please log in again.");
          }

          throw new Error(
            data.message || "Unable to fetch dashboard statistics."
          );
        }

        setStats({
          totalLinks: data.totalLinks ?? 0,
          totalClicks: data.totalClicks ?? 0
        });

      } catch (err) {
        console.error("Dashboard Stats Error:", err);
        setStatsError(err.message);
      } finally {
        setStatsLoading(false);
      }
    };

    fetchDashboardStats();
  }, []);

  const handleShorten = async (e) => {
    e.preventDefault();

    setError("");
    setGeneratedLink(null);
    setCopied(false);

    if (!url.trim()) {
      setError("Please enter a URL.");
      return;
    }

    try {
      setLoading(true);

      const token =
        localStorage.getItem("token") ||
        sessionStorage.getItem("token");

      if (!token) {
        throw new Error("Please log in before shortening a URL.");
      }

      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
          Accept: "application/json"
        },
        body: JSON.stringify({
          originalUrl: url.trim()
        })
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          throw new Error(
            "Your session may have expired. Please log in again."
          );
        }

        throw new Error(
          data.message || "Unable to shorten this URL."
        );
      }

      const newLink = {
        id: data.shortCode,
        shortCode: data.shortCode,
        shortUrl: data.shortUrl,
        originalUrl: url.trim(),
        createdAt: new Date().toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric"
        }),
        clicks: 0
      };

      setGeneratedLink(newLink);

      setRecentLinks((previousLinks) => [
        newLink,
        ...previousLinks
      ]);

      // Update total links immediately after successful creation
      setStats((previousStats) => ({
        ...previousStats,
        totalLinks: previousStats.totalLinks + 1
      }));

      setUrl("");

    } catch (err) {
      console.error("URL Shortening Error:", err);
      setError(
        err.message || "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!generatedLink) return;

    try {
      await navigator.clipboard.writeText(generatedLink.shortUrl);
      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch (err) {
      setError("Unable to copy the link. Please copy it manually.");
    }
  };

  const handleOpen = (url) => {
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <DashboardLayout>
      <div className="dashboard-content">

        {/* Page Heading */}
        <div className="dashboard-header">
          <div>
            <h1>Dashboard</h1>
            <p>Welcome back! Here's an overview of your SnapURL activity.</p>
          </div>

          <div className="dashboard-date">
            <span>◷</span>
            Your workspace
          </div>
        </div>

        {/* Statistics */}
        <section className="dashboard-stats">

          <div className="stat-card">
            <div className="stat-card-top">
              <span className="stat-label">Total Links</span>
              <span className="stat-icon green">↗</span>
            </div>

            <h2>
              {statsLoading ? "..." : statsError ? "--" : stats.totalLinks}
            </h2>

            <p>Your shortened URLs</p>
          </div>

          <div className="stat-card">
            <div className="stat-card-top">
              <span className="stat-label">Total Clicks</span>
              <span className="stat-icon blue">⌁</span>
            </div>

            <h2>
              {statsLoading ? "..." : statsError ? "--" : stats.totalClicks}
            </h2>

            <p>Total link visits</p>
          </div>

        </section>

        {statsError && (
          <p role="alert" style={{ color: "#dc2626", marginTop: "10px" }}>
            Unable to load statistics: {statsError}
          </p>
        )}

        {/* Quick Shorten */}
        <section className="quick-shorten-section">

          <div className="section-heading">
            <div>
              <h2>Shorten a URL</h2>
              <p>Turn your long URL into a short, shareable link.</p>
            </div>

            <span className="quick-shorten-badge">Quick Action</span>
          </div>

          <form className="quick-shorten-form" onSubmit={handleShorten}>
            <div className="url-input-wrapper">
              <span className="url-input-icon">↗</span>

              <input
                type="url"
                placeholder="Paste your long URL here..."
                value={url}
                onChange={(e) => {
                  setUrl(e.target.value);
                  setError("");
                }}
                required
              />
            </div>

            <button
              type="submit"
              className="shorten-button"
              disabled={loading}
            >
              {loading ? "Shortening..." : "Shorten URL"}
              {!loading && <span>→</span>}
            </button>
          </form>

          {error && (
            <p
              role="alert"
              style={{ color: "#dc2626", marginTop: "12px" }}
            >
              {error}
            </p>
          )}

          <p className="quick-shorten-hint">
            Simple, fast and easy to share.
          </p>

          {/* Generated URL Result */}
          {generatedLink && (
            <div
              style={{
                marginTop: "20px",
                padding: "18px",
                border: "1px solid #d1fae5",
                borderRadius: "12px",
                background: "#f0fdf4"
              }}
            >
              <h3 style={{ marginTop: 0, color: "#166534" }}>
                ✓ Your short URL is ready!
              </h3>

              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  gap: "12px"
                }}
              >
                <a
                  href={generatedLink.shortUrl}
                  target="_blank"
                  rel="noreferrer"
                  style={{
                    color: "#15803d",
                    fontWeight: "600",
                    overflowWrap: "anywhere"
                  }}
                >
                  {generatedLink.shortUrl}
                </a>

                <button
                  type="button"
                  className="copy-link-button"
                  onClick={handleCopy}
                >
                  {copied ? "✓ Copied" : "Copy"}
                </button>

                <button
                  type="button"
                  className="open-link-button"
                  onClick={() => handleOpen(generatedLink.shortUrl)}
                  title="Open short URL"
                >
                  ↗
                </button>
              </div>
            </div>
          )}

        </section>

        {/* Recent Links */}
        <section className="recent-links-section">

          <div className="section-heading">
            <div>
              <h2>Recent Links</h2>
              <p>Your recently created shortened URLs.</p>
            </div>

            <Link to="/links" className="view-all-link">
              View all links →
            </Link>
          </div>

          {recentLinks.length > 0 ? (
            <div className="links-list">
              {recentLinks.map((link) => (
                <article className="link-card" key={link.id}>

                  <div className="link-card-main">
                    <div className="link-card-icon">↗</div>

                    <div className="link-card-information">
                      <div className="short-url-row">
                        <a
                          href={link.shortUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="link-short-url"
                        >
                          {link.shortUrl}
                        </a>

                        <button
                          type="button"
                          className="copy-link-button"
                          onClick={async () => {
                            try {
                              await navigator.clipboard.writeText(link.shortUrl);
                            } catch {
                              alert("Unable to copy the link.");
                            }
                          }}
                        >
                          Copy
                        </button>
                      </div>

                      <p className="link-original-url" title={link.originalUrl}>
                        {link.originalUrl}
                      </p>

                      <div className="link-card-meta">
                        <span>◷ {link.createdAt}</span>
                        <span>⌁ {link.clicks} clicks</span>
                      </div>
                    </div>
                  </div>

                  <div className="link-card-actions">
                    <button
                      type="button"
                      className="open-link-button"
                      onClick={() => handleOpen(link.shortUrl)}
                    >
                      ↗
                    </button>
                  </div>

                </article>
              ))}
            </div>
          ) : (
            <div className="recent-links-empty">
              <div className="empty-link-icon">↗</div>

              <h3>No links created yet</h3>

              <p>
                Your recently shortened URLs will appear here.
                Create your first short link to get started.
              </p>
            </div>
          )}

        </section>

      </div>
    </DashboardLayout>
  );
}

export default Dashboard;
