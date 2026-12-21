"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Braces, Code2, Database, Layers3, Workflow } from "lucide-react";
import { SiJavascript, SiReact, SiNextdotjs, SiTailwindcss, SiNodedotjs, SiExpress, SiMongodb, SiGit, SiGithub, SiCloudinary, SiPostman, SiTypescript, SiFramer, SiVercel, SiRender } from "react-icons/si";

const services = [
  { title: "Frontend development", description: "Interfaces that feel clear and considered, work across screen sizes, and make the important things easy to use.", tools: "React · Next.js · Tailwind CSS" },
  { title: "Backend development", description: "Application logic, authentication and APIs designed to connect the experience on screen with the systems behind it.", tools: "Node.js · Express.js · REST APIs" },
  { title: "Data & integrations", description: "Practical data models and third-party integrations that help an application work as one dependable product.", tools: "MongoDB · Mongoose · Cloudinary" },
];

const technologies = [
  { name: "JavaScript", group: "Language", icon: SiJavascript },
  { name: "TypeScript", group: "Language", icon: SiTypescript },
  { name: "React", group: "Frontend", icon: SiReact },
  { name: "Next.js", group: "Frontend", icon: SiNextdotjs },
  { name: "Tailwind CSS", group: "Styling", icon: SiTailwindcss },
  { name: "Framer Motion", group: "Animation", icon: SiFramer },
  { name: "Node.js", group: "Backend", icon: SiNodedotjs },
  { name: "Express.js", group: "Backend", icon: SiExpress },
  { name: "MongoDB", group: "Database", icon: SiMongodb },
  { name: "Mongoose", group: "Database", icon: Database },
  { name: "Git", group: "Workflow", icon: SiGit },
  { name: "GitHub", group: "Workflow", icon: SiGithub },
  { name: "Cloudinary", group: "Media", icon: SiCloudinary },
  { name: "Postman", group: "API testing", icon: SiPostman },
  { name: "Vercel", group: "Deployment", icon: SiVercel },
  { name: "Render", group: "Deployment", icon: SiRender },
];

const technologyColors = {
  JavaScript: "text-[#F7DF1E]",
  TypeScript: "text-[#3178C6]",
  React: "text-[#61DAFB]",
  "Next.js": "text-white",
  "Tailwind CSS": "text-[#06B6D4]",
  "Framer Motion": "text-[#BB4B96]",
  "Node.js": "text-[#5FA04E]",
  "Express.js": "text-white",
  MongoDB: "text-[#47A248]",
  Mongoose: "text-[#880000]",
  Git: "text-[#F05032]",
  GitHub: "text-white",
  Cloudinary: "text-[#3448C5]",
  Postman: "text-[#FF6C37]",
  Vercel: "text-white",
  Render: "text-[#46E3B7]",
};

const principles = [
  { number: "01", title: "Understand before building", description: "Start with the problem, the people using the product, and the outcome that actually matters.", icon: Workflow },
  { number: "02", title: "Think beyond the interface", description: "Consider the complete system: user experience, application logic, data, and how each part fits together.", icon: Layers3 },
  { number: "03", title: "Keep making it better", description: "Prefer readable code, useful feedback, and steady refinement over unnecessary complexity.", icon: Code2 },
];

function KineticSectionTitle({ title, reduceMotion }) {
  const words = title.split(" ");

  return (
    <h2
      aria-label={title}
      className="flex flex-wrap gap-x-[.24em] text-3xl font-semibold leading-tight tracking-[-0.04em] text-white sm:text-4xl lg:text-[2.8rem]"
    >
      {words.map((word, wordIndex) => (
        <span
          key={`${word}-${wordIndex}`}
          className="inline-flex flex-nowrap"
        >
          {Array.from(word).map((character, index) => (
            <motion.span
              key={`${wordIndex}-${index}`}
              aria-hidden="true"
              initial={false}
              whileInView={
                reduceMotion
                  ? {}
                  : {
                      y: ["35%", "0%"],
                      opacity: [0.4, 1],
                    }
              }
              viewport={{ once: true, amount: 0.1 }}
              transition={{
                duration: reduceMotion ? 0 : 0.5,
                delay: reduceMotion
                  ? 0
                  : wordIndex * 0.055 + index * 0.012,
                ease: [0.2, 0.8, 0.2, 1],
              }}
              className="inline-block"
            >
              {character}
            </motion.span>
          ))}
        </span>
      ))}
    </h2>
  );
}

