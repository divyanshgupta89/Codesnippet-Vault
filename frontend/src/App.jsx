import React, { useCallback, useEffect, useMemo, useState } from "react";
import api from "./api";
import { LANGUAGES, STARTER_SNIPPET } from "./constants";

const emptyForm = {
  title: "",
  description: "",
  language: "javascript",
  category: "general",
  tags: "",
  sourceUrl: "",
  code: "",
  isPublic: false,
  versionNote: "",
};

function formatDate(value) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function classNames(...items) {
  return items.filter(Boolean).join(" ");
}

async function copyText(text) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const textarea = document.createElement("textarea");
  textarea.value = text;
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand("copy");
  document.body.removeChild(textarea);
}

function toTagString(tags) {
  return Array.isArray(tags) ? tags.join(", ") : tags || "";
}

function PublicSnippetView({ shareId }) {
  const [snippet, setSnippet] = useState(null);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api
      .publicSnippet(shareId)
      .then((data) => {
        if (!active) return;
        setSnippet(data);
        setStatus("success");
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message);
        setStatus("error");
      });
    return () => {
      active = false;
    };
  }, [shareId]);

  return (
    <main className="public-shell">
      <section className="public-card">
        <div className="brand-row center">
          <div className="brand-mark">{`</>`}</div>
          <div>
            <p className="eyebrow">Public snippet</p>
            <h1>CodeSnippet Vault</h1>
          </div>
        </div>

        {status === "loading" && <div className="empty-state">Loading shared snippet...</div>}
        {status === "error" && <div className="error-box">{error}</div>}
        {snippet && (
          <article className="shared-snippet">
            <div className="card-topline">
              <span className="pill">{snippet.language}</span>
              <span className="muted">By {snippet.user?.name || "Developer"}</span>
            </div>
            <h2>{snippet.title}</h2>
            {snippet.description && <p className="muted big-muted">{snippet.description}</p>}
            <CodeBlock code={snippet.code} language={snippet.language} />
            <div className="tag-row">
              {(snippet.tags || []).map((tag) => (
                <span key={tag} className="tag">#{tag}</span>
              ))}
            </div>
            <button className="primary-btn wide" onClick={() => copyText(snippet.code)}>
              Copy code
            </button>
          </article>
        )}
      </section>
    </main>
  );
}

function AuthScreen({ onAuth }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = mode === "login" ? await api.login(form) : await api.register(form);
      api.setToken(data.token);
      onAuth(data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-shell">
      <section className="hero-panel">
        <div className="brand-row">
          <div className="brand-mark">{`</>`}</div>
          <div>
            <p className="eyebrow">MERN developer tool</p>
            <h1>CodeSnippet Vault</h1>
          </div>
        </div>
        <h2>Save, search, version and share reusable code snippets like a real product.</h2>
        <p>
          Built with JWT auth, protected APIs, MongoDB indexing, public share links, pinned snippets,
          favorites, version history and a polished React dashboard.
        </p>
        <div className="feature-grid">
          <span>JWT Auth</span>
          <span>MongoDB Search</span>
          <span>Share Links</span>
          <span>Version History</span>
          <span>Tags & Filters</span>
          <span>Copy Tracking</span>
        </div>
      </section>

      <section className="auth-card">
        <div className="segmented">
          <button className={mode === "login" ? "active" : ""} onClick={() => setMode("login")}>
            Login
          </button>
          <button className={mode === "register" ? "active" : ""} onClick={() => setMode("register")}>
            Register
          </button>
        </div>
        <h2>{mode === "login" ? "Welcome back" : "Create account"}</h2>
        <form onSubmit={submit} className="form-stack">
          {mode === "register" && (
            <label>
              Name
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Divyansh Gupta" />
            </label>
          )}
          <label>
            Email
            <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" />
          </label>
          <label>
            Password
            <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Minimum 6 characters" />
          </label>
          {error && <div className="error-box">{error}</div>}
          <button className="primary-btn" disabled={loading}>
            {loading ? "Please wait..." : mode === "login" ? "Login" : "Create secure account"}
          </button>
        </form>
      </section>
    </main>
  );
}

