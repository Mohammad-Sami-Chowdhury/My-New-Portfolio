"use client";

import { useEffect, useState } from "react";
import { ResponsiveButton as Button } from "@/components/ResponsiveGlisse";
import Link from "next/link";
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
  ArrowUpRight,
  Award,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  Code2,
  Download,
  ExternalLink,
  GraduationCap,
  Github,
  Globe2,
  Heart,
  Layers3,
  Mail,
  MapPin,
  Phone,
  Sparkles,
  Terminal,
  UserRound,
} from "lucide-react";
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
  SiTypescript,
} from "react-icons/si";

const handleDownload = () => {
  const link = document.createElement("a");
  link.href = "/resume.pdf";
  link.download = "resume.pdf";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

// Existing profile information is intentionally preserved.
const about = {
  title: "About Me",
  description:
    "I'm a passionate web developer dedicated to continuous learning and innovation. With a strong educational background and practical experience, I thrive in dynamic environments, always aiming to deliver exceptional solutions and drive technological advancement.",
  info: [
    {
      fieldName: "Name",
      fieldValue: "Mohammad Sami Chowdhury",
      icon: UserRound,
    },
    { fieldName: "Phone", fieldValue: "+880 1886 245 755", icon: Phone },
    {
      fieldName: "Experience",
      fieldValue: "4+ Years",
      icon: BriefcaseBusiness,
    },
    { fieldName: "Nationality", fieldValue: "Bangladeshi", icon: Globe2 },
    {
      fieldName: "Email",
      fieldValue: "contact.mohammadsami@gmail.com",
      icon: Mail,
    },
    { fieldName: "Freelance", fieldValue: "Available", icon: CheckCircle2 },
    { fieldName: "Languages", fieldValue: "English, Bangla", icon: Globe2 },
    {
      fieldName: "Hobbies",
      fieldValue: "Coding, Singing, Gaming",
      icon: Heart,
    },
  ],
};

const experience = {
  title: "My Experience",
  description:
    "With over 4 years of hands-on experience in web development, I've mastered the art of crafting full-stack web & mobile applications. I've successfully delivered high-quality solutions and collaborated seamlessly with cross-functional teams, contributing significantly to every phase of the development process.",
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

const education = {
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
      duration: "Sep 2024 - August 2026",
    },
    {
      institution: "Annada Govt. High School",
      degree: "6th - 10th Standard.",
      result: "4.61 GPA",
      duration: "Jan 2019 - Feb 2024",
    },
  ],
};

const skillGroups = [
  {
    title: "Frontend Development",
    description: "Building responsive and interactive user interfaces.",
    icon: Code2,
    skills: [
      { icon: <FaHtml5 />, name: "HTML5" },
      { icon: <FaCss3 />, name: "CSS3" },
      { icon: <SiJavascript />, name: "JavaScript" },
      { icon: <SiTypescript />, name: "TypeScript" },
      { icon: <FaReact />, name: "React.js" },
      { icon: <SiNextdotjs />, name: "Next.js" },
      { icon: <SiTailwindcss />, name: "Tailwind CSS" },
      { icon: <FaBootstrap />, name: "Bootstrap" },
    ],
  },
  {
    title: "Backend & Database",
    description: "Developing server-side applications and data systems.",
    icon: Terminal,
    skills: [
      { icon: <FaNode />, name: "Node.js" },
      { icon: <SiExpress />, name: "Express.js" },
      { icon: <SiMongodb />, name: "MongoDB" },
      { icon: <SiSocketdotio />, name: "Socket.io" },
      { icon: <SiGraphql />, name: "GraphQL" },
      { icon: <SiFirebase />, name: "Firebase" },
    ],
  },
  {
    title: "Tools & Design",
    description: "Supporting collaboration, prototyping and delivery.",
    icon: Layers3,
    skills: [
      { icon: <FaGit />, name: "Git" },
      { icon: <FaFigma />, name: "Figma" },
      { icon: <SiPostman />, name: "Postman" },
    ],
  },
];

