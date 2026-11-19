"use client";

import React, { useState } from "react";
import {
  FaPhoneAlt,
  FaEnvelope,
  FaMapMarkerAlt,
  FaGithub,
  FaLinkedin,
  FaGlobe,
  FaDownload,
  FaUser,
  FaCode,
  FaBriefcase,
} from "react-icons/fa";
import Image from "next/image";

const InfoCard = () => {
  const [activeTab, setActiveTab] = useState("contact");

  const contactInfo = [
    {
      icon: <FaPhoneAlt />,
      title: "Phone",
      description: "+880 1886 245 755",
      action: "tel:+8801886245755",
    },
    {
      icon: <FaEnvelope />,
      title: "Email",
      description: "contact.mohammadsami@gmail.com",
      action: "mailto:contact.mohammadsami@gmail.com",
    },
    {
      icon: <FaMapMarkerAlt />,
      title: "Address",
      description: "Mohammadpur, Dhaka-1207, Bangladesh",
      action: "https://maps.google.com/?q=Mohammadpur,Dhaka",
    },
  ];

  const socialLinks = [
    {
      icon: <FaGithub />,
      title: "GitHub",
      description: "github.com/Mohammad-Sami-Chowdhury",
      action: "https://github.com/Mohammad-Sami-Chowdhury",
    },
    {
      icon: <FaLinkedin />,
      title: "LinkedIn",
      description: "www.linkedin.com/in/chowdhury-sami",
      action: "https://www.linkedin.com/in/chowdhury-sami",
    },
    {
      icon: <FaGlobe />,
      title: "Portfolio",
      description: "mohammadsami.vercel.app",
      action: "https://mohammadsami.vercel.app",
    },
  ];

  const services = [
    "Front-end Development",
    "Back-end Development",
    "Full-stack Development",
    "App Development",
  ];

  const handleContactClick = (action) => {
    window.open(action, "_blank");
  };

  const saveContact = () => {
    const vCard = `BEGIN:VCARD
VERSION:3.0
FN:Mohammad Sami
ORG:MERN Stack Developer
TEL:+8801886245755
EMAIL:contact.mohammadsami@gmail.com
ADR:;;Mohammadpur;Dhaka;;1207;Bangladesh
URL:https://mohammadsami.vercel.app
PHOTO;VALUE=URI:https://res.cloudinary.com/dspjhuxeu/image/upload/v1759501971/406c9c77-3110-4641-8cb3-0d1d6ae2f265_1_ot2iyl.jpg
END:VCARD`;
    const blob = new Blob([vCard], { type: "text/vcard" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "mohammad-sami-contact.vcf";
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-gradient-to-br from-[#0f0f0f] via-[#121212] to-black px-3 py-6 sm:p-4">
      <div className="mx-auto w-full max-w-md overflow-hidden rounded-2xl border border-gray-700/50 bg-gray-800/50 shadow-2xl backdrop-blur-lg">
        {/* Profile Header */}
        <div className="relative bg-gradient-to-r from-[#00ff995d] to-[#00cc7a36] p-5 text-center sm:p-6">
          <Image
            className="w-24 h-24 mx-auto rounded-full flex items-center justify-center mb-4 border-4 border-white/30 object-cover"
            src="https://res.cloudinary.com/dspjhuxeu/image/upload/v1759501971/406c9c77-3110-4641-8cb3-0d1d6ae2f265_1_ot2iyl.jpg"
            alt="Profile image"
            width={96}
            height={96}
          />
          <h1 className="text-2xl font-bold text-white mb-1">Mohammad Sami</h1>
          <p className="text-[#e0ffe0] text-sm">MERN Stack Developer</p>

          {/* Save Contact Button */}
          <button
            onClick={saveContact}
            className="mt-4 bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-lg flex items-center gap-2 mx-auto transition-all duration-300"
          >
            <FaDownload className="text-sm" />
            Save Contact
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex bg-gray-800/70">
          {[
            { key: "contact", icon: <FaPhoneAlt />, label: "Contact" },
            { key: "social", icon: <FaGlobe />, label: "Social" },
            { key: "services", icon: <FaCode />, label: "Services" },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex-1 p-3 flex flex-col items-center gap-1 transition-all duration-300 ${activeTab === tab.key
                  ? "bg-[#00FF99]/20 text-[#00FF99] border-b-2 border-[#00FF99]"
                  : "text-gray-400 hover:text-white hover:bg-gray-700/50"
                }`}
            >
              <div className="text-lg">{tab.icon}</div>
              <span className="text-xs">{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Content Area */}
        <div className="p-4 sm:p-6">
          {activeTab === "contact" && (
            <div className="space-y-4">
              <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                <FaBriefcase className="text-[#00FF99]" />
                Get In Touch
              </h3>
              {contactInfo.map((item, index) => (
                <div
                  key={index}
                  onClick={() => handleContactClick(item.action)}
                  className="flex min-w-0 items-center gap-3 p-3 bg-gray-700/30 hover:bg-gray-700/50 rounded-xl cursor-pointer transition-all duration-300 hover:transform hover:scale-105"
                >
                  <div className="w-12 h-12 bg-[#00FF99]/20 text-[#00FF99] rounded-xl flex items-center justify-center">
                    <div className="text-lg">{item.icon}</div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-gray-400 text-sm">{item.title}</p>
                    <p className="break-all text-sm font-medium text-white">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === "social" && (
            <div className="space-y-4">
              <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                <FaGlobe className="text-[#00FF99]" />
                Connect With Me
              </h3>
              {socialLinks.map((item, index) => (
                <div
                  key={index}
                  onClick={() => handleContactClick(item.action)}
                  className="flex items-center gap-4 p-3 bg-gray-700/30 hover:bg-gray-700/50 rounded-xl cursor-pointer transition-all duration-300 hover:transform hover:scale-105"
                >
                  <div className="w-12 h-12 bg-[#00FF99]/20 text-[#00FF99] rounded-xl flex items-center justify-center">
                    <div className="text-lg">{item.icon}</div>
                  </div>
                  <div className="flex-1">
                    <p className="text-gray-400 text-sm">{item.title}</p>
                    <p className="break-all text-sm font-medium text-white">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === "services" && (
            <div className="space-y-4">
              <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                <FaCode className="text-[#00FF99]" />
                My Services
              </h3>
              <div className="grid grid-cols-1 gap-3">
                {services.map((service, index) => (
                  <div
                    key={index}
                    className="p-4 bg-gradient-to-r from-gray-700/20 to-gray-600/20 rounded-xl border border-gray-600/30 hover:border-[#00FF99]/50 transition-all duration-300"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 bg-[#00FF99] rounded-full"></div>
                      <p className="text-white font-medium text-sm">
                        {service}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Call to Action */}
              <div className="mt-6 p-4 bg-gradient-to-r from-[#00FF99]/20 to-[#00cc7a]/20 rounded-xl border border-[#00FF99]/30">
                <p className="text-center text-gray-300 text-sm mb-3">
                  Ready to start your project?
                </p>
                <button
                  onClick={() =>
                    handleContactClick(
                      "mailto:contact.mohammadsami@gmail.com?subject=Project Inquiry"
                    )
                  }
                  className="w-full bg-gradient-to-r from-[#00FF99] to-[#00cc7a] hover:from-[#00cc7a] hover:to-[#00b36b] text-black py-3 rounded-lg font-semibold transition-all duration-300 transform hover:scale-105"
                >
                  Let's Work Together
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-gray-800/50 text-center border-t border-gray-700/50">
          <p className="text-gray-400 text-xs">
            © 2025 Mohammad Sami - Full Stack Developer
          </p>
        </div>
      </div>
    </div>
  );
};

export default InfoCard;