function StatsCards({ stats }) {
  const cards = [
    ["Total snippets", stats?.total ?? 0],
    ["Public shares", stats?.publicCount ?? 0],
    ["Favorites", stats?.favoriteCount ?? 0],
    ["Code copies", stats?.totalCopies ?? 0],
  ];

  return (
    <div className="stats-grid">
      {cards.map(([label, value]) => (
        <div className="stat-card" key={label}>
          <p>{label}</p>
          <strong>{value}</strong>
        </div>
      ))}
    </div>
  );
}

function Filters({ filters, setFilters, resetPage }) {
  function update(key, value) {
    resetPage();
    setFilters((prev) => ({ ...prev, [key]: value }));
  }

  return (
    <section className="toolbar glass-card">
      <input placeholder="Search title, code, tags..." value={filters.search} onChange={(e) => update("search", e.target.value)} />
      <select value={filters.language} onChange={(e) => update("language", e.target.value)}>
        <option value="">All languages</option>
        {LANGUAGES.map((language) => (
          <option key={language} value={language}>{language}</option>
        ))}
      </select>
      <input placeholder="Category" value={filters.category} onChange={(e) => update("category", e.target.value)} />
      <input placeholder="Tag" value={filters.tag} onChange={(e) => update("tag", e.target.value)} />
      <select value={filters.sort} onChange={(e) => update("sort", e.target.value)}>
        <option value="updated">Recently updated</option>
        <option value="newest">Newest</option>
        <option value="oldest">Oldest</option>
        <option value="title">Title A-Z</option>
        <option value="copied">Most copied</option>
      </select>
      <button className={classNames("ghost-btn", filters.favorite === "true" && "selected")} onClick={() => update("favorite", filters.favorite === "true" ? "" : "true")}>
        Favorites
      </button>
      <button className={classNames("ghost-btn", filters.pinned === "true" && "selected")} onClick={() => update("pinned", filters.pinned === "true" ? "" : "true")}>
        Pinned
      </button>
    </section>
  );
}

