/* Komponen primitif design system Karirin v3 — presentational primitives. */

/* ── Typography ── */
export function Eyebrow({ children, style, ...props }) {
  return (
    <p
      className="eyebrow"
      style={{
        fontSize: "14px",
        fontWeight: 500,
        marginBottom: "var(--spacing-8)",
        ...style,
      }}
      {...props}
    >
      {children}
    </p>
  );
}

/* ── Buttons — pill 40px signature ── */
const BUTTON_BASE = {
  borderRadius: "var(--radius-pill)",
  padding: "13px 24px",
  font: "500 var(--text-body) Inter, sans-serif",
  lineHeight: 1.25,
  cursor: "pointer",
  textDecoration: "none",
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  gap: "8px",
  textAlign: "center",
};

export function ButtonFilled({ children, as = "button", className = "", style, ...props }) {
  const Tag = as;
  const extraProps = as === "button" ? { type: "button", ...props } : props;
  return (
    <Tag
      className={`btn-filled ${className}`.trim()}
      style={{
        ...BUTTON_BASE,
        background: "var(--color-periwinkle)",
        color: "var(--color-paper-white)",
        border: "1px solid transparent",
        ...style,
      }}
      {...extraProps}
    >
      {children}
    </Tag>
  );
}

export function ButtonOutline({ children, as = "button", className = "", style, ...props }) {
  const Tag = as;
  const extraProps = as === "button" ? { type: "button", ...props } : props;
  return (
    <Tag
      className={`btn-outline ${className}`.trim()}
      style={{
        ...BUTTON_BASE,
        background: "transparent",
        color: "var(--color-periwinkle-deep)",
        border: "1px solid var(--color-periwinkle-deep)",
        ...style,
      }}
      {...extraProps}
    >
      {children}
    </Tag>
  );
}

export function ButtonNav({ children, active = false, as = "button", className = "", style, ...props }) {
  const Tag = as;
  const extraProps = as === "button" ? { type: "button", ...props } : props;
  return (
    <Tag
      className={`btn-nav ${className}`.trim()}
      style={{
        background: "transparent",
        border: "none",
        padding: "8px 0",
        font: `${active ? 600 : 500} var(--text-body) Inter, sans-serif`,
        color: "var(--color-ink-black)",
        cursor: "pointer",
        textDecoration: "none",
        display: "inline-block",
        ...style,
      }}
      {...extraProps}
    >
      {children}
    </Tag>
  );
}

/* ── Cards ── */
export function CardMist({ children, className = "", style, ...props }) {
  return (
    <div
      className={className}
      style={{
        background: "var(--color-mist)",
        borderRadius: "var(--radius-lg)",
        padding: "var(--spacing-32)",
        display: "flex",
        flexDirection: "column",
        height: "100%",
        ...style,
      }}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardPaper({ children, className = "", style, ...props }) {
  return (
    <div
      className={className}
      style={{
        background: "var(--color-paper-white)",
        borderRadius: "var(--radius-lg)",
        padding: "var(--spacing-32)",
        border: "1px solid var(--color-border-soft)",
        display: "flex",
        flexDirection: "column",
        height: "100%",
        ...style,
      }}
      {...props}
    >
      {children}
    </div>
  );
}

/* Transparent mascot shell — PNG cutout floats cleanly on section/card surface */
export function MascotFrame({ children, style, ...props }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", ...style }} {...props}>
      {children}
    </div>
  );
}

/* Editorial photo frame — 12px radius + soft shadow (DESIGN.md) */
export function PhotoFrame({ src, alt, style, imgStyle, children, ...props }) {
  return (
    <div
      style={{
        position: "relative",
        borderRadius: "var(--radius-lg)",
        overflow: "hidden",
        boxShadow: "var(--shadow-photo)",
        background: "var(--color-mist)",
        aspectRatio: "4 / 3",
        ...style,
      }}
      {...props}
    >
      <img
        src={src}
        alt={alt}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          display: "block",
          ...imgStyle,
        }}
      />
      {children}
    </div>
  );
}

export function CardStat({ label, value, style, ...props }) {
  return (
    <div
      style={{
        background: "var(--color-indigo-depth)",
        color: "var(--color-paper-white)",
        borderRadius: "var(--radius-lg)",
        padding: "var(--spacing-32)",
        ...style,
      }}
      {...props}
    >
      <p
        style={{
          fontSize: "14px",
          fontWeight: 500,
          color: "var(--color-star)",
          marginBottom: "var(--spacing-8)",
        }}
      >
        {label}
      </p>
      <p style={{ fontFamily: "'Playfair Display', serif", fontSize: "40px", fontWeight: 400 }}>{value}</p>
    </div>
  );
}

/* ── Tag / Badge ── */
export function Tag({ children, star = false, className = "", style, ...props }) {
  return (
    <span
      className={className}
      style={{
        background: star ? "var(--color-star)" : "var(--color-paper-white)",
        color: "var(--color-ink-black)",
        border: star ? "1px solid transparent" : "1px solid var(--color-faded-lilac)",
        borderRadius: "var(--radius-sm)",
        padding: "4px 10px",
        fontSize: "var(--text-caption)",
        fontWeight: 600,
        display: "inline-block",
        lineHeight: 1.2,
        whiteSpace: "nowrap",
        ...style,
      }}
      {...props}
    >
      {children}
    </span>
  );
}

/* ── Feature list '+' ── */
export function Feat({ children, className = "", style }) {
  return (
    <div
      className={`feat-row ${className}`.trim()}
      style={{ display: "flex", alignItems: "flex-start", gap: "10px", marginTop: "10px", fontSize: "var(--text-body)", ...style }}
    >
      <span style={{ color: "var(--color-periwinkle-deep)", fontWeight: 600, flexShrink: 0 }}>+</span>
      <span>{children}</span>
    </div>
  );
}

/* ── Form Input ── */
export function Input({ label, style, ...props }) {
  return (
    <label style={{ display: "block", marginBottom: "var(--spacing-16)" }}>
      {label && (
        <span style={{ display: "block", fontSize: "13px", fontWeight: 500, color: "var(--color-indigo-depth)", marginBottom: "6px" }}>
          {label}
        </span>
      )}
      <input
        style={{
          width: "100%",
          background: "var(--color-paper-white)",
          border: "1px solid var(--color-faded-lilac)",
          borderRadius: "var(--radius-sm)",
          padding: "12px 14px",
          font: "400 var(--text-body) Inter, sans-serif",
          color: "var(--color-ink-black)",
          ...style,
        }}
        {...props}
      />
    </label>
  );
}
