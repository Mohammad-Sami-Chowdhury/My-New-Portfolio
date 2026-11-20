"use client";

import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsTrigger, TabsList } from "@/components/ui/tabs";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { motion } from "framer-motion";
import GitHubCalendar from "react-github-calendar";
import {
  FaHtml5,
  FaCss3,
  FaFigma,
  FaGit,
  FaReact,
  FaNode,
  FaBootstrap,
} from "react-icons/fa";
import {
  SiJavascript,
  SiMongodb,
  SiPostman,
  SiFirebase,
  SiNextdotjs,
  SiTailwindcss,
  SiExpress,
  SiSocketdotio,
  SiGraphql,
} from "react-icons/si";

//about data
const about = {
  title: "About Me",
  description:
    "I'm a passionate web developer dedicated to continuous learning and innovation. With a strong educational background and practical experience, I thrive in dynamic environments, always aiming to deliver exceptional solutions and drive technological advancement.",
  info: [
    {
      fieldName: "Name",
      fieldValue: "Mohammad Sami Chowdhury",
    },
    {
      fieldName: "Phone",
      fieldValue: "+880 1886 245 755",
    },
    {
      fieldName: "Experience",
      fieldValue: "2+ Years",
    },
    {
      fieldName: "Nationality",
      fieldValue: "Bangladeshi",
    },
    {
      fieldName: "Email",
      fieldValue: "contact.mohammadsami@gmail.com",
    },
    {
      fieldName: "Freelance",
      fieldValue: "Available",
    },
    {
      fieldName: "Languages",
      fieldValue: "English, Bangla",
    },
    {
      fieldName: "Hobbies",
      fieldValue: "Coding, Singing",
    },
  ],
};

//experience data
const experience = {
  icon: "/assets/resume/badge.svg",
  title: "My Experience",
  description:
    "With over 2 years of hands-on experience in web development, I've mastered the art of crafting full-stack web & mobile applications. I've successfully delivered high-quality solutions and collaborated seamlessly with cross-functional teams, contributing significantly to every phase of the development process.",
  items: [
    {
      company: "Arouse Digital Agency",
      position: "Sr. Web Developer",
      duration: "Sep 2023 - March 2024",
    },
    {
      company: "Al-Madina IT Institute",
      position: "MERN-stack Developer",
      duration: "Jan 2023 - Aug 2023",
    },
    {
      company: "Fiverr.com",
      position: "Web Developer",
      duration: "Feb 2022 - Jan 2023",
    },
  ],
};

//education data
const education = {
  icon: "/assets/resume/cap.svg",
  title: "My Education",
  description:
    "I earned my Web & App Development in MERN-stack Development from Creative IT Institute, where I developed a solid foundation in MERN-stack Development. My education has equipped me with the skills and knowledge to excel in the tech industry.",
  items: [
    {
      institution: "Creative IT Institute",
      degree: "MERN-stack Development",
      result: "A+ Grade",
      duration: "Apr 2023 - Dec 2024",
    },
    {
      institution: "Mohammadpur Central College",
      degree: "11th & 12th Science PCM.",
      result: "80.2%",
      duration: "Sep 2024 - Present",
    },
    {
      institution: "Annada Govt. High School",
      degree: "6th - 10th Standard.",
      result: "4.61 CGPA",
      duration: "Jan 2019 - Feb 2024",
    },
  ],
};

//skills data
const skills = {
  title: "My Skills",
  description:
    "My core expertise lies in building full-stack mobile applications, encompassing both front-end and back-end development. I'm adept at using modern programming languages and frameworks, and my quick learning attitude ensures I stay ahead in the ever-evolving tech landscape.",
  skillList: [
    {
      icon: <FaHtml5 />,
      name: "HTML",
    },
    {
      icon: <FaCss3 />,
      name: "CSS",
    },
    {
      icon: <SiJavascript />,
      name: "JavaScript",
    },
    {
      icon: <FaReact />,
      name: "React.js",
    },
    {
      icon: <SiMongodb />,
      name: "MongoDB",
    },
    {
      icon: <FaNode />,
      name: "Node.js",
    },
    {
      icon: <SiNextdotjs />,
      name: "Next.js",
    },
    {
      icon: <SiTailwindcss />,
      name: "Tailwind CSS",
    },
    {
      icon: <FaBootstrap />,
      name: "Bootstrap",
    },
    {
      icon: <FaFigma />,
      name: "Figma",
    },
    {
      icon: <SiFirebase />,
      name: "Firebase",
    },
    {
      icon: <SiExpress />,
      name: "Express.js",
    },
    {
      icon: <SiSocketdotio />,
      name: "Socket.io",
    },
    {
      icon: <FaGit />,
      name: "Git",
    },
    {
      icon: <SiGraphql />,
      name: "GraphQL",
    },
    {
      icon: <SiPostman />,
      name: "Postman",
    },
  ],
};

