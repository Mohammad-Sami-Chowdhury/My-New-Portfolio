import "./globals.css";
import "glisse/styles.css";
import { JetBrains_Mono } from "next/font/google";
import { SpeedInsights } from "@vercel/speed-insights/next";
import Header from "@/components/Header";
import PageTransition from "@/components/PageTransition";
import ConditionalFooter from "@/components/ConditionalFooter";
import { ThemeProvider } from "@/components/ThemeProvider";
import AccentColorWidget from "@/components/AccentColorWidget";
import PushNotificationPrompt from "@/components/PushNotificationPrompt";
import AnalyticsTracker from "@/components/AnalyticsTracker";

const SITE_URL = "https://mohammadsami.vercel.app";
const OG_IMAGE = "/og-image.png";

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["100","200","300","400","500","600","700","800"],
  variable: "--font-jetbrainsMono",
});

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Mohammad Sami Chowdhury | MERN Stack & Full-Stack Web Developer",
    template: "%s | Mohammad Sami Chowdhury",
  },
  description:
    "Explore the portfolio of Mohammad Sami Chowdhury, a MERN Stack and full-stack web developer building responsive web applications with React, Next.js, Node.js, Express, and MongoDB.",
  applicationName: "Mohammad Sami Chowdhury Portfolio",
  authors: [{ name: "Mohammad Sami Chowdhury", url: SITE_URL }],
  creator: "Mohammad Sami Chowdhury",
  publisher: "Mohammad Sami Chowdhury",
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "Mohammad Sami Chowdhury",
    title: "Mohammad Sami Chowdhury | MERN Stack & Full-Stack Web Developer",
    description:
      "Explore projects, development experience, technical skills, and articles by Mohammad Sami Chowdhury.",
    locale: "en_US",
    images: [
      {
        url: OG_IMAGE,
        width: 1200,
        height: 630,
        alt: "Mohammad Sami Chowdhury — Web Developer",
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Mohammad Sami Chowdhury | MERN Stack Developer",
    description:
      "Portfolio, projects, skills, and articles by Mohammad Sami Chowdhury.",
    images: [
      {
        url: OG_IMAGE,
        alt: "Mohammad Sami Chowdhury — Web Developer",
      },
    ],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#person`,
      name: "Mohammad Sami Chowdhury",
      url: SITE_URL,
      jobTitle: "MERN Stack Developer",
      description:
        "MERN Stack and full-stack web developer working with React, Next.js, Node.js, Express, and MongoDB.",
      sameAs: [
        "https://github.com/Mohammad-Sami-Chowdhury",
        "https://www.linkedin.com/in/chowdhury-sami",
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: "Mohammad Sami Chowdhury",
      description:
        "Personal portfolio, software projects, and development articles.",
      publisher: { "@id": `${SITE_URL}/#person` },
      inLanguage: "en",
    },
  ],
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
                    "#00E187", "#A855F7", "#3B82F6", "#F43F5E",
                    "#F97316", "#06B6D4", "#EAB308", "#EC4899"
                  ];
                  if (allowedColors.includes(saved)) {
                    document.documentElement.style.setProperty("--accent", saved);
                    document.documentElement.style.setProperty("--accent-rgb", saved.slice(1).match(/.{2}/g).map(function (part) { return parseInt(part, 16); }).join(" "));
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
            __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
          }}
        />
        <link rel="icon" href="/favicon.ico" />
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#080D0B" />
      </head>
      <body className={jetbrainsMono.variable}>
        <ThemeProvider>
          <Header />
          <AccentColorWidget />
          <PushNotificationPrompt />
          <AnalyticsTracker />
          <PageTransition>{children}</PageTransition>
          <ConditionalFooter />
        </ThemeProvider>
      </body>
    </html>
  );
}