function SectionIntro({ index, eyebrow, title, description, href, linkLabel }) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div initial={reduceMotion ? false : { opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true, amount: 0.25 }} transition={{ duration: reduceMotion ? 0 : .7 }} className="mb-10 flex flex-col gap-5 border-b border-white/[0.08] pb-6 sm:mb-12 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        <p className="mb-3 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.22em] text-accent">
          <span className="font-mono text-white/25">{index}</span><span data-gsap-line className="h-px w-7 origin-left bg-accent/60" />{eyebrow}
        </p>
        <KineticSectionTitle title={title} reduceMotion={reduceMotion} />
        {description && <p className="mt-4 max-w-xl text-sm leading-7 text-white/45 sm:text-base">{description}</p>}
      </div>
      {href && <Link href={href} className="inline-flex w-fit shrink-0 items-center gap-2 text-sm font-semibold text-white/65 transition hover:text-accent">{linkLabel}<ArrowUpRight size={16} /></Link>}
    </motion.div>
  );
}

function ProjectFeature({ project, index }) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.article initial={reduceMotion ? false : { y: 26 }} whileInView={{ y: 0 }} viewport={{ once: true, amount: 0.18 }} transition={{ duration: reduceMotion ? 0 : 1.05, ease: [0.76, 0, 0.24, 1] }} data-gsap-project-card className={"group grid overflow-hidden border border-white/[0.09] bg-[#191919] lg:min-h-[480px] lg:w-[min(78vw,920px)] lg:shrink-0 " + (index === 0 ? "md:grid-cols-[1.2fr_0.8fr]" : "md:grid-cols-[0.9fr_1.1fr]")}>
      <Link href={"/projects/" + project.slug} className={"relative block min-h-[230px] overflow-hidden bg-white/[0.035] " + (index !== 0 ? "md:order-2" : "")} aria-label={"View " + project.title}>
        {project.coverImage?.url ? <Image src={project.coverImage.url} alt={project.coverImage.alt || project.title} fill sizes="(max-width: 768px) 100vw, 60vw" className="object-cover transition-transform duration-[1100ms] ease-[cubic-bezier(.2,.8,.2,1)] group-hover:scale-[1.09] group-hover:rotate-[.6deg]" /> : <div className="flex h-full min-h-[230px] items-center justify-center text-white/20"><Code2 size={42} strokeWidth={1} /></div>}
        <span className="absolute bottom-4 left-4 bg-[#101010]/80 px-3 py-1.5 text-[10px] uppercase tracking-[0.16em] text-white/70 backdrop-blur">{project.category || "Selected work"}</span>
      </Link>
      <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-10">
        <div className="mb-5 flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.18em] text-white/30"><span>Selected project</span><span>0{index + 1}</span></div>
        <Link href={"/projects/" + project.slug} className="w-fit"><h3 className="text-2xl font-semibold tracking-tight text-white transition-colors group-hover:text-accent sm:text-3xl">{project.title}</h3></Link>
        <p className="mt-4 line-clamp-3 text-sm leading-7 text-white/50">{project.excerpt || "Explore the project, its approach, and the technologies behind it."}</p>
        <div className="mt-6 flex flex-wrap gap-2">{(project.techStack || []).slice(0, 4).map((tech) => <span key={tech} className="border border-white/10 px-2.5 py-1 text-[10px] text-white/55">{tech}</span>)}</div>
        <Link href={"/projects/" + project.slug} className="mt-7 inline-flex w-fit items-center gap-2 text-sm font-semibold text-accent">View project <ArrowUpRight size={16} /></Link>
      </div>
    </motion.article>
  );
}