const Resume = () => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{
        opacity: 1,
        transition: { delay: 0, duration: 0.4, ease: "easeIn" },
      }}
      className="min-h-[80vh] flex items-center justify-center py-12 xl:py-0"
    >
      <div className="container mx-auto">
        <Tabs
          defaultValue="experience"
          className="flex flex-col gap-8 lg:gap-10 xl:flex-row xl:gap-[60px]"
        >
          <TabsList className="mt-4 grid w-full grid-cols-2 gap-3 sm:grid-cols-4 xl:mt-10 xl:flex xl:max-w-[280px] xl:flex-col xl:gap-6">
            <TabsTrigger value="experience">Experience</TabsTrigger>
            <TabsTrigger value="education">Education</TabsTrigger>
            <TabsTrigger value="skills">Skills</TabsTrigger>
            <TabsTrigger value="aboutme">About Me</TabsTrigger>
          </TabsList>

          <div className="mt-4 min-h-[50vh] w-full min-w-0 sm:mt-8 xl:mt-10">
            <TabsContent value="experience" className="w-full h-full">
              <div className="flex flex-col gap-[30px] text-center xl:text-left">
                <h3 className="text-3xl font-bold sm:text-4xl">{experience.title}</h3>
                <p className="max-w-[750px] text-white/60 mx-auto xl:mx-0">
                  {experience.description}
                </p>
                <ScrollArea className="h-[400px] max-w-full">
                  <ul className="grid grid-cols-1 lg:grid-cols-2 gap-[30px]">
                    {experience.items.map((item, index) => {
                      return (
                        <li
                          key={index}
                          className="flex min-h-[184px] flex-col items-center justify-center gap-1 rounded-xl bg-[#232329] px-4 py-6 sm:px-6 lg:items-start lg:px-8"
                        >
                          <span className="text-accent">{item.duration}</span>
                          <h3 className="text-xl max-w-[260px] min-h-[60px] text-center lg:text-left">
                            {item.position}
                          </h3>
                          <div className="flex items-center gap-3">
                            <span className="w-[8px] h-[8px] rounded-full bg-accent "></span>
                            <p className="text-white/60">{item.company}</p>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </ScrollArea>
                <div className="mb-8 xl:mb-16"></div>
              </div>
            </TabsContent>

            <TabsContent value="education" className="w-full h-full">
              <div className="flex flex-col gap-[30px] text-center xl:text-left">
                <h3 className="text-4xl font-bold">{education.title}</h3>
                <p className="max-w-[750px] text-white/60 mx-auto xl:mx-0">
                  {education.description}
                </p>
                <ScrollArea className="h-[400px]">
                  <ul className="grid grid-cols-1 lg:grid-cols-2 gap-[30px]">
                    {education.items.map((item, index) => {
                      return (
                        <li
                          key={index}
                          className="bg-[#232329] h-[184px] py-6 px-10 rounded-xl flex flex-col justify-center items-center lg:items-start gap-1"
                        >
                          <span className="text-accent">{item.duration}</span>
                          <h3 className="text-xl max-w-[260px] min-h-[60px] text-center lg:text-left">
                            {item.degree}
                          </h3>
                          <div className="flex items-center gap-3">
                            <span className="w-[6px] h-[6px] rounded-full bg-accent "></span>
                            <p className="text-white/60">{item.result}</p>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="w-[6px] h-[6px] rounded-full bg-accent "></span>
                            <p className="text-white/60">{item.institution}</p>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </ScrollArea>
                <div className="mb-8 xl:mb-16"></div>
              </div>
            </TabsContent>

            <TabsContent value="skills" className="w-full h-full">
              <div className="flex flex-col gap-[30px]">
                <div className="flex flex-col gap-[30px] text-center xl:text-left">
                  <h3 className="text-4xl font-bold">{skills.title}</h3>
                  <p className="max-w-[750px] text-white/60 mx-auto xl:mx-0">
                    {skills.description}
                  </p>
                </div>
                <ul
                  className="grid grid-cols-2 sm:grid-cols-3 
                md:grid-cols-4 gap-4 xl:gap-[30px]"
                >
                  {skills.skillList.map((skill, index) => {
                    return (
                      <li key={index}>
                        <TooltipProvider delayDuration={100}>
                          <Tooltip>
                            <TooltipTrigger
                              className="w-full h-[150px]
                             bg-[#232329] rounded-xl flex 
                             justify-center items-center group"
                            >
                              <div
                                className="text-6xl
                               group-hover:text-accent 
                               transition-all duration-300"
                              >
                                {skill.icon}
                              </div>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p className="capitalize">{skill.name}</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </li>
                    );
                  })}
                </ul>
                <div className="mb-8 xl:mb-16"></div>
              </div>
            </TabsContent>

            <TabsContent
              value="aboutme"
              className="w-full h-full text-center xl:text-left"
            >
              <div className="flex flex-col gap-[30px]">
                <div className="flex flex-col gap-[30px] text-center xl:text-left">
                  <h3 className="text-4xl font-bold">{about.title}</h3>
                  <p className="max-w-[750px] text-white/60 mx-auto xl:mx-0">
                    {about.description}
                  </p>
                </div>
                <ul className="grid grid-cols-1 xl:grid-cols-2 gap-y-6 xl:gap-x-6 max-w-[750px] mx-auto xl:mx-0">
                  {about.info.map((item, index) => {
                    return (
                      <li
                        key={index}
                        className="flex flex-col sm:flex-row items-start sm:items-start gap-4 break-all"
                      >
                        <span className="text-white/60 min-w-[100px] text-left">
                          {item.fieldName}
                        </span>
                        <span className="break-words text-base text-left sm:text-lg xl:text-xl">
                          {item.fieldValue}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              <section className="mt-10 w-full max-w-full overflow-hidden rounded-2xl border border-white/10 bg-[#111815] p-4 shadow-[0_12px_40px_rgba(0,0,0,0.18)] sm:p-6">
                <div className="mb-6 flex flex-col gap-2 text-left sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <span className="mb-2 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-accent">
                      <span className="h-2 w-2 rounded-full bg-accent shadow-[0_0_10px_#00E187]" />
                      Open Source Journey
                    </span>
                    <h4 className="text-2xl font-bold text-white sm:text-3xl">GitHub Activity</h4>
                    <p className="mt-1 text-sm text-white/50">A visual overview of my coding consistency and contributions.</p>
                  </div>
                  <a
                    href="https://github.com/Mohammad-Sami-Chowdhury"
                    target="_blank"
                    rel="noreferrer"
                    className="w-fit rounded-full border border-accent/30 px-4 py-2 text-xs font-semibold text-accent transition-colors hover:bg-accent hover:text-[#080D0B]"
                  >
                    View GitHub Profile <span aria-hidden="true">↗</span>
                  </a>
                </div>
                <div className="w-full overflow-x-auto pb-2 [scrollbar-color:#00E18733_transparent] [scrollbar-width:thin]">
                  <div className="min-w-[620px]">
                    <GitHubCalendar
                      username="Mohammad-Sami-Chowdhury"
                      colorScheme="dark"
                      blockSize={12}
                      blockMargin={4}
                      fontSize={12}
                      showWeekdayLabels
                      theme={{
                        dark: ["#17231D", "#0E6848", "#079B63", "#00C77A", "#00E187"],
                      }}
                    />
                  </div>
                </div>
                <p className="mt-3 text-left text-xs text-white/35">Contribution activity provided by GitHub.</p>
              </section>
              </div>
            </TabsContent>
          </div>
        </Tabs>
      </div>
    </motion.div>
  );
};

export default Resume;