function SnippetForm({ form, setForm, editingId, onSubmit, onCancel, loading }) {
  function update(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  return (
    <section className="editor-card glass-card">
      <div>
        <p className="eyebrow">{editingId ? "Update snippet" : "Create snippet"}</p>
        <h2>{editingId ? "Edit saved code" : "Add a reusable code block"}</h2>
      </div>

      <form onSubmit={onSubmit} className="snippet-form">
        <div className="two-col">
          <label>
            Title
            <input value={form.title} onChange={(e) => update("title", e.target.value)} placeholder="JWT auth middleware" />
          </label>
          <label>
            Language
            <select value={form.language} onChange={(e) => update("language", e.target.value)}>
              {LANGUAGES.map((language) => (
                <option key={language} value={language}>{language}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="two-col">
          <label>
            Category
            <input value={form.category} onChange={(e) => update("category", e.target.value)} placeholder="backend" />
          </label>
          <label>
            Tags
            <input value={form.tags} onChange={(e) => update("tags", e.target.value)} placeholder="node, jwt, security" />
          </label>
        </div>
        <label>
          Description
          <input value={form.description} onChange={(e) => update("description", e.target.value)} placeholder="Short use-case or notes" />
        </label>
        <label>
          Source URL / reference
          <input value={form.sourceUrl} onChange={(e) => update("sourceUrl", e.target.value)} placeholder="https://docs.example.com" />
        </label>
        {editingId && (
          <label>
            Version note
            <input value={form.versionNote} onChange={(e) => update("versionNote", e.target.value)} placeholder="What changed in this update?" />
          </label>
        )}
        <label>
          Code
          <textarea className="code-input" value={form.code} onChange={(e) => update("code", e.target.value)} placeholder="Paste your code here..." />
        </label>
        <label className="checkbox-row">
          <input type="checkbox" checked={form.isPublic} onChange={(e) => update("isPublic", e.target.checked)} />
          Make this snippet public and generate share link
        </label>
        <div className="button-row">
          <button className="primary-btn" disabled={loading}>{loading ? "Saving..." : editingId ? "Update snippet" : "Save snippet"}</button>
          <button type="button" className="ghost-btn" onClick={() => setForm({ ...emptyForm, ...STARTER_SNIPPET })}>Use starter example</button>
          {editingId && <button type="button" className="danger-light" onClick={onCancel}>Cancel edit</button>}
        </div>
      </form>
    </section>
  );
}

function CodeBlock({ code, language }) {
  return (
    <div className="code-shell">
      <div className="code-head">
        <span>{language}</span>
      </div>
      <pre><code>{code}</code></pre>
    </div>
  );
}

function SnippetCard({ snippet, onEdit, onDelete, onToggleFavorite, onTogglePin, onToggleShare, onCopy, onVersions }) {
  const shareUrl = snippet.shareId ? `${window.location.origin}/s/${snippet.shareId}` : "";

  return (
    <article className={classNames("snippet-card", snippet.isPinned && "pinned")}> 
      <div className="card-topline">
        <span className="pill">{snippet.language}</span>
        <span className="pill soft">{snippet.category || "general"}</span>
        {snippet.isPublic && <span className="pill public">public</span>}
      </div>
      <div className="snippet-title-row">
        <h3>{snippet.title}</h3>
        <button className={classNames("icon-btn", snippet.isFavorite && "hot")} onClick={() => onToggleFavorite(snippet._id)} title="Favorite">
          ★
        </button>
      </div>
      {snippet.description && <p className="snippet-description">{snippet.description}</p>}
      <CodeBlock code={snippet.code} language={snippet.language} />
      <div className="tag-row">
        {(snippet.tags || []).map((tag) => <span key={tag} className="tag">#{tag}</span>)}
      </div>
      <div className="meta-row">
        <span>Copied {snippet.copyCount || 0}x</span>
        <span>Updated {formatDate(snippet.updatedAt)}</span>
      </div>
      {shareUrl && (
        <div className="share-box">
          <input value={shareUrl} readOnly onFocus={(e) => e.target.select()} />
          <button className="mini-btn" onClick={() => copyText(shareUrl)}>Copy link</button>
        </div>
      )}
      <div className="button-row wrap">
        <button className="mini-btn" onClick={() => onCopy(snippet)}>Copy</button>
        <button className="mini-btn" onClick={() => onEdit(snippet)}>Edit</button>
        <button className="mini-btn" onClick={() => onVersions(snippet)}>Versions</button>
        <button className="mini-btn" onClick={() => onTogglePin(snippet._id)}>{snippet.isPinned ? "Unpin" : "Pin"}</button>
        <button className="mini-btn" onClick={() => onToggleShare(snippet._id)}>{snippet.isPublic ? "Unshare" : "Share"}</button>
        <button className="danger-light" onClick={() => onDelete(snippet._id)}>Delete</button>
      </div>
    </article>
  );
}

function VersionPanel({ data, onClose }) {
  if (!data) return null;
  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <aside className="drawer" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-head">
          <div>
            <p className="eyebrow">Version history</p>
            <h2>{data.title}</h2>
          </div>
          <button className="icon-btn" onClick={onClose}>×</button>
        </div>
        {!data.versions?.length && <div className="empty-state">No older versions yet. Edit the snippet once to create history.</div>}
        {data.versions?.map((version, index) => (
          <div className="version-card" key={`${version.changedAt}-${index}`}>
            <div className="card-topline">
              <span className="pill soft">v{data.versions.length - index}</span>
              <span className="muted">{formatDate(version.changedAt)}</span>
            </div>
            <strong>{version.note || "Saved before update"}</strong>
            <CodeBlock code={version.code} language={version.language} />
          </div>
        ))}
      </aside>
    </div>
  );
}

function Dashboard({ user, onLogout }) {
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [snippets, setSnippets] = useState([]);
  const [stats, setStats] = useState(null);
  const [filters, setFilters] = useState({ search: "", language: "", category: "", tag: "", favorite: "", pinned: "", sort: "updated" });
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [listLoading, setListLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [versionData, setVersionData] = useState(null);

  const query = useMemo(() => ({ ...filters, page, limit: 8 }), [filters, page]);

  const loadData = useCallback(async () => {
    setListLoading(true);
    setError("");
    try {
      const [snippetData, statData] = await Promise.all([api.listSnippets(query), api.stats()]);
      setSnippets(snippetData.items || []);
      setPages(snippetData.pages || 1);
      setStats(statData);
    } catch (err) {
      setError(err.message);
    } finally {
      setListLoading(false);
    }
  }, [query]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setNotice("");
    setLoading(true);
    try {
      const payload = {
        ...form,
        tags: form.tags,
        category: form.category || "general",
      };
      if (editingId) await api.updateSnippet(editingId, payload);
      else await api.createSnippet(payload);
      resetForm();
      setNotice(editingId ? "Snippet updated with version history." : "Snippet saved successfully.");
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleEdit(snippet) {
    setEditingId(snippet._id);
    setForm({
      title: snippet.title || "",
      description: snippet.description || "",
      language: snippet.language || "javascript",
      category: snippet.category || "general",
      tags: toTagString(snippet.tags),
      sourceUrl: snippet.sourceUrl || "",
      code: snippet.code || "",
      isPublic: Boolean(snippet.isPublic),
      versionNote: "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function quickAction(callback, successMessage) {
    setError("");
    setNotice("");
    try {
      await callback();
      setNotice(successMessage);
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete this snippet permanently?")) return;
    quickAction(() => api.deleteSnippet(id), "Snippet deleted.");
  }

  async function handleCopy(snippet) {
    await copyText(snippet.code);
    quickAction(() => api.trackCopy(snippet._id), "Code copied to clipboard.");
  }

  async function handleVersions(snippet) {
    try {
      const data = await api.versions(snippet._id);
      setVersionData(data);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand-row">
          <div className="brand-mark">{`</>`}</div>
          <div>
            <p className="eyebrow">Secure personal snippet manager</p>
            <h1>CodeSnippet Vault</h1>
          </div>
        </div>
        <div className="user-pill">
          <span>{user?.name}</span>
          <button onClick={onLogout}>Logout</button>
        </div>
      </header>

      <StatsCards stats={stats} />

      {error && <div className="error-box sticky-message">{error}</div>}
      {notice && <div className="success-box sticky-message">{notice}</div>}

      <SnippetForm form={form} setForm={setForm} editingId={editingId} onSubmit={handleSubmit} onCancel={resetForm} loading={loading} />

      <Filters filters={filters} setFilters={setFilters} resetPage={() => setPage(1)} />

      <section className="snippet-section">
        <div className="section-head">
          <div>
            <p className="eyebrow">Your library</p>
            <h2>Saved snippets</h2>
          </div>
          <div className="pager">
            <button className="mini-btn" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>Prev</button>
            <span>Page {page} / {pages}</span>
            <button className="mini-btn" disabled={page >= pages} onClick={() => setPage((p) => Math.min(pages, p + 1))}>Next</button>
          </div>
        </div>

        {listLoading && <div className="empty-state">Loading snippets...</div>}
        {!listLoading && snippets.length === 0 && <div className="empty-state">No snippets found. Create your first snippet above.</div>}
        <div className="snippet-grid">
          {snippets.map((snippet) => (
            <SnippetCard
              key={snippet._id}
              snippet={snippet}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onCopy={handleCopy}
              onVersions={handleVersions}
              onToggleFavorite={(id) => quickAction(() => api.toggleFavorite(id), "Favorite updated.")}
              onTogglePin={(id) => quickAction(() => api.togglePin(id), "Pin updated.")}
              onToggleShare={(id) => quickAction(() => api.toggleShare(id), "Sharing setting updated.")}
            />
          ))}
        </div>
      </section>

      <VersionPanel data={versionData} onClose={() => setVersionData(null)} />
    </main>
  );
}

function App() {
  const [user, setUser] = useState(null);
  const [booting, setBooting] = useState(true);
  const [bootError, setBootError] = useState("");
  const shareMatch = window.location.pathname.match(/^\/s\/([^/]+)/);
  const shareId = shareMatch?.[1] || "";

  useEffect(() => {
    if (shareId) {
      setBooting(false);
      return;
    }

    const token = localStorage.getItem("csv_token");
    if (!token) {
      setBooting(false);
      return;
    }

    api.setToken(token);
    api
      .me()
      .then((data) => setUser(data.user))
      .catch((err) => {
        api.setToken("");
        setBootError(err.message);
      })
      .finally(() => setBooting(false));
  }, [shareId]);

  if (shareId) return <PublicSnippetView shareId={shareId} />;

  if (booting) {
    return <div className="fullscreen-loader">Starting CodeSnippet Vault...</div>;
  }

  if (!user) {
    return (
      <>
        {bootError && <div className="boot-error">{bootError}</div>}
        <AuthScreen onAuth={setUser} />
      </>
    );
  }

  return (
    <Dashboard
      user={user}
      onLogout={() => {
        api.setToken("");
        setUser(null);
      }}
    />
  );
}

export default App;