function ArticleRow({ post, index }) {
  const category = (Array.isArray(post.category) ? post.category : [post.category]).filter(Boolean).join(", ");
  const reduceMotion = useReducedMotion();
  return (
    <motion.article initial={reduceMotion ? false : { opacity: 0, x: 34, filter: "blur(8px)" }} whileInView={{ opacity: 1, x: 0, filter: "blur(0px)" }} viewport={{ once: true, amount: 0.25 }} transition={{ duration: reduceMotion ? 0 : .9, ease: [0.16, 1, 0.3, 1] }} className="group grid gap-4 border-b border-white/[0.08] py-6 sm:grid-cols-[110px_1fr_auto] sm:items-center sm:gap-7">
      <Link href={"/blog/" + post.slug} className="relative block aspect-[16/10] overflow-hidden bg-white/[0.04] sm:aspect-square">
        {post.coverImage?.url ? <Image src={post.coverImage.url} alt={post.coverImage.alt || post.title} fill sizes="(max-width: 640px) 100vw, 110px" className="object-cover transition-transform duration-700 ease-[cubic-bezier(.2,.8,.2,1)] group-hover:scale-110 group-hover:-rotate-2" /> : <div className="flex h-full items-center justify-center text-white/20"><Braces size={24} /></div>}
      </Link>
      <div className="min-w-0">
        <div className="mb-2 flex flex-wrap items-center gap-3 text-[10px] uppercase tracking-[0.16em] text-white/35"><span className="text-accent">{category || "Article"}</span>{post.readingTime ? <span>{post.readingTime} min read</span> : null}</div>
        <Link href={"/blog/" + post.slug}><h3 className="text-lg font-semibold leading-snug text-white transition-colors group-hover:text-accent sm:text-xl">{post.title}</h3></Link>
        <p className="mt-2 line-clamp-2 text-sm leading-6 text-white/40">{post.excerpt}</p>
      </div>
      <span className="hidden font-mono text-xs text-white/20 sm:block">0{index + 1}</span>
    </motion.article>
  );
}

