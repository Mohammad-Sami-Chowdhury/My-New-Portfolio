import HomeHero from "@/components/HomeHero";
import HomeScrollAnimations from "@/components/HomeScrollAnimations";
import Stats from "@/components/Stats";
import ReviewsSection from "@/components/review/ReviewsSection";
import HomepageSections, { HomepageCTA } from "@/components/HomepageSections";

export default function Home() {
  return (
    <main className="home-gsap-root min-h-full w-full">
      <HomeScrollAnimations />
      <HomeHero />
      <Stats />
      <HomepageSections />
      <ReviewsSection />
      <HomepageCTA />
    </main>
  );
}
