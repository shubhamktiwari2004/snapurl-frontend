
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import DashboardLayout from "../components/DashboardLayout";

const API_BASE = "http://snapurl.com:8081";

function MyLinks() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [copiedId, setCopiedId] = useState(null);

  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchMyLinks();
  }, []);

  const fetchMyLinks = async () => {
    try {
      setLoading(true);
      setError("");

      // Read JWT from the same storage used by Login.jsx
      const token =
        localStorage.getItem("token") ||
        sessionStorage.getItem("token");

      if (!token) {
        throw new Error("Please log in to view your links.");
      }

      const response = await fetch(`${API_BASE}/api/v1/my-urls`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          Accept: "application/json"
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to fetch your links."
        );
      }

      // Handle common API response formats
      const urlList = Array.isArray(data)
        ? data
        : data.urls ||
          data.links ||
          data.userUrls ||
          data.content ||
          data.data ||
          [];

      if (!Array.isArray(urlList)) {
        throw new Error("Unexpected response format from server.");
      }

      const formattedLinks = urlList.map((item, index) => {
        const shortCode =
          item.shortCode ||
          item.short_code ||
          item.code ||
          "";

        const shortUrl =
          item.shortUrl ||
          item.shortenedUrl ||
          item.shortenedURL ||
          item.shortLink ||
          (shortCode ? `${API_BASE}/${shortCode}` : "");

        const originalUrl =
          item.originalUrl ||
          item.originalURL ||
          item.longUrl ||
          item.originalLink ||
          "";

        const rawDate =
          item.createdAt ||
          item.createdDate ||
          item.creationDate ||
          item.createdOn;

        const createdAt = rawDate
          ? new Date(rawDate).toLocaleDateString("en-IN", {
              day: "2-digit",
              month: "short",
              year: "numeric"
            })
          : "Date unavailable";

        return {
          id: item.id || item.urlId || item.url_id || shortCode || index,
          shortCode,
          shortUrl,
          originalUrl,
          createdAt,
          clicks: Number(
            item.clicks ??
            item.clickCount ??
            item.totalClicks ??
            0
          )
        };
      });

      setLinks(formattedLinks);

    } catch (err) {
      console.error("My Links API Error:", err);
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const filteredLinks = links.filter((link) => {
    const matchesSearch =
      link.originalUrl.toLowerCase().includes(search.toLowerCase()) ||
      link.shortUrl.toLowerCase().includes(search.toLowerCase()) ||
      link.shortCode.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === "all" ||
      (filter === "clicked" && link.clicks > 0) ||
      (filter === "unclicked" && link.clicks === 0);

    return matchesSearch && matchesFilter;
  });

  const handleCopy = async (link) => {
    try {
      await navigator.clipboard.writeText(link.shortUrl);
      setCopiedId(link.id);

      setTimeout(() => {
        setCopiedId(null);
      }, 2000);
    } catch (error) {
      alert("Unable to copy the link. Please copy it manually.");
    }
  };

  const handleOpen = (url) => {
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <DashboardLayout>
      <div className="dashboard-content my-links-content">

        {/* Header */}
        <div className="my-links-header">
          <div>
            <h1>My Links</h1>
            <p>Manage and organize all your shortened URLs.</p>
          </div>

          <div className="my-links-total">
            <span>{links.length}</span>
            Total Links
          </div>
        </div>

        {/* Search and Controls */}
        <section className="links-toolbar">
          <div className="links-search">
            <span>⌕</span>
            <input
              type="text"
              placeholder="Search by short URL or original URL..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            {search && (
              <button
                type="button"
                className="clear-search"
                onClick={() => setSearch("")}
              >
                ×
              </button>
            )}
          </div>

          <div className="links-controls">
            <div className="filter-wrapper">
              <span>☷</span>
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                <option value="all">All Links</option>
                <option value="clicked">Clicked</option>
                <option value="unclicked">Not Clicked</option>
              </select>
            </div>
          </div>
        </section>

        {/* Links Heading */}
        <div className="links-list-heading">
          <div>
            <h2>All Links</h2>
            <p>
              Showing {filteredLinks.length} of {links.length} links
            </p>
          </div>
        </div>

        {/* Links List */}
        <section className="links-list">

          {loading ? (
            <div className="my-links-empty">
              <h3>Loading your links...</h3>
              <p>Please wait while we fetch your URLs.</p>
            </div>

          ) : error ? (
            <div className="my-links-empty">
              <h3>Unable to load links</h3>
              <p>{error}</p>
              <button
                className="reset-filter-button"
                onClick={fetchMyLinks}
              >
                Try Again
              </button>
            </div>

          ) : filteredLinks.length > 0 ? (
            filteredLinks.map((link) => (
              <article className="link-card" key={link.id}>

                <div className="link-card-main">
                  <div className="link-card-icon">
                    ↗
                  </div>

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
                        className="copy-link-button"
                        onClick={() => handleCopy(link)}
                        type="button"
                      >
                        {copiedId === link.id ? "✓ Copied" : "Copy"}
                      </button>
                    </div>

                    <p
                      className="link-original-url"
                      title={link.originalUrl}
                    >
                      {link.originalUrl}
                    </p>

                    <div className="link-card-meta">
                      <span>
                        <span className="meta-icon">◷</span>
                        {link.createdAt}
                      </span>

                      <span>
                        <span className="meta-icon">⌁</span>
                        {link.clicks} clicks
                      </span>
                    </div>

                  </div>
                </div>

                <div className="link-card-actions">
                  <button
                    type="button"
                    className="open-link-button"
                    onClick={() => handleOpen(link.originalUrl)}
                    title="Open original URL"
                  >
                    ↗
                  </button>

                  <Link
                    to={`/links/${link.id}`}
                    className="details-link-button"
                  >
                    Details →
                  </Link>
                </div>

              </article>
            ))

          ) : (
            <div className="my-links-empty">
              <div className="empty-link-icon">↗</div>

              <h3>
                {search || filter !== "all"
                  ? "No matching links found"
                  : "No links created yet"}
              </h3>

              <p>
                {search || filter !== "all"
                  ? "Try changing your search or filter."
                  : "Your shortened URLs will appear here once you create them."}
              </p>

              {(search || filter !== "all") && (
                <button
                  className="reset-filter-button"
                  onClick={() => {
                    setSearch("");
                    setFilter("all");
                  }}
                >
                  Clear filters
                </button>
              )}
            </div>
          )}

        </section>
      </div>
    </DashboardLayout>
  );
}

export default MyLinks;