export default function HomepageSections() {
  const reduceMotion = useReducedMotion();
  const [projects, setProjects] = useState([]);
  const [posts, setPosts] = useState([]);
  const [projectsLoading, setProjectsLoading] = useState(true);
  const [postsLoading, setPostsLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/projects?homepage=true", { cache: "no-store", signal: controller.signal })
      .then(async (response) => { const data = await response.json(); if (!response.ok) throw new Error(data.message || "Unable to load projects"); return data; })
      .then((data) => setProjects((data.projects || []).slice(0, 3)))
      .catch((error) => { if (error.name !== "AbortError") console.error("Homepage projects:", error); })
      .finally(() => { if (!controller.signal.aborted) setProjectsLoading(false); });
    fetch("/api/blog?homepage=true", { cache: "no-store", signal: controller.signal })
      .then(async (response) => { const data = await response.json(); if (!response.ok) throw new Error(data.message || "Unable to load articles"); return data; })
      .then((data) => setPosts((data.featuredPosts || []).slice(0, 3)))
      .catch((error) => { if (error.name !== "AbortError") console.error("Homepage articles:", error); })
      .finally(() => { if (!controller.signal.aborted) setPostsLoading(false); });
    return () => controller.abort();
  }, []);

  return (
    <>
      <section className="container mx-auto w-full py-20 sm:py-28">
        <SectionIntro index="01" eyebrow="What I can help build" title="From the first interface to the system behind it." description="I work across the parts of a web product that need to come together to make the experience feel complete." href="/services" linkLabel="Explore services" />
        <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]" data-gsap-scrub>
          {services.map((service, index) => <motion.article key={service.title} initial={reduceMotion ? false : { x: -34 }} whileInView={{ x: 0 }} viewport={{ once: true, amount: 0.25 }} transition={{ duration: reduceMotion ? 0 : .95, delay: reduceMotion ? 0 : index * .14, ease: [0.76, 0, 0.24, 1] }} className="grid gap-4 py-7 sm:grid-cols-[70px_1fr_1fr] sm:items-start sm:gap-7 sm:py-9"><span className="font-mono text-xs text-accent/70">0{index + 1}</span><h3 className="text-xl font-semibold tracking-tight text-white sm:text-2xl">{service.title}</h3><div><p className="text-sm leading-7 text-white/50">{service.description}</p><p className="mt-4 text-[10px] font-medium uppercase tracking-[0.13em] text-white/30">{service.tools}</p></div></motion.article>)}
        </div>
      </section>

      <section className="border-y border-white/[0.07] bg-[#101010] py-20 sm:py-28">
        <div className="container mx-auto">
          <SectionIntro index="02" eyebrow="Tools & technologies" title="A toolkit I keep growing." description="The technologies I use most often, grouped by the role they play in a project." />
          <div className="review-marquee group -mx-4 space-y-5 overflow-hidden py-2 md:hidden" aria-label="Technologies and tools">
            {[technologies.slice(0, 8), technologies.slice(8)].map((row, rowIndex) => (
              <div key={rowIndex} className={"review-marquee-track flex items-center gap-8 " + (rowIndex === 0 ? "review-marquee-left" : "review-marquee-right")}>
                {[0, 1].map((copy) => (
                  <div key={copy} aria-hidden={copy === 1 ? "true" : undefined} className="flex shrink-0 items-center gap-8 pr-8">
                    {row.map((technology) => {
                      const Icon = technology.icon;
                      return (
                        <div key={technology.name} className="flex min-w-[112px] items-center gap-3">
                          <Icon aria-hidden="true" className={"h-6 w-6 shrink-0 " + technologyColors[technology.name]} />
                          <span className="whitespace-nowrap text-sm font-medium tracking-[-0.01em] text-white/75">{technology.name}</span>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            ))}
          </div>
          <div className="hidden grid-cols-2 gap-x-5 sm:grid-cols-3 md:grid lg:grid-cols-4" data-gsap-scrub>
            {technologies.map((technology, index) => { const Icon = technology.icon; return <motion.div key={technology.name} initial={reduceMotion ? false : { opacity: 0, scale: .72, rotateX: -55, y: 18 }} whileInView={{ opacity: 1, scale: 1, rotateX: 0, y: 0 }} viewport={{ once: true, amount: 0.35 }} transition={{ duration: reduceMotion ? 0 : .72, delay: reduceMotion ? 0 : (index % 4) * .075, type: "spring", stiffness: 115, damping: 16 }} whileHover={reduceMotion ? undefined : { x: 7, scale: 1.025, transition: { type: "spring", stiffness: 320, damping: 18 } }} className="flex min-w-0 items-center gap-3 border-b border-white/[0.07] py-5 [transform-style:preserve-3d] lg:justify-center lg:gap-4"><Icon aria-hidden="true" className={"h-5 w-5 shrink-0 " + technologyColors[technology.name]} /><div className="min-w-0"><p className="truncate text-sm font-semibold text-white/85">{technology.name}</p><p className="mt-1 text-[10px] text-white/30">{technology.group}</p></div></motion.div>; })}
          </div>
        </div>
      </section>

      <section id="work" data-gsap-horizontal-section className="container mx-auto w-full py-20 sm:py-28">
        <SectionIntro index="03" eyebrow="Selected work" title="A closer look at what I've made." description="A few projects from the portfolio. Each one has its own set of decisions, challenges and lessons." href="/projects" linkLabel="All projects" />
        {projectsLoading ? <div className="space-y-5">{[0, 1].map((item) => <div key={item} className="h-[300px] animate-pulse border border-white/[0.07] bg-white/[0.025]" />)}</div> : projects.length ? <div className="overflow-hidden" data-gsap-horizontal-viewport><div className="space-y-5 lg:flex lg:w-max lg:gap-6 lg:space-y-0" data-gsap-horizontal-track>{projects.map((project, index) => <ProjectFeature key={project._id || project.slug} project={project} index={index} />)}</div></div> : <p className="border-y border-white/[0.08] py-10 text-sm text-white/40">Selected projects will appear here soon.</p>}
      </section>

      <section className="border-y border-white/[0.07] bg-[#101010] py-20 sm:py-28">
        <div className="container mx-auto">
          <SectionIntro index="04" eyebrow="How I approach the work" title="Good work starts with good decisions." description="Tools matter, but the way a problem is understood and approached matters just as much." />
          <div className="grid gap-8 md:grid-cols-3 md:gap-7" data-gsap-scrub>
            {principles.map((item, index) => { const Icon = item.icon; return <motion.article key={item.number} initial={reduceMotion ? false : { opacity: 0, y: 30, rotateX: -12, transformPerspective: 900 }} whileInView={{ opacity: 1, y: 0, rotateX: 0 }} viewport={{ once: true, amount: 0.3 }} transition={{ duration: reduceMotion ? 0 : .85, delay: reduceMotion ? 0 : index * .13, ease: [0.16, 1, 0.3, 1] }} whileHover={reduceMotion ? undefined : { y: -7, transition: { type: "spring", stiffness: 260, damping: 20 } }} className="border-t border-accent/35 pt-5"><div className="mb-8 flex items-center justify-between"><span className="font-mono text-xs text-accent">{item.number}</span><motion.span aria-hidden="true" animate={reduceMotion ? undefined : { rotate: [0, -9, 9, 0], scale: [1, 1.12, 1] }} transition={{ duration: 5.5, delay: index * .45, repeat: Infinity, repeatDelay: 2, ease: "easeInOut" }}><Icon size={19} className="text-white/35" strokeWidth={1.5} /></motion.span></div><h3 className="max-w-xs text-xl font-semibold leading-snug text-white">{item.title}</h3><p className="mt-3 max-w-sm text-sm leading-7 text-white/45">{item.description}</p></motion.article>; })}
          </div>
        </div>
      </section>

      <section className="container mx-auto w-full py-20 sm:py-28">
        <SectionIntro index="05" eyebrow="Writing & notes" title="Ideas worth exploring." description="Notes on web technology, development, and things I'm learning along the way." href="/blog" linkLabel="All articles" />
        {postsLoading ? <div className="space-y-4">{[0, 1, 2].map((item) => <div key={item} className="h-24 animate-pulse border-b border-white/[0.07] bg-white/[0.02]" />)}</div> : posts.length ? <div data-gsap-scrub>{posts.map((post, index) => <ArticleRow key={post._id || post.slug} post={post} index={index} />)}</div> : <p className="border-y border-white/[0.08] py-10 text-sm text-white/40">New articles will appear here when they are published.</p>}
      </section>
    </>
  );
}

export function HomepageCTA() {
  const reduceMotion = useReducedMotion();
  return (
    <section className="container mx-auto w-full pb-20 sm:pb-28">
      <motion.div initial={reduceMotion ? false : { opacity: 0, x: 28 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, amount: .35 }} transition={{ duration: reduceMotion ? 0 : 1.1, ease: [0.76, 0, 0.24, 1] }} className="relative grid gap-8 overflow-hidden border-y border-accent/30 py-10 sm:grid-cols-[1fr_auto] sm:items-center sm:py-14">
        <div className="max-w-2xl">
          <p className="mb-4 text-[10px] font-semibold uppercase tracking-[0.22em] text-accent">Have something in mind?</p>
          <h2 className="text-3xl font-semibold leading-tight tracking-[-0.04em] text-white sm:text-4xl">Good ideas deserve thoughtful execution.</h2>
          <p className="mt-4 text-sm leading-7 text-white/45">I'm always interested in meaningful projects and conversations about web technology.</p>
        </div>
        <Link href="/contact" className="inline-flex min-h-12 w-fit items-center gap-2 rounded-full bg-accent px-6 text-sm font-semibold text-[#101010] transition hover:-translate-y-0.5 hover:bg-[var(--accent-hover)] motion-reduce:transform-none motion-reduce:transition-none">Start a conversation <ArrowRight size={16} /></Link>
      </motion.div>
    </section>
  );
}
