import React, { useEffect, useRef } from "react";

const DEFAULT_POSTERS = [
  { bg: "#1e2033" }, { bg: "#2a1a1a" }, { bg: "#1a1f2a" },
  { bg: "#1a2a1a" }, { bg: "#221a2a" }, { bg: "#2a1e1a" },
  { bg: "#1a2a24" }, { bg: "#2a2a1a" }, { bg: "#1a1e2a" },
];

interface Poster {
  url?: string;
  bg?: string;
}

interface MoodFlickHeroProps {
  posters?: Poster[];
  badge?: string;
  headline?: string;
  subline?: string;
}

export default function MoodFlickHero({
  posters = DEFAULT_POSTERS,
  badge = "Minimal Movie Finder",
  headline = "Pick a Mood.\nGet a movie.",
  subline = "The recommendation engine stays intact. The interface just gets quieter.",
}: MoodFlickHeroProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const posRef = useRef(0);
  const rafRef = useRef<number>(0);

  const doubled = [...posters, ...posters];

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const CARD_W = 82;
    const GAP = 10;
    const halfWidth = posters.length * (CARD_W + GAP);

    function tick() {
      posRef.current -= 0.45;
      if (Math.abs(posRef.current) >= halfWidth) posRef.current = 0;
      if (track) {
        track.style.transform = `translateX(${posRef.current}px)`;
      }
      rafRef.current = requestAnimationFrame(tick);
    }

    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [posters.length]);

  return (
    <section
      style={{
        position: "relative",
        width: "100%",
        minHeight: 320,
        background: "#111318",
        borderRadius: 16,
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        justifyContent: "flex-end",
      }}
    >
      {/* Film grain SVG filter */}
      <svg
        width="0"
        height="0"
        style={{ position: "absolute" }}
        aria-hidden="true"
      >
        <defs>
          <filter id="mf-grain" x="0%" y="0%" width="100%" height="100%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.72"
              numOctaves="1"
              stitchTiles="stitch"
              result="noise"
            />
            <feColorMatrix type="saturate" values="0" in="noise" result="grayNoise" />
            <feBlend in="SourceGraphic" in2="grayNoise" mode="overlay" />
          </filter>
        </defs>
      </svg>

      {/* Poster marquee */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          overflow: "hidden",
          display: "flex",
          alignItems: "center",
        }}
      >
        <div
          ref={trackRef}
          style={{
            display: "flex",
            gap: 10,
            alignItems: "center",
            willChange: "transform",
            flexShrink: 0,
          }}
        >
          {doubled.map((p, i) => (
            <PosterItem key={`${i}-${p.url}`} url={p.url} />
          ))}
        </div>
      </div>

      {/* Film grain overlay */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          filter: "url(#mf-grain)",
          opacity: 0.035,
          pointerEvents: "none",
          background: "#fff",
        }}
      />

      {/* Bottom scrim */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(to bottom, rgba(17,19,24,0.05) 0%, rgba(17,19,24,0.92) 65%, #111318 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Text content */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          padding: "0 28px 28px",
          textAlign: "left",
        }}
      >
        <span
          style={{
            display: "inline-block",
            fontSize: 10,
            fontWeight: 600,
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            color: "rgba(255,255,255,0.6)",
            background: "rgba(255,255,255,0.04)",
            border: "1px solid rgba(255,255,255,0.1)",
            backdropFilter: "blur(4px)",
            borderRadius: 100,
            padding: "4px 12px",
            marginBottom: 20,
          }}
        >
          {badge}
        </span>

        <h1
          className="gold-gradient-text"
          style={{
            fontFamily: "var(--font-heading)",
            fontSize: "clamp(42px, 8vw, 68px)",
            fontWeight: 500,
            lineHeight: 0.95,
            letterSpacing: "-0.04em",
            margin: "0 0 16px",
            whiteSpace: "pre-line",
          }}
        >
          {headline}
        </h1>

        {subline && (
          <p
            style={{
              fontSize: 15,
              color: "rgba(255,255,255,0.5)",
              margin: 0,
              lineHeight: 1.6,
              maxWidth: 520,
              letterSpacing: "-0.01em",
            }}
          >
            {subline}
          </p>
        )}
      </div>
    </section>
  );
}

function PosterItem({ url }: { url?: string }) {
  const [loaded, setLoaded] = React.useState(false);

  return (
    <div
      className={!loaded ? "shimmer-pulse" : ""}
      style={{
        width: 92,
        height: 138,
        borderRadius: 8,
        flexShrink: 0,
        overflow: "hidden",
        opacity: loaded ? 0.62 : 0.25,
        background: "rgba(255,255,255,0.03)",
        border: "1px solid rgba(255,255,255,0.08)",
        boxShadow: "0 4px 12px rgba(0,0,0,0.4), inset 0 0 20px rgba(255,255,255,0.05)",
        transform: "translateZ(0)",
        transition: "opacity 0.8s ease, transform 0.4s ease",
      }}
    >
      {url && (
        <img
          src={url}
          alt=""
          onLoad={() => setLoaded(true)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            opacity: loaded ? 1 : 0,
            transition: "opacity 0.6s ease",
            filter: "contrast(1.1) brightness(0.9)",
          }}
        />
      )}
    </div>
  );
}
