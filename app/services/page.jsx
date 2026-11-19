"use client";

import {BsArrowDownRight} from "react-icons/bs"
import Link from "next/link";
import { motion } from "framer-motion";


const services = [
  { num: "01", title: "Front-end Development", description: "Our front-end development service focuses on creating responsive, user-friendly, and visually appealing web interfaces.", href: "#" },
  { num: "02", title: "Back-end Development", description: "Back-end development service focuses on building the server-side logic, databases, and APIs that power web and mobile applications.", href: "#" },
  { num: "03", title: "Full-stack Development", description: "Our full-stack development service offers end-to-end solutions, covering both front-end and back-end development.", href: "#" },
  { num: "04", title: "App Development", description: "Unlock the potential of cross-platform mobile app development with our React Native expertise. We create high-performance, visually stunning applications that run seamlessly on both iOS and Android.", href: "#" },
];

const Services = () => {
    return (
      <section className="flex min-h-[80vh] flex-col justify-center py-10 sm:py-12 xl:py-0 lg:mt-10">
        <div className="container mx-auto">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{
              opacity: 1,
              transition: { delay: 2.4, duration: 0.4, ease: "easeIn" },
            }}
            className="grid grid-cols-1 gap-10 sm:gap-12 md:grid-cols-2 md:gap-10 xl:gap-[60px]"
          >
            {services.map((service, index) => {
              return (
                <div
                  key={index}
                  className="flex-1 flex flex-col justify-center gap-6 group"
                >
                  <div className="w-full flex justify-between items-center">
                    <div className="text-4xl font-extrabold text-transparent text-outline transition-all duration-500 group-hover:text-outline-hover sm:text-5xl">
                      {service.num}
                    </div>
                    <Link
                      href={service.href}
                      className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white transition-all duration-500 group-hover:bg-accent hover:-rotate-90 sm:h-16 sm:w-16 xl:h-[70px] xl:w-[70px]"
                    >
                      <BsArrowDownRight className="text-primary text-3xl"/>
                    </Link>
                  </div>
                  <h2 className="text-3xl font-bold leading-tight text-white transition-all duration-500 group-hover:text-accent sm:text-4xl xl:text-[42px]">{service.title}</h2>
                  <p className="text-white/60">{service.description}</p>
                  <div className="border-b border-white/20 w-full"></div>
                </div>
              );
            })}
          </motion.div>
          <div className="mb-8 xl:mb-16"></div>
        </div>
      </section>
    );
}

export default Services;