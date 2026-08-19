import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  Activity,
  Zap,
  ShieldCheck,
  ArrowRight,
  Moon,
  Sun,
  Radio,
  GitBranch,
  Sparkles,
  X,
} from "lucide-react";

/* ---------------------------------------------------------------------
   LOUPE — "Watch your systems breathe."
   A real-time infrastructure monitoring dashboard for small eng teams.

   Design tokens (dark):
     --bg:      #0A0E1A   deep indigo-black
     --bg-2:    #12172B   panel base
     --glass:   rgba(255,255,255,0.06)
     --border:  rgba(255,255,255,0.12)
     --text:    #EDEFF7
     --text-dim:#9AA0B4
     --accent:  #6EE7C7   (teal)
     --accent-2:#A78BFA   (violet)
     --warn:    #FB7185   (coral, alert states only)

   Design tokens (light):
     --bg:      #F3F2FB
     --bg-2:    #FFFFFF
     --glass:   rgba(255,255,255,0.55)
     --border:  rgba(20,20,40,0.10)
     --text:    #14162B
     --text-dim:#5C5F77
     --accent:  #0EA894
     --accent-2:#7C5CE0
     --warn:    #E11D48

   Display face: "Space Grotesk" (technical, geometric — reads like a
   monitoring/dev tool, not a generic SaaS serif). Body: "Inter".
   Data/mono: "JetBrains Mono" for anything numeric — it should look
   like it's actually measuring something.

   Signature element: floating glass telemetry cards in the hero that
   tilt toward the cursor and stream live (simulated, clearly-labeled
   demo) numbers — the UI itself performs the pitch instead of a
   headline claiming it.
--------------------------------------------------------------------- */

const FONT_LINK_HREF =
  "https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500;600&display=swap";

function useTheme() {
  const [theme, setTheme] = useState("dark");
  useEffect(() => {
    document.documentElement.style.colorScheme = theme;
  }, [theme]);
  return [theme, setTheme];
}

function useOnScreen(options = { threshold: 0.18 }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setVisible(true);
        obs.unobserve(el);
      }
    }, options);
    obs.observe(el);
    return () => obs.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return [ref, visible];
}

