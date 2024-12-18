"use client";

import {BsArrowDownRight} from "react-icons/bs"
import Link from "next/link";
import { motion } from "framer-motion";


const services = [
  { num: "01", title: "Front-end Development", description: "Our front-end development service focuses on creating responsive, user-friendly, and visually appealing web interfaces.", href: "https://play.google.com/store/apps/details?id=com.prathameshkumbhar.bfit&hl=en_US" },
  { num: "02", title: "Back-end Development", description: "Back-end development service focuses on building the server-side logic, databases, and APIs that power web and mobile applications.", href: "https://www.figma.com/design/SsD0V1GOPwqYcO6iQHD3eL/fitverse?node-id=0-1&t=m4uuejHJOyO9sOsE-1" },
  { num: "03", title: "Full-stack Development", description: "Our full-stack development service offers end-to-end solutions, covering both front-end and back-end development.", href: "https://github.com/PrathameshKumbhar291113" },
  { num: "04", title: "App Development", description: "Unlock the potential of cross-platform mobile app development with our React Native expertise. We create high-performance, visually stunning applications that run seamlessly on both iOS and Android.", href: "https://www.canva.com/design/DAGFwGLw-YU/qtkocuKuTjzZVE-c10Hn1A/view?utm_content=DAGFwGLw-YU&utm_campaign=designshare&utm_medium=link&utm_source=editor" },
];

const Services = () => {
    return (
      <section className="min-h-[80vh] flex flex-col justify-center py-12 xl:py-0">
        <div className="container mx-auto">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{
              opacity: 1,
              transition: { delay: 2.4, duration: 0.4, ease: "easeIn" },
            }}
            className="grid grid-cols-1 md:grid-cols-2 gap-[60px]"
          >
            {services.map((service, index) => {
              return (
                <div
                  key={index}
                  className="flex-1 flex flex-col justify-center gap-6 group"
                >
                  <div className="w-full flex justify-between items-center">
                    <div className="text-5xl font-extrabold text-outline text-transparent group-hover:text-outline-hover transition-all duration-500">
                      {service.num}
                    </div>
                    <Link
                      href={service.href}
                      className="w-[70px] h-[70px] rounded-full bg-white group-hover:bg-accent transition-all duration-500 flex justify-center items-center hover:-rotate-90"
                    >
                      <BsArrowDownRight className="text-primary text-3xl"/>
                    </Link>
                  </div>
                  <h2 className="text-[42px] font-bold leading-none text-white group-hover:text-accent transition-all duration-500">{service.title}</h2>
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