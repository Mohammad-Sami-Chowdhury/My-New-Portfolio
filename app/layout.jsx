import "./globals.css";
import { JetBrains_Mono } from "next/font/google";
import { SpeedInsights } from "@vercel/speed-insights/next";
import Header from "@/components/Header";
import PageTransition from "@/components/PageTransition";
import StairTransition from "@/components/StairTransition";
import Footer from "../components/Footer";
import { ThemeProvider } from "@/components/ThemeProvider";
import AccentColorWidget from "@/components/AccentColorWidget";

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["100","200","300","400","500","600","700","800"],
  variable: "--font-jetbrainsMono",
});

export const metadata = {
  title: {
    default: "Home | Mohammad Sami Chowdhury",
    template: "%s | Mohammad Sami Chowdhury",
  },
  description:
    "I'm a passionate web developer dedicated to continuous learning and innovation. With a strong educational background and practical experience, I thrive in dynamic environments, always aiming to deliver exceptional solutions and drive technological advancement.",
  url: "https://mohammadsami.vercel.app",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function () {
                try {
                  var saved = localStorage.getItem("sami-theme-accent");
                  var allowedColors = [
                    "#00E187",
                    "#A855F7",
                    "#3B82F6",
                    "#F43F5E",
                    "#F97316",
                    "#06B6D4",
                    "#EAB308",
                    "#EC4899"
                  ];

                  if (allowedColors.includes(saved)) {
                    document.documentElement.style.setProperty("--accent", saved);
                    document.documentElement.style.setProperty("--accent-hover", saved);
                  }
                } catch (error) {}
              })();
            `,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Person",
              name: "Mohammad Sami Chowdhury",
              alternateName: "Sami Chowdhury",
              url: "https://mohammadsami.vercel.app",
              image: "https://www.mohammadsami.vercel.app/photo.png",
              sameAs: [
                "https://www.facebook.com/samichowdhury69",
                "https://github.com/mohammad-sami-chowdhury",
                "https://www.linkedin.com/in/chowdhury-sami",
                "https://www.instagram.com/chowdhury_sami_",
                "https://twitter.com/sami_chowdhury_",
              ],
              jobTitle: "MERN Stack Developer",
              worksFor: { "@type": "Organization", name: "Freelance" },
              description:
                "Mohammad Sami Chowdhury is one of the best web developers in Bangladesh. He specializes in the MERN stack and creates high-quality web applications.",
              nationality: "Bangladeshi",
              gender: "Male",
            }),
          }}
        />
        <SpeedInsights />
        <meta name="description" content={metadata.description} />
        <meta property="og:title" content={metadata.title.default} />
        <meta property="og:description" content={metadata.description} />
        <meta property="og:url" content={metadata.url} />
        <meta property="og:type" content="website" />
        <meta
          name="keywords"
          content="MERN-stack Developer, Mohammad Sami Chowdhury, MongoDB, Express, React, Node.js, Full-Stack Developer, App Developer"
        />
        <link rel="icon" href="/favicon.ico" />
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#0f172a" />
      </head>
      <body className={jetbrainsMono.variable}>
        <ThemeProvider>
          <Header />
          <AccentColorWidget />
          <StairTransition />
          <PageTransition>{children}</PageTransition>
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  );
}
