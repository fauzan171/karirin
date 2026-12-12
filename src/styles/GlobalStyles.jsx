import "./tokens.css";

/* Base styles — Karirin v3: paper canvas, Playfair/Lora serif, Inter body */
if (typeof document !== "undefined" && !document.getElementById("karirin-fonts")) {
  const link = document.createElement("link");
  link.id = "karirin-fonts";
  link.rel = "stylesheet";
  link.href =
    "https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;500&family=Lora:wght@400;500&family=Inter:wght@400;500;600&display=swap";
  document.head.appendChild(link);
}

export default function GlobalStyles() {
  return (
    <style>{`
      * { box-sizing: border-box; margin: 0; }

      html { scroll-behavior: smooth; }

      body {
        background: var(--color-paper-white);
        color: var(--color-ink-black);
        font-family: 'Inter', ui-sans-serif, system-ui, sans-serif;
        font-size: var(--text-body);
        line-height: 1.5;
        -webkit-font-smoothing: antialiased;
      }

      button, input, select, textarea { font-family: inherit; }

      a:focus-visible, button:focus-visible, input:focus-visible, select:focus-visible, summary:focus-visible {
        outline: 2px solid var(--color-periwinkle-deep);
        outline-offset: 2px;
      }

      /* Interactive states */
      .btn-filled, .btn-outline, .btn-nav {
        transition: background-color 0.16s ease, color 0.16s ease, border-color 0.16s ease, opacity 0.16s ease, transform 0.16s ease;
      }
      .btn-filled:hover { background: var(--color-periwinkle-deep) !important; }
      .btn-filled:active { transform: translateY(1px); }
      .btn-outline:hover { background: rgba(90, 75, 196, 0.08) !important; }
      .btn-nav:hover { opacity: 0.65; }

      .card-hover {
        transition: transform 0.18s ease, border-color 0.18s ease;
      }
      .card-hover:hover {
        transform: translateY(-4px);
        border-color: var(--color-periwinkle) !important;
      }
      .mentor-card:hover {
        border-color: var(--color-periwinkle-deep) !important;
        background: var(--color-lavender) !important;
      }

      h1, h2 {
        font-family: 'Playfair Display', ui-serif, Georgia, serif;
        font-weight: 400;
        line-height: 1.15;
        color: var(--color-ink-black);
      }
      h1 { font-size: 56px; letter-spacing: -0.02em; }
      h2 { font-size: 40px; letter-spacing: -0.015em; }
      h3 {
        font-family: 'Lora', ui-serif, Georgia, serif;
        font-weight: 500;
        font-size: var(--text-heading-sm);
        line-height: 1.25;
      }

      .on-dark h1, .on-dark h2, .on-dark h3, .on-dark { color: var(--color-paper-white); }

      .container { max-width: var(--page-max-width); margin: 0 auto; padding: 0 var(--spacing-24); }
      .section { padding: 80px 0; }
      .eyebrow { font-size: 14px; font-weight: 500; color: var(--color-periwinkle-deep); margin-bottom: 8px; }
      .on-dark .eyebrow { color: var(--color-star); }

      .grid-4 { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); align-items: stretch; }
      .grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .hero-grid { display: grid; grid-template-columns: 1.05fr 0.95fr; gap: 48px; align-items: center; }

      .nav-links { display: flex; align-items: center; }
      .nav-actions { margin-left: auto; display: flex; gap: 12px; align-items: center; }
      .mobile-toggle { display: none; }

      /* Modal */
      .modal-backdrop {
        position: fixed;
        inset: 0;
        z-index: 100;
        background: rgba(15, 10, 46, 0.56);
        backdrop-filter: blur(4px);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 20px;
      }
      .modal-card {
        background: var(--color-paper-white);
        color: var(--color-ink-black);
        border-radius: var(--radius-xl);
        width: 100%;
        max-width: 600px;
        max-height: 90vh;
        overflow-y: auto;
        padding: 32px;
        box-shadow: var(--shadow-mockup);
        border: 1px solid var(--color-border-soft);
        position: relative;
      }

      /* Mobile nav drawer */
      .mobile-menu {
        display: none;
        border-top: 1px solid var(--color-mist);
        background: var(--color-paper-white);
        padding: 16px 24px 24px;
      }
      .mobile-menu.open { display: block; }

      @media (max-width: 960px) {
        h1 { font-size: 44px; }
        h2 { font-size: 32px; }
        .grid-4 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        .grid-2, .hero-grid { grid-template-columns: 1fr; gap: 36px; }
        .nav-links, .nav-actions { display: none; }
        .mobile-toggle {
          display: inline-flex;
          margin-left: auto;
          background: transparent;
          border: 1px solid var(--color-border-soft);
          border-radius: var(--radius-pill);
          padding: 8px 16px;
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
        }
        .section { padding: 56px 0; }
      }

      @media (max-width: 600px) {
        .container { padding: 0 16px; }
        .section { padding: 48px 0; }
        .hero-section { padding: 40px 0 48px !important; }
        h1 { font-size: 34px; }
        h2 { font-size: 26px; }
        h3 { font-size: 17px; }
        .modal-card { padding: 24px 20px; }

        .hero-badges { gap: 12px !important; font-size: 13px !important; margin-top: 20px !important; }
        .hero-chip { padding: 12px !important; gap: 10px !important; }
        .hero-chip img { width: 38px !important; height: 38px !important; }

        .grid-4 {
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 12px !important;
          margin-top: 24px !important;
        }
        .compact-card { padding: 14px !important; }
        .program-media { height: 124px !important; padding: 14px 12px !important; }
        .program-media img { max-height: 92px !important; }
        .program-media .program-tag {
          top: 8px !important;
          left: 8px !important;
          font-size: 10px !important;
          padding: 3px 7px !important;
        }
        .program-body { padding: 14px !important; }
        .card-meta { font-size: 12px !important; line-height: 1.3 !important; }
        .card-desc { font-size: 13px !important; line-height: 1.4 !important; margin-top: 8px !important; }
        .program-footer { margin-top: 12px !important; padding-top: 12px !important; }
        .card-price { font-size: 14px !important; margin-bottom: 10px !important; }

        .pricing-header { flex-direction: column !important; align-items: flex-start !important; gap: 6px !important; }
        .pricing-amount { font-size: 21px !important; margin-top: 8px !important; }
        .pricing-unit { font-size: 11px !important; }
        .pricing-highlights { margin-top: 10px !important; margin-bottom: 14px !important; }
        .pricing-highlights .feat-row {
          font-size: 12px !important;
          gap: 6px !important;
          margin-top: 6px !important;
          line-height: 1.35 !important;
        }

        .grid-4 .btn-filled,
        .grid-4 .btn-outline {
          padding: 9px 10px !important;
          font-size: 13px !important;
        }
      }

      @media (max-width: 330px) {
        .grid-4 { grid-template-columns: 1fr; }
      }
    `}</style>
  );
}
