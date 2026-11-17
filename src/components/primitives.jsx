/* Komponen primitif design system Karirin v3 — pure presentational. */

/* ── Typography ── */
export function Eyebrow({ children }) {
  return (
    <p
      style={{
        fontSize: "14px",
        fontWeight: 500,
        color: "var(--color-periwinkle-deep)",
        marginBottom: "var(--spacing-8)",
      }}
    >
      {children}
    </p>
  );
}

/* ── Buttons — pill 40px signature ── */
const BUTTON_STYLE = {
  background: "var(--color-periwinkle)",
  color: "var(--color-paper-white)",
  border: "none",
  borderRadius: "var(--radius-pill)",
  padding: "14px 24px",
  font: "500 var(--text-body) Inter, sans-serif",
  cursor: "pointer",
  textDecoration: "none",
  display: "inline-block",
};

export function ButtonFilled({ children, as = "button", ...props }) {
  const Tag = as;
  return (
    <Tag
      className="btn-filled"
      style={{
        ...BUTTON_STYLE,
      }}
      {...props}
    >
      {children}
    </Tag>
  );
}

export function ButtonOutline({ children, as = "button", ...props }) {
  const Tag = as;
  return (
    <Tag
      className="btn-outline"
      style={{
        background: "transparent",
        color: "var(--color-periwinkle-deep)",
        border: "1px solid var(--color-periwinkle-deep)",
        borderRadius: "var(--radius-pill)",
        padding: "14px 24px",
        font: "500 var(--text-body) Inter, sans-serif",
        cursor: "pointer",
        textDecoration: "none",
        display: "inline-block",
      }}
      {...props}
    >
      {children}
    </Tag>
  );
}

export function ButtonNav({ children, active = false, as = "button", ...props }) {
  const Tag = as;
  return (
    <Tag
      className="btn-nav"
      style={{
        background: "transparent",
        border: "none",
        padding: "8px 0",
        font: `${active ? 600 : 500} var(--text-body) Inter, sans-serif`,
        color: "var(--color-ink-black)",
        cursor: "pointer",
        textDecoration: "none",
        display: "inline-block",
      }}
      {...props}
    >
      {children}
    </Tag>
  );
}

/* ── Cards ── */
export function CardMist({ children, style, ...props }) {
  return (
    <div
      style={{
        background: "var(--color-mist)",
        borderRadius: "var(--radius-lg)",
        padding: "var(--spacing-32)",
        ...style,
      }}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardPaper({ children, style, ...props }) {
  return (
    <div
      style={{
        background: "var(--color-paper-white)",
        borderRadius: "var(--radius-lg)",
        padding: "var(--spacing-32)",
        border: "1px solid var(--color-mist)",
        ...style,
      }}
      {...props}
    >
      {children}
    </div>
  );
}

/* Transparent mascot shell — PNG cutout floats on the section background */
export function MascotFrame({ children, style, ...props }) {
  return (
    <div style={style} {...props}>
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
export function Tag({ children, star = false, style, ...props }) {
  return (
    <span
      style={{
        background: star ? "var(--color-star)" : "transparent",
        color: "var(--color-ink-black)",
        border: star ? "none" : "1px solid var(--color-faded-lilac)",
        borderRadius: "var(--radius-sm)",
        padding: "4px 10px",
        fontSize: "var(--text-caption)",
        fontWeight: 500,
        display: "inline-block",
        ...style,
      }}
      {...props}
    >
      {children}
    </span>
  );
}

/* ── Feature list '+' ── */
export function Feat({ children }) {
  return (
    <div style={{ display: "flex", gap: "12px", marginTop: "12px", fontSize: "var(--text-body)" }}>
      <span style={{ color: "var(--color-periwinkle-deep)", fontWeight: 500 }}>+</span>
      <span>{children}</span>
    </div>
  );
}

/* ── Form Input ── */
export function Input({ label, ...props }) {
  return (
    <label style={{ display: "block", marginBottom: "var(--spacing-16)" }}>
      {label && <Eyebrow>{label}</Eyebrow>}
      <input
        style={{
          width: "100%",
          background: "var(--color-paper-white)",
          border: "1px solid var(--color-faded-lilac)",
          borderRadius: "var(--radius-sm)",
          padding: "12px 16px",
          font: "400 var(--text-body) Inter, sans-serif",
          color: "var(--color-ink-black)",
        }}
        {...props}
      />
    </label>
  );
}