const tabs = [
  {
    value: "experience",
    label: "Experience",
    icon: BriefcaseBusiness,
    number: "01",
  },
  { value: "education", label: "Education", icon: GraduationCap, number: "02" },
  { value: "skills", label: "Skills", icon: Code2, number: "03" },
  { value: "aboutme", label: "About Me", icon: UserRound, number: "04" },
];

function SectionHeading({ eyebrow, title, description }) {
  return (
    <div className="mb-8 space-y-3 text-center xl:text-left">
      <span className="inline-flex items-center gap-2 rounded-full border border-accent/20 bg-accent/[0.07] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.22em] text-accent">
        <span className="h-1.5 w-1.5 rounded-full bg-accent shadow-[0_0_10px_#00E187]" />
        {eyebrow}
      </span>
      <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
        {title}
      </h2>
      <p className="mx-auto max-w-[720px] text-sm leading-7 text-white/50 xl:mx-0">
        {description}
      </p>
    </div>
  );
}

function TimelineCards({ items, type }) {
  return (
    <div className="relative grid gap-4 lg:grid-cols-2">
      {items.map((item, index) => (
        <motion.article
          key={index}
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.45, delay: index * 0.08 }}
          className="group relative overflow-hidden rounded-2xl border border-white/[0.07] bg-gradient-to-br from-[#1d2420] to-[#111714] p-5 text-left transition-all duration-300 hover:-translate-y-1 hover:border-accent/30 hover:shadow-[0_18px_45px_rgba(0,0,0,0.22)] sm:p-6"
        >
          <div className="absolute right-0 top-0 h-24 w-24 rounded-full bg-accent/[0.06] blur-3xl transition-opacity group-hover:bg-accent/[0.12]" />
          <div className="relative flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-accent/20 bg-accent/[0.07] px-3 py-1.5 text-[11px] font-semibold text-accent">
              <CalendarDays size={13} />
              {item.duration}
            </span>
            <span className="text-xs font-semibold tracking-[0.18em] text-white/20">
              0{index + 1}
            </span>
          </div>
          <h3 className="relative mt-5 text-xl font-bold leading-snug text-white transition-colors group-hover:text-accent sm:text-[22px]">
            {type === "experience" ? item.position : item.degree}
          </h3>
          <div className="relative mt-3 flex flex-wrap items-center gap-2 text-sm text-white/50">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            {type === "experience" ? item.company : item.institution}
          </div>
          {type === "education" && (
            <div className="relative mt-4 inline-flex items-center gap-2 text-xs font-medium text-white/60">
              <Award size={14} className="text-accent" />
              {item.result}
            </div>
          )}
          <div className="absolute bottom-0 left-6 right-6 h-px origin-left scale-x-0 bg-gradient-to-r from-accent/70 to-transparent transition-transform duration-500 group-hover:scale-x-100" />
        </motion.article>
      ))}
    </div>
  );
}

