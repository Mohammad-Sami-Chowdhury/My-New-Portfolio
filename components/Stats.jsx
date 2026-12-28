"use client";

import { useEffect, useState } from "react";
import CountUp from "react-countup";
import { motion, useReducedMotion } from "framer-motion";

const Stats = () => {
  const reduceMotion = useReducedMotion();

  const [githubStats, setGithubStats] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    const fetchStats = async () => {
      try {
        const response = await fetch("/api/github-stats", {
          cache: "no-store",
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Failed to fetch GitHub stats");
        }

        const data = await response.json();

        setGithubStats(data);
      } catch (error) {
        if (error.name !== "AbortError") {
          console.error("GitHub Stats:", error);
        }
      }
    };

    fetchStats();

    return () => controller.abort();
  }, []);

  const stats = [
    {
      num: 4,
      text: "Years Of Experience",
    },
    {
      num: githubStats?.repositories,
      text: "Projects Completed",
      dynamic: true,
    },
    {
      num: 12,
      text: "Technology Expertise",
    },
    {
      num: githubStats?.commits,
      text: "Code Commits",
      dynamic: true,
    },
  ];

  return (
    <section className="home-stats pt-4 pb-12 xl:pt-0 xl:pb-0">
      <div className="container mx-auto">
        <div className="mx-auto grid w-full max-w-md grid-cols-2 gap-x-4 gap-y-6 sm:max-w-2xl sm:grid-cols-2 sm:gap-6 md:grid-cols-4 xl:max-w-none">
          {stats.map((item, index) => {
            const isLoaded = !item.dynamic || githubStats !== null;

            return (
              <motion.div
                className="flex min-w-0 items-center justify-center gap-1 text-center sm:justify-start sm:text-left"
                key={index}
                initial={reduceMotion ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.5 }}
                transition={{
                  duration: reduceMotion ? 0 : 0.55,
                  delay: reduceMotion ? 0 : index * 0.1,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                {isLoaded ? (
                  <CountUp
                    key={`${item.text}-${item.num}`}
                    end={item.num}
                    duration={reduceMotion ? 0 : 3}
                    delay={reduceMotion ? 0 : 0.3}
                    className="text-3xl font-extrabold sm:text-4xl xl:text-6xl"
                  />
                ) : (
                  <span className="text-3xl font-extrabold sm:text-4xl xl:text-6xl">
                    —
                  </span>
                )}

                <p
                  className={`${
                    item.text.length < 15 ? "max-w-[100px]" : "max-w-[150px]"
                  } leading-tight sm:leading-tight md:leading-snug text-white/80`}
                >
                  {item.text.trim()}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Stats;
