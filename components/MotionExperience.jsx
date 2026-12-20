"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

const INTERACTIVE_SELECTOR = 'a[href], button, [role="button"], input, select, textarea';

export default function MotionExperience() {
  const pathname = usePathname();
  const cursorRef = useRef(null);
  const dotRef = useRef(null);
  const trailRefs = useRef([]);

  useEffect(() => {
    const finePointer = window.matchMedia("(pointer: fine)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!finePointer.matches || reducedMotion.matches) return;

    const cursor = cursorRef.current;
    const dot = dotRef.current;
    const trails = trailRefs.current.filter(Boolean);
    if (!cursor || !dot || trails.length === 0) return;

    let pointerX = window.innerWidth / 2;
    let pointerY = window.innerHeight / 2;
    let cursorX = pointerX;
    let cursorY = pointerY;
    let frame = 0;
    let visible = false;
    const trailPoints = trails.map(() => ({ x: pointerX, y: pointerY }));

    const setVisible = (next) => {
      visible = next;
      cursor.classList.toggle("motion-cursor-visible", next);
      dot.classList.toggle("motion-cursor-visible", next);
      trails.forEach((trail) => trail.classList.toggle("motion-cursor-visible", next));
    };

    const onPointerMove = (event) => {
      pointerX = event.clientX;
      pointerY = event.clientY;
      if (!visible) setVisible(true);

      const target = event.target instanceof Element
        ? event.target.closest(INTERACTIVE_SELECTOR)
        : null;
      document.documentElement.classList.toggle("motion-cursor-hover", Boolean(target));

      if (target) {
        const bounds = target.getBoundingClientRect();
        const x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 8;
        const y = ((event.clientY - bounds.top) / bounds.height - 0.5) * 8;
        target.style.setProperty("--magnetic-x", `${Math.max(-4, Math.min(4, x))}px`);
        target.style.setProperty("--magnetic-y", `${Math.max(-4, Math.min(4, y))}px`);
      }
    };

    const onPointerLeave = () => {
      setVisible(false);
      document.documentElement.classList.remove("motion-cursor-hover");
    };

    const onPointerOver = (event) => {
      const target = event.target instanceof Element
        ? event.target.closest(INTERACTIVE_SELECTOR)
        : null;
      if (target) target.classList.add("motion-magnetic-active");
    };

    const onPointerOut = (event) => {
      const target = event.target instanceof Element
        ? event.target.closest(INTERACTIVE_SELECTOR)
        : null;
      if (target && !target.contains(event.relatedTarget)) {
        target.classList.remove("motion-magnetic-active");
        target.style.removeProperty("--magnetic-x");
        target.style.removeProperty("--magnetic-y");
      }
    };

    const animate = () => {
      cursorX += (pointerX - cursorX) * 0.22;
      cursorY += (pointerY - cursorY) * 0.22;
      cursor.style.transform = `translate3d(${cursorX}px, ${cursorY}px, 0) translate(-50%, -50%)`;
      dot.style.transform = `translate3d(${pointerX}px, ${pointerY}px, 0) translate(-50%, -50%)`;

      let followX = cursorX;
      let followY = cursorY;
      trails.forEach((trail, index) => {
        const point = trailPoints[index];
        const lag = 0.24 - index * 0.025;
        point.x += (followX - point.x) * lag;
        point.y += (followY - point.y) * lag;
        const scale = 1 - index * 0.13;
        trail.style.transform = `translate3d(${point.x}px, ${point.y}px, 0) translate(-50%, -50%) scale(${scale})`;
        followX = point.x;
        followY = point.y;
      });
      frame = window.requestAnimationFrame(animate);
    };

    document.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerover", onPointerOver);
    document.addEventListener("pointerout", onPointerOut);
    document.addEventListener("pointerleave", onPointerLeave);
    frame = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(frame);
      document.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerover", onPointerOver);
      document.removeEventListener("pointerout", onPointerOut);
      document.removeEventListener("pointerleave", onPointerLeave);
      document.documentElement.classList.remove("motion-cursor-hover");
      document.querySelectorAll(".motion-magnetic-active").forEach((element) => {
        element.classList.remove("motion-magnetic-active");
        element.style.removeProperty("--magnetic-x");
        element.style.removeProperty("--magnetic-y");
      });
    };
  }, []);

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const sections = document.querySelectorAll("main > section:not(.home-hero)");
    if (reduceMotion || sections.length === 0) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("motion-section-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -48px 0px" });

    sections.forEach((section) => {
      section.classList.add("motion-section-reveal");
      observer.observe(section);
    });

    return () => observer.disconnect();
  }, [pathname]);

  useEffect(() => {
    const elements = Array.from(document.querySelectorAll("[data-parallax-speed]"));
    if (elements.length === 0 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const viewportHeight = window.innerHeight || 1;
      elements.forEach((element) => {
        const speed = Number(element.getAttribute("data-parallax-speed")) || 0;
        const bounds = element.getBoundingClientRect();
        const distance = (bounds.top + bounds.height / 2 - viewportHeight / 2) * speed;
        element.style.setProperty("--motion-parallax-y", `${Math.max(-34, Math.min(34, distance))}px`);
      });
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pathname]);

  return (
    <div className="motion-cursor-layer" aria-hidden="true">
      <span ref={cursorRef} className="motion-cursor-ring" />
      <span ref={dotRef} className="motion-cursor-dot" />
      {Array.from({ length: 5 }, (_, index) => (
        <span
          key={index}
          ref={(element) => { trailRefs.current[index] = element; }}
          className="motion-cursor-trail"
        />
      ))}
    </div>
  );
}
