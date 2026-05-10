"use client";

import { useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useWeb3 } from "@/components/providers/Web3Provider";
import AnimatedGradientBackground from "@/components/ui/animated-gradient-background";
import { ContainerScroll } from "@/components/ui/container-scroll-animation";

export default function LandingPage() {
  const router = useRouter();
  const { walletStatus, activeAccount, connect } = useWeb3();

  const handleConnect = useCallback(async () => {
    if (walletStatus === "connected" && activeAccount) {
      router.push("/tasks");
      return;
    }
    await connect();
    // After connect succeeds the status updates; user can click again or auto-redirect
    router.push("/tasks");
  }, [walletStatus, activeAccount, connect, router]);

  useEffect(() => {
    // ===== mouse tracking + smooth scroll for scene-type =====
    let tx = window.innerWidth / 2, ty = window.innerHeight / 2;
    let mx = tx, my = ty;
    let targetSY = window.scrollY, smoothSY = targetSY;
    let rafId: number;

    window.addEventListener("mousemove", (e) => { tx = e.clientX; ty = e.clientY; }, { passive: true });

    function tick() {
      mx += (tx - mx) * 0.12;
      my += (ty - my) * 0.12;
      targetSY = window.scrollY;
      smoothSY += (targetSY - smoothSY) * 0.09;
      document.documentElement.style.setProperty("--mx", mx + "px");
      document.documentElement.style.setProperty("--my", my + "px");

      const hero = document.getElementById("hero");
      if (hero) {
        const r = hero.getBoundingClientRect();
        const hx = ((mx - r.left) / r.width) * 100;
        const hy = ((my - r.top) / r.height) * 100;
        hero.style.setProperty("--mx", hx + "%");
        hero.style.setProperty("--my", hy + "%");
        const heroGlow = document.getElementById("heroGlow");
        if (heroGlow) {
          const dx = (hx - 50) * 0.15, dy = (hy - 50) * 0.10;
          heroGlow.style.transform = `translate(calc(-50% + ${dx}px), calc(-40% + ${dy}px)) scale(1.02)`;
        }
        const hi = document.getElementById("heroInner");
        if (hi) {
          const dx = (hx - 50) * 0.05, dy = (hy - 50) * 0.04;
          hi.style.transform = `translate(${dx}px, ${dy}px)`;
        }
      }

      // scene-type — cinematic blur+scale+slide driven by smoothed scroll
      const sceneType = document.getElementById("sceneType");
      if (sceneType) {
        const stTop = sceneType.getBoundingClientRect().top + smoothSY;
        const total = sceneType.offsetHeight - window.innerHeight;
        const p = Math.min(1, Math.max(0, (smoothSY - stTop) / total));
        const lines = sceneType.querySelectorAll<HTMLElement>(".lp-ln");
        const N = lines.length;
        lines.forEach((ln, i) => {
          // staggered entry windows
          const s = (i / N) * 0.62;
          const e = s + 0.40;
          const lp = Math.min(1, Math.max(0, (p - s) / (e - s)));
          // ease-in-out cubic settle
          const ease = lp < 0.5 ? 4*lp*lp*lp : 1 - Math.pow(-2*lp+2,3)/2;
          const from = ln.dataset.from === "right" ? 1 : -1;
          const tx = from * (1 - ease) * 88;        // vw — horizontal sweep
          const ty = (1 - ease) * 40;               // px — drifts up from below
          const sc = 0.80 + ease * 0.20;            // scale 0.80 → 1.0
          const blur = (1 - ease) * 24;             // blur 24px → 0
          const op = Math.min(1, ease * 1.8);       // opacity snaps in faster than position
          ln.style.transform = `translateX(${tx.toFixed(2)}vw) translateY(${ty.toFixed(1)}px) scale(${sc.toFixed(3)})`;
          ln.style.opacity = op.toFixed(3);
          ln.style.filter = `blur(${blur.toFixed(1)}px)`;
        });
        const sweep = document.getElementById("sceneSweep");
        if (sweep) {
          const sp = Math.min(1, p * 1.8);
          sweep.style.transform = `scaleX(${sp.toFixed(3)})`;
          sweep.style.opacity = (sp * 0.6).toFixed(3);
        }
      }

      rafId = requestAnimationFrame(tick);
    }
    rafId = requestAnimationFrame(tick);

    // ===== particles =====
    const pc = document.getElementById("particles");
    if (pc) {
      for (let i = 0; i < 22; i++) {
        const p = document.createElement("div");
        p.className = "lp-particle";
        p.style.left = Math.random() * 100 + "%";
        p.style.bottom = -20 - Math.random() * 100 + "px";
        p.style.animationDuration = 10 + Math.random() * 10 + "s";
        p.style.animationDelay = -Math.random() * 12 + "s";
        p.style.opacity = (0.3 + Math.random() * 0.6).toFixed(2);
        pc.appendChild(p);
      }
    }

    // ===== reveal observer =====
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.05 });
    document.querySelectorAll(".lp-reveal").forEach(el => io.observe(el));
    // trigger h1 mask after nav fadein sequence
    setTimeout(() => {
      document.querySelectorAll("#hero .lp-mask").forEach(el => el.classList.add("in"));
    }, 500);

    // audit card stagger
    const auditCard = document.getElementById("auditCard");
    if (auditCard) {
      const aio = new IntersectionObserver((entries) => {
        entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); aio.unobserve(e.target); } });
      }, { threshold: 0.2 });
      aio.observe(auditCard);
    }

    // ribbon reveal
    const ribbon = document.getElementById("ribbonSvg");
    if (ribbon) {
      const rio = new IntersectionObserver((entries) => {
        entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); rio.unobserve(e.target); } });
      }, { threshold: 0.25 });
      rio.observe(ribbon);
    }

    // ===== count-up =====
    function fmt(n: number, hasSuffix: boolean) {
      if (hasSuffix) return n.toFixed(2);
      if (n >= 1000) return Math.round(n).toLocaleString();
      if (Number.isInteger(n)) return n.toString();
      return n.toFixed(1);
    }
    const cio = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        const el = e.target as HTMLElement;
        const target = parseFloat(el.dataset.count || "0");
        const suffix = el.dataset.suffix || "";
        const dur = 1600, start = performance.now();
        function step(t: number) {
          const p = Math.min(1, (t - start) / dur);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = fmt(target * eased, !!el.dataset.suffix) + suffix;
          if (p < 1) requestAnimationFrame(step);
          else el.textContent = fmt(target, !!el.dataset.suffix) + suffix;
        }
        requestAnimationFrame(step);
        cio.unobserve(el);
      });
    }, { threshold: 0.4 });
    document.querySelectorAll("[data-count]").forEach(el => cio.observe(el));

    // ===== scroll choreography =====
    const networkStage = document.getElementById("networkStage");
    const floatCards = document.querySelectorAll<HTMLElement>(".lp-float-card");

    function onScroll() {
      const y = window.scrollY;
      const tb = document.getElementById("topbar");
      if (tb) tb.classList.toggle("lp-scrolled", y > 40);

      const hero = document.getElementById("hero");
      const heroGlowEl = document.getElementById("heroGlow");
      if (hero && heroGlowEl) {
        heroGlowEl.style.opacity = (1 - Math.min(1, y / hero.offsetHeight) * 0.6).toFixed(2);
      }
      if (networkStage) {
        const r = networkStage.getBoundingClientRect();
        const cl = Math.min(1, Math.max(0, (window.innerHeight - r.top) / (window.innerHeight + r.height)));
        networkStage.style.transform = `scale(${(0.96 + cl * 0.04).toFixed(3)})`;
      }
      // scene-type is handled in rAF tick for smoothness
      floatCards.forEach(fc => {
        const r = fc.getBoundingClientRect();
        const mid = r.top + r.height / 2 - window.innerHeight / 2;
        const depth = parseFloat(fc.dataset.depth || "0");
        fc.style.transform = `translateY(${((mid / window.innerHeight) * depth).toFixed(1)}px)`;
      });
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    // ===== network stage hover =====
    if (networkStage) {
      networkStage.addEventListener("mousemove", (e) => {
        const r = networkStage.getBoundingClientRect();
        networkStage.style.setProperty("--lx", ((e.clientX - r.left) / r.width * 100) + "%");
        networkStage.style.setProperty("--ly", ((e.clientY - r.top) / r.height * 100) + "%");
        networkStage.style.setProperty("--lop", "1");
      });
      networkStage.addEventListener("mouseleave", () => networkStage.style.setProperty("--lop", "0"));
    }

    // ===== flow-card cursor light =====
    document.querySelectorAll<HTMLElement>(".lp-flow-card").forEach(card => {
      card.addEventListener("mousemove", (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--cx", ((e.clientX - r.left) / r.width * 100) + "%");
        card.style.setProperty("--cy", ((e.clientY - r.top) / r.height * 100) + "%");
      });
    });


    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      io.disconnect(); cio.disconnect();
    };
  }, []);

  return (
    <>
      <style>{`
        /* ===== Landing V2 — self-contained styles ===== */
        .lp-root { --bg-0:#07090A;--bg-1:#0B0E10;--bg-3:#141A1A;--line:rgba(255,255,255,0.07);--line-2:rgba(255,255,255,0.12);--ink-0:#F2F5F2;--ink-1:#C9D2CD;--ink-2:#8A938E;--ink-3:#5A615D;--emerald:oklch(0.82 0.16 155);--emerald-deep:oklch(0.62 0.16 158);--emerald-glow:oklch(0.82 0.18 155 / 0.35);--amber:oklch(0.82 0.13 80);--r-card:18px;--r-pill:999px; }
        body { background:#07090A; color:#F2F5F2; font-family:"Inter",system-ui,sans-serif; font-size:15px; line-height:1.5; -webkit-font-smoothing:antialiased; overflow-x:hidden; margin:0; padding:0; }
        * { box-sizing:border-box; }
        .lp-page { width:1440px; margin:0 auto; position:relative; z-index:4; }
        h1,h2,h3 { font-family:"Inter Tight",sans-serif; font-weight:500; letter-spacing:-0.02em; margin:0; color:#F2F5F2; }

        /* cursor aura */
        .lp-aura { position:fixed;inset:0;pointer-events:none;z-index:1;background:radial-gradient(420px 420px at var(--mx,50%) var(--my,50%),oklch(0.7 0.18 155/0.10) 0%,oklch(0.55 0.16 155/0.04) 30%,transparent 60%);mix-blend-mode:screen; }
        .lp-dot { position:fixed;left:0;top:0;pointer-events:none;z-index:2;width:18px;height:18px;border-radius:50%;background:radial-gradient(circle,oklch(0.85 0.18 155/0.55),transparent 65%);transform:translate(-50%,-50%) translate(var(--mx,50%),var(--my,50%));filter:blur(2px); }
        .lp-grain { position:fixed;inset:-50%;pointer-events:none;z-index:3;background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.5 0'/></filter><rect width='100%' height='100%' filter='url(%23n)' opacity='0.5'/></svg>");opacity:0.04;mix-blend-mode:overlay;animation:lpGrain 1.2s steps(6) infinite; }
        @keyframes lpGrain{0%{transform:translate(0,0)}20%{transform:translate(-3%,2%)}40%{transform:translate(2%,-3%)}60%{transform:translate(-2%,1%)}80%{transform:translate(3%,2%)}100%{transform:translate(0,0)}}

        /* page-load fade-up (nav + hero sequence) */
        @keyframes lpFadeUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:none}}
        .lp-fadein{opacity:0;animation:lpFadeUp 1.1s cubic-bezier(0.22,1,0.36,1) forwards}

        /* pill */
        .lp-pill{display:inline-flex;align-items:center;gap:8px;padding:5px 11px 5px 9px;border-radius:999px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.07);font-size:12px;color:#C9D2CD}
        .lp-pill .lp-dot-sm{width:6px;height:6px;border-radius:50%;background:oklch(0.82 0.16 155);box-shadow:0 0 8px oklch(0.82 0.18 155/0.35)}

        /* buttons */
        .lp-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:48px;padding:0 22px;border-radius:12px;font-family:"Inter",sans-serif;font-size:14.5px;font-weight:500;cursor:pointer;border:1px solid transparent;transition:transform .35s cubic-bezier(0.22,1,0.36,1),box-shadow .35s cubic-bezier(0.22,1,0.36,1),background .2s,border-color .2s,filter .35s;text-decoration:none;color:inherit;position:relative}
        .lp-btn-primary{background:linear-gradient(180deg,oklch(0.80 0.17 155) 0%,oklch(0.63 0.16 158) 100%);color:#051208;font-weight:600;box-shadow:0 4px 16px -4px oklch(0.7 0.18 155/0.45),0 0 0 1px oklch(0.72 0.16 155/0.5) inset,0 1px 0 rgba(255,255,255,0.18) inset}
        .lp-btn-primary:hover{transform:translateY(-3px) scale(1.015);box-shadow:0 12px 32px -6px oklch(0.7 0.18 155/0.55),0 4px 12px -4px oklch(0.62 0.16 158/0.4),0 0 0 1px oklch(0.72 0.16 155/0.6) inset,0 1px 0 rgba(255,255,255,0.22) inset;filter:brightness(1.06)}
        .lp-btn-primary:active{transform:translateY(-1px) scale(1.005);transition-duration:.1s}
        .lp-btn-ghost{background:rgba(255,255,255,0.04);border-color:rgba(255,255,255,0.10);color:#C9D2CD}
        .lp-btn-ghost:hover{background:rgba(255,255,255,0.08);border-color:rgba(255,255,255,0.18);color:#F2F5F2;transform:translateY(-2px);box-shadow:0 8px 24px -8px rgba(0,0,0,0.4)}
        .lp-btn-ghost:active{transform:translateY(0);transition-duration:.1s}
        .lp-arr{width:14px;height:14px;transition:transform .35s cubic-bezier(0.22,1,0.36,1)}
        .lp-btn:hover .lp-arr{transform:translateX(5px)}

        /* topbar — floating glassmorphism island */
        .lp-topbar-wrap{position:sticky;top:0;z-index:50;padding:14px 24px;pointer-events:none}
        .lp-topbar{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:7px 7px 7px 14px;border-radius:14px;backdrop-filter:blur(24px);-webkit-backdrop-filter:blur(24px);background:rgba(8,11,10,0.72);border:1px solid rgba(255,255,255,0.10);box-shadow:0 8px 32px -8px rgba(0,0,0,0.5),0 0 0 1px rgba(255,255,255,0.04) inset;pointer-events:all;transition:border-color .3s,background .3s}
        .lp-scrolled .lp-topbar{background:rgba(6,9,8,0.86);border-color:rgba(255,255,255,0.14);box-shadow:0 12px 40px -10px rgba(0,0,0,0.6),0 0 0 1px rgba(255,255,255,0.05) inset}
        .lp-brand{display:flex;align-items:center;gap:8px;font-family:"Inter Tight";font-weight:600;font-size:16px;text-decoration:none;color:#F2F5F2;padding:4px 10px 4px 4px;border-radius:8px;transition:opacity .2s;flex-shrink:0}
        .lp-brand:hover{opacity:0.8}
        .lp-brand-mark{width:24px;height:24px;border-radius:6px;background:radial-gradient(circle at 30% 30%,oklch(0.85 0.16 155) 0%,oklch(0.45 0.13 158) 70%);position:relative;flex-shrink:0;box-shadow:0 0 14px oklch(0.82 0.18 155/0.35),inset 0 0 0 1px rgba(255,255,255,0.15)}
        .lp-brand-mark::after{content:"";position:absolute;inset:5px;border-radius:3px;background:rgba(0,0,0,0.45);border:1.5px solid rgba(255,255,255,0.85);border-bottom-color:transparent;border-right-color:transparent;transform:rotate(-45deg)}
        .lp-nav{display:flex;align-items:center;gap:2px;flex:1;justify-content:center}
        .lp-nav a{color:#9AA49E;font-size:13.5px;text-decoration:none;padding:6px 13px;border-radius:8px;transition:color .2s,background .2s;white-space:nowrap;font-weight:450}
        .lp-nav a:hover{color:#E8EDE9;background:rgba(255,255,255,0.055)}
        .lp-nav a.active{color:#051208;background:oklch(0.82 0.16 155);font-weight:550;box-shadow:0 0 16px oklch(0.82 0.18 155/0.35),0 2px 8px -2px oklch(0.55 0.16 155/0.5)}
        .lp-topbar-actions{display:flex;gap:8px;align-items:center;flex-shrink:0}
        .lp-topbar-actions .lp-pill{padding:5px 12px 5px 10px;font-size:12px;background:rgba(255,255,255,0.035);border-color:rgba(255,255,255,0.08)}
        .lp-topbar .lp-btn{height:36px;padding:0 16px;font-size:13px;border-radius:9px}

        /* reveal */
        .lp-reveal{opacity:0;transform:translateY(22px);transition:opacity 1.2s cubic-bezier(0.22,1,0.36,1),transform 1.2s cubic-bezier(0.22,1,0.36,1)}
        .lp-reveal.in{opacity:1;transform:none}
        .lp-reveal.d1{transition-delay:.12s}.lp-reveal.d2{transition-delay:.24s}.lp-reveal.d3{transition-delay:.38s}.lp-reveal.d4{transition-delay:.52s}.lp-reveal.d5{transition-delay:.66s}
        .lp-mask{display:inline-block;overflow:hidden;vertical-align:bottom;line-height:1.08}
        .lp-mask>span{display:inline-block;transform:translateY(110%);transition:transform 1.6s cubic-bezier(0.22,1,0.36,1)}
        .lp-mask.in>span{transform:none}
        .lp-mask.d1>span{transition-delay:0.32s}
        .lp-mask.d2>span{transition-delay:0.52s}
        .lp-mask.d3>span{transition-delay:0.72s}

        /* hero */
        .lp-hero{position:relative;padding:100px 56px 140px;overflow:hidden;min-height:880px}
        .lp-hero-glow{position:absolute;left:50%;top:50%;transform:translate(-50%,-40%);width:1100px;height:700px;pointer-events:none;background:radial-gradient(circle,oklch(0.55 0.18 155/0.22) 0%,transparent 60%);filter:blur(20px);animation:lpDrift 12s ease-in-out infinite alternate;will-change:transform}
        @keyframes lpDrift{0%{transform:translate(-50%,-40%) scale(1)}100%{transform:translate(-48%,-44%) scale(1.08)}}
        .lp-hero-spotlight{position:absolute;inset:0;pointer-events:none;background:radial-gradient(680px 520px at var(--mx,50%) var(--my,40%),oklch(0.65 0.18 155/0.20) 0%,oklch(0.55 0.16 155/0.08) 32%,transparent 60%)}
        .lp-hero-grid{position:absolute;inset:0;pointer-events:none;background-image:linear-gradient(rgba(255,255,255,0.025) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.025) 1px,transparent 1px);background-size:80px 80px;mask-image:radial-gradient(ellipse 80% 60% at var(--mx,50%) var(--my,40%),#000 0%,transparent 80%);-webkit-mask-image:radial-gradient(ellipse 80% 60% at var(--mx,50%) var(--my,40%),#000 0%,transparent 80%)}
        .lp-hero-vignette{position:absolute;inset:0;pointer-events:none;background:radial-gradient(900px 520px at 78% 30%,oklch(0.55 0.18 155/0.10) 0%,transparent 60%),radial-gradient(900px 600px at 12% 90%,oklch(0.45 0.14 158/0.06) 0%,transparent 70%)}
        .lp-streaks{position:absolute;inset:0;pointer-events:none;overflow:hidden}
        .lp-streak{position:absolute;height:1px;width:240px;background:linear-gradient(90deg,transparent,oklch(0.85 0.18 155/0.7),transparent);filter:blur(0.5px);animation:lpStreak 9s linear infinite;opacity:0}
        .lp-s1{top:18%;left:-240px;animation-delay:0s}.lp-s2{top:64%;left:-240px;animation-delay:3s;width:180px}.lp-s3{top:38%;left:-240px;animation-delay:6s;width:320px}
        @keyframes lpStreak{0%{opacity:0;transform:translateX(0)}8%{opacity:1}90%{opacity:1}100%{opacity:0;transform:translateX(1700px)}}
        .lp-frags{position:absolute;inset:0;pointer-events:none}
        .lp-frag{position:absolute;font-family:"JetBrains Mono",monospace;font-size:10.5px;color:oklch(0.78 0.13 155/0.45);white-space:nowrap;animation:lpFragFloat 14s ease-in-out infinite alternate;will-change:transform,opacity}
        .lp-frag::before{content:"";display:inline-block;width:5px;height:5px;border-radius:50%;background:oklch(0.82 0.16 155);box-shadow:0 0 6px oklch(0.82 0.18 155/0.35);margin-right:7px;vertical-align:middle}
        @keyframes lpFragFloat{0%{transform:translateY(0) translateX(0);opacity:0.55}50%{opacity:0.9}100%{transform:translateY(-22px) translateX(8px);opacity:0.5}}
        .lp-particles{position:absolute;inset:0;pointer-events:none;overflow:hidden}
        .lp-particle{position:absolute;width:3px;height:3px;border-radius:50%;background:oklch(0.82 0.16 155);box-shadow:0 0 10px oklch(0.82 0.18 155/0.35);opacity:0;animation:lpRise linear infinite}
        @keyframes lpRise{0%{transform:translateY(40px) scale(0.6);opacity:0}15%{opacity:0.8}85%{opacity:0.6}100%{transform:translateY(-820px) scale(1);opacity:0}}
        .lp-hero-inner{position:relative;text-align:center;max-width:980px;margin:0 auto;padding-top:40px}
        .lp-hero-eyebrow{display:inline-flex;align-items:center;gap:10px;padding:6px 12px 6px 8px;border:1px solid rgba(255,255,255,0.12);border-radius:999px;background:rgba(255,255,255,0.025);margin-bottom:36px;backdrop-filter:blur(6px)}
        .lp-hero-eyebrow .lp-tag{background:oklch(0.82 0.16 155);color:#051208;font-size:10.5px;font-weight:600;padding:2px 8px;border-radius:999px;letter-spacing:0.04em;box-shadow:0 0 14px oklch(0.82 0.18 155/0.35)}
        .lp-hero-eyebrow span{font-size:12.5px;color:#C9D2CD}
        .lp-h1{font-size:96px;line-height:0.94;font-weight:400;letter-spacing:-0.038em;margin-bottom:30px}
        .lp-h1 em{font-style:italic;font-weight:300;background:linear-gradient(180deg,oklch(0.92 0.13 155) 0%,oklch(0.62 0.16 158) 100%);-webkit-background-clip:text;background-clip:text;color:transparent;position:relative;display:inline-block}
        .lp-hero-sub{font-size:19px;line-height:1.5;color:#C9D2CD;max-width:620px;margin:0 auto 44px}
        .lp-hero-ctas{display:flex;gap:14px;justify-content:center;margin-bottom:80px}
        .lp-hero-trust{display:flex;gap:0;justify-content:center;align-items:center;padding-top:36px;border-top:1px solid rgba(255,255,255,0.07);max-width:880px;margin:0 auto}
        .lp-hero-trust .lp-cell{padding:0 44px;border-right:1px solid rgba(255,255,255,0.07);transition:transform .4s}
        .lp-hero-trust .lp-cell:hover{transform:translateY(-3px)}
        .lp-hero-trust .lp-cell:last-child{border-right:0}
        .lp-hero-trust .lp-num{font-family:"Inter Tight";font-size:30px;font-weight:500;letter-spacing:-0.02em;display:flex;align-items:baseline;gap:6px;justify-content:center}
        .lp-hero-trust .lp-unit{font-size:13px;color:#8A938E;font-family:"JetBrains Mono";font-weight:400}
        .lp-hero-trust .lp-lbl{font-size:11.5px;color:#8A938E;margin-top:8px;font-family:"JetBrains Mono";text-transform:uppercase;letter-spacing:0.1em;text-align:center}
        .lp-scroll-cue{position:absolute;left:50%;bottom:36px;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:10px;font-family:"JetBrains Mono";font-size:10.5px;letter-spacing:0.18em;text-transform:uppercase;color:#5A615D;opacity:0.7}
        .lp-scroll-cue .lp-bar{width:1px;height:56px;background:linear-gradient(180deg,transparent,oklch(0.82 0.16 155) 60%,transparent);position:relative;overflow:hidden}
        .lp-scroll-cue .lp-bar::after{content:"";position:absolute;top:-20px;left:0;width:1px;height:24px;background:linear-gradient(180deg,transparent,oklch(0.92 0.18 155),transparent);animation:lpScrollDown 2.4s ease-in-out infinite}
        @keyframes lpScrollDown{0%{top:-24px;opacity:0}20%{opacity:1}80%{opacity:1}100%{top:56px;opacity:0}}

        /* scene-type */
        .lp-scene-type{position:relative;height:380vh}
        .lp-scene-sticky{position:sticky;top:0;height:100vh;overflow:hidden;display:flex;align-items:center;justify-content:center}
        .lp-scene-sticky::before{content:"";position:absolute;inset:0;background:radial-gradient(900px 600px at 50% 50%,oklch(0.55 0.18 155/0.10) 0%,transparent 70%);pointer-events:none}
        .lp-scene-label{position:absolute;top:60px;left:50%;transform:translateX(-50%);font-family:"JetBrains Mono";font-size:11px;letter-spacing:0.22em;text-transform:uppercase;color:#8A938E;z-index:2;white-space:nowrap}
        .lp-keywords{position:relative;width:100%}
        .lp-ln{display:block;padding:0 8vw;will-change:transform,opacity,filter;font-family:"Inter Tight";font-weight:300;font-style:italic;font-size:168px;line-height:1.0;letter-spacing:-0.045em;background:linear-gradient(180deg,oklch(0.92 0.13 155) 0%,oklch(0.55 0.16 158) 100%);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;color:transparent;transition:transform 0.07s linear,opacity 0.07s linear,filter 0.07s linear}
        .lp-ln.l{text-align:left;transform:translateX(-110vw) scale(0.8);opacity:0;filter:blur(30px)}
        .lp-ln.r{text-align:right;transform:translateX(110vw) scale(0.8);opacity:0;filter:blur(30px)}
        .lp-sweep{position:absolute;left:-10%;right:-10%;top:50%;height:1px;background:linear-gradient(90deg,transparent,oklch(0.7 0.18 155/0.5),transparent);transform-origin:center;transform:scaleX(0);z-index:1}

        /* network */
        .lp-network{position:relative;padding:120px 56px;overflow:hidden}
        .lp-network-bg{position:absolute;inset:0;pointer-events:none;background:radial-gradient(800px 500px at 80% 30%,oklch(0.55 0.18 155/0.12) 0%,transparent 60%),radial-gradient(900px 600px at 10% 80%,oklch(0.45 0.14 158/0.06) 0%,transparent 70%)}
        .lp-network-head{text-align:center;max-width:760px;margin:0 auto 64px;position:relative}
        .lp-network-head .lp-eyebrow{display:inline-block;margin-bottom:18px}
        .lp-network-head h2{font-size:56px;line-height:1.02;font-weight:400;letter-spacing:-0.03em;margin-bottom:20px}
        .lp-network-head h2 em{font-style:italic;font-weight:300;background:linear-gradient(180deg,oklch(0.92 0.13 155) 0%,oklch(0.62 0.16 158) 100%);-webkit-background-clip:text;background-clip:text;color:transparent}
        .lp-network-head p{font-size:17px;color:#C9D2CD;line-height:1.55}
        .lp-stage{position:relative;height:720px;max-width:1200px;margin:0 auto;border-radius:28px;background:radial-gradient(circle at 50% 50%,oklch(0.55 0.18 155/0.10) 0%,transparent 60%),linear-gradient(180deg,rgba(255,255,255,0.02) 0%,rgba(255,255,255,0.005) 100%);border:1px solid rgba(255,255,255,0.07);overflow:hidden;will-change:transform}
        .lp-stage::before{content:"";position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,0.022) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.022) 1px,transparent 1px);background-size:60px 60px;mask-image:radial-gradient(ellipse 90% 80% at 50% 50%,#000 0%,transparent 90%)}
        .lp-stage::after{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(360px 360px at var(--lx,50%) var(--ly,50%),oklch(0.7 0.18 155/0.14),transparent 60%);opacity:var(--lop,0);transition:opacity .35s}
        .lp-net-link{stroke:oklch(0.6 0.16 155/0.22);stroke-width:1;fill:none}
        .lp-net-pulse{stroke:oklch(0.85 0.18 155);stroke-width:1.5;fill:none;filter:drop-shadow(0 0 6px oklch(0.78 0.18 155/0.8));stroke-dasharray:6 240;animation:lpDash 4s linear infinite}
        @keyframes lpDash{to{stroke-dashoffset:-246}}
        .lp-node{position:absolute;transform:translate(-50%,-50%);width:12px;height:12px;border-radius:50%;background:oklch(0.82 0.16 155);box-shadow:0 0 0 4px oklch(0.55 0.16 155/0.10),0 0 16px oklch(0.82 0.18 155/0.35)}
        .lp-node.lg{width:16px;height:16px;box-shadow:0 0 0 6px oklch(0.55 0.16 155/0.10),0 0 24px oklch(0.78 0.18 155/0.6)}
        .lp-node::before{content:"";position:absolute;inset:-8px;border-radius:50%;border:1px solid oklch(0.6 0.16 155/0.4);animation:lpRingPulse 3.5s ease-out infinite}
        .lp-node.delay::before{animation-delay:1.2s}
        @keyframes lpRingPulse{0%{transform:scale(0.6);opacity:0.9}100%{transform:scale(2.2);opacity:0}}
        .lp-float-card{position:absolute;background:rgba(11,14,16,0.78);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border:1px solid rgba(255,255,255,0.12);border-radius:14px;padding:14px 16px;width:280px;box-shadow:0 30px 60px -30px rgba(0,0,0,0.7),0 0 0 1px rgba(255,255,255,0.02) inset;animation:lpFloat 7s ease-in-out infinite alternate;transition:border-color .35s,box-shadow .35s;will-change:transform}
        .lp-float-card:hover{border-color:oklch(0.6 0.16 155/0.35);box-shadow:0 30px 60px -30px rgba(0,0,0,0.7),0 0 24px oklch(0.55 0.16 155/0.18),0 0 0 1px oklch(0.55 0.16 155/0.20) inset}
        .lp-fc1{left:8%;top:14%;animation-delay:0s}.lp-fc2{right:6%;top:28%;animation-delay:-2s}.lp-fc3{left:16%;bottom:14%;animation-delay:-4s}.lp-fc4{right:10%;bottom:18%;animation-delay:-1s}
        @keyframes lpFloat{0%{transform:translateY(0)}100%{transform:translateY(-10px)}}
        .lp-fc-head{display:flex;align-items:center;gap:8px;margin-bottom:10px}
        .lp-badge{font-family:"JetBrains Mono";font-size:9.5px;letter-spacing:0.12em;text-transform:uppercase;color:oklch(0.82 0.16 155);border:1px solid oklch(0.6 0.16 155/0.3);background:oklch(0.55 0.16 155/0.08);padding:2px 7px;border-radius:4px}
        .lp-badge.amber{color:oklch(0.82 0.13 80);border-color:oklch(0.6 0.13 80/0.3);background:oklch(0.55 0.13 80/0.08)}
        .lp-badge.muted{color:#8A938E;border-color:rgba(255,255,255,0.07);background:rgba(255,255,255,0.02)}
        .lp-fc-id{font-family:"JetBrains Mono";font-size:10.5px;color:#5A615D;margin-left:auto}
        .lp-fc-title{font-family:"Inter Tight";font-size:13.5px;font-weight:500;line-height:1.35;letter-spacing:-0.01em;margin-bottom:8px}
        .lp-fc-row{display:flex;justify-content:space-between;font-family:"JetBrains Mono";font-size:10.5px;color:#8A938E;padding:3px 0}
        .lp-fc-row .v{color:#C9D2CD}.lp-fc-row .v.ok{color:oklch(0.82 0.16 155)}
        .lp-emblem{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:220px;height:220px;border-radius:50%;background:radial-gradient(circle at 50% 50%,oklch(0.55 0.18 155/0.18) 0%,transparent 70%);display:flex;align-items:center;justify-content:center}
        .lp-emblem::before,.lp-emblem::after{content:"";position:absolute;inset:0;border-radius:50%;border:1px solid oklch(0.55 0.16 155/0.25);animation:lpRingSpin 14s linear infinite}
        .lp-emblem::after{inset:30px;animation-duration:22s;animation-direction:reverse;border-style:dashed;border-color:oklch(0.55 0.16 155/0.18)}
        @keyframes lpRingSpin{0%{transform:rotate(0)}100%{transform:rotate(360deg)}}
        .lp-emblem-core{width:80px;height:80px;border-radius:22px;background:radial-gradient(circle at 30% 30%,oklch(0.85 0.16 155) 0%,oklch(0.45 0.13 158) 70%);box-shadow:0 0 40px oklch(0.82 0.18 155/0.35),inset 0 0 0 1px rgba(255,255,255,0.15);position:relative;animation:lpCorePulse 3s ease-in-out infinite alternate}
        @keyframes lpCorePulse{0%{box-shadow:0 0 30px oklch(0.82 0.18 155/0.35),inset 0 0 0 1px rgba(255,255,255,0.15)}100%{box-shadow:0 0 60px oklch(0.7 0.18 155/0.7),inset 0 0 0 1px rgba(255,255,255,0.25)}}
        .lp-emblem-core::after{content:"";position:absolute;inset:22px;border-radius:6px;background:rgba(0,0,0,0.5);border:2px solid rgba(255,255,255,0.92);border-bottom-color:transparent;border-right-color:transparent;transform:rotate(-45deg)}
        .lp-emblem-label{position:absolute;top:100%;left:50%;transform:translate(-50%,24px);font-family:"JetBrains Mono";font-size:11px;color:#8A938E;letter-spacing:0.18em;text-transform:uppercase;white-space:nowrap}

        /* ribbon */
        .lp-ribbon{position:relative;padding:100px 56px 60px;overflow:hidden;text-align:center}
        .lp-ribbon-svg{width:100%;max-width:1280px;height:280px;display:block;margin:0 auto;opacity:0.95}
        .lp-ribbon-svg path{stroke-dasharray:2400;stroke-dashoffset:2400;transition:stroke-dashoffset 2.6s cubic-bezier(.16,.84,.32,1)}
        .lp-ribbon-svg.in path{stroke-dashoffset:0}
        .lp-ribbon-tag{font-family:"JetBrains Mono";font-size:11px;letter-spacing:0.22em;text-transform:uppercase;color:#8A938E;margin-bottom:22px}
        .lp-ribbon-line{font-family:"Inter Tight";font-weight:300;font-style:italic;font-size:56px;line-height:1.05;letter-spacing:-0.03em;background:linear-gradient(180deg,oklch(0.92 0.13 155) 0%,oklch(0.55 0.16 158) 100%);-webkit-background-clip:text;background-clip:text;color:transparent;margin-top:30px}

        /* flow */
        .lp-flow{padding:120px 56px;position:relative}
        .lp-flow-head{text-align:center;max-width:760px;margin:0 auto 72px}
        .lp-flow-head .lp-eyebrow{display:inline-block;margin-bottom:18px}
        .lp-flow-head h2{font-size:56px;line-height:1.02;font-weight:400;letter-spacing:-0.03em;margin-bottom:20px}
        .lp-flow-head h2 em{font-style:italic;font-weight:300;color:oklch(0.82 0.16 155)}
        .lp-flow-head p{font-size:17px;color:#C9D2CD}
        .lp-flow-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:18px;max-width:1280px;margin:0 auto;position:relative}
        .lp-flow-grid::before{content:"";position:absolute;left:80px;right:80px;top:60px;height:1px;background:linear-gradient(90deg,transparent,oklch(0.55 0.16 155/0.4),oklch(0.55 0.16 155/0.4),oklch(0.55 0.16 155/0.4),transparent)}
        .lp-flow-grid::after{content:"";position:absolute;left:80px;top:58px;width:80px;height:5px;border-radius:2px;background:linear-gradient(90deg,transparent,oklch(0.92 0.18 155/0.9),transparent);filter:blur(1px);animation:lpFlowTravel 4.5s cubic-bezier(.6,0,.4,1) infinite}
        @keyframes lpFlowTravel{0%{transform:translateX(0);opacity:0}10%{opacity:1}90%{opacity:1}100%{transform:translateX(1080px);opacity:0}}
        .lp-flow-card{position:relative;border:1px solid rgba(255,255,255,0.07);border-radius:20px;padding:28px 24px;background:linear-gradient(180deg,rgba(255,255,255,0.02) 0%,rgba(0,0,0,0.2) 100%);transition:transform .45s cubic-bezier(.2,.7,.3,1),border-color .35s,background .35s,box-shadow .35s;z-index:1;overflow:hidden}
        .lp-flow-card::before{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(220px 220px at var(--cx,50%) var(--cy,0%),oklch(0.7 0.18 155/0.18),transparent 60%);opacity:0;transition:opacity .35s}
        .lp-flow-card:hover{transform:translateY(-6px);border-color:oklch(0.55 0.16 155/0.35);background:linear-gradient(180deg,oklch(0.55 0.18 155/0.06) 0%,rgba(0,0,0,0.2) 100%);box-shadow:0 30px 60px -30px oklch(0.55 0.16 155/0.25)}
        .lp-flow-card:hover::before{opacity:1}
        .lp-flow-num{width:46px;height:46px;border-radius:14px;background:rgba(11,14,16,1);border:1px solid rgba(255,255,255,0.12);display:flex;align-items:center;justify-content:center;font-family:"JetBrains Mono";font-size:14px;color:oklch(0.82 0.16 155);margin-bottom:24px;position:relative;z-index:2;box-shadow:0 0 0 6px #07090A;transition:box-shadow .35s,border-color .35s}
        .lp-flow-card:hover .lp-flow-num{border-color:oklch(0.6 0.16 155/0.5);box-shadow:0 0 0 6px #07090A,0 0 22px oklch(0.82 0.18 155/0.35)}
        .lp-flow-card h3{font-family:"Inter Tight";font-size:22px;font-weight:500;letter-spacing:-0.018em;margin-bottom:12px;position:relative;z-index:2}
        .lp-flow-card p{font-size:14px;color:#8A938E;line-height:1.55;margin:0 0 22px;position:relative;z-index:2}
        .lp-flow-meta{display:flex;flex-direction:column;gap:6px;padding-top:18px;border-top:1px solid rgba(255,255,255,0.07);font-family:"JetBrains Mono";font-size:11px;color:#5A615D;position:relative;z-index:2}
        .lp-flow-meta .row{display:flex;justify-content:space-between}
        .lp-flow-meta .row .v{color:#C9D2CD}.lp-flow-meta .row .v.ok{color:oklch(0.82 0.16 155)}

        /* stats */
        .lp-stats{position:relative;padding:140px 56px;overflow:hidden;text-align:center}
        .lp-stats-row{display:grid;grid-template-columns:repeat(3,1fr);gap:60px;max-width:1200px;margin:0 auto;position:relative}
        .lp-stat-block{text-align:left}
        .lp-stat-block .lbl{font-family:"JetBrains Mono";font-size:10.5px;letter-spacing:0.22em;text-transform:uppercase;color:#5A615D;margin-bottom:18px}
        .lp-stat-block .num{font-family:"Inter Tight";font-weight:300;font-size:132px;line-height:0.92;letter-spacing:-0.045em;background:linear-gradient(180deg,oklch(0.92 0.13 155) 0%,oklch(0.55 0.16 158) 100%);-webkit-background-clip:text;background-clip:text;color:transparent;font-feature-settings:"tnum"}
        .lp-stat-block .desc{font-size:13.5px;color:#8A938E;margin-top:18px;max-width:320px;line-height:1.55}

        /* trust */
        .lp-trust{padding:120px 56px;position:relative}
        .lp-trust-bg{position:absolute;inset:0;pointer-events:none;background:radial-gradient(900px 500px at 50% 100%,oklch(0.55 0.18 155/0.10) 0%,transparent 70%)}
        .lp-trust-grid{display:grid;grid-template-columns:1fr 1.2fr;gap:80px;align-items:center;max-width:1280px;margin:0 auto;position:relative}
        .lp-trust-grid h2{font-size:52px;line-height:1.04;font-weight:400;letter-spacing:-0.03em;margin-bottom:20px}
        .lp-trust-grid h2 em{font-style:italic;font-weight:300;background:linear-gradient(180deg,oklch(0.92 0.13 155) 0%,oklch(0.62 0.16 158) 100%);-webkit-background-clip:text;background-clip:text;color:transparent}
        .lp-trust-grid .lead{font-size:16.5px;color:#C9D2CD;line-height:1.55;margin-bottom:30px}
        .lp-trust-points{display:flex;flex-direction:column;gap:18px}
        .lp-tp{display:grid;grid-template-columns:28px 1fr;gap:14px;align-items:flex-start;transition:transform .35s}
        .lp-tp:hover{transform:translateX(4px)}
        .lp-tp .check{width:22px;height:22px;border-radius:7px;background:oklch(0.55 0.16 155/0.15);border:1px solid oklch(0.6 0.16 155/0.35);display:flex;align-items:center;justify-content:center;margin-top:2px;transition:box-shadow .35s,background .35s}
        .lp-tp:hover .check{background:oklch(0.55 0.16 155/0.30);box-shadow:0 0 14px oklch(0.82 0.18 155/0.35)}
        .lp-tp .check svg{width:11px;height:11px;color:oklch(0.82 0.16 155)}
        .lp-tp .ttl{font-family:"Inter Tight";font-size:15px;font-weight:500;margin-bottom:4px}
        .lp-tp .desc{font-size:13.5px;color:#8A938E;line-height:1.5}
        .lp-audit{border:1px solid rgba(255,255,255,0.07);border-radius:22px;background:linear-gradient(180deg,#0C100F 0%,#080B0A 100%);overflow:hidden;box-shadow:0 60px 120px -40px rgba(0,0,0,0.7);will-change:transform}
        .lp-audit-head{padding:16px 20px;border-bottom:1px solid rgba(255,255,255,0.07);display:flex;justify-content:space-between;align-items:center;background:rgba(255,255,255,0.012)}
        .lp-audit-head .ttl{font-family:"Inter Tight";font-size:14px;font-weight:500}
        .lp-audit-head .meta{font-family:"JetBrains Mono";font-size:11px;color:#8A938E;display:flex;align-items:center;gap:8px}
        .lp-audit-head .meta .pulse{width:7px;height:7px;border-radius:50%;background:oklch(0.82 0.16 155);box-shadow:0 0 8px oklch(0.82 0.18 155/0.35);animation:lpBlink 1.6s infinite}
        @keyframes lpBlink{50%{opacity:0.4}}
        .lp-audit-list{padding:6px 0}
        .lp-ev{display:grid;grid-template-columns:24px 1fr auto;gap:14px;padding:14px 20px;align-items:flex-start;border-bottom:1px solid rgba(255,255,255,0.07);transition:background .25s;opacity:0;transform:translateX(20px)}
        .lp-audit.in .lp-ev{animation:lpEvIn .8s cubic-bezier(.16,.84,.32,1) forwards}
        .lp-audit.in .lp-ev:nth-child(1){animation-delay:0.05s}.lp-audit.in .lp-ev:nth-child(2){animation-delay:0.18s}.lp-audit.in .lp-ev:nth-child(3){animation-delay:0.31s}.lp-audit.in .lp-ev:nth-child(4){animation-delay:0.44s}.lp-audit.in .lp-ev:nth-child(5){animation-delay:0.57s}.lp-audit.in .lp-ev:nth-child(6){animation-delay:0.70s}.lp-audit.in .lp-ev:nth-child(7){animation-delay:0.83s}
        @keyframes lpEvIn{to{opacity:1;transform:none}}
        .lp-ev:hover{background:rgba(255,255,255,0.015)}.lp-ev:last-child{border-bottom:0}
        .lp-ev .dot{width:8px;height:8px;border-radius:50%;background:#5A615D;margin-top:8px;position:relative}
        .lp-ev.ok .dot{background:oklch(0.82 0.16 155);box-shadow:0 0 8px oklch(0.82 0.18 155/0.35)}
        .lp-ev.warn .dot{background:oklch(0.82 0.13 80)}
        .lp-ev.rej .dot{background:oklch(0.72 0.15 20)}
        .lp-ev .body{font-size:13px;color:#C9D2CD;line-height:1.5}
        .lp-ev .body b{color:#F2F5F2;font-weight:500}
        .lp-ev .body .h{font-family:"JetBrains Mono";font-size:10.5px;color:#8A938E;display:block;margin-top:3px}
        .lp-ev .t{font-family:"JetBrains Mono";font-size:10.5px;color:#5A615D;white-space:nowrap}

        /* final cta */
        .lp-cta{margin:60px 56px 80px;padding:96px 64px;border-radius:28px;position:relative;overflow:hidden;background:radial-gradient(800px 500px at 50% 0%,oklch(0.55 0.18 155/0.18) 0%,transparent 70%),linear-gradient(180deg,#0C100F 0%,#07090A 100%);border:1px solid rgba(255,255,255,0.07);text-align:center}
        .lp-cta::before{content:"";position:absolute;left:-200px;top:-200px;width:600px;height:600px;background:radial-gradient(circle,oklch(0.6 0.18 155/0.18) 0%,transparent 60%);filter:blur(20px);pointer-events:none;animation:lpDrift 14s ease-in-out infinite alternate}
        .lp-cta::after{content:"";position:absolute;right:-200px;bottom:-200px;width:600px;height:600px;background:radial-gradient(circle,oklch(0.55 0.16 158/0.10) 0%,transparent 60%);filter:blur(20px);pointer-events:none}
        .lp-cta .inner{position:relative;z-index:1;max-width:760px;margin:0 auto}
        .lp-cta h2{font-size:64px;line-height:1.02;font-weight:400;letter-spacing:-0.034em;margin-bottom:20px}
        .lp-cta h2 em{font-style:italic;font-weight:300;background:linear-gradient(180deg,oklch(0.92 0.13 155) 0%,oklch(0.62 0.16 158) 100%);-webkit-background-clip:text;background-clip:text;color:transparent}
        .lp-cta p{font-size:17px;color:#C9D2CD;margin-bottom:40px}
        .lp-cta .ctas{display:flex;gap:14px;justify-content:center}

        /* footer */
        .lp-footer{padding:50px 56px 70px;border-top:1px solid rgba(255,255,255,0.07);display:flex;justify-content:space-between;align-items:center;color:#8A938E;font-size:12.5px;font-family:"JetBrains Mono"}
        .lp-footer .links{display:flex;gap:22px}
        .lp-footer .links a{color:#8A938E;text-decoration:none;transition:color .2s}
        .lp-footer .links a:hover{color:#F2F5F2}

        .lp-eyebrow{font-family:"JetBrains Mono",monospace;font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:#8A938E}

        @media (prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:0.001s!important;transition-duration:0.001s!important}}
      `}</style>

      {/* Global cinematic layers */}
      <div className="lp-aura" />
      <div className="lp-dot" />
      <div className="lp-grain" />

      <div className="lp-page">

        {/* TOPBAR */}
        <div className="lp-topbar-wrap lp-fadein" id="topbar" style={{ animationDelay: "0.05s" }}>
          <header className="lp-topbar">
            <Link href="/" className="lp-brand">
              <div className="lp-brand-mark" />
              ProofPort
            </Link>
            <nav className="lp-nav">
              {[
                { label: "Home", href: "/", active: true },
                { label: "Product", href: "#network" },
                { label: "How it works", href: "#flow" },
                { label: "Trust", href: "#trust" },
                { label: "Console", href: "/tasks" },
                { label: "Docs", href: "#" },
              ].map(({ label, href, active }) => (
                <a key={label} href={href} className={active ? "active" : ""}>{label}</a>
              ))}
            </nav>
            <div className="lp-topbar-actions">
              <span className="lp-pill"><span className="lp-dot-sm" />Portaldot · testnet</span>
              <Link href="/tasks" className="lp-btn lp-btn-ghost" style={{ height: 36, padding: "0 16px", fontSize: 13, borderRadius: 9 }}>Explore</Link>
              <button onClick={handleConnect} className="lp-btn lp-btn-primary" style={{ height: 36, padding: "0 18px", fontSize: 13, borderRadius: 9 }}>
                {walletStatus === "connecting" ? "Connecting…" : walletStatus === "connected" ? "Open app" : "Connect wallet"}
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
              </button>
            </div>
          </header>
        </div>

        {/* HERO */}
        <section className="lp-hero" id="hero">
          <div className="lp-hero-glow" id="heroGlow" />
          <div className="lp-hero-grid" />
          <div className="lp-hero-vignette" />
          <div className="lp-hero-spotlight" />

          <div className="lp-frags" id="frags">
            <div className="lp-frag" style={{ left: "7%", top: "18%", animationDelay: "-1s" }}>sha256 · 0x4a1c…f08e</div>
            <div className="lp-frag" style={{ left: "78%", top: "22%", animationDelay: "-3s" }}>block 18,402,061</div>
            <div className="lp-frag" style={{ left: "12%", top: "62%", animationDelay: "-5s" }}>quorum 4/5 · approved</div>
            <div className="lp-frag" style={{ left: "74%", top: "68%", animationDelay: "-7s" }}>field.0x91a3 · signed</div>
            <div className="lp-frag" style={{ left: "50%", top: "12%", animationDelay: "-2s" }}>pp.escrow.v1</div>
            <div className="lp-frag" style={{ left: "5%", top: "42%", animationDelay: "-4s" }}>EXIF · ±6m</div>
            <div className="lp-frag" style={{ left: "82%", top: "48%", animationDelay: "-6s" }}>tx 0xae12…3f9b</div>
          </div>

          <div className="lp-particles" id="particles" />

          <div className="lp-streaks">
            <div className="lp-streak lp-s1" />
            <div className="lp-streak lp-s2" />
            <div className="lp-streak lp-s3" />
          </div>

          <div className="lp-hero-inner" id="heroInner">
            <div className="lp-hero-eyebrow lp-fadein" style={{ animationDelay: "0.62s" }}>
              <span className="lp-tag">NEW</span>
              <span>Quorum verification &nbsp;·&nbsp; Live on Portaldot</span>
            </div>

            <h1 className="lp-h1">
              <span className="lp-mask"><span>Proof you can</span></span><br />
              <span className="lp-mask d1"><span style={{fontStyle:"italic",fontWeight:300,background:"linear-gradient(180deg,oklch(0.92 0.13 155) 0%,oklch(0.62 0.16 158) 100%)",WebkitBackgroundClip:"text",backgroundClip:"text",WebkitTextFillColor:"transparent",color:"transparent",display:"inline-block"}}>verify on-chain.</span></span>
            </h1>

            <p className="lp-hero-sub lp-fadein" style={{ animationDelay: "1.6s" }}>
              ProofPort is the trust layer for real-world bounties. Sponsors lock POT, workers submit signed evidence, independent verifiers reach quorum — and rewards release the instant the chain agrees.
            </p>

            <div className="lp-hero-ctas lp-fadein" style={{ animationDelay: "1.82s" }}>
              <Link href="/tasks" className="lp-btn lp-btn-primary lp-btn-primary-magic">
                Create Task
                <svg className="lp-arr" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
              </Link>
              <Link href="/tasks" className="lp-btn lp-btn-ghost">Explore Bounties</Link>
            </div>

            <div className="lp-hero-trust lp-fadein" style={{ animationDelay: "2.0s" }}>
              <div className="lp-cell">
                <div className="lp-num"><span data-count="128402">0</span><span className="lp-unit">proofs</span></div>
                <div className="lp-lbl">Verified on-chain</div>
              </div>
              <div className="lp-cell">
                <div className="lp-num"><span data-count="2.41" data-suffix="M">0</span><span className="lp-unit">POT</span></div>
                <div className="lp-lbl">Released to workers</div>
              </div>
              <div className="lp-cell">
                <div className="lp-num"><span data-count="99.7">0</span><span className="lp-unit">%</span></div>
                <div className="lp-lbl">Audit log integrity</div>
              </div>
              <div className="lp-cell">
                <div className="lp-num"><span data-count="412">0</span><span className="lp-unit">nodes</span></div>
                <div className="lp-lbl">Independent verifiers</div>
              </div>
            </div>
          </div>

          <div className="lp-scroll-cue">
            <span>scroll</span>
            <div className="lp-bar" />
          </div>
        </section>

        {/* SCENE TYPE */}
        <section className="lp-scene-type" id="sceneType">
          <div className="lp-scene-sticky" id="sceneSticky">
            <div className="lp-sweep" id="sceneSweep" />
            <div className="lp-scene-label">— evidence becomes record</div>
            <div className="lp-keywords">
              <span className="lp-ln l" data-from="left">submit.</span>
              <span className="lp-ln r" data-from="right">verify.</span>
              <span className="lp-ln l" data-from="left">settle.</span>
            </div>
          </div>
        </section>

        {/* NETWORK */}
        <section className="lp-network" id="network">
          <div className="lp-network-bg" />
          <div className="lp-network-head">
            <div className="lp-eyebrow lp-reveal" style={{ display: "inline-block", marginBottom: 18 }}>02 · Verification mesh</div>
            <h2 className="lp-reveal d1">A living network of <em>independent witnesses.</em></h2>
            <p className="lp-reveal d2">Every proof flows through a mesh of staked verifiers. Approvals fan out, consensus converges, the chain anchors the record — all in seconds, all in public.</p>
          </div>

          <div className="lp-stage lp-reveal d3" id="networkStage">
            <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} viewBox="0 0 1200 720" preserveAspectRatio="none">
              {["M 200 220 Q 450 280 600 360","M 200 220 Q 350 360 600 360","M 1000 220 Q 800 280 600 360","M 1000 220 Q 850 360 600 360","M 270 580 Q 420 470 600 360","M 270 580 Q 480 540 600 360","M 940 600 Q 780 480 600 360","M 940 600 Q 740 560 600 360","M 100 420 Q 320 400 600 360","M 1100 420 Q 880 400 600 360","M 600 100 Q 600 220 600 360","M 600 660 Q 600 510 600 360"].map((d, i) => <path key={i} className="lp-net-link" d={d} />)}
              {[{d:"M 200 220 Q 450 280 600 360",delay:"0s"},{d:"M 1000 220 Q 800 280 600 360",delay:"0.6s"},{d:"M 270 580 Q 420 470 600 360",delay:"1.2s"},{d:"M 940 600 Q 780 480 600 360",delay:"1.8s"},{d:"M 100 420 Q 320 400 600 360",delay:"2.4s"},{d:"M 1100 420 Q 880 400 600 360",delay:"3s"},{d:"M 600 100 Q 600 220 600 360",delay:"3.6s"}].map((p, i) => <path key={i} className="lp-net-pulse" d={p.d} style={{ animationDelay: p.delay }} />)}
            </svg>

            <div className="lp-node lg" style={{ left: "16.6%", top: "30.5%" }} />
            <div className="lp-node lg delay" style={{ left: "83.3%", top: "30.5%" }} />
            <div className="lp-node" style={{ left: "22.5%", top: "80.5%" }} />
            <div className="lp-node delay" style={{ left: "78.3%", top: "83.3%" }} />
            <div className="lp-node" style={{ left: "8.3%", top: "58.3%" }} />
            <div className="lp-node delay" style={{ left: "91.6%", top: "58.3%" }} />
            <div className="lp-node" style={{ left: "50%", top: "13.8%" }} />
            <div className="lp-node delay" style={{ left: "50%", top: "91.6%" }} />

            <div className="lp-emblem">
              <div className="lp-emblem-core" />
              <div className="lp-emblem-label">ProofPort · Quorum engine</div>
            </div>

            <div className="lp-float-card lp-fc1" data-depth="14">
              <div className="lp-fc-head"><span className="lp-badge">Submitted</span><span className="lp-fc-id">#4081</span></div>
              <div className="lp-fc-title">Cold-chain checkpoints, Rotterdam → Hamburg</div>
              <div className="lp-fc-row"><span>Worker</span><span className="v">field.0x91a3</span></div>
              <div className="lp-fc-row"><span>Sha256</span><span className="v">0x4a1c…f08e</span></div>
              <div className="lp-fc-row"><span>Attachments</span><span className="v">3 · signed</span></div>
            </div>

            <div className="lp-float-card lp-fc2" data-depth="-10">
              <div className="lp-fc-head"><span className="lp-badge">Quorum 4/5</span><span className="lp-fc-id">verifying</span></div>
              <div className="lp-fc-title">Independent verifiers reviewing proof</div>
              <div className="lp-fc-row"><span>node.eth</span><span className="v ok">approved</span></div>
              <div className="lp-fc-row"><span>aud.it</span><span className="v ok">approved</span></div>
              <div className="lp-fc-row"><span>verify.haus</span><span className="v ok">approved</span></div>
              <div className="lp-fc-row"><span>audit.collective</span><span className="v" style={{ color: "oklch(0.82 0.13 80)" }}>reviewing</span></div>
            </div>

            <div className="lp-float-card lp-fc3" data-depth="12">
              <div className="lp-fc-head"><span className="lp-badge muted">Sponsor</span><span className="lp-fc-id">lattice.dao</span></div>
              <div className="lp-fc-title">Reward escrowed in pp.escrow.v1</div>
              <div className="lp-fc-row"><span>Locked</span><span className="v">1,250 POT</span></div>
              <div className="lp-fc-row"><span>Block</span><span className="v">18,402,061</span></div>
              <div className="lp-fc-row"><span>State</span><span className="v ok">awaiting quorum</span></div>
            </div>

            <div className="lp-float-card lp-fc4" data-depth="-14">
              <div className="lp-fc-head"><span className="lp-badge">Released</span><span className="lp-fc-id">#4072</span></div>
              <div className="lp-fc-title">Reward auto-settled to worker</div>
              <div className="lp-fc-row"><span>Amount</span><span className="v">3,400 POT</span></div>
              <div className="lp-fc-row"><span>To</span><span className="v">0x71f…ac</span></div>
              <div className="lp-fc-row"><span>Tx</span><span className="v ok">0xae12…3f9b</span></div>
            </div>
          </div>
        </section>

        {/* RIBBON */}
        <section className="lp-ribbon" id="ribbonScene">
          <div className="lp-ribbon-tag lp-reveal">— flow of proof</div>
          <svg id="ribbonSvg" className="lp-ribbon-svg" viewBox="0 0 1280 280" preserveAspectRatio="none" fill="none">
            <defs>
              <linearGradient id="rg1" x1="0" x2="1" y1="0" y2="0">
                <stop offset="0%" stopColor="oklch(0.55 0.16 158 / 0)" />
                <stop offset="20%" stopColor="oklch(0.78 0.16 155 / 0.7)" />
                <stop offset="80%" stopColor="oklch(0.78 0.16 155 / 0.7)" />
                <stop offset="100%" stopColor="oklch(0.55 0.16 158 / 0)" />
              </linearGradient>
              <linearGradient id="rg2" x1="0" x2="1" y1="0" y2="0">
                <stop offset="0%" stopColor="oklch(0.55 0.16 158 / 0)" />
                <stop offset="50%" stopColor="oklch(0.92 0.13 155 / 0.5)" />
                <stop offset="100%" stopColor="oklch(0.55 0.16 158 / 0)" />
              </linearGradient>
            </defs>
            <path d="M 0 180 C 200 60, 400 260, 640 140 S 1080 40, 1280 160" stroke="url(#rg1)" strokeWidth="1.6" filter="drop-shadow(0 0 8px oklch(0.78 0.18 155 / 0.6))" />
            <path d="M 0 200 C 220 100, 420 280, 660 160 S 1100 80, 1280 180" stroke="url(#rg2)" strokeWidth="1" />
            <path d="M 0 160 C 240 40, 440 240, 680 120 S 1120 20, 1280 140" stroke="url(#rg2)" strokeWidth="1" opacity="0.5" />
          </svg>
          <div className="lp-ribbon-line lp-reveal d1">Every step, signed. Every signature, on-chain.</div>
        </section>

        {/* FLOW */}
        <section className="lp-flow" id="flow">
          <div className="lp-flow-head">
            <div className="lp-eyebrow lp-reveal">03 · How it works</div>
            <h2 className="lp-reveal d1">Four steps from <em>task to settlement.</em></h2>
            <p className="lp-reveal d2">No middlemen, no spreadsheets, no disputes by email. The chain is the referee.</p>
          </div>
          <div className="lp-flow-grid">
            {[
              { n: "01", t: "Create Task", d: "Sponsor defines scope, deadline, verifier quorum and locks reward in POT escrow.", meta: [["Reward","1,250 POT"],["Quorum","4 of 5"],["Tx","0x4a1c…f08e",true]], dl: "d1" },
              { n: "02", t: "Submit Proof", d: "Worker uploads photos, links or sensor logs; sha256 manifest is signed and anchored.", meta: [["Attachments","3 files"],["Geo","±6m EXIF"],["Signed","field.0x91a3",true]], dl: "d2" },
              { n: "03", t: "Verify", d: "A staked, independent quorum reviews the evidence and signs approvals on-chain.", meta: [["Verifiers","5 staked"],["Median time","~38 min"],["Quorum","4 / 5 reached",true]], dl: "d3" },
              { n: "04", t: "Release Reward", d: "The escrow contract auto-settles to the worker the moment quorum closes.", meta: [["Settlement","~12s"],["Gas","0.0021 POT"],["Status","paid",true]], dl: "d4" },
            ].map(step => (
              <div key={step.n} className={`lp-flow-card lp-reveal ${step.dl}`}>
                <div className="lp-flow-num">{step.n}</div>
                <h3>{step.t}</h3>
                <p>{step.d}</p>
                <div className="lp-flow-meta">
                  {step.meta.map(([k, v, ok]) => (
                    <div key={String(k)} className="row"><span>{k}</span><span className={`v${ok ? " ok" : ""}`}>{v}</span></div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* STATS */}
        <section className="lp-stats">
          <AnimatedGradientBackground
            startingGap={75}
            Breathing={true}
            breathingRange={14}
            animationSpeed={0.018}
            topOffset={10}
            gradientColors={[
              "#1A4530",
              "#123422",
              "#0D2318",
              "#091610",
              "#07090A",
              "#07090A",
              "#07090A",
            ]}
            gradientStops={[15, 32, 48, 62, 74, 87, 100]}
          />
          <div className="lp-stats-row" style={{ position: "relative", zIndex: 1 }}>
            <div className="lp-stat-block lp-reveal">
              <div className="lbl">Proofs verified</div>
              <div className="num"><span data-count="128402" data-big="1">0</span></div>
              <div className="desc">Every record signed, hashed and anchored to a public ledger no actor can rewrite.</div>
            </div>
            <div className="lp-stat-block lp-reveal d1">
              <div className="lbl">POT released</div>
              <div className="num"><span data-count="2.41" data-suffix="M" data-big="1">0</span></div>
              <div className="desc">Auto-settled the moment quorum closes — no invoices, no escrow agents, no delays.</div>
            </div>
            <div className="lp-stat-block lp-reveal d2">
              <div className="lbl">Audit integrity</div>
              <div className="num"><span data-count="99.7" data-big="1">0</span><span style={{ fontSize: "0.55em", verticalAlign: "0.18em" }}>%</span></div>
              <div className="desc">Across 412 independent verifier nodes, staked against their own reputation.</div>
            </div>
          </div>
        </section>

        {/* TRUST */}
        <section className="lp-trust" id="trust">
          <div className="lp-trust-bg" />
          <div className="lp-trust-grid">
            <div>
              <div className="lp-eyebrow lp-reveal" style={{ display: "inline-block", marginBottom: 18 }}>04 · Auditability</div>
              <h2 className="lp-reveal d1">Built for <em>auditors, not influencers.</em></h2>
              <p className="lead lp-reveal d2">Every action — escrowed, submitted, approved, rejected, paid — is a public on-chain event with a signed actor and a verifiable hash. No backroom adjudication. No reversibility.</p>
              <div className="lp-trust-points">
                {[
                  { t: "Hash-anchored evidence", d: "Every attachment is sha256'd into a signed manifest before submission. Integrity verifiable forever.", dl: "d3" },
                  { t: "Independent staked verifiers", d: "412 verifier nodes stake POT against their reputation. Bad approvals are slashed; honest ones earn.", dl: "d3" },
                  { t: "Single source of truth", d: "Sponsors, workers, and verifiers all read from the same on-chain log. No exports, no reconciliation.", dl: "d4" },
                  { t: "Deterministic payout", d: "Quorum closes — the contract pays. There's no human between the proof and the wire.", dl: "d4" },
                ].map(tp => (
                  <div key={tp.t} className={`lp-tp lp-reveal ${tp.dl}`}>
                    <div className="check">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12l4 4 10-10" /></svg>
                    </div>
                    <div><div className="ttl">{tp.t}</div><div className="desc">{tp.d}</div></div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lp-audit lp-reveal d2" id="auditCard">
              <div className="lp-audit-head">
                <div className="ttl">Audit log · Task #4081</div>
                <div className="meta"><span className="pulse" />on-chain · live</div>
              </div>
              <div className="lp-audit-list">
                {[
                  { t: "ok", body: "Reward released for <b>#4072</b> · 3,400 POT to <b>0x71f…ac</b>", h: "tx 0xae12d4…3f9b · block 18,402,061", ts: "2m ago" },
                  { t: "ok", body: "Verifier <b>node.eth</b> approved proof on <b>#4081</b>", h: "sig 0x4d…91 · stake 12,400 POT", ts: "14m ago" },
                  { t: "ok", body: "Verifier <b>verify.haus</b> approved proof on <b>#4081</b>", h: "sig 0x9c…a2 · stake 16,000 POT", ts: "31m ago" },
                  { t: "", body: "Worker <b>0x91a…74</b> submitted 3 attachments on <b>#4081</b>", h: "sha256 4a1c…f08e · EXIF signed", ts: "38m ago" },
                  { t: "warn", body: "Quorum threshold widened on <b>#4079</b> to 3/5 reviewers", h: "policy update · onchain.cfg/bounty", ts: "1h ago" },
                  { t: "rej", body: "Verifier <b>aud.it</b> rejected proof on <b>#4068</b>", h: "reason · insufficient geotag accuracy", ts: "2h ago" },
                  { t: "", body: "Sponsor <b>lattice.dao</b> escrowed 1,250 POT", h: "tx 0x4a1c…f08e", ts: "5h ago" },
                ].map((ev, i) => (
                  <div key={i} className={`lp-ev${ev.t ? " " + ev.t : ""}`}>
                    <div className="dot" />
                    <div className="body"><span dangerouslySetInnerHTML={{ __html: ev.body }} /><span className="h">{ev.h}</span></div>
                    <div className="t">{ev.ts}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* FINAL CTA — ContainerScroll */}
        <div style={{ position: "relative", overflow: "hidden" }}>
          {/* Ambient glow behind the section */}
          <div style={{ position: "absolute", inset: 0, pointerEvents: "none", background: "radial-gradient(900px 600px at 50% 0%, oklch(0.55 0.18 155/0.14) 0%, transparent 65%)" }} />

          <ContainerScroll
            titleComponent={
              <div style={{ position: "relative", zIndex: 1 }}>
                <div className="lp-eyebrow" style={{ display: "inline-block", marginBottom: 18 }}>05 · Ship proof</div>
                <h2 style={{ fontSize: "clamp(38px,5vw,64px)", lineHeight: 1.02, fontWeight: 400, letterSpacing: "-0.034em", marginBottom: 18, color: "#F2F5F2", fontFamily: "'Inter Tight'" }}>
                  Stop arguing about deliverables.<br />
                  <em style={{ fontStyle: "italic", fontWeight: 300, background: "linear-gradient(180deg,oklch(0.92 0.13 155) 0%,oklch(0.62 0.16 158) 100%)", WebkitBackgroundClip: "text", backgroundClip: "text", WebkitTextFillColor: "transparent", color: "transparent" }}>
                    Settle them.
                  </em>
                </h2>
                <p style={{ fontSize: 17, color: "#C9D2CD", marginBottom: 36 }}>
                  Open the console, lock a reward, and let the chain be your referee.<br />ProofPort is live on Portaldot.
                </p>
                <div style={{ display: "flex", gap: 14, justifyContent: "center" }}>
                  <Link href="/tasks" className="lp-btn lp-btn-primary">
                    Create Task
                    <svg className="lp-arr" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                  </Link>
                  <Link href="/tasks" className="lp-btn lp-btn-ghost">Explore Bounties</Link>
                </div>
              </div>
            }
          >
            {/* App console preview */}
            <div style={{ background: "#07090A", height: "100%", width: "100%", display: "flex", flexDirection: "column", fontFamily: "'Inter', system-ui, sans-serif", overflow: "hidden" }}>
              {/* Topbar */}
              <div style={{ borderBottom: "1px solid rgba(255,255,255,0.07)", padding: "9px 14px", display: "flex", alignItems: "center", gap: 10, background: "rgba(255,255,255,0.015)", flexShrink: 0 }}>
                <div style={{ width: 14, height: 14, borderRadius: 4, background: "radial-gradient(circle at 30% 30%, oklch(0.85 0.16 155), oklch(0.45 0.13 158))", flexShrink: 0 }} />
                <span style={{ fontSize: 11.5, fontWeight: 600, color: "#F2F5F2", fontFamily: "'Inter Tight'" }}>ProofPort</span>
                <span style={{ fontSize: 9, color: "#5A615D", fontFamily: "'JetBrains Mono'", border: "1px solid rgba(255,255,255,0.07)", padding: "1px 5px", borderRadius: 3 }}>v1.4</span>
                <div style={{ marginLeft: "auto", display: "flex", gap: 12, alignItems: "center" }}>
                  <span style={{ fontSize: 9.5, color: "#8A938E", fontFamily: "'JetBrains Mono'" }}>Portaldot · testnet</span>
                  <span style={{ width: 6, height: 6, borderRadius: "50%", background: "oklch(0.82 0.16 155)", boxShadow: "0 0 6px oklch(0.82 0.18 155/0.35)", flexShrink: 0 }} />
                </div>
              </div>

              <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>
                {/* Sidebar */}
                <div style={{ width: 148, borderRight: "1px solid rgba(255,255,255,0.07)", padding: "10px 7px", display: "flex", flexDirection: "column", gap: 1, flexShrink: 0 }}>
                  <div style={{ fontFamily: "'JetBrains Mono'", fontSize: 8.5, color: "#5A615D", letterSpacing: "0.14em", textTransform: "uppercase", padding: "2px 8px 7px" }}>Workspace</div>
                  {[
                    { label: "Tasks", count: "42", active: true },
                    { label: "My Submissions", count: "7" },
                    { label: "Verifier Queue", count: "12" },
                    { label: "Treasury", count: "" },
                  ].map(item => (
                    <div key={item.label} style={{ padding: "5px 8px", borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "space-between", background: item.active ? "oklch(0.55 0.16 155/0.15)" : "transparent", color: item.active ? "oklch(0.82 0.16 155)" : "#8A938E", fontSize: 10.5 }}>
                      <span>{item.label}</span>
                      {item.count && <span style={{ fontSize: 8.5, padding: "1px 5px", borderRadius: 3, background: "rgba(255,255,255,0.05)", color: "#5A615D" }}>{item.count}</span>}
                    </div>
                  ))}
                </div>

                {/* Main */}
                <div style={{ flex: 1, padding: "12px 14px", overflow: "hidden", display: "flex", flexDirection: "column", gap: 9 }}>
                  {/* Stats row */}
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 7 }}>
                    {[
                      { label: "Active tasks", value: "42" },
                      { label: "Awaiting verify", value: "12" },
                      { label: "Escrowed POT", value: "84.2K" },
                      { label: "Quorum success", value: "94.2%" },
                    ].map(s => (
                      <div key={s.label} style={{ padding: "7px 10px", borderRadius: 7, border: "1px solid rgba(255,255,255,0.07)", background: "rgba(255,255,255,0.02)" }}>
                        <div style={{ fontSize: 8, fontFamily: "'JetBrains Mono'", color: "#5A615D", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 4 }}>{s.label}</div>
                        <div style={{ fontSize: 15, fontWeight: 500, color: "#F2F5F2", fontFamily: "'Inter Tight'", letterSpacing: "-0.02em" }}>{s.value}</div>
                      </div>
                    ))}
                  </div>

                  {/* Task list */}
                  <div style={{ border: "1px solid rgba(255,255,255,0.07)", borderRadius: 8, overflow: "hidden" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "7px 12px", borderBottom: "1px solid rgba(255,255,255,0.07)", background: "rgba(255,255,255,0.015)" }}>
                      <span style={{ fontSize: 10, fontWeight: 500, color: "#C9D2CD", fontFamily: "'Inter Tight'" }}>Open tasks</span>
                      <span style={{ fontSize: 8.5, color: "#8A938E", fontFamily: "'JetBrains Mono'" }}>sorted by reward</span>
                    </div>
                    {[
                      { id: "4081", title: "Cold-chain checkpoints, Rotterdam → Hamburg corridor", reward: "1,250", status: "awaiting_quorum", progress: 80, color: "oklch(0.82 0.16 155)" },
                      { id: "4079", title: "Validate 240 paper citations · signed CSV export", reward: "820", status: "submitted", progress: 33, color: "oklch(0.82 0.13 80)" },
                      { id: "4076", title: "Solar installations documentation, Bihar field-ops", reward: "2,100", status: "open", progress: 0, color: "#5A615D" },
                      { id: "4063", title: "Rural infrastructure upgrades, Assam — GPS + receipts", reward: "1,800", status: "open", progress: 0, color: "#5A615D" },
                    ].map(task => (
                      <div key={task.id} style={{ padding: "7px 12px", borderBottom: "1px solid rgba(255,255,255,0.05)", display: "flex", alignItems: "center", gap: 9 }}>
                        <span style={{ fontFamily: "'JetBrains Mono'", fontSize: 8.5, color: "#5A615D", width: 30, flexShrink: 0 }}>#{task.id}</span>
                        <span style={{ fontSize: 10.5, color: "#C9D2CD", flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{task.title}</span>
                        <div style={{ width: 50, height: 2.5, borderRadius: 2, background: "rgba(255,255,255,0.07)", flexShrink: 0 }}>
                          <div style={{ height: "100%", borderRadius: 2, background: task.color, width: `${task.progress}%` }} />
                        </div>
                        <span style={{ fontFamily: "'JetBrains Mono'", fontSize: 9, color: "oklch(0.82 0.16 155)", flexShrink: 0 }}>{task.reward} POT</span>
                      </div>
                    ))}
                  </div>

                  {/* Activity log preview */}
                  <div style={{ border: "1px solid rgba(255,255,255,0.07)", borderRadius: 8, overflow: "hidden" }}>
                    <div style={{ padding: "6px 12px", borderBottom: "1px solid rgba(255,255,255,0.07)", background: "rgba(255,255,255,0.015)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontSize: 10, fontWeight: 500, color: "#C9D2CD", fontFamily: "'Inter Tight'" }}>Activity log</span>
                      <span style={{ width: 5, height: 5, borderRadius: "50%", background: "oklch(0.82 0.16 155)", boxShadow: "0 0 5px oklch(0.82 0.18 155/0.5)" }} />
                    </div>
                    {[
                      { dot: "oklch(0.82 0.16 155)", text: "Reward released for #4072 · 3,400 POT → 0x71f…ac", ts: "2m ago" },
                      { dot: "oklch(0.82 0.16 155)", text: "Verifier node.eth approved proof on #4081", ts: "14m ago" },
                      { dot: "oklch(0.82 0.13 80)", text: "Quorum threshold update on #4079 to 3/5 reviewers", ts: "1h ago" },
                    ].map((ev, i) => (
                      <div key={i} style={{ padding: "5px 12px", borderBottom: "1px solid rgba(255,255,255,0.04)", display: "flex", alignItems: "center", gap: 8 }}>
                        <span style={{ width: 5, height: 5, borderRadius: "50%", background: ev.dot, flexShrink: 0 }} />
                        <span style={{ fontSize: 9.5, color: "#8A938E", flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{ev.text}</span>
                        <span style={{ fontSize: 8.5, color: "#5A615D", fontFamily: "'JetBrains Mono'", flexShrink: 0 }}>{ev.ts}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </ContainerScroll>
        </div>

        {/* FOOTER */}
        <footer className="lp-footer">
          <div>© 2026 ProofPort Labs · proof you can verify</div>
          <div className="links">
            {["Docs","Whitepaper","Audit reports","Verifier program","Status"].map(l => <a key={l} href="#">{l}</a>)}
          </div>
        </footer>

      </div>
    </>
  );
}