const Resume = () => {
  const [calendarSize, setCalendarSize] = useState({
    blockSize: 5,
    blockMargin: 2,
    fontSize: 9,
  });

  useEffect(() => {
    const updateCalendarSize = () => {
      const width = window.innerWidth;

      if (width < 380) {
        setCalendarSize({ blockSize: 3, blockMargin: 1, fontSize: 7 });
      } else if (width < 640) {
        setCalendarSize({ blockSize: 4, blockMargin: 1, fontSize: 8 });
      } else if (width < 1024) {
        setCalendarSize({ blockSize: 6, blockMargin: 2, fontSize: 9 });
      } else {
        setCalendarSize({ blockSize: 10, blockMargin: 3, fontSize: 11 });
      }
    };

    updateCalendarSize();
    window.addEventListener("resize", updateCalendarSize);
    return () => window.removeEventListener("resize", updateCalendarSize);
  }, []);

  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.45 }}
      className="relative min-h-screen overflow-hidden pb-16 pt-8 sm:pt-12"
    >
      <div className="container relative mx-auto">
        <motion.section
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="relative mb-8 overflow-hidden rounded-[28px] border border-white/10 bg-gradient-to-br from-[#17221b] via-[#101713] to-[#0b100d] p-6 shadow-[0_24px_80px_rgba(0,0,0,0.22)] sm:mb-10 sm:p-9 lg:p-10"
        >
          <div className="absolute -right-12 -top-24 h-72 w-72 rounded-full border border-accent/[0.08]" />
          <div className="absolute -right-2 -top-14 h-52 w-52 rounded-full border border-accent/[0.08]" />
          <div className="absolute bottom-0 right-0 h-48 w-48 bg-accent/[0.07] blur-[90px]" />
          <div className="relative z-10 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-accent/25 bg-accent/[0.08] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.24em] text-accent">
                <Sparkles size={13} />
                Professional Profile
              </span>
              <h1 className="text-4xl font-black tracking-tight text-white sm:text-5xl lg:text-6xl">
                My <span className="text-accent">Resume.</span>
              </h1>
              <p className="mt-4 max-w-xl text-sm leading-7 text-white/55 sm:text-base">
                A closer look at my experience, education and the technologies I
                use to turn ideas into digital experiences.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3 text-xs text-white/45">
                <span className="inline-flex items-center gap-2">
                  <MapPin size={14} className="text-accent" /> Bangladesh
                </span>
                <span className="h-1 w-1 rounded-full bg-white/25" />
                <span className="inline-flex items-center gap-2">
                  <Code2 size={14} className="text-accent" /> Full Stack Web
                  Developer
                </span>
                <span className="h-1 w-1 rounded-full bg-white/25" />
                <span className="inline-flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-accent shadow-[0_0_10px_#00E187]" />{" "}
                  Available for freelance
                </span>
              </div>
            </div>
            <div className="flex w-full shrink-0 flex-nowrap items-center gap-2 sm:w-auto">
              <Button
                variant="outline"
                size="sm"
                className="sami-download-cv flex flex-[0.9] items-center justify-center gap-1.5 whitespace-nowrap px-2.5 py-3 text-[10px] uppercase sm:flex-none sm:px-4 sm:text-xs lg:px-5 lg:py-5 lg:text-sm"
                onClick={handleDownload}
              >
                <span>Download CV</span>
                <Download size={14} className="shrink-0" />
              </Button>

              <Button
                interactive
                className="inline-flex flex-[1.1] rounded-xl sami-glass-button-shell sm:flex-none"
                style={{ borderRadius: 12 }}
              >
                <Link
                  href="/contact"
                  className="inline-flex min-h-10 w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-white/20 bg-transparent px-2.5 py-2 text-[10px] font-semibold text-white transition-all duration-300 hover:-translate-y-1 hover:border-accent/50 hover:text-accent sm:min-h-12 sm:gap-2 sm:px-5 sm:py-3 sm:text-sm"
                >
                  Contact Me{" "}
                  <ArrowUpRight size={15} className="shrink-0 sm:size-[17px]" />
                </Link>
              </Button>
            </div>
          </div>
          <div className="relative z-10 mt-8 grid grid-cols-2 gap-3 border-t border-white/[0.08] pt-6 sm:grid-cols-3">
            {[
              {
                value: "4+",
                label: "Years experience",
                icon: BriefcaseBusiness,
              },
              { value: "MERN", label: "Development focus", icon: Layers3 },
              { value: "17", label: "Technologies", icon: Terminal },
            ].map((stat) => (
              <div key={stat.label} className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-accent/15 bg-accent/[0.07] text-accent">
                  <stat.icon size={18} />
                </span>
                <div>
                  <p className="text-lg font-bold leading-none text-white">
                    {stat.value}
                  </p>
                  <p className="mt-1 text-[10px] uppercase tracking-[0.12em] text-white/40 sm:text-[11px]">
                    {stat.label}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </motion.section>

        <Tabs
          defaultValue="experience"
          className="grid items-start gap-6 xl:grid-cols-[250px_minmax(0,1fr)] xl:gap-8"
        >
          <aside className="xl:sticky xl:top-28">
            <div className="rounded-2xl border border-white/[0.08] bg-[#111713]/90 p-3 shadow-[0_16px_45px_rgba(0,0,0,0.16)] backdrop-blur-xl">
              <div className="hidden px-3 pb-3 pt-2 xl:block">
                <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-white/35">
                  Explore profile
                </p>
                <p className="mt-1 text-sm font-semibold text-white/80">
                  Resume overview
                </p>
              </div>
              <TabsList className="grid h-auto w-full grid-cols-2 gap-2 bg-transparent p-0 sm:grid-cols-4 xl:flex xl:flex-col xl:gap-2">
                {tabs.map((tab) => (
                  <TabsTrigger
                    key={tab.value}
                    value={tab.value}
                    className="group flex min-h-[58px] justify-start gap-3 rounded-xl border border-transparent bg-white/[0.025] px-3 py-3 text-left text-white/55 shadow-none transition-all duration-300 hover:border-white/10 hover:bg-white/[0.05] data-[state=active]:border-accent/25 data-[state=active]:bg-accent/[0.10] data-[state=active]:text-accent data-[state=active]:shadow-[inset_3px_0_0_var(--accent)] sm:min-h-[64px] xl:w-full"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/[0.05] text-white/45 transition-colors group-data-[state=active]:bg-accent/15 group-data-[state=active]:text-accent">
                      <tab.icon size={17} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs font-semibold sm:text-sm">
                        {tab.label}
                      </span>
                      <span className="mt-0.5 hidden text-[10px] tracking-[0.16em] text-white/25 xl:block">
                        {tab.number} / 04
                      </span>
                    </span>
                    <ArrowUpRight
                      size={14}
                      className="hidden opacity-0 transition-opacity group-data-[state=active]:opacity-100 xl:block"
                    />
                  </TabsTrigger>
                ))}
              </TabsList>
              <div className="mt-3 hidden rounded-xl border border-white/[0.06] bg-black/15 p-4 xl:block">
                <div className="flex items-center gap-2 text-xs font-semibold text-white/65">
                  <Sparkles size={14} className="text-accent" /> Let&apos;s
                  build something
                </div>
                <p className="mt-2 text-[11px] leading-5 text-white/35">
                  Have a project or opportunity in mind? I&apos;d love to hear
                  about it.
                </p>
                <a
                  href="/contact"
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:underline"
                >
                  Get in touch <ArrowUpRight size={13} />
                </a>
              </div>
            </div>
          </aside>

          <div className="min-w-0">
            <div className="rounded-[24px] border border-white/[0.08] bg-gradient-to-br from-[#151b17] to-[#0e1310] p-5 shadow-[0_20px_60px_rgba(0,0,0,0.18)] sm:p-7 lg:p-8">
              <TabsContent
                value="experience"
                className="mt-0 min-h-0 focus-visible:outline-none"
              >
                <SectionHeading
                  eyebrow="Career journey"
                  title={experience.title}
                  description={experience.description}
                />
                <TimelineCards items={experience.items} type="experience" />
                <div className="mt-6 flex items-center gap-2 text-xs text-white/30">
                  <BriefcaseBusiness size={14} className="text-accent/70" />{" "}
                  Professional experience
                </div>
              </TabsContent>

              <TabsContent
                value="education"
                className="mt-0 min-h-0 focus-visible:outline-none"
              >
                <SectionHeading
                  eyebrow="Learning path"
                  title={education.title}
                  description={education.description}
                />
                <TimelineCards items={education.items} type="education" />
                <div className="mt-6 flex items-center gap-2 text-xs text-white/30">
                  <GraduationCap size={14} className="text-accent/70" />{" "}
                  Academic & professional learning
                </div>
              </TabsContent>

              <TabsContent
                value="skills"
                className="mt-0 min-h-0 focus-visible:outline-none"
              >
                <SectionHeading
                  eyebrow="Technical toolkit"
                  title="My Skills"
                  description="A collection of technologies and tools I work with across frontend, backend and development workflows."
                />
                <div className="space-y-7">
                  {skillGroups.map((group, groupIndex) => (
                    <section key={group.title}>
                      <div className="mb-3 flex items-center gap-3">
                        <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-accent/15 bg-accent/[0.07] text-accent">
                          <group.icon size={17} />
                        </span>
                        <div>
                          <h3 className="text-sm font-bold text-white">
                            {group.title}
                          </h3>
                          <p className="text-[11px] text-white/35">
                            {group.description}
                          </p>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                        {group.skills.map((skill, index) => (
                          <motion.div
                            key={skill.name}
                            initial={{ opacity: 0, y: 12 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{
                              duration: 0.35,
                              delay:
                                Math.min(index * 0.035, 0.2) +
                                groupIndex * 0.06,
                            }}
                          >
                            <TooltipProvider delayDuration={150}>
                              <Tooltip>
                                <TooltipTrigger className="group flex min-h-[92px] w-full flex-col items-center justify-center gap-2 rounded-xl border border-white/[0.07] bg-white/[0.025] p-3 transition-all duration-300 hover:-translate-y-1 hover:border-accent/30 hover:bg-accent/[0.06] hover:shadow-[0_12px_28px_rgba(0,0,0,0.18)]">
                                  <span className="text-3xl text-white/65 transition-colors duration-300 group-hover:text-accent">
                                    {skill.icon}
                                  </span>
                                  <span className="text-[11px] font-medium text-white/65 transition-colors group-hover:text-white">
                                    {skill.name}
                                  </span>
                                </TooltipTrigger>
                                <TooltipContent>
                                  <p>{skill.name}</p>
                                </TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                          </motion.div>
                        ))}
                      </div>
                    </section>
                  ))}
                </div>
              </TabsContent>

              <TabsContent
                value="aboutme"
                className="mt-0 min-h-0 focus-visible:outline-none"
              >
                <SectionHeading
                  eyebrow="A little introduction"
                  title={about.title}
                  description={about.description}
                />
                <div className="mb-7 grid gap-3 sm:grid-cols-2">
                  {about.info.map((item, index) => {
                    const Icon = item.icon;
                    return (
                      <motion.div
                        key={item.fieldName}
                        initial={{ opacity: 0, y: 14 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.4, delay: index * 0.045 }}
                        className="group flex min-w-0 items-center gap-3 rounded-xl border border-white/[0.07] bg-white/[0.025] p-4 transition-all duration-300 hover:border-accent/25 hover:bg-accent/[0.045]"
                      >
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-accent/15 bg-accent/[0.07] text-accent transition-transform duration-300 group-hover:scale-105">
                          <Icon size={17} />
                        </span>
                        <div className="min-w-0">
                          <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-white/35">
                            {item.fieldName}
                          </p>
                          <p className="mt-1 break-words text-sm font-medium text-white/85">
                            {item.fieldValue}
                          </p>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>

                <section className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0b100d] p-4 sm:p-6">
                  <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                      <span className="mb-2 inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-accent">
                        <span className="h-1.5 w-1.5 rounded-full bg-accent shadow-[0_0_10px_#00E187]" />
                        Open Source Journey
                      </span>
                      <h3 className="text-2xl font-bold text-white sm:text-3xl">
                        GitHub Activity
                      </h3>
                      <p className="mt-1 text-xs text-white/40">
                        A visual overview of my coding consistency and
                        contributions.
                      </p>
                    </div>
                    <a
                      href="https://github.com/Mohammad-Sami-Chowdhury"
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex w-fit items-center gap-2 rounded-lg border border-accent/25 bg-accent/[0.06] px-4 py-2 text-xs font-semibold text-accent transition-all hover:bg-accent hover:text-[#07110b]"
                    >
                      <Github size={14} /> View GitHub{" "}
                      <ExternalLink size={12} />
                    </a>
                  </div>
                  <div className="w-full min-w-0 overflow-hidden pb-1">
                    <div className="w-full min-w-0 [&_svg]:h-auto [&_svg]:max-w-full">
                      <GitHubCalendar
                        username="Mohammad-Sami-Chowdhury"
                        colorScheme="dark"
                        blockSize={calendarSize.blockSize}
                        blockMargin={calendarSize.blockMargin}
                        fontSize={calendarSize.fontSize}
                        showWeekdayLabels
                        theme={{
                          dark: [
                            "#17231D",
                            "#0E6848",
                            "#079B63",
                            "#00C77A",
                            "#00E187",
                          ],
                        }}
                      />
                    </div>
                  </div>
                  <p className="mt-3 text-left text-[10px] text-white/30">
                    Contribution activity provided by GitHub.
                  </p>
                </section>
              </TabsContent>
            </div>
          </div>
        </Tabs>
      </div>
    </motion.main>
  );
};

export default Resume;