function Reveal({ children, delay = 0, className = "" }) {
  const [ref, visible] = useOnScreen();
  return (
    <div
      ref={ref}
      className={className}
      style={{
        transform: visible ? "translateY(0)" : "translateY(28px)",
        opacity: visible ? 1 : 0,
        transition: `opacity 0.7s cubic-bezier(.22,.68,0,1) ${delay}ms, transform 0.7s cubic-bezier(.22,.68,0,1) ${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}

/* Tilt-toward-cursor glass card */
function GlassCard({ children, className = "", style = {}, intensity = 10 }) {
  const ref = useRef(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const handleMove = useCallback(
    (e) => {
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      setTilt({ x: py * intensity, y: -px * intensity });
    },
    [intensity]
  );

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={() => setTilt({ x: 0, y: 0 })}
      className={`glass-card ${className}`}
      style={{
        transform: `perspective(900px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
        transition: "transform 0.35s cubic-bezier(.22,.68,0,1)",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

/* Simulated live metric — explicitly labeled DEMO, not a fabricated stat */
function useLiveNumber(base, variance, decimals = 0) {
  const [val, setVal] = useState(base);
  useEffect(() => {
    const id = setInterval(() => {
      setVal(base + (Math.random() - 0.5) * variance);
    }, 1400);
    return () => clearInterval(id);
  }, [base, variance]);
  return val.toFixed(decimals);
}

function Sparkline({ seed = 1, color = "var(--accent)" }) {
  const [points, setPoints] = useState(() =>
    Array.from({ length: 24 }, (_, i) => 30 + Math.sin(i / 2 + seed) * 12 + Math.random() * 6)
  );
  useEffect(() => {
    const id = setInterval(() => {
      setPoints((p) => [...p.slice(1), 30 + Math.random() * 24]);
    }, 900);
    return () => clearInterval(id);
  }, []);
  const path = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${(i / (points.length - 1)) * 100} ${50 - p}`)
    .join(" ");
  return (
    <svg viewBox="0 0 100 50" className="sparkline" preserveAspectRatio="none">
      <path d={path} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const KONAMI = [
  "ArrowUp",
  "ArrowUp",
  "ArrowDown",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "ArrowLeft",
  "ArrowRight",
  "b",
  "a",
];

function useKonami(onUnlock) {
  const progress = useRef(0);
  useEffect(() => {
    const handler = (e) => {
      const key = e.key;
      if (key === KONAMI[progress.current]) {
        progress.current += 1;
        if (progress.current === KONAMI.length) {
          progress.current = 0;
          onUnlock();
        }
      } else {
        progress.current = key === KONAMI[0] ? 1 : 0;
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onUnlock]);
}

export default function LoupeHomePage() {
  const [theme, setTheme] = useTheme();
  const [easterEgg, setEasterEgg] = useState(false);
  useKonami(() => setEasterEgg(true));

  const p99 = useLiveNumber(142, 30, 0);
  const uptime = useLiveNumber(99.982, 0.015, 3);
  const rps = useLiveNumber(4820, 900, 0);

  const dark = theme === "dark";

  const vars = dark
    ? {
        "--bg": "#0A0E1A",
        "--bg-2": "#12172B",
        "--glass": "rgba(255,255,255,0.06)",
        "--glass-strong": "rgba(255,255,255,0.10)",
        "--border": "rgba(255,255,255,0.12)",
        "--text": "#EDEFF7",
        "--text-dim": "#9AA0B4",
        "--accent": "#6EE7C7",
        "--accent-2": "#A78BFA",
        "--warn": "#FB7185",
      }
    : {
        "--bg": "#F3F2FB",
        "--bg-2": "#FFFFFF",
        "--glass": "rgba(255,255,255,0.55)",
        "--glass-strong": "rgba(255,255,255,0.75)",
        "--border": "rgba(20,20,40,0.10)",
        "--text": "#14162B",
        "--text-dim": "#5C5F77",
        "--accent": "#0EA894",
        "--accent-2": "#7C5CE0",
        "--warn": "#E11D48",
      };

  const features = [
    {
      icon: Radio,
      title: "Live by default",
      body: "Metrics stream in as they happen. No refresh button, no five-minute lag pretending to be real time.",
    },
    {
      icon: GitBranch,
      title: "Traces that keep context",
      body: "Follow a request across every service it touches, in the order it actually happened.",
    },
    {
      icon: ShieldCheck,
      title: "Alerts that know your week",
      body: "Baselines adjust to your traffic patterns, so a Tuesday spike doesn't wake up your on-call for nothing.",
    },
  ];

  return (
    <>
      <link rel="stylesheet" href={FONT_LINK_HREF} />
      <div
        className="loupe-root"
        style={{
          ...vars,
          background: "var(--bg)",
          color: "var(--text)",
          minHeight: "100vh",
          fontFamily: "'Inter', sans-serif",
          position: "relative",
          overflowX: "hidden",
        }}
      >
        <style>{`
          .loupe-root * { box-sizing: border-box; }
          .display { font-family: 'Space Grotesk', sans-serif; letter-spacing: -0.02em; }
          .mono { font-family: 'JetBrains Mono', monospace; }
          .glass-card {
            background: var(--glass);
            border: 1px solid var(--border);
            backdrop-filter: blur(20px);
            -webkit-backdrop-filter: blur(20px);
            border-radius: 20px;
            box-shadow: 0 8px 32px rgba(0,0,0,${dark ? "0.35" : "0.08"});
          }
          .mesh {
            position: absolute; inset: 0; z-index: 0; overflow: hidden; pointer-events: none;
          }
          .mesh span {
            position: absolute; border-radius: 999px; filter: blur(70px);
            opacity: ${dark ? 0.5 : 0.45};
            animation: drift 22s ease-in-out infinite;
          }
          @keyframes drift {
            0%, 100% { transform: translate(0,0) scale(1); }
            33% { transform: translate(4%, -6%) scale(1.08); }
            66% { transform: translate(-5%, 4%) scale(0.96); }
          }
          @keyframes floaty {
            0%, 100% { transform: translateY(0px); }
            50% { transform: translateY(-10px); }
          }
          .sparkline { width: 100%; height: 40px; display: block; }
          .cta-btn {
            display: inline-flex; align-items: center; gap: 8px;
            background: var(--text); color: var(--bg);
            padding: 13px 22px; border-radius: 12px; font-weight: 600;
            font-size: 15px; border: none; cursor: pointer;
            transition: transform 0.25s cubic-bezier(.22,.68,0,1), box-shadow 0.25s;
          }
          .cta-btn:hover { transform: translateY(-2px); box-shadow: 0 10px 24px rgba(0,0,0,${dark ? "0.35" : "0.15"}); }
          .cta-btn:active { transform: translateY(0px) scale(0.98); }
          .ghost-btn {
            display: inline-flex; align-items: center; gap: 8px;
            background: transparent; color: var(--text);
            padding: 12px 20px; border-radius: 12px; font-weight: 600;
            font-size: 15px; border: 1px solid var(--border); cursor: pointer;
            transition: background 0.25s, border-color 0.25s;
          }
          .ghost-btn:hover { background: var(--glass); border-color: var(--text-dim); }
          .theme-toggle {
            width: 40px; height: 40px; border-radius: 999px;
            display: flex; align-items: center; justify-content: center;
            background: var(--glass); border: 1px solid var(--border);
            cursor: pointer; transition: transform 0.3s, background 0.25s;
          }
          .theme-toggle:hover { transform: rotate(-14deg); background: var(--glass-strong); }
          .feat-card { transition: transform 0.35s cubic-bezier(.22,.68,0,1), border-color 0.3s; }
          .feat-card:hover { transform: translateY(-6px); border-color: var(--accent); }
          .egg-overlay {
            position: fixed; inset: 0; z-index: 50;
            background: rgba(0,0,0,0.6); backdrop-filter: blur(6px);
            display: flex; align-items: center; justify-content: center;
            animation: fadeIn 0.3s ease-out;
          }
          @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
          @media (max-width: 640px) {
            .hero-grid { grid-template-columns: 1fr !important; }
            .hide-mobile { display: none !important; }
          }
        `}</style>

        {/* ambient mesh background */}
        <div className="mesh">
          <span style={{ width: 480, height: 480, top: "-10%", left: "-8%", background: "var(--accent-2)", animationDelay: "0s" }} />
          <span style={{ width: 420, height: 420, top: "10%", right: "-10%", background: "var(--accent)", animationDelay: "-7s" }} />
          <span style={{ width: 360, height: 360, bottom: "-15%", left: "20%", background: "var(--accent-2)", animationDelay: "-14s" }} />
        </div>

        {/* NAV */}
        <nav
          style={{
            position: "relative",
            zIndex: 10,
            maxWidth: 1180,
            margin: "0 auto",
            padding: "22px 24px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: 8,
                background: `linear-gradient(135deg, var(--accent), var(--accent-2))`,
              }}
            />
            <span className="display" style={{ fontWeight: 700, fontSize: 19 }}>
              loupe
            </span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <button className="theme-toggle" onClick={() => setTheme(dark ? "light" : "dark")} aria-label="Toggle theme">
              {dark ? <Sun size={17} /> : <Moon size={17} />}
            </button>
            <button className="ghost-btn hide-mobile">Docs</button>
            <button className="cta-btn">
              Start free <ArrowRight size={15} />
            </button>
          </div>
        </nav>

        {/* HERO */}
        <section
          className="hero-grid"
          style={{
            position: "relative",
            zIndex: 5,
            maxWidth: 1180,
            margin: "0 auto",
            padding: "60px 24px 40px",
            display: "grid",
            gridTemplateColumns: "1.05fr 0.95fr",
            gap: 48,
            alignItems: "center",
          }}
        >
          <div>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                fontSize: 13,
                color: "var(--text-dim)",
                background: "var(--glass)",
                border: "1px solid var(--border)",
                padding: "6px 12px",
                borderRadius: 999,
                marginBottom: 22,
              }}
            >
              <Activity size={13} style={{ color: "var(--accent)" }} />
              Built for teams under 20 engineers
            </div>
            <h1
              className="display"
              style={{
                fontSize: "clamp(2.4rem, 5vw, 3.6rem)",
                lineHeight: 1.05,
                fontWeight: 700,
                margin: "0 0 20px",
              }}
            >
              Watch your systems
              <br />
              breathe, not break.
            </h1>
            <p style={{ fontSize: 17, lineHeight: 1.6, color: "var(--text-dim)", maxWidth: 460, marginBottom: 30 }}>
              Loupe is a monitoring dashboard that shows you what's actually happening right
              now — traced, correlated, and legible at 2am. Set it up before your coffee's cold.
            </p>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <button className="cta-btn">
                Start monitoring, free <ArrowRight size={16} />
              </button>
              <button className="ghost-btn">Watch the 90s demo</button>
            </div>
            <p style={{ fontSize: 13, color: "var(--text-dim)", marginTop: 14 }}>
              No credit card. One `npm install`. Real data in about two minutes.
            </p>
          </div>

          {/* Signature: floating glass telemetry cluster */}
          <div style={{ position: "relative", height: 420 }}>
            <GlassCard
              className="mono"
              intensity={8}
              style={{ position: "absolute", top: 0, right: 10, width: 270, padding: 20, animation: "floaty 6s ease-in-out infinite" }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <span style={{ fontSize: 12, color: "var(--text-dim)" }}>p99 latency · demo</span>
                <span style={{ width: 7, height: 7, borderRadius: 999, background: "var(--accent)", boxShadow: "0 0 0 4px color-mix(in srgb, var(--accent) 25%, transparent)" }} />
              </div>
              <div style={{ fontSize: 30, fontWeight: 600 }}>{p99}<span style={{ fontSize: 15, color: "var(--text-dim)" }}> ms</span></div>
              <Sparkline seed={1} color="var(--accent)" />
            </GlassCard>

            <GlassCard
              className="mono"
              intensity={8}
              style={{ position: "absolute", top: 150, left: 0, width: 250, padding: 20, animation: "floaty 7s ease-in-out infinite 1s" }}
            >
              <div style={{ fontSize: 12, color: "var(--text-dim)", marginBottom: 10 }}>uptime · 30d · demo</div>
              <div style={{ fontSize: 30, fontWeight: 600, color: "var(--accent)" }}>{uptime}%</div>
              <div style={{ display: "flex", gap: 3, marginTop: 12 }}>
                {Array.from({ length: 30 }).map((_, i) => (
                  <div
                    key={i}
                    style={{
                      flex: 1,
                      height: 20,
                      borderRadius: 3,
                      background: i === 22 ? "var(--warn)" : "var(--accent)",
                      opacity: i === 22 ? 0.85 : 0.35 + (i % 5) * 0.1,
                    }}
                  />
                ))}
              </div>
            </GlassCard>

            <GlassCard
              className="mono"
              intensity={8}
              style={{ position: "absolute", bottom: 0, right: 30, width: 240, padding: 20, animation: "floaty 5.5s ease-in-out infinite 0.5s" }}
            >
              <div style={{ fontSize: 12, color: "var(--text-dim)", marginBottom: 10 }}>requests / sec · demo</div>
              <div style={{ fontSize: 30, fontWeight: 600 }}>{rps}</div>
              <Sparkline seed={4} color="var(--accent-2)" />
            </GlassCard>
          </div>
        </section>

        {/* PRODUCT SHOWCASE */}
        <section style={{ position: "relative", zIndex: 5, maxWidth: 1180, margin: "0 auto", padding: "70px 24px" }}>
          <Reveal>
            <h2 className="display" style={{ fontSize: "clamp(1.6rem, 3vw, 2.1rem)", fontWeight: 700, marginBottom: 8 }}>
              One screen, the whole incident.
            </h2>
            <p style={{ color: "var(--text-dim)", marginBottom: 32, maxWidth: 520 }}>
              A single view built from a real trace shape — services, edges, and the request
              that made everything slow.
            </p>
          </Reveal>
          <Reveal delay={100}>
            <GlassCard intensity={4} className="mono" style={{ padding: 28 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22, flexWrap: "wrap", gap: 10 }}>
                <span style={{ fontSize: 13, color: "var(--text-dim)" }}>trace · checkout-service · demo data</span>
                <span
                  style={{
                    fontSize: 12,
                    padding: "4px 10px",
                    borderRadius: 999,
                    background: "color-mix(in srgb, var(--warn) 15%, transparent)",
                    color: "var(--warn)",
                    fontWeight: 600,
                  }}
                >
                  1 slow span
                </span>
              </div>
              {[
                { name: "gateway", w: 96, t: "12ms" },
                { name: "auth-svc", w: 60, t: "8ms" },
                { name: "inventory-svc", w: 78, t: "24ms" },
                { name: "payments-svc", w: 100, t: "210ms", slow: true },
                { name: "notify-svc", w: 40, t: "6ms" },
              ].map((row, i) => (
                <div key={row.name} style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 14 }}>
                  <span style={{ width: 120, fontSize: 13, color: "var(--text-dim)", flexShrink: 0 }}>{row.name}</span>
                  <div style={{ flex: 1, height: 10, background: "var(--border)", borderRadius: 999, overflow: "hidden" }}>
                    <div
                      style={{
                        width: `${row.w}%`,
                        height: "100%",
                        borderRadius: 999,
                        background: row.slow ? "var(--warn)" : "var(--accent)",
                        transition: "width 1s cubic-bezier(.22,.68,0,1)",
                      }}
                    />
                  </div>
                  <span style={{ width: 50, fontSize: 13, textAlign: "right", color: row.slow ? "var(--warn)" : "var(--text-dim)" }}>{row.t}</span>
                </div>
              ))}
            </GlassCard>
          </Reveal>
        </section>

        {/* FEATURES */}
        <section style={{ position: "relative", zIndex: 5, maxWidth: 1180, margin: "0 auto", padding: "20px 24px 80px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 20 }}>
            {features.map((f, i) => (
              <Reveal key={f.title} delay={i * 90}>
                <div className="glass-card feat-card" style={{ padding: 26, height: "100%" }}>
                  <f.icon size={22} style={{ color: "var(--accent)", marginBottom: 14 }} />
                  <h3 className="display" style={{ fontSize: 17, fontWeight: 700, marginBottom: 8 }}>
                    {f.title}
                  </h3>
                  <p style={{ fontSize: 14.5, lineHeight: 1.6, color: "var(--text-dim)" }}>{f.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* FINAL CTA */}
        <section style={{ position: "relative", zIndex: 5, maxWidth: 900, margin: "0 auto", padding: "20px 24px 100px", textAlign: "center" }}>
          <Reveal>
            <GlassCard intensity={3} style={{ padding: "52px 32px" }}>
              <h2 className="display" style={{ fontSize: "clamp(1.7rem, 4vw, 2.3rem)", fontWeight: 700, marginBottom: 14 }}>
                Set it up before your next deploy.
              </h2>
              <p style={{ color: "var(--text-dim)", marginBottom: 26, maxWidth: 440, marginInline: "auto" }}>
                Free while you're under 50k events a month. No sales call required.
              </p>
              <button className="cta-btn" style={{ margin: "0 auto" }}>
                Start monitoring, free <ArrowRight size={16} />
              </button>
            </GlassCard>
          </Reveal>
        </section>

        <footer style={{ position: "relative", zIndex: 5, textAlign: "center", padding: "0 24px 40px", fontSize: 13, color: "var(--text-dim)" }}>
          © {new Date().getFullYear()} Loupe. Built by one engineer who got tired of dashboards nobody trusted.
        </footer>

        {/* Easter egg — Konami code */}
        {easterEgg && (
          <div className="egg-overlay" onClick={() => setEasterEgg(false)}>
            <GlassCard style={{ padding: "36px 40px", textAlign: "center", maxWidth: 320, position: "relative" }}>
              <button
                onClick={() => setEasterEgg(false)}
                style={{ position: "absolute", top: 10, right: 10, background: "none", border: "none", cursor: "pointer", color: "var(--text-dim)" }}
                aria-label="Close"
              >
                <X size={16} />
              </button>
              <Sparkles size={26} style={{ color: "var(--accent)", marginBottom: 10 }} />
              <p className="display" style={{ fontWeight: 700, fontSize: 17, marginBottom: 6 }}>
                p50 latency of this easter egg: 0ms
              </p>
              <p style={{ fontSize: 13.5, color: "var(--text-dim)" }}>You found it. That's the whole bonus round.</p>
            </GlassCard>
          </div>
        )}
      </div>
    </>
  );
}
