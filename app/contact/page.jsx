"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { GlassPanel } from "@/components/sami-glass";
import emailjs from "emailjs-com";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  FaPhoneAlt,
  FaEnvelope,
  FaMapMarkerAlt,
  FaCheckCircle,
} from "react-icons/fa";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Check,
  Clock3,
  Globe2,
  LoaderCircle,
  Send,
  Sparkles,
} from "lucide-react";

const info = [
  {
    icon: <FaEnvelope />,
    title: "Email",
    description: "contact.mohammadsami@gmail.com",
    href: "mailto:contact.mohammadsami@gmail.com",
    note: "Best way to reach me",
  },
  {
    icon: <FaPhoneAlt />,
    title: "Phone",
    description: "+880 1886 245 755",
    href: "tel:+8801886245755",
    note: "Available for project discussions",
  },
  {
    icon: <FaMapMarkerAlt />,
    title: "Location",
    description: "Mohammadpur, Dhaka-1207, Bangladesh",
    note: "Working with clients worldwide",
  },
];

const initialForm = {
  firstname: "",
  lastname: "",
  email: "",
  phone: "",
  service: "",
  message: "",
};

export default function Contact() {
  const [formData, setFormData] = useState(initialForm);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
    if (status === "error") {
      setStatus("idle");
      setError("");
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (status === "sending") return;

    setStatus("sending");
    setError("");

    try {
      await emailjs.send(
        "service_5sbo44p",
        "template_ow16ug5",
        formData,
        "-SXJsg7MDOWflwTIg"
      );
      setStatus("success");
      setFormData(initialForm);
    } catch (sendError) {
      console.error("Contact form submission failed:", sendError);
      setStatus("error");
      setError("Your message couldn't be sent right now. Please try again or email me directly.");
    }
  };

  return (
    <main className="min-h-screen overflow-x-clip bg-[#080D0B] px-3 pb-16 pt-20 text-white sm:px-6 sm:pb-20 sm:pt-28 lg:px-8">
      <div className="pointer-events-none absolute left-1/2 top-24 -z-0 h-72 w-72 -translate-x-1/2 rounded-full bg-accent/[0.08] blur-[110px]" />

      <div className="relative z-10 mx-auto max-w-7xl">
        <motion.header
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="mb-8 max-w-3xl sm:mb-12"
        >
          <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-accent/25 bg-accent/[0.07] px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-accent">
            <Sparkles size={14} />
            Get in touch
          </span>
          <h1 className="text-3xl font-bold leading-tight sm:text-5xl lg:text-6xl">
            Let&apos;s build something{" "}
            <span className="text-accent">meaningful.</span>
          </h1>
          <p className="mt-5 max-w-2xl text-sm leading-7 text-white/55 sm:text-base sm:leading-8">
            Have a project in mind, a question, or simply want to connect?
            Share a few details and I&apos;ll get back to you as soon as I can.
          </p>
        </motion.header>

        <div className="grid min-w-0 grid-cols-1 items-start gap-5 sm:gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-8">
          <motion.section
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08 }}
            className="min-w-0 rounded-2xl border border-accent/15 bg-gradient-to-br from-white/[0.055] to-white/[0.02] p-4 shadow-[0_24px_80px_rgba(0,0,0,0.18)] sm:rounded-3xl sm:p-8 lg:p-10"
          >
            <div className="mb-8">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Send a message</p>
              <h2 className="mt-2 text-2xl font-bold sm:text-3xl">Tell me about your idea</h2>
              <p className="mt-2 text-sm leading-6 text-white/45">Fields marked as required help me understand your project.</p>
            </div>

            {status === "success" ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                role="status"
                aria-live="polite"
                className="rounded-2xl border border-accent/30 bg-accent/[0.08] p-6 sm:p-8"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent/15 text-accent">
                  <CheckCircleIcon />
                </span>
                <h3 className="mt-5 text-xl font-bold">Message sent successfully!</h3>
                <p className="mt-2 text-sm leading-7 text-white/60">
                  Thank you for reaching out. I&apos;ll review your message and get back to you soon.
                </p>
                <button
                  type="button"
                  onClick={() => setStatus("idle")}
                  className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-accent transition hover:gap-3"
                >
                  Send another message <ArrowUpRight size={16} />
                </button>
              </motion.div>
            ) : (
              <GlassPanel as="form" optical={false} onSubmit={handleSubmit} className="min-w-0 space-y-5 p-4 sm:p-6">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    name="firstname"
                    type="text"
                    placeholder="First name"
                    value={formData.firstname}
                    onChange={handleChange}
                    autoComplete="given-name"
                    required
                    className="h-12 rounded-xl border-white/10 bg-black/20 placeholder:text-white/35 focus-visible:ring-accent"
                  />
                  <Input
                    name="lastname"
                    type="text"
                    placeholder="Last name"
                    value={formData.lastname}
                    onChange={handleChange}
                    autoComplete="family-name"
                    required
                    className="h-12 rounded-xl border-white/10 bg-black/20 placeholder:text-white/35 focus-visible:ring-accent"
                  />
                  <Input
                    name="email"
                    type="email"
                    placeholder="Email address"
                    value={formData.email}
                    onChange={handleChange}
                    autoComplete="email"
                    required
                    className="h-12 rounded-xl border-white/10 bg-black/20 placeholder:text-white/35 focus-visible:ring-accent"
                  />
                  <Input
                    name="phone"
                    type="tel"
                    placeholder="Phone number"
                    value={formData.phone}
                    onChange={handleChange}
                    autoComplete="tel"
                    required
                    className="h-12 rounded-xl border-white/10 bg-black/20 placeholder:text-white/35 focus-visible:ring-accent"
                  />
                </div>

                <Select
                  value={formData.service}
                  onValueChange={(value) => {
                    setFormData((current) => ({ ...current, service: value }));
                    setStatus("idle");
                    setError("");
                  }}
                  required
                >
                  <SelectTrigger className="h-12 min-w-0 rounded-xl border-white/10 bg-black/20 text-xs text-white/75 focus:ring-accent sm:text-sm">
                    <SelectValue placeholder="What service are you interested in?" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectLabel>Choose a service</SelectLabel>
                      <SelectItem value="Front-end Development">Front-end Development</SelectItem>
                      <SelectItem value="Back-end Development">Back-end Development</SelectItem>
                      <SelectItem value="Full-stack Development">Full-stack Development</SelectItem>
                      <SelectItem value="App Development">App Development</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>

                <Textarea
                  name="message"
                  placeholder="Tell me a little about your project..."
                  value={formData.message}
                  onChange={handleChange}
                  required
                  className="min-h-[170px] resize-y rounded-xl border-white/10 bg-black/20 leading-7 placeholder:text-white/35 focus-visible:ring-accent"
                />

                {status === "error" && (
                  <p role="alert" className="rounded-xl border border-red-400/25 bg-red-400/[0.07] px-4 py-3 text-sm leading-6 text-red-300">
                    {error}
                  </p>
                )}

                <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs leading-5 text-white/35">Your details are only used to respond to your message.</p>
                  <Button
                    type="submit"
                    disabled={status === "sending"}
                    className="h-12 w-full rounded-xl bg-accent px-6 font-semibold text-black transition hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                  >
                    {status === "sending" ? (
                      <><LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> Sending...</>
                    ) : (
                      <><Send className="mr-2 h-4 w-4" /> Send Message</>
                    )}
                  </Button>
                </div>
              </GlassPanel>
            )}
          </motion.section>

          <motion.aside
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.16 }}
            className="space-y-5"
          >
            <div className="min-w-0 rounded-2xl border border-white/[0.09] bg-white/[0.025] p-4 sm:rounded-3xl sm:p-8">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Contact details</p>
              <h2 className="mt-2 text-2xl font-bold">Let&apos;s connect</h2>
              <p className="mt-3 text-sm leading-7 text-white/50">Choose whichever way is most convenient. I&apos;d be happy to hear from you.</p>

              <div className="mt-7 space-y-3">
                {info.map((item) => {
                  const Card = (
                    <div className="flex min-w-0 items-center gap-3 rounded-2xl border border-white/[0.07] bg-black/20 p-3 transition duration-300 hover:border-accent/30 hover:bg-accent/[0.035] sm:gap-4 sm:p-4">
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-accent/20 bg-accent/[0.08] text-lg text-accent">
                        {item.icon}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold text-white">{item.title}</span>
                        <span className="mt-1 block break-words text-sm leading-6 text-white/55">{item.description}</span>
                        <span className="mt-1 block text-xs text-white/30">{item.note}</span>
                      </span>
                      {item.href && <ArrowUpRight size={16} className="shrink-0 text-white/35" />}
                    </div>
                  );

                  return item.href ? (
                    <a key={item.title} href={item.href} className="block rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-accent">
                      {Card}
                    </a>
                  ) : <div key={item.title}>{Card}</div>;
                })}
              </div>
            </div>

            <div className="min-w-0 rounded-2xl border border-accent/20 bg-gradient-to-br from-accent/[0.10] via-accent/[0.035] to-transparent p-5 sm:rounded-3xl sm:p-8">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-accent/20 bg-accent/10 text-accent">
                <Clock3 size={20} />
              </span>
              <h3 className="mt-4 text-lg font-bold">Have a project in mind?</h3>
              <p className="mt-2 text-sm leading-7 text-white/55">Share your goals, timeline, and what you&apos;re looking to build. We can take it from there.</p>
              <div className="mt-5 flex items-center gap-2 text-xs text-accent">
                <Globe2 size={14} /> Open to remote collaboration
              </div>
            </div>
          </motion.aside>
        </div>
      </div>
    </main>
  );
}

function CheckCircleIcon() {
  return <FaCheckCircle className="text-2xl" />;
}
