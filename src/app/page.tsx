import { HeroSection } from "@/components/sections/HeroSection";
import { CorePillarsSection } from "@/components/sections/CorePillarsSection";
import { EventSolutionsSection } from "@/components/sections/EventSolutionsSection";
import { InteractiveVenueShowcase } from "@/components/sections/InteractiveVenueShowcase";
import { IndustrySolutionsSection } from "@/components/sections/IndustrySolutionsSection";
import { TestimonialSection } from "@/components/sections/TestimonialSection";
import { CtaAndNewsletterSection } from "@/components/sections/CtaAndNewsletterSection";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <CorePillarsSection />
      <EventSolutionsSection />
      <InteractiveVenueShowcase />
      <IndustrySolutionsSection />
      <TestimonialSection />
      <CtaAndNewsletterSection />
    </>
  );
}
