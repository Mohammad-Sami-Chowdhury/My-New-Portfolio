"use client";

import CodeSnippets from "@/components/CodeSnippets";
import Photo from "@/components/Photo";
import Social from "@/components/Social";
import Stats from "@/components/Stats";
import { Button } from "@/components/ui/button";
import { FiDownload } from "react-icons/fi";
import { TypeAnimation } from "react-type-animation";

const Home = () => {
  const handleDownload = () => {
    const link = document.createElement("a");
    link.href = "/resume.pdf";
    link.download = "resume.pdf";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <>
      <script
        dangerouslySetInnerHTML={{
          __html: `
              var Tawk_API = Tawk_API || {}, Tawk_LoadStart = new Date();
              (function() {
                var s1 = document.createElement("script"), s0 = document.getElementsByTagName("script")[0];
                s1.async = true;
                s1.src = 'https://embed.tawk.to/66fce696e5982d6c7bb77d08/1i95u9fub';
                s1.charset = 'UTF-8';
                s1.setAttribute('crossorigin', '*');
                s0.parentNode.insertBefore(s1, s0);
              })();
            `,
        }}
      ></script>

      <section className="h-full">
        <div className="container mx-auto h-full">
          <div className="flex flex-col xl:flex-row items-center justify-between xl:pt-8 xl:pb-24">
            {/* Text */}
            <div className="text-center xl:text-left order-2 xl:order-none">
              <span className="text-xl">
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
              <h1 className="h1 mb-6">
                Hello I&apos;m
                <br />{" "}
                <span className="text-accent text-7xl">Mohammad Sami</span>
              </h1>
              <p className="max-w-[500px] text-justify mb-9 text-white/80">
                As a MERN-stack developer, I specialize in building full-stack
                applications using MongoDB, Express.js, React, and Node.js. My
                expertise includes creating dynamic, responsive web
                applications, developing efficient backend architectures and
                ensuring seamless integration between the frontend and backend
                for optimal performance.
              </p>

              {/* Buttons and socials */}
              <div className="flex flex-col xl:flex-row items-center gap-8">
                <Button
                  variant="outline"
                  size="lg"
                  className="uppercase flex items-center gap-2"
                  onClick={handleDownload}
                >
                  <span>Download CV</span>
                  <FiDownload className="text-xl" />
                </Button>

                <div className="mb-8 xl:mb-0">
                  <Social
                    containerStyles="flex gap-6"
                    iconStyles="w-9 h-9 border border-accent rounded-full flex justify-center items-center text-accent text-base hover:bg-accent hover:text-primary hover:transition-all duration-500"
                  />
                </div>
              </div>
            </div>

            {/* Image */}
            <div className="order-1 xl:order-none mt-5 xl:mt-0 mb-8 xl:mb-0">
              <Photo />
            </div>
          </div>
        </div>
        <Stats />
        <div className="mt-10">
          <CodeSnippets />
        </div>
      </section>
    </>
  );
};

export default Home;
