"use client";

import { useEffect, useState } from "react";
import CountUp from "react-countup";
import { motion, useReducedMotion } from "framer-motion";

export default function Stats() {
  const reduceMotion = useReducedMotion();
  const [githubStats, setGithubStats] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/github-stats", { cache: "no-store", signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("Unable to load GitHub statistics");
        return response.json();
      })
      .then((data) => {
        if (!controller.signal.aborted) setGithubStats(data);
      })
      .catch((error) => {
        if (error.name !== "AbortError") console.error("GitHub statistics:", error);
      });
    return () => controller.abort();
  }, []);

  const metrics = [
    { value: githubStats?.repositories, label: "GitHub repositories", note: "Public and private", dynamic: true },
    { value: githubStats?.commits, label: "Commit contributions", note: "Recorded by GitHub", dynamic: true },
    { value: 12, label: "Technologies", note: "In my current toolkit" },
    { value: "MERN", label: "Development stack", note: "MongoDB · Express · React · Node", text: true },
  ];

  return (
    <section aria-label="Development snapshot" className="container mx-auto pb-8 sm:pb-12">
      <div className="grid grid-cols-2 border-y border-white/[0.08] sm:grid-cols-4">
        {metrics.map((metric, index) => (
          <motion.div
            key={metric.label}
            initial={reduceMotion ? false : { opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: reduceMotion ? 0 : 0.4, delay: index * 0.04 }}
            className={[
              "min-w-0 border-white/[0.08] px-3 py-6 sm:px-5 sm:py-8",
              index % 2 ? "border-l" : "",
              index > 1 ? "border-t sm:border-t-0" : "",
              index === 2 ? "sm:border-l" : "",
            ].join(" ")}
          >
            <p className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              {metric.dynamic && !githubStats ? "—" : metric.text ? metric.value : metric.dynamic ? <CountUp end={metric.value || 0} duration={reduceMotion ? 0 : 1.8} /> : metric.value}
              {!metric.text && metric.label === "Technologies" ? "+" : ""}
            </p>
            <p className="mt-2 text-xs font-semibold text-white/75 sm:text-sm">{metric.label}</p>
            <p className="mt-1 text-[10px] leading-5 text-white/35 sm:text-xs">{metric.note}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
