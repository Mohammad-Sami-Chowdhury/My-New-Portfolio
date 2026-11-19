"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { useRouter } from "next/navigation";

const info = [
  { icon: <FaPhoneAlt />, title: "Phone", description: "+880 1886 245 755" },
  {
    icon: <FaEnvelope />,
    title: "Email",
    description: "contact.mohammadsami@gmail.com",
  },
  {
    icon: <FaMapMarkerAlt />,
    title: "Address",
    description: "Mohammadpur, Dhaka-1207, Bangladesh",
  },
];

const Contact = () => {
  const [formData, setFormData] = useState({
    firstname: "",
    lastname: "",
    email: "",
    phone: "",
    service: "",
    message: "",
  });
  const [submitted, setSubmitted] = useState(false);

  const router = useRouter();

  useEffect(() => {
    if (submitted) {
      const timer = setTimeout(() => {
        router.push("/");
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [submitted, router]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    emailjs
      .send(
        "service_5sbo44p",
        "template_ow16ug5",
        formData,
        "-SXJsg7MDOWflwTIg"
      )
      .then(() => {
        setSubmitted(true);
        setFormData({
          firstname: "",
          lastname: "",
          email: "",
          phone: "",
          service: "",
          message: "",
        });
      })
      .catch(() => {
        alert("Failed to send the message. Please try again.");
      });
  };

  if (submitted) {
    return (
      <motion.section
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, transition: { duration: 0.5 } }}
        className="py-6"
      >
        <div className="container mx-auto flex flex-col items-center">
          <div className="mb-6 flex w-full max-w-lg items-center gap-4 rounded-xl border border-accent bg-white/10 p-4 sm:p-6">
            <div className="text-accent text-3xl">
              <FaCheckCircle />
            </div>
            <p className="text-center text-accent">
              Thanks for contacting me! I will get back to you soon.
            </p>
          </div>

          <div className="flex flex-col xl:flex-col gap-6 mt-5">
            {info.map((item, index) => (
              <div key={index} className="flex items-center gap-4">
                <div className="w-12 h-12 xl:w-16 xl:h-16 bg-[#27272c] text-accent rounded-xl flex items-center justify-center">
                  <div className="text-xl xl:text-2xl">{item.icon}</div>
                </div>
                <div className="flex flex-col">
                  <p className="text-white/60 text-sm xl:text-xl">
                    {item.title}
                  </p>
                  <p className="break-all text-sm text-white sm:text-base xl:text-lg">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </motion.section>
    );
  }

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
        <div className="flex flex-col gap-6 lg:gap-8 xl:flex-row xl:gap-[30px]">
          {/* Form */}
          <div className="w-full min-w-0 xl:w-[54%]">
            <form
              onSubmit={handleSubmit}
              className="flex flex-col gap-5 rounded-xl bg-[#27272c] p-4 sm:gap-6 sm:p-6 lg:p-8 xl:p-10"
            >
              <h3 className="text-2xl leading-tight text-accent sm:text-3xl xl:text-4xl">
                Let&apos;s Work Together
              </h3>
              <p className="text-sm leading-6 text-white/60 sm:text-base">
                Please complete the form below to get in touch with me.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input
                  name="firstname"
                  type="text"
                  placeholder="Firstname"
                  value={formData.firstname}
                  onChange={handleChange}
                  required
                />
                <Input
                  name="lastname"
                  type="text"
                  placeholder="Lastname"
                  value={formData.lastname}
                  onChange={handleChange}
                  required
                />
                <Input
                  name="email"
                  type="email"
                  placeholder="Email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
                <Input
                  name="phone"
                  type="tel"
                  placeholder="Phone Number"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                />
              </div>

              {/* Select */}
              <Select
                name="service"
                value={formData.service}
                onChange={handleChange}
                onValueChange={(value) =>
                  setFormData({ ...formData, service: value })
                }
                required
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select a service" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectLabel>Select a service</SelectLabel>
                    <SelectItem value="Front-end Development">
                      Front-end Development
                    </SelectItem>
                    <SelectItem value="Back-end Development">
                      Back-end Development
                    </SelectItem>
                    <SelectItem value="Full-stack Development">
                      Full-stack Development
                    </SelectItem>
                    <SelectItem value="App Development">
                      App Development
                    </SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>

              <Textarea
                name="message"
                className="h-[200px]"
                placeholder="Type your message here."
                value={formData.message}
                onChange={handleChange}
                required
              />

              <div className="flex justify-center">
                <Button
                  type="submit"
                  size="md"
                  className="w-full md:w-1/2 h-12"
                >
                  Send Message
                </Button>
              </div>
            </form>
          </div>

          {/* Contact Info */}
          <div className="mb-4 flex w-full flex-1 items-center justify-center xl:mb-0 xl:justify-end">
            <ul className="flex w-full flex-col gap-6 sm:gap-8 lg:max-w-xl">
              {info.map((item, index) => (
                <li key={index} className="flex min-w-0 items-center gap-3 sm:gap-5">
                  <div className="w-[52px] h-[52px] xl:w-[72px] xl:h-[72px] bg-[#27272c] text-accent rounded-xl flex items-center justify-center">
                    <div className="text-[28px]">{item.icon}</div>
                  </div>
                  <div className="flex-1">
                    <p className="text-white/60 text-sm xl:text-xl">
                      {item.title}
                    </p>
                    <p className="break-all text-sm text-white sm:text-base xl:text-lg">
                      {item.description}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </motion.section>
  );
};

export default Contact;
