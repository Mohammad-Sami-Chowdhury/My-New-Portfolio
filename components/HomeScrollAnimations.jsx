"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export default function HomeScrollAnimations() {
  useEffect(() => {
    const root = document.querySelector(".home-gsap-root");
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);

    let context;
    let media;
    let refreshFrame = 0;
    let previousCardCount = root.querySelectorAll("[data-gsap-project-card]").length;

    const buildAnimations = () => {
      media?.revert();
      context?.revert();

      context = gsap.context(() => {
        media = gsap.matchMedia();

        media.add("(min-width: 1024px)", () => {
          const section = root.querySelector("[data-gsap-horizontal-section]");
          const track = section?.querySelector("[data-gsap-horizontal-track]");
          const cards = track?.querySelectorAll("[data-gsap-project-card]");

          if (!section || !track || !cards || cards.length < 2) return;

          const getDistance = () => Math.max(0, track.scrollWidth - section.clientWidth);

          gsap.to(track, {
            x: () => -getDistance(),
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top top+=88",
              end: () => `+=${Math.max(getDistance(), window.innerHeight * 1.15)}`,
              pin: true,
              scrub: 1,
              anticipatePin: 1,
              invalidateOnRefresh: true,
            },
          });
        });

        media.add("(min-width: 768px)", () => {
          gsap.utils.toArray("[data-gsap-scrub]", root).forEach((element) => {
            gsap.fromTo(
              element,
              { y: 24 },
              {
                y: -24,
                ease: "none",
                scrollTrigger: {
                  trigger: element,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: 0.8,
                  invalidateOnRefresh: true,
                },
              },
            );
          });

          gsap.utils.toArray("[data-gsap-line]", root).forEach((line) => {
            gsap.fromTo(
              line,
              { scaleX: 0.15 },
              {
                scaleX: 1,
                ease: "none",
                transformOrigin: "left center",
                scrollTrigger: {
                  trigger: line,
                  start: "top 88%",
                  end: "top 48%",
                  scrub: true,
                },
              },
            );
          });
        });
      }, root);

      if (refreshFrame) window.cancelAnimationFrame(refreshFrame);
      refreshFrame = window.requestAnimationFrame(() => ScrollTrigger.refresh());
    };

    buildAnimations();

    const observer = new MutationObserver(() => {
      const nextCardCount = root.querySelectorAll("[data-gsap-project-card]").length;
      if (nextCardCount === previousCardCount) return;
      previousCardCount = nextCardCount;
      buildAnimations();
    });

    observer.observe(root, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      if (refreshFrame) window.cancelAnimationFrame(refreshFrame);
      media?.revert();
      context?.revert();
    };
  }, []);

  return null;
}
