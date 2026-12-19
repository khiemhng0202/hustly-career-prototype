import React, { useState } from "react";
import {
  Upload,
  Plus,
  X,
  Search,
  FolderPlus,
  ExternalLink,
  Image as ImageIcon,
} from "lucide-react";
import { useApp, Button, Field, ImageUpload, Pill } from "./ui.jsx";
export function ProfilePhotoEditor({ src, onSave, close }) {
  const [value, setValue] = useState(src || "");
  return (
    <div className="avatar-editor">
      <ImageUpload label="Profile photo" value={value} onChange={setValue} />
      <div className="form-footer">
        <Button onClick={close}>Cancel</Button>
        <Button
          kind="white"
          onClick={() => {
            onSave(value);
            close();
          }}
        >
          Save photo
        </Button>
      </div>
    </div>
  );
}
export function FileUpload({
  label = "Upload file",
  accept = ".pdf,.doc,.docx,.pptx,.txt",
  value,
  onChange,
}) {
  const { mutate, run, toast } = useApp();
  const [busy, setBusy] = useState(false);
  return (
    <div className="file-upload">
      <label className="btn">
        <Upload size={16} />
        {busy ? "Uploading…" : label}
        <input
          type="file"
          accept={accept}
          disabled={busy}
          aria-label={label}
          onChange={(e) => {
            const file = e.target.files[0];
            if (!file) return;
            if (file.size > 5 * 1024 * 1024) {
              toast("Choose a file up to 5 MB");
              return;
            }
            setBusy(true);
            const reader = new FileReader();
            reader.onerror = () => {
              toast("Could not read file");
              setBusy(false);
            };
            reader.onload = () =>
              run(async () => {
                const uploaded = await mutate("/uploads", {
                  name: file.name,
                  type: file.type || "text/plain",
                  base64: String(reader.result).split(",")[1],
                });
                onChange(uploaded);
              }).finally(() => setBusy(false));
            reader.readAsDataURL(file);
          }}
        />
      </label>
      {value && (
        <div className="row">
          <a href={value.url} target="_blank" rel="noreferrer">
            {value.name} ↗
          </a>
          <small>{Math.ceil(value.size / 1024)} KB</small>
          <button
            type="button"
            aria-label="Remove file"
            onClick={() => onChange(null)}
          >
            <X size={15} />
          </button>
        </div>
      )}
    </div>
  );
}
export function ProjectPortfolioPicker({ onSave, close, selected = [] }) {
  const { db, setModal } = useApp();
  const [mode, setMode] = useState("choose"),
    [query, setQuery] = useState("");
  return mode === "choose" ? (
    <div className="portfolio-choices">
      <p>Join an existing project or start your own</p>
      <button onClick={() => setMode("browse")}>
        <Search size={23} />
        <div>
          <strong>Browse projects</strong>
          <p>Search projects already on hustly and add one to your profile.</p>
        </div>
      </button>
      <button onClick={() => setModal({ type: "createProject" })}>
        <FolderPlus size={23} />
        <div>
          <strong>Create project</strong>
          <p>Fill in your own project and optionally recruit teammates.</p>
        </div>
      </button>
    </div>
  ) : (
    <div className="portfolio-browser">
      <p>Search existing projects and add them to your profile</p>
      <div className="input-icon">
        <Search size={16} />
        <input
          aria-label="Search portfolio projects"
          placeholder="Search projects..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      {db.projects
        .filter((p) =>
          `${p.title} ${p.description}`
            .toLowerCase()
            .includes(query.toLowerCase()),
        )
        .map((p) => (
          <div className="portfolio-project-result" key={p.id}>
            <div>
              <strong>{p.title}</strong>
              <small>by {p.owner}</small>
              <p>{p.description}</p>
              <small>
                {p.members}/{p.capacity} members
              </small>
            </div>
            <Button
              disabled={selected.some((e) => e.projectId === p.id)}
              onClick={() => {
                onSave({
                  projectId: p.id,
                  title: p.title,
                  description: p.description,
                  url: "/projects/" + p.id,
                  image: p.image,
                });
                close();
              }}
            >
              Add
            </Button>
          </div>
        ))}
      <div className="form-footer">
        <Button onClick={() => setMode("choose")}>← Back</Button>
        <Button
          kind="white"
          onClick={() => setModal({ type: "createProject" })}
        >
          Create project
        </Button>
      </div>
    </div>
  );
}
export function PortfolioEntry({ onSave, close, entry }) {
  const [form, setForm] = useState(
      entry || {
        title: "",
        role: "",
        result: "",
        description: "",
        image: "",
        media: [],
      },
    ),
    [editingMedia, setEditingMedia] = useState(false),
    [media, setMedia] = useState({ title: "", url: "", image: "" });
  const set = (key, value) => setForm({ ...form, [key]: value });
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSave(form);
        close();
      }}
    >
      <Field
        label="Competition name *"
        required
        maxLength={255}
        value={form.title}
        onChange={(e) => set("title", e.target.value)}
      />
      <Field
        label="Your role"
        maxLength={120}
        value={form.role}
        onChange={(e) => set("role", e.target.value)}
      />
      <Field
        label="Award / Result"
        maxLength={255}
        value={form.result}
        onChange={(e) => set("result", e.target.value)}
      />
      <Field label="Description">
        <textarea
          maxLength={2000}
          value={form.description}
          onChange={(e) => set("description", e.target.value)}
        />
      </Field>
      <h4>Thumbnail</h4>
      <ImageUpload
        label="Thumbnail"
        value={form.image}
        onChange={(v) => set("image", v)}
      />
      <small>Square, 1:1</small>
      <h4 className="media-heading">
        Media <small>(up to 5)</small>
      </h4>
      <p className="muted">
        Entries with photos or links get noticed more — show off certificates,
        team photos, or a recap post.
      </p>
      {form.media.map((m, i) => (
        <div className="portfolio-media-row" key={i}>
          {m.image && <img src={m.image} alt={m.title} />}
          <div>
            <strong>{m.title}</strong>
            {m.url && <p>{m.url}</p>}
          </div>
          <button
            type="button"
            aria-label="Remove media"
            onClick={() =>
              set(
                "media",
                form.media.filter((_, j) => i !== j),
              )
            }
          >
            <X size={16} />
          </button>
        </div>
      ))}
      {form.media.length < 5 && (
        <Button type="button" onClick={() => setEditingMedia(!editingMedia)}>
          + {form.media.length ? "Add another" : "Add your first photo or link"}
        </Button>
      )}
      {editingMedia && (
        <div className="panel media-editor">
          <Field
            label="Media title"
            maxLength={255}
            value={media.title}
            onChange={(e) => setMedia({ ...media, title: e.target.value })}
          />
          <Field
            label="Media link"
            type="url"
            maxLength={500}
            value={media.url}
            onChange={(e) => setMedia({ ...media, url: e.target.value })}
          />
          <ImageUpload
            label="Media image · 16:9"
            value={media.image}
            onChange={(v) => setMedia({ ...media, image: v })}
          />
          <div className="form-footer">
            <Button type="button" onClick={() => setEditingMedia(false)}>
              Remove
            </Button>
            <Button
              type="button"
              disabled={!media.title || (!media.url && !media.image)}
              onClick={() => {
                set("media", [...form.media, media]);
                setMedia({ title: "", url: "", image: "" });
                setEditingMedia(false);
              }}
            >
              Add media
            </Button>
          </div>
        </div>
      )}
      <div className="form-footer">
        <Button type="button" onClick={close}>
          Cancel
        </Button>
        <Button kind="white">
          {entry ? "Save changes" : "Add competition"}
        </Button>
      </div>
    </form>
  );
}
export function PortfolioDisplay({ entry, editing, onEdit, onRemove }) {
  const { setModal } = useApp();
  return (
    <article className="portfolio-display">
      {entry.image && (
        <button
          className="portfolio-thumbnail"
          onClick={() =>
            setModal({
              type: "imagePreview",
              src: entry.image,
              title: entry.title,
            })
          }
        >
          <img src={entry.image} alt={entry.title} />
        </button>
      )}
      <div>
        <h3>{entry.title}</h3>
        <div className="tags">
          {entry.role && <Pill>{entry.role}</Pill>}
          {entry.result && <Pill kind="amber">{entry.result}</Pill>}
        </div>
        <p>{entry.description}</p>
        {entry.url && /^(https?:|\/projects\/)/.test(entry.url) && (
          <a href={entry.url} target="_blank" rel="noreferrer">
            View project ↗
          </a>
        )}
        <div className="portfolio-media-gallery">
          {entry.media?.map((m, i) => (
            <div key={i}>
              {m.image && (
                <button
                  onClick={() =>
                    setModal({
                      type: "imagePreview",
                      src: m.image,
                      title: m.title,
                    })
                  }
                >
                  <img src={m.image} alt={m.title} />
                </button>
              )}
              {m.url && /^https?:/.test(m.url) ? (
                <a href={m.url} target="_blank" rel="noreferrer">
                  {m.title} ↗
                </a>
              ) : (
                <strong>{m.title}</strong>
              )}
            </div>
          ))}
        </div>
      </div>
      {editing && (
        <div className="portfolio-entry-actions">
          {!entry.projectId && <Button onClick={onEdit}>Edit</Button>}
          <button aria-label="Remove portfolio entry" onClick={onRemove}>
            <X size={16} />
          </button>
        </div>
      )}
    </article>
  );
}
