import { HeroSection } from "@/components/home/HeroSection";
import { TrustIndicators } from "@/components/home/TrustIndicators";
import { PopularServicesSection } from "@/components/home/PopularServicesSection";
import { CategoriesSection } from "@/components/home/CategoriesSection";
import { HowItWorksSection } from "@/components/home/HowItWorksSection";
import { AssistantPreviewSection } from "@/components/home/AssistantPreviewSection";
import { LanguagesAndTrustSection } from "@/components/home/LanguagesAndTrustSection";
import { HomeFaqSection } from "@/components/home/HomeFaqSection";

export default function HomePage() {
  return (
    <main>
      <HeroSection />
      <TrustIndicators />
      <PopularServicesSection />
      <CategoriesSection />
      <HowItWorksSection />
      <AssistantPreviewSection />
      <LanguagesAndTrustSection />
      <HomeFaqSection />
    </main>
  );
}
