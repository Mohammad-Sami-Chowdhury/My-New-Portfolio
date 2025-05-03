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
    title: "Exclusive",
    description:
      "A mobile app development project is crucial for developers because it allows you to demonstrate your ability to create functional, user-friendly, and innovative solutions that align with real-world needs. ",
    stack: [{ name: "React.js" }, { name: "Tailwind CSS" }],
    image: "/assets/work/e-commerce.png",
    live: "https://www.mohammadsami.vercel.app",
    github: "https://github.com/mohammad-sami-chowdhury/e-commerce",
  },
  {
    num: "02",
    category: "Admin Dashboard",
    title: "Material Dashboard",
    description:
      "An admin dashboard project is a comprehensive way to showcase your full-stack development skills. It demonstrates your ability to handle frontend design, backend logic, and data management—all of which are key requirements in modern web development.",
    stack: [
      { name: "React.js" },
      { name: "Tailwind CSS" },
      { name: "Node.js" },
      { name: "MongoDB" },
      { name: "Express.js" },
    ],
    image: "/assets/work/back-end.png",
    live: "https://www.mohammadsami.vercel.app",
    github: "https://github.com/mohammad-sami-chowdhury/admin-dashboard",
  },
  {
    num: "03",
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
    num: "04",
    category: "E-commerce App",
    title: "gVally",
    description:
      "A mobile app development project is crucial for developers because it allows you to demonstrate your ability to create functional, user-friendly, and innovative solutions that align with real-world needs. ",
    stack: [
      { name: "React-native" },
      { name: "Tailwind CSS" },
      { name: "MongoDB" },
      { name: "Node.js" },
    ],
    image: "/assets/work/app.png",
    live: "https://www.mohammadsami.xyz",
    github: "https://github.com/mohammad-sami-chowdhury",
  },
  {
    num: "04",
    category: "Video Streaming App",
    title: "Streamify",
    description:
      "Connect face-to-face with ease using our seamless video calling app. Enjoy high-quality video, clear audio, and instant connectivity—anytime, anywhere. Perfect for personal chats, remote meetings, or team collaborations.",
    stack: [
      { name: "React.js" },
      { name: "Node.js" },
      { name: "MongoDB" },
      { name: "JWT" },
    ],
    image: "/assets/work/stremify.png",
    live: "https://www.mohammadsami.vercel.app",
    github: "https://github.com/Mohammad-Sami-Chowdhury",
  },
  {
    num: "05",
    category: "Social Media App",
    title: "Spotlight",
    description:
      "Stay connected, share moments, and discover new friends with our all-in-one social media app. Post updates, follow trends, and engage with a vibrant community—all in one place.",
    stack: [
      { name: "React.js" },
      { name: "Node.js" },
      { name: "MongoDB" },
      { name: "JWT" },
    ],
    image: "/assets/work/spotlight.png",
    live: "https://www.mohammadsami.vercel.app",
    github: "https://github.com/Mohammad-Sami-Chowdhury",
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
