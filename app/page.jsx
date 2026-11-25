"use client";

import Photo from "@/components/Photo";
import Social from "@/components/Social";
import Stats from "@/components/Stats";
import ReviewsSection from "../components/review/ReviewsSection";
import HomepageSections, { HomepageCTA } from "../components/HomepageSections";
import { Button } from "@/components/ui/button";
import { motion, useReducedMotion } from "framer-motion";
import { FiDownload } from "react-icons/fi";
import { TypeAnimation } from "react-type-animation";

const Home = () => {
  const reduceMotion = useReducedMotion();
  const handleDownload = () => {
    const link = document.createElement("a");
    link.href = "/resume.pdf";
    link.download = "resume.pdf";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <motion.section
      initial={reduceMotion ? false : { opacity: 0 }}
      animate={{
        opacity: 1,
        transition: { delay: 0, duration: reduceMotion ? 0 : 0.4, ease: "easeIn" },
      }}
      className="min-h-full w-full"
    >
      <div className="container mx-auto h-full">
        <div className="flex flex-col items-center justify-between gap-8 py-8 sm:py-10 xl:flex-row xl:gap-10 xl:pt-8 xl:pb-24">
          {/* Text */}
          <motion.div
            className="order-2 w-full min-w-0 text-center xl:order-none xl:text-left"
            initial={reduceMotion ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.7, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="text-base sm:text-lg xl:text-xl">
              <TypeAnimation
                sequence={[
                  "MERN-Stack Developer",
                  3000,
                  "Software Engineer",
                  3000,
                  "App Developer",
                  3000,
                ]}
                wrapper="span"
                cursor={true}
                repeat={Infinity}
              />
            </span>
            <h1 className="h1 mb-6 break-words">
              Hello I&apos;m
              <br />{" "}
              <span className="text-accent text-4xl sm:text-5xl md:text-6xl xl:text-7xl">
                Mohammad Sami
              </span>
            </h1>
            <p className="mx-auto mb-8 max-w-[500px] text-left text-sm leading-7 text-white/80 sm:text-base xl:mx-0 xl:mb-9">
              As a MERN-stack developer, I specialize in building full-stack
              applications using MongoDB, Express.js, React, and Node.js. My
              expertise includes creating dynamic, responsive web
              applications, developing efficient backend architectures and
              ensuring seamless integration between the frontend and backend
              for optimal performance.
            </p>

            {/* Buttons and socials */}
            <div className="flex flex-col items-center gap-5 sm:flex-row sm:justify-center xl:justify-start xl:gap-8">
              <Button
                variant="outline"
                size="lg"
                className="uppercase flex items-center gap-2"
                onClick={handleDownload}
              >
                <span>Download CV</span>
                <FiDownload className="text-xl" />
              </Button>

              <div className="mb-2 xl:mb-0">
                <Social
                  containerStyles="flex gap-6"
                  iconStyles="w-9 h-9 border border-accent rounded-full flex justify-center items-center text-accent text-base hover:bg-accent hover:text-primary hover:transition-all duration-500"
                />
              </div>
            </div>
          </motion.div>

          {/* Image */}
          <motion.div
            className="order-1 mt-2 mb-2 w-full max-w-[280px] sm:max-w-[340px] xl:order-none xl:mt-0 xl:mb-0 xl:max-w-none"
            initial={reduceMotion ? false : { opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.8, ease: [0.22, 1, 0.36, 1] }}
          >
            <Photo />
          </motion.div>
        </div>
      </div>

      <Stats />
      <HomepageSections />
      <ReviewsSection />
      <HomepageCTA />
    </motion.section>
  );
};

export default Home;
