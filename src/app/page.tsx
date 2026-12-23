import { HeroSection } from "@/components/sections/HeroSection";
import { CorePillarsSection } from "@/components/sections/CorePillarsSection";
import { CompanyIntroSection } from "@/components/sections/CompanyIntroSection";
import { EventSolutionsSection } from "@/components/sections/EventSolutionsSection";
import { InteractiveVenueShowcase } from "@/components/sections/InteractiveVenueShowcase";
import { IndustrySolutionsSection } from "@/components/sections/IndustrySolutionsSection";
import { HowItWorksSection } from "@/components/sections/HowItWorksSection";
import { TestimonialSection } from "@/components/sections/TestimonialSection";
import { CtaAndNewsletterSection } from "@/components/sections/CtaAndNewsletterSection";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <CorePillarsSection />
      <CompanyIntroSection />
      <EventSolutionsSection />
      <InteractiveVenueShowcase />
      <IndustrySolutionsSection />
      <HowItWorksSection />
      <TestimonialSection />
      <CtaAndNewsletterSection />
    </>
  );
}
