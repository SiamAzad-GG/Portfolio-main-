import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  GripVertical,
  ImagePlus,
  KeyRound,
  Link2,
  Lock,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  defaultProjects,
  getAdminPasscode,
  loadProjects,
  normalizeUrl,
  resetProjects,
  saveProjects,
  setAdminPasscode,
  type Project,
  type ProjectLink,
} from "@/lib/projectsStore";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin Project Manager — Siam Azad" },
      {
        name: "description",
        content: "Password-protected portfolio project manager for Siam Azad.",
      },
      { property: "og:title", content: "Admin Project Manager — Siam Azad" },
      { property: "og:description", content: "Password-protected portfolio project manager." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Admin,
});

const SESSION_UNLOCK_KEY = "portfolio.admin.unlocked.v1";
const CATEGORY_PRESETS = ["Design", "Development", "App", "Editing"];

const blank = (): Project => ({
  id: crypto.randomUUID(),
  title: "New Project",
  category: "Design",
  description: "",
  longDescription: "",
  tags: [],
  thumbnail: "",
  images: [],
  link: "#",
  linkLabel: "View Project",
  extraLinks: [],
  showcase: false,
  visible: true,
  order: 999,
});

function compressImageFile(file: File, onDone: (dataUrl: string) => void) {
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      const scale = Math.min(1, 1200 / img.width);
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext("2d")?.drawImage(img, 0, 0, canvas.width, canvas.height);
      onDone(canvas.toDataURL("image/webp", 0.85));
    };
    img.src = String(reader.result);
  };
  reader.readAsDataURL(file);
}

