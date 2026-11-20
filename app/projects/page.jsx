"use client";

import { motion } from "framer-motion";
import React, { useEffect, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import { BsArrowUpRight, BsGithub } from "react-icons/bs";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import Link from "next/link";
import Image from "next/image";
import WorkSliderBtns from "@/components/WorkSliderBtns";

const Project = () => {
  const getPlainDescription = (value = "") => value.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
  const [projects, setProjects] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchProjects() {
      try {
        const response = await fetch("/api/projects");
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "Failed to load projects");
        setProjects(data.projects || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchProjects();
  }, []);

  const project = projects[activeIndex] || projects[0];

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, transition: { duration: 0.4, delay: 0, ease: "easeIn" } }}
      className="flex min-h-[80vh] flex-col justify-center py-8 sm:py-12 xl:px-0"
    >
      <div className="container mx-auto">
        {loading ? (
          <div className="flex min-h-[50vh] items-center justify-center text-white/60">Loading projects...</div>
        ) : error ? (
          <div className="flex min-h-[50vh] items-center justify-center text-red-400">{error}</div>
        ) : projects.length === 0 ? (
          <div className="flex min-h-[50vh] flex-col items-center justify-center text-center">
            <h2 className="text-3xl font-bold text-white">Projects Coming Soon</h2>
            <p className="mt-3 text-white/60">New projects will appear here soon.</p>
          </div>
        ) : (
          <div className="flex min-w-0 flex-col gap-8 xl:flex-row xl:gap-[30px]">
            <div className="order-2 flex w-full min-w-0 flex-col xl:order-none xl:h-[460px] xl:w-[52%] xl:justify-between">
              <div className="flex min-w-0 flex-col gap-5 sm:gap-6 xl:h-[50%] xl:gap-[30px]">
                <div className="text-7xl font-extrabold leading-none text-transparent text-outline xl:text-8xl">
                  {String(activeIndex + 1).padStart(2, "0")}
                </div>

                <Link href={`/projects/${project.slug}`} className="group inline-flex min-w-0 flex-wrap items-center gap-3">
                  <h2 className="break-words text-3xl font-bold capitalize leading-tight text-white transition-all duration-500 group-hover:text-accent sm:text-4xl xl:text-[46px]">
                    {project.title}
                  </h2>
                  <span className="text-sm text-accent">View details ↗</span>
                </Link>

                <h3 className="text-2xl font-bold capitalize leading-tight text-white sm:text-3xl xl:text-[38px]">
                  {project.category} {project.category?.toLowerCase().includes("library") ? "" : "Project"}
                </h3>

                <p className="text-white/60">{project.excerpt || getPlainDescription(project.description)}</p>

                <ul className="flex flex-wrap gap-2">
                  {(project.techStack || []).map((item, index) => (
                    <li key={index} className="text-base text-accent">
                      {item}{index !== project.techStack.length - 1 ? "," : ""}
                    </li>
                  ))}
                </ul>

                <div className="border border-white/20" />

                <div className="flex items-center gap-4">
                  {project.liveUrl && (
                    <Link href={project.liveUrl} target="_blank" rel="noopener noreferrer">
                      <TooltipProvider delayDuration={100}>
                        <Tooltip>
                          <TooltipTrigger className="group flex h-[70px] w-[70px] items-center justify-center rounded-full bg-white/5">
                            <BsArrowUpRight className="text-3xl text-white group-hover:text-accent" />
                          </TooltipTrigger>
                          <TooltipContent><p>Live Project</p></TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </Link>
                  )}

                  {project.githubUrl && (
                    <Link href={project.githubUrl} target="_blank" rel="noopener noreferrer">
                      <TooltipProvider delayDuration={100}>
                        <Tooltip>
                          <TooltipTrigger className="group flex h-[70px] w-[70px] items-center justify-center rounded-full bg-white/5">
                            <BsGithub className="text-3xl text-white group-hover:text-accent" />
                          </TooltipTrigger>
                          <TooltipContent><p>Github Repository</p></TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </Link>
                  )}
                </div>
              </div>
            </div>

            <div className="w-full min-w-0 xl:w-[43%]">
              <Swiper
                key={projects.length}
                spaceBetween={30}
                slidesPerView={1}
                className="mb-8 h-auto min-w-0 sm:mb-12 xl:h-[520px]"
                onSlideChange={(swiper) => setActiveIndex(swiper.activeIndex)}
              >
                {projects.map((item) => (
                  <SwiperSlide key={item._id} className="w-full">
                    <div className="group relative flex h-[260px] items-center justify-center overflow-hidden rounded-xl bg-pink/20 sm:h-[360px] xl:h-[460px]">
                      <div className="absolute inset-0 z-10 h-full w-full rounded-xl bg-black/10" />
                      <div className="relative h-full w-full">
                        <Image
                          src={item.coverImage?.url || "/assets/work/orebi.png"}
                          alt={item.coverImage?.alt || item.title}
                          fill
                          sizes="(max-width: 1280px) 100vw, 50vw"
                          className="object-contain"
                        />
                      </div>
                    </div>
                  </SwiperSlide>
                ))}
                <WorkSliderBtns
                  containerStyles="flex gap-2 absolute right-0 bottom-[calc(50%_-_22px)] xl:bottom-0 z-20 w-full justify-between xl:w-max xl:justify-none"
                  btnStyles="bg-accent hover:bg-accent-hover text-primary text-[22px] w-[44px] h-[44px] rounded-xl flex justify-center items-center transition-all"
                />
              </Swiper>
            </div>
          </div>
        )}
        <div className="mb-8 xl:mb-16" />
      </div>
    </motion.section>
  );
};

export default Project;
