"use client";

import React, { useEffect, useId, useState } from "react";
import { motion, type HTMLMotionProps } from "framer-motion";

// ── Displacement map — computed once, shared by all cards ─────────────────────
// Physics: squircle dome surface, Snell's law (n=1.5), SDF surface normals.
// R/G channels → x/y displacement. B channel → specular (rim brightness).
// Blob URL required — WebKit silently drops data: URIs inside feImage.
let _mapUrl: Promise<string> | null = null;

function buildMapUrl(): Promise<string> {
  if (_mapUrl) return _mapUrl;
  _mapUrl = new Promise<string>((resolve) => {
    const S = 256, cx = S / 2, cy = S / 2;
    const K = 4;       // squircle exponent
    const G = 200;     // displacement gain
    const RIM = 0.20;  // rim band width (fraction of radius)

    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = S;
    const ctx = canvas.getContext("2d")!;
    const img = ctx.createImageData(S, S);

    for (let py = 0; py < S; py++) {
      for (let px = 0; px < S; px++) {
        const ux = (px - cx) / (cx - 2);
        const uy = (py - cy) / (cy - 2);

        // Squircle SDF: < 0 inside, ≥ 0 outside
        const sdf = (Math.abs(ux) ** K + Math.abs(uy) ** K) ** (1 / K) - 1;
        const idx = (py * S + px) * 4;

        if (sdf >= 0) {
          img.data[idx] = img.data[idx + 1] = 128; // neutral
          img.data[idx + 2] = 0;
          img.data[idx + 3] = 255;
          continue;
        }

        // x: 0 at the very edge, 1 at the flat center
        const x = Math.min(1, -sdf / RIM);

        // Squircle dome slope (from the article's formula)
        const p1 = (1 - x) ** 3;
        const p2 = Math.max(1e-4, (1 - (1 - x) ** 4) ** 0.75);
        const slope = p1 / p2;

        // Snell's law: air → glass (n = 1.5)
        const tI   = Math.atan(slope);
        const sinT = Math.sin(tI) / 1.5;
        const tT   = Math.asin(Math.max(-1, Math.min(1, sinT)));
        const bend = Math.sin(tI - tT); // 0 at center, max at rim

        // Surface normal from SDF gradient (finite difference)
        const e   = 1.5;
        const ux2 = (px + e - cx) / (cx - 2);
        const uy3 = (py + e - cy) / (cy - 2);
        const gdx = ((Math.abs(ux2) ** K + Math.abs(uy) ** K) ** (1 / K) - 1 - sdf) / e;
        const gdy = ((Math.abs(ux) ** K + Math.abs(uy3) ** K) ** (1 / K) - 1 - sdf) / e;
        const len = Math.hypot(gdx, gdy) || 1;
        const nx = gdx / len;
        const ny = gdy / len;

        img.data[idx]     = Math.max(0, Math.min(255, Math.round(128 + nx * bend * G)));
        img.data[idx + 1] = Math.max(0, Math.min(255, Math.round(128 + ny * bend * G)));
        img.data[idx + 2] = Math.max(0, Math.min(255, Math.round(bend * 255))); // specular
        img.data[idx + 3] = 255;
      }
    }

    ctx.putImageData(img, 0, 0);
    canvas.toBlob((blob) => resolve(URL.createObjectURL(blob!)));
  });
  return _mapUrl;
}

// ── Component ─────────────────────────────────────────────────────────────────
type GlassCardProps = HTMLMotionProps<"div"> & { children?: React.ReactNode };

export const GlassCard = React.forwardRef<HTMLDivElement, GlassCardProps>(
  ({ children, className = "", style, ...rest }, ref) => {
    const [mapUrl, setMapUrl] = useState<string | null>(null);
    // Safe filter ID — Safari needs no colons, and caches by ID so each instance is unique
    const uid = useId().replace(/:/g, "g");
    const fid = `gl-${uid}`;

    useEffect(() => {
      buildMapUrl().then(setMapUrl);
    }, []);

    return (
      <motion.div
        ref={ref}
        className={`relative overflow-hidden ${className}`}
        style={{
          // Chrome: physics-based refraction + blur
          backdropFilter: mapUrl
            ? `blur(14px) saturate(160%) url(#${fid})`
            : "blur(14px) saturate(160%)",
          // Safari: clean frosted glass (SVG filter on backdrop-filter unsupported)
          WebkitBackdropFilter: "blur(14px) saturate(160%)",
          background:  "rgba(255,255,255,0.042)",
          border:      "1px solid rgba(255,255,255,0.10)",
          boxShadow:   "inset 0 1.5px 0 rgba(255,255,255,0.22), 0 8px 32px rgba(0,0,0,0.30)",
          ...style,
        }}
        {...rest}
      >
        {/* Filter definition — hidden, zero layout impact */}
        {mapUrl && (
          <svg
            aria-hidden
            style={{ position: "absolute", width: 0, height: 0, overflow: "hidden" }}
          >
            <defs>
              <filter
                id={fid}
                x="-5%" y="-5%"
                width="110%" height="110%"
                colorInterpolationFilters="sRGB"
              >
                <feImage href={mapUrl} result="map" preserveAspectRatio="none" />
                <feDisplacementMap
                  in="SourceGraphic" in2="map"
                  scale="24"
                  xChannelSelector="R"
                  yChannelSelector="G"
                />
              </filter>
            </defs>
          </svg>
        )}

        {/* Rim specular — top-left → bottom-right highlights (works in all browsers) */}
        <div
          aria-hidden
          className="absolute inset-0 pointer-events-none"
          style={{
            borderRadius: "inherit",
            background:
              "linear-gradient(135deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0) 38%, rgba(255,255,255,0) 62%, rgba(255,255,255,0.06) 100%)",
          }}
        />

        {children}
      </motion.div>
    );
  }
);
GlassCard.displayName = "GlassCard";
