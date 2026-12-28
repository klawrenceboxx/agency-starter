"use client";

import { useEffect, useRef, useState } from "react";
import { useAuditModal } from "@/components/audit/AuditModalContext";

export default function HomeHero() {
  const { openModal } = useAuditModal();
  const heroRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const btnRef = useRef<HTMLAnchorElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);

  function toggleSound() {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
    if (v.paused) v.play().catch(() => {});
  }

  // interactive node network background
  useEffect(() => {
    const hero = heroRef.current;
    const canvas = canvasRef.current;
    if (!hero || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;

    const C = {
      nodeCountDesktop: 21,
      nodeCountMobile: 13,
      connectionDistance: 190,
      interactionDistance: 150,
      minRadius: 1.2,
      maxRadius: 2.4,
      speed: 0.075,
      nodeOpacity: 0.32,
      nodeHoverOpacity: 0.75,
      lineOpacity: 0.1,
      lineHoverOpacity: 0.24,
      mousePushStrength: 0.006,
      glowChance: 0.12,
    };

    let W = 0;
    let H = 0;
    let dpr = 1;
    let raf: number | null = null;
    let visible = false;

    type Node = {
      x: number;
      y: number;
      vx: number;
      vy: number;
      r: number;
      glow: boolean;
      po: number;
      ps: number;
      pulse: number;
    };

    let nodes: Node[] = [];

    const ptr = {
      x: 0,
      y: 0,
      active: false,
    };

    const count = () =>
      innerWidth < 700 ? C.nodeCountMobile : C.nodeCountDesktop;

    function mk(): Node {
      const a = Math.random() * Math.PI * 2;
      const sp = C.speed * (0.45 + Math.random() * 0.7);

      return {
        x: Math.random() * W,
        y: Math.random() * H,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        r: C.minRadius + Math.random() * (C.maxRadius - C.minRadius),
        glow: Math.random() < C.glowChance,
        po: Math.random() * Math.PI * 2,
        ps: 0.0007 + Math.random() * 0.0007,
        pulse: 1,
      };
    }

    function resize() {
      const r = hero!.getBoundingClientRect();
      const wasEmpty = !W || !H;

      W = r.width;
      H = r.height;

      if (!W || !H) return;

      dpr = Math.min(devicePixelRatio || 1, 2);

      canvas!.width = Math.round(W * dpr);
      canvas!.height = Math.round(H * dpr);

      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (wasEmpty || nodes.length !== count()) {
        nodes = Array.from({ length: count() }, mk);
      }
    }

    function update(n: Node, t: number) {
      if (!REDUCED) {
        n.x += n.vx;
        n.y += n.vy;
      }

      if (ptr.active) {
        const dx = n.x - ptr.x;
        const dy = n.y - ptr.y;
        const d = Math.hypot(dx, dy);

        if (d > 0 && d < C.interactionDistance) {
          const k = (1 - d / C.interactionDistance) * C.mousePushStrength * 30;

          n.x += (dx / d) * k;
          n.y += (dy / d) * k;
        }
      }

      const m = 25;

      if (n.x < -m) n.x = W + m;
      if (n.x > W + m) n.x = -m;
      if (n.y < -m) n.y = H + m;
      if (n.y > H + m) n.y = -m;

      n.pulse =
        n.glow && !REDUCED ? 0.75 + Math.sin(t * n.ps + n.po) * 0.25 : 1;
    }

    function prox(x: number, y: number) {
      if (!ptr.active) return 0;

      return Math.max(
        0,
        1 - Math.hypot(x - ptr.x, y - ptr.y) / C.interactionDistance,
      );
    }

    function drawNode(n: Node) {
      const p = prox(n.x, n.y);

      const op = C.nodeOpacity + p * (C.nodeHoverOpacity - C.nodeOpacity);

      const rad = n.r * (1 + p * 0.65) * n.pulse;

      if (n.glow || p > 0.35) {
        const gr = rad * (4 + p * 3);

        const g = ctx!.createRadialGradient(n.x, n.y, 0, n.x, n.y, gr);

        g.addColorStop(0, `rgba(205,120,255,${0.12 + p * 0.2})`);

        g.addColorStop(1, "rgba(205,120,255,0)");

        ctx!.beginPath();
        ctx!.arc(n.x, n.y, gr, 0, Math.PI * 2);
        ctx!.fillStyle = g;
        ctx!.fill();
      }

      ctx!.beginPath();
      ctx!.arc(n.x, n.y, rad, 0, Math.PI * 2);

      ctx!.fillStyle = `rgba(214,150,255,${op})`;

      ctx!.fill();
    }

    function lines() {
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i];
          const b = nodes[j];

          const d = Math.hypot(a.x - b.x, a.y - b.y);

          if (d > C.connectionDistance) continue;

          const s = 1 - d / C.connectionDistance;

          const p = prox((a.x + b.x) / 2, (a.y + b.y) / 2);

          ctx!.beginPath();
          ctx!.moveTo(a.x, a.y);
          ctx!.lineTo(b.x, b.y);

          ctx!.strokeStyle = `rgba(200,130,255,${
            C.lineOpacity * s + p * C.lineHoverOpacity * s
          })`;

          ctx!.lineWidth = 0.65 + p * 0.45;

          ctx!.stroke();
        }
      }
    }

    function draw(t = 0) {
      raf = null;

      if (!W || !H) return;

      ctx!.clearRect(0, 0, W, H);

      nodes.forEach((n) => update(n, t));
      lines();
      nodes.forEach(drawNode);

      if (!REDUCED && visible) {
        raf = requestAnimationFrame(draw);
      }
    }

    const kick = () => {
      if (!raf) {
        raf = requestAnimationFrame(draw);
      }
    };

    function onMove(e: PointerEvent) {
      const r = hero!.getBoundingClientRect();

      ptr.x = e.clientX - r.left;
      ptr.y = e.clientY - r.top;
      ptr.active = true;

      if (REDUCED) kick();
    }

    function onLeave() {
      ptr.active = false;

      if (REDUCED) kick();
    }

    hero.addEventListener("pointermove", onMove);
    hero.addEventListener("pointerleave", onLeave);

    const ro = new ResizeObserver(() => {
      resize();
      kick();
    });

    ro.observe(hero);

    const io = new IntersectionObserver((es) =>
      es.forEach((e) => {
        visible = e.isIntersecting;

        if (visible) kick();
      }),
    );

    io.observe(hero);

    resize();

    return () => {
      hero.removeEventListener("pointermove", onMove);
      hero.removeEventListener("pointerleave", onLeave);

      ro.disconnect();
      io.disconnect();

      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  // React doesn't reliably set the muted attribute,
  // which makes browsers block autoplay
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;

    v.muted = true;
    v.play().catch(() => {});
  }, []);

  // magnetic CTA
  useEffect(() => {
    const btn = btnRef.current;
    const hero = heroRef.current;

    if (!btn || !hero) return;

    const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (REDUCED || !matchMedia("(pointer: fine)").matches) return;

    const NEAR = 380;
    const MAX = 24;
    const FLOOR = 0.12;

    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;
    let sc = 1;
    let tsc = 1;
    let raf: number | null = null;

    btn.classList.add("pulling");

    function aim(e: PointerEvent) {
      const r = btn!.getBoundingClientRect();

      const bx = r.left + r.width / 2 - cx;

      const by = r.top + r.height / 2 - cy;

      const dx = e.clientX - bx;
      const dy = e.clientY - by;
      const d = Math.hypot(dx, dy) || 1;

      const t = Math.max(0, 1 - d / NEAR);

      const f = FLOOR + (1 - FLOOR) * t * t * t;

      const mag = Math.min(MAX * f, d * 0.4);

      tx = (dx / d) * mag;
      ty = (dy / d) * mag;

      tsc = 1 + 0.04 * t * t;

      run();
    }

    function reset() {
      tx = 0;
      ty = 0;
      tsc = 1;
      run();
    }

    function run() {
      if (!raf) {
        raf = requestAnimationFrame(tick);
      }
    }

    function tick() {
      cx += (tx - cx) * 0.16;
      cy += (ty - cy) * 0.16;
      sc += (tsc - sc) * 0.16;

      btn!.style.transform = `translate(${cx.toFixed(2)}px,${cy.toFixed(
        2,
      )}px) scale(${sc.toFixed(3)})`;

      raf =
        Math.abs(tx - cx) + Math.abs(ty - cy) + Math.abs(tsc - sc) > 0.05
          ? requestAnimationFrame(tick)
          : null;
    }

    hero.addEventListener("pointermove", aim);
    hero.addEventListener("pointerleave", reset);

    return () => {
      hero.removeEventListener("pointermove", aim);
      hero.removeEventListener("pointerleave", reset);

      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section className="dark hero" ref={heroRef}>
      <canvas id="hero-network" aria-hidden="true" ref={canvasRef} />

      <div className="wrap hero-grid">
        <div className="hero-copy">
          <span className="eyebrow">Website conversion + automated emails</span>

          <h1 className="h1">
            Turn more leads
            <br />
            into paying
            <br />
            customers.
          </h1>

          <p className="lead">
            I build websites and automatic follow-up emails for small
            businesses, so more of your visitors call, book or buy.
          </p>

          <div className="hero-actions">
            <a
              ref={btnRef}
              href="/audit"
              className="btn btn-primary magnet"
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                e.preventDefault();
                openModal();
              }}
            >
              Get Your Free Audit
            </a>

            <p className="micro">
              Free, and takes about 30 seconds. I&apos;ll email you what to fix
              first.
            </p>
          </div>
        </div>

        <div className="founder founder--video">
          <video
            ref={videoRef}
            className="founder-video"
            src="/cleaned_v7-web.mp4"
            poster="/founder-video-poster.jpg"
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            aria-label="Kaleel introducing Boxx Automations"
          />

          <button
            type="button"
            className="sound-btn"
            onClick={toggleSound}
            aria-pressed={!muted}
            aria-label={muted ? "Turn sound on" : "Turn sound off"}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 9v6h4l5 4V5L8 9z" />

              {muted ? (
                <path d="M17 9l5 6M22 9l-5 6" />
              ) : (
                <path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" />
              )}
            </svg>

            <span>{muted ? "Tap for sound" : "Sound on"}</span>
          </button>

          <div className="cap">
            <strong>Kaleel Lawrence-Boxx</strong>

            <span>Founder, Boxx Automations. Vaughan, Ontario.</span>
          </div>
        </div>
      </div>

      {/* MOBILE ONLY: smaller caption text */}
      <style jsx>{`
        @media (max-width: 700px) {
          .cap strong {
            font-size: 15px;
            line-height: 1.25;
          }

          .cap span {
            font-size: 11px;
            line-height: 1.4;
          }
        }

        @media (max-width: 380px) {
          .cap strong {
            font-size: 14px;
          }

          .cap span {
            font-size: 10px;
          }
        }
      `}</style>
    </section>
  );
}
