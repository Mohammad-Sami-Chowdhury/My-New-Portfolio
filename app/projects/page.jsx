"use client";
import { motion } from "framer-motion";
import React, { useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import { BsArrowUpRight, BsGithub } from "react-icons/bs";
import {
  Tooltip,
  TooltipConent,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import Link from "next/link";
import Image from "next/image";
import WorkSliderBtns from "@/components/WorkSliderBtns";

const projects = [
  {
    num: "01",
    category: "E-commerce",
    title: "Orebi",
    description:
      "A e-commerce website development project is crucial for developers because it allows you to demonstrate your ability to create functional, user-friendly, and innovative solutions that align with real-world needs. ",
    stack: [
      { name: "React.js" },
      { name: "Tailwind CSS" },
      { name: "Mongo DB" },
      { name: "Express.js" },
      { name: "Axios" },
    ],
    image: "/assets/work/orebi.png",
    live: "https://orebi-sami-client.vercel.app",
    github: "https://github.com/mohammad-sami-chowdhury/orebi",
  },
  {
    num: "02",
    category: "E-commerce",
    title: "OPUL BD",
    description:
      "A e-commerce website development project is crucial for developers because it allows you to demonstrate your ability to create functional, user-friendly, and innovative solutions that align with real-world needs. ",
    stack: [
      { name: "React.js" },
      { name: "Tailwind CSS" },
      { name: "Mongo DB" },
      { name: "Express.js" },
      { name: "GSAP" },
    ],
    image: "/assets/work/opul.png",
    live: "https://opul.vercel.app",
    github: "https://github.com/mohammad-sami-chowdhury/Opul",
  },
  {
    num: "03",
    category: "E-commerce",
    title: "Orebi 2.0",
    description:
      "A e-commerce website development project is crucial for developers because it allows you to demonstrate your ability to create functional, user-friendly, and innovative solutions that align with real-world needs. ",
    stack: [{ name: "React.js" }, { name: "Tailwind CSS" }],
    image: "/assets/work/e-commerce.png",
    live: "https://orebi-ecommerce-ten.vercel.app/",
    github: "https://github.com/mohammad-sami-chowdhury/orebi-ecommerce",
  },
  {
    num: "04",
    category: "Video Streaming App",
    title: "Stream",
    description:
      "Connect face-to-face with ease using our seamless video calling app. Enjoy high-quality video, clear audio, and instant connectivity—anytime, anywhere. Perfect for personal chats, remote meetings, or team collaborations.",
    stack: [
      { name: "React.js" },
      { name: "Node.js" },
      { name: "MongoDB" },
      { name: "JWT" },
    ],
    image: "/assets/work/stremify.png",
    live: "https://stream-gnpb.onrender.com/",
    github: "https://github.com/Mohammad-Sami-Chowdhury/Stream",
  },
  {
    num: "05",
    category: "Chatting Application",
    title: "ChatHawk",
    description:
      "A chatting application project is particularly important for developers because it showcases key technical skills, real-world application, and the ability to build complex, interactive systems.",
    stack: [
      { name: "React.js" },
      { name: "Tailwind CSS" },
      { name: "Socket.io" },
      { name: "Daisy UI" },
    ],
    image: "/assets/work/chathawk.png",
    live: "https://chat-hawk.onrender.com/",
    github: "https://github.com/mohammad-sami-chowdhury/chatty",
  },
  {
    num: "06",
    category: "Blog Site",
    title: "QuickBlog",
    description:
      "Stay connected, share moments, and discover new friends with our all-in-one blog app. Post updates, follow trends, and engage with a vibrant community—all in one place.",
    stack: [
      { name: "React.js" },
      { name: "Node.js" },
      { name: "MongoDB" },
      { name: "JWT" },
    ],
    image: "/assets/work/blog.png",
    live: "https://blog-app-phi-green-81.vercel.app/",
    github: "https://github.com/Mohammad-Sami-Chowdhury/quickBlog",
  },
  {
    num: "07",
    category: "Portfolio",
    title: "Portfolio",
    description:
      "Stay connected, share moments, and discover new friends with our all-in-one blog app. Post updates, follow trends, and engage with a vibrant community—all in one place.",
    stack: [
      { name: "HTML" },
      { name: "CSS" },
      { name: "JavaScript" },
      { name: "Tailwind CSS" },
    ],
    image: "/assets/work/front-end.png",
    live: "https://siamevan.vercel.app/",
    github: "https://github.com/Mohammad-Sami-Chowdhury/siamevan",
  },
  {
    num: "08",
    category: "Package",
    title: "React Code Snippet Player",
    description:
      "A beautiful, animated React component to display code snippets with elegant tabs, typing effects, and syntax highlighting. Powered by react-syntax-highlighter and framer-motion, with Tailwind CSS styling for a modern developer experience.",
    stack: [
      { name: "React.js" },
      { name: "JSS" },
      { name: "Framer Motion" },
      { name: "React Syntax Highlighter" },
    ],
    image: "/assets/work/package.png",
    live: "https://codesandbox.io/p/sandbox/react-code-snippet-player-9tj38q",
    github: "https://www.npmjs.com/package/react-code-snippet-player",
  },
];

const Project = () => {
  const [project, setProject] = useState(projects[0]);

  const handleSlideChange = (swiper) => {
    const currentIndex = swiper.activeIndex;
    setProject(projects[currentIndex]);
  };

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{
        opacity: 1,
        transition: { delay: 2.4, duration: 0.4, ease: "easeIn" },
      }}
      className="min-h-[80vh] flex flex-col justify-center 
      py-12 xl:px-0"
    >
      <div className="container mx-auto">
        <div
          className="flex flex-col xl:flex-row 
        xl:gap-[30px]"
        >
          <div
            className="w-full xl:w-[75%] xl:h-[460px] 
          flex flex-col xl:justify-between order-2 xl:order-none"
          >
            <div className="flex flex-col gap-[30px] h-[50%]">
              <div
                className="text-7xl xl:text-8xl leading-none font-extrabold
               text-transparent text-outline"
              >
                {project.num}
              </div>
              <h2
                className="text-[45px] xl:text-[46px] font-bold leading-none
               text-white group-hover:text-accent 
               transition-all duration-500 capitalize"
              >
                {project.title}
              </h2>

              <h3
                className="text-[32px] xl:text-[38px] font-bold leading-none
               text-white group-hover:text-accent 
               transition-all duration-500 capitalize"
              >
                {project.category}{" "}
                {project.category.toLowerCase().includes("library")
                  ? ""
                  : "Project"}
              </h3>

              <p className="text-white/60">{project.description}</p>

              <ul className="flex flex-wrap gap-4">
                {project.stack.map((item, index) => {
                  return (
                    <li key={index} className="text-xl text-accent">
                      {item.name}
                      {index !== project.stack.length - 1 && ","}
                    </li>
                  );
                })}
              </ul>

              <div className="border border-white/20"></div>
              <div className="flex items-center gap-4">
                <Link href={project.live}>
                  <TooltipProvider delayDuration={100}>
                    <Tooltip>
                      <TooltipTrigger className="w-[70px] h-[70px] rounded-full bg-white/5 flex justify-center items-center group ">
                        <BsArrowUpRight className="text-white text-3xl group-hover:text-accent" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Live Project</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </Link>

                <Link href={project.github}>
                  <TooltipProvider delayDuration={100}>
                    <Tooltip>
                      <TooltipTrigger className="w-[70px] h-[70px] rounded-full bg-white/5 flex justify-center items-center group ">
                        <BsGithub className="text-white text-3xl group-hover:text-accent" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Github Repository</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </Link>
              </div>
            </div>
          </div>

          <div className="w-full xl:w-[50%]">
            <Swiper
              spaceBetween={30}
              slidesPerView={1}
              className="xl:h-[520px] mb-12"
              onSlideChange={handleSlideChange}
            >
              {projects.map((project, index) => {
                return (
                  <SwiperSlide key={index} className="w-full">
                    <div className="h-[460px] relative group flex justify-center items-center rounded-4xl bg-pink/20 ">
                      {/* overlay */}
                      <div className="absolute top-0 bottom-0 w-full h-full rounded-xl bg-black/10 z10"></div>
                      {/* Image */}
                      <div className="relative w-full h-full">
                        <Image
                          src={project.image}
                          layout="fill"
                          objectFit="contain"
                          className="object-contain"
                          alt=""
                        />
                      </div>
                    </div>
                  </SwiperSlide>
                );
              })}

              <WorkSliderBtns
                containerStyles="flex gap-2 absolute right-0 
              bottom-[calc(50%_-_22px)] xl:bottom-0 z-20 
              w-full justify-between xl:w-max xl:justify-none"
                btnStyles="bg-accent hover:bg-accent-hover text-primary 
              text-[22px] w-[44px] h-[44px] rounded-xl flex justify-center 
              items-center transition-all"
              />
            </Swiper>
          </div>
        </div>
        <div className="mb-8 xl:mb-16"></div>
      </div>
    </motion.section>
  );
};

export default Project;
