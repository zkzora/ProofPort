"use client";

import { useEffect } from "react";

export function LandingEffects() {
  useEffect(() => {
    // ===== Smoothed mouse tracking =====
    let tx = window.innerWidth / 2;
    let ty = window.innerHeight / 2;
    let mx = tx;
    let my = ty;
    let rafId: number;

    const onMouseMove = (e: MouseEvent) => {
      tx = e.clientX;
      ty = e.clientY;
    };
    window.addEventListener("mousemove", onMouseMove, { passive: true });

    function tick() {
      mx += (tx - mx) * 0.12;
      my += (ty - my) * 0.12;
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
          const dx = (hx - 50) * 0.15;
          const dy = (hy - 50) * 0.1;
          heroGlow.style.transform = `translate(calc(-50% + ${dx}px), calc(-40% + ${dy}px)) scale(1.02)`;
        }
        const heroInner = document.getElementById("heroInner");
        if (heroInner) {
          const dx = (hx - 50) * 0.05;
          const dy = (hy - 50) * 0.04;
          heroInner.style.transform = `translate(${dx}px, ${dy}px)`;
        }
      }
      rafId = requestAnimationFrame(tick);
    }
    rafId = requestAnimationFrame(tick);

    // ===== Particle generation =====
    const pc = document.getElementById("particles");
    if (pc) {
      for (let i = 0; i < 22; i++) {
        const p = document.createElement("div");
        p.className = "particle";
        p.style.left = Math.random() * 100 + "%";
        p.style.bottom = -20 - Math.random() * 100 + "px";
        p.style.animationDuration = 10 + Math.random() * 10 + "s";
        p.style.animationDelay = -Math.random() * 12 + "s";
        p.style.opacity = (0.3 + Math.random() * 0.6).toFixed(2);
        pc.appendChild(p);
      }
    }

    // ===== Reveal IntersectionObserver =====
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    document.querySelectorAll(".reveal, .mask-reveal").forEach((el) => io.observe(el));

    // ===== Audit card stagger =====
    const auditCard = document.getElementById("auditCard");
    if (auditCard) {
      const aio = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            if (e.isIntersecting) {
              e.target.classList.add("in");
              aio.unobserve(e.target);
            }
          });
        },
        { threshold: 0.2 }
      );
      aio.observe(auditCard);
    }

    // ===== Ribbon path reveal =====
    const ribbon = document.getElementById("ribbonSvg");
    if (ribbon) {
      const rio = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            if (e.isIntersecting) {
              e.target.classList.add("in");
              rio.unobserve(e.target);
            }
          });
        },
        { threshold: 0.25 }
      );
      rio.observe(ribbon);
    }

    // ===== Count-up stats =====
    function fmt(n: number, hasSuffix: boolean): string {
      if (hasSuffix) return n.toFixed(2);
      if (n >= 1000) return Math.round(n).toLocaleString();
      if (Number.isInteger(n)) return n.toString();
      return n.toFixed(1);
    }
    const cio = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          const el = e.target as HTMLElement;
          const target = parseFloat(el.dataset.count || "0");
          const suffix = el.dataset.suffix || "";
          const dur = 1600;
          const start = performance.now();
          function step(t: number) {
            const p = Math.min(1, (t - start) / dur);
            const eased = 1 - Math.pow(1 - p, 3);
            const v = target * eased;
            el.textContent = fmt(v, !!el.dataset.suffix) + suffix;
            if (p < 1) requestAnimationFrame(step);
            else el.textContent = fmt(target, !!el.dataset.suffix) + suffix;
          }
          requestAnimationFrame(step);
          cio.unobserve(el);
        });
      },
      { threshold: 0.4 }
    );
    document.querySelectorAll("[data-count]").forEach((el) => cio.observe(el));

    // ===== Scroll choreography =====
    const networkStage = document.getElementById("networkStage");
    const floatCards = document.querySelectorAll<HTMLElement>(".float-card");

    function onScroll() {
      const y = window.scrollY;
      const tb = document.getElementById("topbar");
      if (tb) tb.classList.toggle("scrolled", y > 8);

      const hero = document.getElementById("hero");
      const heroGlowEl = document.getElementById("heroGlow");
      if (hero && heroGlowEl) {
        const heroProgress = Math.min(1, Math.max(0, y / hero.offsetHeight));
        heroGlowEl.style.opacity = (1 - heroProgress * 0.6).toFixed(2);
      }

      if (networkStage) {
        const r = networkStage.getBoundingClientRect();
        const c = (window.innerHeight - r.top) / (window.innerHeight + r.height);
        const cl = Math.min(1, Math.max(0, c));
        const s = 0.96 + cl * 0.04;
        networkStage.style.transform = `scale(${s.toFixed(3)})`;
      }

      const sceneType = document.getElementById("sceneType");
      if (sceneType) {
        const r = sceneType.getBoundingClientRect();
        const total = sceneType.offsetHeight - window.innerHeight;
        const p = Math.min(1, Math.max(0, -r.top / total));
        const lines = sceneType.querySelectorAll<HTMLElement>(".keywords .ln");
        const N = lines.length;
        lines.forEach((ln, i) => {
          const start = (i * (1 / N)) * 0.85;
          const end = start + (1 / N) * 0.95;
          let lp = (p - start) / (end - start);
          lp = Math.min(1, Math.max(0, lp));
          const e = 1 - Math.pow(1 - lp, 3);
          const from = ln.dataset.from === "right" ? 1 : -1;
          const x = from * (1 - e) * 110;
          ln.style.transform = `translateX(${x}vw)`;
          ln.style.opacity = e.toFixed(3);
        });
        const sceneSweep = document.getElementById("sceneSweep");
        if (sceneSweep) {
          const sp = Math.min(1, p * 1.5);
          sceneSweep.style.transform = `scaleX(${sp})`;
          sceneSweep.style.opacity = sp.toFixed(2);
        }
      }

      floatCards.forEach((fc) => {
        const r = fc.getBoundingClientRect();
        const mid = r.top + r.height / 2 - window.innerHeight / 2;
        const depth = parseFloat(fc.dataset.depth || "0");
        const dy = (mid / window.innerHeight) * depth;
        fc.style.transform = `translateY(${dy.toFixed(1)}px)`;
      });
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    // ===== Network stage hover spotlight =====
    if (networkStage) {
      const onStageMove = (e: MouseEvent) => {
        const r = networkStage.getBoundingClientRect();
        networkStage.style.setProperty("--lx", ((e.clientX - r.left) / r.width) * 100 + "%");
        networkStage.style.setProperty("--ly", ((e.clientY - r.top) / r.height) * 100 + "%");
        networkStage.style.setProperty("--lop", "1");
      };
      const onStageLeave = () => networkStage.style.setProperty("--lop", "0");
      networkStage.addEventListener("mousemove", onStageMove);
      networkStage.addEventListener("mouseleave", onStageLeave);
    }

    // ===== Flow-card cursor light =====
    const flowCards = document.querySelectorAll<HTMLElement>(".flow-card");
    const flowCardHandlers: Array<{ el: HTMLElement; fn: (e: MouseEvent) => void }> = [];
    flowCards.forEach((card) => {
      const fn = (e: MouseEvent) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--cx", ((e.clientX - r.left) / r.width) * 100 + "%");
        card.style.setProperty("--cy", ((e.clientY - r.top) / r.height) * 100 + "%");
      };
      card.addEventListener("mousemove", fn);
      flowCardHandlers.push({ el: card, fn });
    });

    // ===== Magnetic primary buttons =====
    const primaryBtns = document.querySelectorAll<HTMLElement>(".btn-primary");
    const btnHandlers: Array<{ el: HTMLElement; move: (e: MouseEvent) => void; leave: () => void }> = [];
    primaryBtns.forEach((btn) => {
      const move = (e: MouseEvent) => {
        const r = btn.getBoundingClientRect();
        const dx = (e.clientX - r.left - r.width / 2) * 0.18;
        const dy = (e.clientY - r.top - r.height / 2) * 0.18;
        btn.style.transform = `translate(${dx}px, ${dy - 2}px)`;
      };
      const leave = () => { btn.style.transform = ""; };
      btn.addEventListener("mousemove", move);
      btn.addEventListener("mouseleave", leave);
      btnHandlers.push({ el: btn, move, leave });
    });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("scroll", onScroll);
      io.disconnect();
      cio.disconnect();
      flowCardHandlers.forEach(({ el, fn }) => el.removeEventListener("mousemove", fn));
      btnHandlers.forEach(({ el, move, leave }) => {
        el.removeEventListener("mousemove", move);
        el.removeEventListener("mouseleave", leave);
      });
    };
  }, []);

  return null;
}
