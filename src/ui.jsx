import React, { createContext, useContext, useEffect, useRef } from "react";
import { X, Upload, Search } from "lucide-react";
export const Ctx = createContext();
export const useApp = () => useContext(Ctx);
const initials = (name) =>
  name
    .split(" ")
    .slice(0, 2)
    .map((s) => s[0])
    .join("");
export function Button({
  children,
  onClick,
  kind = "",
  className = "",
  ...props
}) {
  return (
    <button className={`btn ${kind} ${className}`} onClick={onClick} {...props}>
      {children}
    </button>
  );
}

export function IconButton({ icon: Icon, label, onClick, children }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className="icon-btn"
      onClick={onClick}
    >
      <Icon size={19} />
      {children}
    </button>
  );
}

export function Anchor({ to, children, ...props }) {
  const { go } = useApp();
  return (
    <a
      href={import.meta.env.VITE_STATIC_DEMO === "true" ? "/#" + to : to}
      onClick={(event) => {
        if (!event.ctrlKey && !event.metaKey) {
          event.preventDefault();
          go(to);
        }
      }}
      {...props}
    >
      {children}
    </a>
  );
}

export function Avatar({ name = "", src, className = "" }) {
  return src ? (
    <img className={"avatar " + className} src={src} alt={name || "Avatar"} />
  ) : (
    <span className={"avatar initials " + className}>
      {initials(name || "Hustly")}
    </span>
  );
}

export function Pill({ children, kind = "" }) {
  return <span className={"pill " + kind}>{children}</span>;
}

export function Empty({ title, body }) {
  return (
    <div className="empty">
      <Search size={28} />
      <h3>{title}</h3>
      <p>{body}</p>
    </div>
  );
}

export function Field({ label, children, ...props }) {
  const id = React.useId();
  const control = children || <input {...props} />;
  const standard = ["input", "textarea", "select"].includes(control.type);
  return (
    <div className="field">
      {standard ? <label htmlFor={id}>{label}</label> : <span>{label}</span>}
      {standard ? (
        React.cloneElement(control, { id })
      ) : (
        <div role="group" aria-label={label}>
          {control}
        </div>
      )}
    </div>
  );
}

export function Choices({
  options,
  value,
  onChange,
  multiple = false,
  max = Infinity,
}) {
  return (
    <div className="chips choices">
      {options.map((option) => (
        <button
          type="button"
          key={option}
          className={
            (multiple ? value?.includes(option) : value === option)
              ? "selected"
              : ""
          }
          onClick={() => {
            if (multiple) {
              onChange(
                value.includes(option)
                  ? value.filter((v) => v !== option)
                  : value.length < max
                    ? [...value, option]
                    : value,
              );
            } else onChange(option);
          }}
        >
          {option}
        </button>
      ))}
    </div>
  );
}

export function ImageUpload({ label = "Cover image", value, onChange }) {
  const { toast } = useApp();
  const read = (file) => {
    if (!file) return;
    if (
      !["image/png", "image/jpeg", "image/webp", "image/gif"].includes(
        file.type,
      ) ||
      file.size > 3 * 1024 * 1024
    ) {
      toast("Choose a PNG, JPG, WebP or GIF smaller than 3 MB");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => onChange(reader.result);
    reader.readAsDataURL(file);
  };
  return (
    <label
      className="image-upload"
      tabIndex={0}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        read(e.dataTransfer.files[0]);
      }}
      onPaste={(e) => {
        const file = Array.from(e.clipboardData.items)
          .find((item) => item.type.startsWith("image/"))
          ?.getAsFile();
        if (file) {
          e.preventDefault();
          read(file);
        }
      }}
    >
      {value ? (
        <img src={value} alt={label} />
      ) : (
        <>
          <Upload size={25} />
          <strong>Drop a {label.toLowerCase()}</strong>
          <small>or browse files</small>
          <small>or paste an image from your clipboard</small>
        </>
      )}
      <input
        type="file"
        accept="image/*"
        aria-label={label}
        onChange={(e) => {
          read(e.target.files[0]);
        }}
      />
    </label>
  );
}

export function Dialog({ title, onClose, children, wide = false }) {
  const dialogRef = useRef(null);
  useEffect(() => {
    const priorFocus = document.activeElement;
    dialogRef.current?.focus();
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handler = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab") {
        const nodes = Array.from(
          dialogRef.current?.querySelectorAll(
            'button:not(:disabled),a[href],input:not(:disabled),select:not(:disabled),textarea:not(:disabled),summary,[tabindex="0"]',
          ) || [],
        ).filter((node) => node.getClientRects().length);
        const first = nodes[0],
          last = nodes.at(-1);
        if (!first) {
          e.preventDefault();
          return;
        }
        if (
          e.shiftKey &&
          (document.activeElement === first ||
            document.activeElement === dialogRef.current)
        ) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", handler);
    return () => {
      document.body.style.overflow = old;
      document.removeEventListener("keydown", handler);
      if (priorFocus?.isConnected) priorFocus.focus();
    };
  }, [onClose]);
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <section
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={"dialog " + (wide ? "wide" : "")}
      >
        <header>
          <h2>{title}</h2>
          <button type="button" aria-label="Close dialog" onClick={onClose}>
            <X size={20} />
          </button>
        </header>
        <div className="dialog-content">{children}</div>
      </section>
    </div>
  );
}