function Admin() {
  const [unlocked, setUnlocked] = useState(false);
  const [pass, setPass] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [authError, setAuthError] = useState(false);
  const [projects, setProjects] = useState<Project[]>([]);
  const [editing, setEditing] = useState<Project | null>(null);
  const [inlineTitleId, setInlineTitleId] = useState<string | null>(null);
  const [inlineTitleVal, setInlineTitleVal] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [notice, setNotice] = useState<string>("");
  const [showPassModal, setShowPassModal] = useState(false);
  const [newPass, setNewPass] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setProjects(loadProjects());
    try {
      if (sessionStorage.getItem(SESSION_UNLOCK_KEY) === "1") {
        setUnlocked(true);
      }
    } catch {
      // ignore sessionStorage errors
    }
  }, []);

  const flashNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice((curr) => (curr === msg ? "" : curr)), 3200);
  };

  const persist = (
    next: Project[],
    message = "Saved — live on your Portfolio Projects section.",
  ) => {
    const sorted = next.map((p, i) => ({ ...p, order: i }));
    setProjects(sorted);
    saveProjects(sorted);
    flashNotice(message);
  };

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    const expected = getAdminPasscode();
    if (pass === expected) {
      setUnlocked(true);
      setAuthError(false);
      try {
        sessionStorage.setItem(SESSION_UNLOCK_KEY, "1");
      } catch {
        // ignore
      }
    } else {
      setAuthError(true);
    }
  };

  const handleLock = () => {
    setUnlocked(false);
    setPass("");
    try {
      sessionStorage.removeItem(SESSION_UNLOCK_KEY);
    } catch {
      // ignore
    }
  };

  if (!unlocked) {
    return (
      <main className="admin-lock">
        <div className="glass admin-lock-card">
          <span>ADMIN ACCESS</span>
          <h1>Project Manager</h1>
          <p>Enter your admin password to add or edit projects, titles, images, and links.</p>
          <form onSubmit={handleUnlock} className="admin-lock-form">
            <div className="admin-pass-field">
              <input
                type={showPass ? "text" : "password"}
                value={pass}
                onChange={(e) => {
                  setPass(e.target.value);
                  setAuthError(false);
                }}
                placeholder="Enter password (default: siam)"
                autoFocus
              />
              <button
                type="button"
                className="admin-pass-toggle"
                onClick={() => setShowPass((v) => !v)}
                aria-label={showPass ? "Hide password" : "Show password"}
              >
                {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            <Button type="submit">
              <Lock size={16} /> Unlock Admin
            </Button>
          </form>
          {authError && (
            <small className="admin-auth-error">
              Incorrect password. Default password is “siam” (unless changed in Admin settings).
            </small>
          )}
          <div className="admin-lock-back">
            <Link to="/">
              <ArrowLeft size={15} /> Back to Portfolio
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(projects, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "projects.json";
    a.click();
    URL.revokeObjectURL(a.href);
    flashNotice("Exported projects.json");
  };

  const importJson = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (Array.isArray(parsed)) {
          persist(parsed, "Imported projects successfully.");
        } else {
          flashNotice("Invalid JSON format: expected an array of projects.");
        }
      } catch {
        flashNotice("That JSON file could not be read.");
      }
    };
    reader.readAsText(file);
  };

  const move = (from: number, to: number) => {
    const item = projects[from];
    if (!item || to < 0 || to >= projects.length) return;
    const next = projects.filter((_, index) => index !== from);
    next.splice(to, 0, item);
    persist(next, "Project order updated.");
  };

  const saveInlineTitle = (id: string) => {
    const clean = inlineTitleVal.trim();
    if (clean) {
      persist(
        projects.map((x) => (x.id === id ? { ...x, title: clean } : x)),
        `Renamed project to "${clean}".`,
      );
    }
    setInlineTitleId(null);
  };

  const handleQuickImageUpload = (projectId: string, file: File) => {
    compressImageFile(file, (dataUrl) => {
      persist(
        projects.map((x) => (x.id === projectId ? { ...x, thumbnail: dataUrl } : x)),
        "Project image updated.",
      );
    });
  };

  return (
    <main className="admin">
      <header>
        <div>
          <Link to="/">
            <ArrowLeft size={16} /> Back to Portfolio
          </Link>
          <span>ADMIN PROJECT STUDIO</span>
          <h1>Manage Projects ({projects.length})</h1>
        </div>
        <div className="admin-header-actions">
          <Button variant="glass" onClick={() => setShowPassModal(true)}>
            <KeyRound size={16} /> Change Password
          </Button>
          <Button variant="glass" onClick={handleLock}>
            <Lock size={16} /> Lock
          </Button>
          <Button onClick={() => setEditing(blank())}>
            <Plus size={18} /> Add New Project
          </Button>
        </div>
      </header>

      <div className="admin-banner">
        <div>
          <strong>Live Sync Active:</strong> Everything you add or edit here (titles, images, links,
          categories, descriptions, and showcase status) automatically updates the{" "}
          <Link to="/" hash="project" className="admin-inline-link">
            Projects section
          </Link>
          .
        </div>
        {notice && <span className="admin-toast">{notice}</span>}
      </div>

      <div className="admin-tools">
        <Button onClick={() => setEditing(blank())}>
          <Plus size={16} /> Add Project
        </Button>
        <Button variant="glass" onClick={exportJson}>
          <Download size={16} /> Export JSON
        </Button>
        <Button variant="glass" onClick={() => fileRef.current?.click()}>
          <Upload size={16} /> Import JSON
        </Button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json"
          hidden
          onChange={(e) => e.target.files?.[0] && importJson(e.target.files[0])}
        />
        <Button
          variant="glass"
          onClick={() => {
            navigator.clipboard.writeText(JSON.stringify(projects, null, 2));
            flashNotice("Copied project JSON to clipboard.");
          }}
        >
          <Copy size={16} /> Copy JSON
        </Button>
        {confirmReset ? (
          <div className="admin-inline-confirm">
            <span>Reset all to defaults?</span>
            <Button
              variant="danger"
              onClick={() => {
                resetProjects();
                setProjects(defaultProjects);
                setConfirmReset(false);
                flashNotice("Reset projects to defaults.");
              }}
            >
              Yes, Reset
            </Button>
            <Button variant="glass" onClick={() => setConfirmReset(false)}>
              Cancel
            </Button>
          </div>
        ) : (
          <Button variant="glass" onClick={() => setConfirmReset(true)}>
            <RotateCcw size={16} /> Reset Defaults
          </Button>
        )}
      </div>

      <div className="admin-list">
        {projects.map((p, i) => {
          const cover = p.thumbnail || p.images?.[0] || "";
          const isRenaming = inlineTitleId === p.id;
          const isDeleting = confirmDeleteId === p.id;

          return (
            <article className="glass admin-row" key={p.id}>
              <GripVertical className="admin-grip" />

              <label
                className={`mini-art art-${i % 6} admin-thumb-label`}
                title="Click to upload image"
              >
                {cover ? (
                  <img src={cover} alt={p.title} className="admin-mini-img" />
                ) : (
                  <span>{String(i + 1).padStart(2, "0")}</span>
                )}
                <input
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={(e) =>
                    e.target.files?.[0] && handleQuickImageUpload(p.id, e.target.files[0])
                  }
                />
                <span className="admin-thumb-overlay">
                  <ImagePlus size={14} />
                </span>
              </label>

              <div className="admin-row-main">
                {isRenaming ? (
                  <div className="admin-inline-title-edit">
                    <input
                      value={inlineTitleVal}
                      onChange={(e) => setInlineTitleVal(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") saveInlineTitle(p.id);
                        if (e.key === "Escape") setInlineTitleId(null);
                      }}
                      autoFocus
                    />
                    <Button variant="icon" onClick={() => saveInlineTitle(p.id)} title="Save title">
                      <Check size={15} />
                    </Button>
                    <Button variant="glass" onClick={() => setInlineTitleId(null)} title="Cancel">
                      <X size={15} />
                    </Button>
                  </div>
                ) : (
                  <div className="admin-title-line">
                    <strong>{p.title}</strong>
                    <button
                      type="button"
                      className="admin-rename-btn"
                      onClick={() => {
                        setInlineTitleId(p.id);
                        setInlineTitleVal(p.title);
                      }}
                      title="Quick edit title"
                    >
                      <Pencil size={13} /> Rename
                    </button>
                  </div>
                )}
                <div className="admin-meta-line">
                  <span className="admin-cat-badge">{p.category}</span>
                  {p.link && p.link !== "#" && (
                    <a
                      href={normalizeUrl(p.link)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="admin-link-pill"
                    >
                      <Link2 size={12} /> {p.link} <ExternalLink size={11} />
                    </a>
                  )}
                  {(p.extraLinks?.length ?? 0) > 0 && (
                    <span className="admin-sub-count">+{p.extraLinks?.length} extra link(s)</span>
                  )}
                  {(p.images?.length ?? 0) > 0 && (
                    <span className="admin-sub-count">+{p.images?.length} gallery image(s)</span>
                  )}
                </div>
              </div>

              <div className="admin-toggles">
                <label>
                  <input
                    type="checkbox"
                    checked={p.showcase}
                    onChange={() =>
                      persist(
                        projects.map((x) => (x.id === p.id ? { ...x, showcase: !x.showcase } : x)),
                      )
                    }
                  />{" "}
                  Orbit Showcase
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={p.visible}
                    onChange={() =>
                      persist(
                        projects.map((x) => (x.id === p.id ? { ...x, visible: !x.visible } : x)),
                      )
                    }
                  />{" "}
                  Visible
                </label>
              </div>

              <div className="reorder">
                <Button variant="icon" disabled={i === 0} onClick={() => move(i, i - 1)}>
                  ↑
                </Button>
                <Button
                  variant="icon"
                  disabled={i === projects.length - 1}
                  onClick={() => move(i, i + 1)}
                >
                  ↓
                </Button>
              </div>

              <Button variant="glass" onClick={() => setEditing(p)}>
                <Pencil size={15} /> Edit All
              </Button>

              {isDeleting ? (
                <div className="admin-delete-confirm">
                  <Button
                    variant="danger"
                    onClick={() => {
                      persist(
                        projects.filter((x) => x.id !== p.id),
                        `Deleted "${p.title}".`,
                      );
                      setConfirmDeleteId(null);
                    }}
                  >
                    Confirm
                  </Button>
                  <Button variant="glass" onClick={() => setConfirmDeleteId(null)}>
                    Cancel
                  </Button>
                </div>
              ) : (
                <Button
                  variant="danger"
                  onClick={() => setConfirmDeleteId(p.id)}
                  aria-label={`Delete ${p.title}`}
                  title="Delete project"
                >
                  <Trash2 size={16} />
                </Button>
              )}
            </article>
          );
        })}
      </div>

      {editing && (
        <Editor
          project={editing}
          onClose={() => setEditing(null)}
          onSave={(p) => {
            persist(
              projects.some((x) => x.id === p.id)
                ? projects.map((x) => (x.id === p.id ? p : x))
                : [...projects, p],
              `Saved "${p.title}".`,
            );
            setEditing(null);
          }}
        />
      )}

      {showPassModal && (
        <div className="modal-backdrop" onClick={() => setShowPassModal(false)}>
          <form
            className="glass editor admin-pass-modal"
            onClick={(e) => e.stopPropagation()}
            onSubmit={(e) => {
              e.preventDefault();
              if (!newPass.trim()) return;
              setAdminPasscode(newPass);
              setNewPass("");
              setShowPassModal(false);
              flashNotice("Admin password updated.");
            }}
          >
            <h2>Change Admin Password</h2>
            <p>Set a new plain password for unlocking this Admin section on this browser.</p>
            <label>
              New Password
              <input
                type="text"
                value={newPass}
                onChange={(e) => setNewPass(e.target.value)}
                placeholder="Enter new password"
                required
                autoFocus
              />
            </label>
            <div className="editor-actions">
              <Button type="button" variant="glass" onClick={() => setShowPassModal(false)}>
                Cancel
              </Button>
              <Button type="submit">Save Password</Button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}

function Editor({
  project,
  onClose,
  onSave,
}: {
  project: Project;
  onClose: () => void;
  onSave: (p: Project) => void;
}) {
  const [p, setP] = useState<Project>(() => ({
    ...project,
    images: project.images ?? [],
    linkLabel: project.linkLabel || "View Project",
    extraLinks: project.extraLinks ?? [],
  }));
  const [tagInput, setTagInput] = useState(() => project.tags.join(", "));
  const [galleryUrlInput, setGalleryUrlInput] = useState("");

  const set = <K extends keyof Project>(key: K, value: Project[K]) =>
    setP((prev) => ({ ...prev, [key]: value }));

  const handleThumbUpload = (file: File) => {
    compressImageFile(file, (dataUrl) => set("thumbnail", dataUrl));
  };

  const handleGalleryUpload = (files: FileList) => {
    Array.from(files).forEach((file) => {
      compressImageFile(file, (dataUrl) => {
        setP((prev) => ({ ...prev, images: [...(prev.images ?? []), dataUrl] }));
      });
    });
  };

  const addGalleryUrl = () => {
    const clean = galleryUrlInput.trim();
    if (!clean) return;
    set("images", [...(p.images ?? []), clean]);
    setGalleryUrlInput("");
  };

  const removeGalleryImage = (idx: number) => {
    set(
      "images",
      (p.images ?? []).filter((_, i) => i !== idx),
    );
  };

  const updateExtraLink = (idx: number, field: keyof ProjectLink, val: string) => {
    const next = [...(p.extraLinks ?? [])];
    const current = next[idx] ?? { label: "", url: "" };
    next[idx] = { ...current, [field]: val };
    set("extraLinks", next);
  };

  const addExtraLink = () => {
    set("extraLinks", [...(p.extraLinks ?? []), { label: "GitHub / Live Demo", url: "" }]);
  };

  const removeExtraLink = (idx: number) => {
    set(
      "extraLinks",
      (p.extraLinks ?? []).filter((_, i) => i !== idx),
    );
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <form
        className="glass editor"
        onSubmit={(e) => {
          e.preventDefault();
          const cleanedTags = tagInput
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean);
          onSave({
            ...p,
            tags: cleanedTags,
            extraLinks: (p.extraLinks ?? []).filter((l) => l.url.trim()),
          });
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="editor-head">
          <h2>{p.title ? `Edit: ${p.title}` : "Add Project"}</h2>
          <Button type="button" variant="icon" onClick={onClose} aria-label="Close">
            <X />
          </Button>
        </div>

        <div className="editor-grid-2">
          <label>
            Project Title
            <input
              value={p.title}
              onChange={(e) => set("title", e.target.value)}
              placeholder="e.g., Branding Design"
              required
            />
          </label>

          <label>
            Category
            <div className="editor-cat-row">
              <input
                list="project-categories"
                value={p.category}
                onChange={(e) => set("category", e.target.value)}
                placeholder="Design, Development, App, Editing..."
                required
              />
              <datalist id="project-categories">
                {CATEGORY_PRESETS.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </div>
          </label>
        </div>

        <label>
          Card Summary (shown on the project card)
          <textarea
            value={p.description}
            onChange={(e) => set("description", e.target.value)}
            placeholder="Brief description shown in the project grid..."
            required
          />
        </label>

        <label>
          Detailed Description (shown when user clicks the project)
          <textarea
            value={p.longDescription || ""}
            onChange={(e) => set("longDescription", e.target.value)}
            placeholder="Full story, tools used, or project breakdown..."
          />
        </label>

        <label>
          Tags (comma separated)
          <input
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            placeholder="Photoshop, React, Python, After Effects"
          />
        </label>

        <div className="editor-section-box">
          <h3>
            <Link2 size={16} /> Links & Buttons
          </h3>
          <div className="editor-grid-2">
            <label>
              Main Project Link (URL)
              <input
                value={p.link}
                onChange={(e) => set("link", e.target.value)}
                placeholder="https://github.com/... or https://..."
              />
            </label>
            <label>
              Button Text
              <input
                value={p.linkLabel || ""}
                onChange={(e) => set("linkLabel", e.target.value)}
                placeholder="View Project"
              />
            </label>
          </div>

          <div className="editor-extra-links">
            <div className="editor-subhead">
              <span>Additional Links (GitHub, Live Demo, Video, Behance, etc.)</span>
              <Button type="button" variant="glass" onClick={addExtraLink}>
                <Plus size={14} /> Add Link
              </Button>
            </div>
            {(p.extraLinks ?? []).map((item, idx) => (
              <div className="editor-extra-link-row" key={idx}>
                <input
                  value={item.label}
                  onChange={(e) => updateExtraLink(idx, "label", e.target.value)}
                  placeholder="Label (e.g. GitHub)"
                />
                <input
                  value={item.url}
                  onChange={(e) => updateExtraLink(idx, "url", e.target.value)}
                  placeholder="https://..."
                />
                <Button
                  type="button"
                  variant="danger"
                  onClick={() => removeExtraLink(idx)}
                  aria-label="Remove link"
                >
                  <Trash2 size={14} />
                </Button>
              </div>
            ))}
          </div>
        </div>

        <div className="editor-section-box">
          <h3>
            <ImagePlus size={16} /> Cover Image & Gallery
          </h3>
          <div className="editor-grid-2">
            <label>
              Cover Image URL
              <input
                value={p.thumbnail.startsWith("data:") ? "" : p.thumbnail}
                onChange={(e) => set("thumbnail", e.target.value)}
                placeholder={
                  p.thumbnail.startsWith("data:")
                    ? "Using uploaded image (paste URL to replace)"
                    : "https://example.com/image.png"
                }
              />
            </label>
            <label>
              Or Upload Cover Image from Device
              <input
                type="file"
                accept="image/*"
                onChange={(e) => e.target.files?.[0] && handleThumbUpload(e.target.files[0])}
              />
            </label>
          </div>

          {p.thumbnail && (
            <div className="editor-img-preview">
              <img src={p.thumbnail} alt="Cover preview" />
              <Button type="button" variant="danger" onClick={() => set("thumbnail", "")}>
                <Trash2 size={14} /> Remove Cover Image
              </Button>
            </div>
          )}

          <div className="editor-gallery-block">
            <span>Extra Gallery Images (shown inside project popup)</span>
            <div className="editor-gallery-controls">
              <input
                value={galleryUrlInput}
                onChange={(e) => setGalleryUrlInput(e.target.value)}
                placeholder="Paste image URL and click Add..."
              />
              <Button type="button" variant="glass" onClick={addGalleryUrl}>
                Add URL
              </Button>
              <label className="button button-glass editor-upload-btn">
                <Upload size={14} /> Upload Images
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  hidden
                  onChange={(e) => e.target.files && handleGalleryUpload(e.target.files)}
                />
              </label>
            </div>

            {(p.images?.length ?? 0) > 0 && (
              <div className="editor-gallery-grid">
                {(p.images ?? []).map((img, idx) => (
                  <div className="editor-gallery-item" key={idx}>
                    <img src={img} alt={`Gallery ${idx + 1}`} />
                    <button
                      type="button"
                      onClick={() => removeGalleryImage(idx)}
                      aria-label="Remove image"
                    >
                      <X size={12} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="checks">
          <label>
            <input
              type="checkbox"
              checked={p.showcase}
              onChange={(e) => set("showcase", e.target.checked)}
            />{" "}
            Show in Top Orbit Showcase
          </label>
          <label>
            <input
              type="checkbox"
              checked={p.visible}
              onChange={(e) => set("visible", e.target.checked)}
            />{" "}
            Visible on Portfolio
          </label>
        </div>

        <div className="editor-actions">
          <Button type="button" variant="glass" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">Save Project</Button>
        </div>
      </form>
    </div>
  );
}
