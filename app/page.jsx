import HomeHero from "@/components/HomeHero";
import Stats from "@/components/Stats";
import ReviewsSection from "@/components/review/ReviewsSection";
import HomepageSections, { HomepageCTA } from "@/components/HomepageSections";

export default function Home() {
  return (
    <main className="min-h-full w-full">
      <HomeHero />
      <Stats />
      <HomepageSections />
      <ReviewsSection />
      <HomepageCTA />
    </main>
  );
}
