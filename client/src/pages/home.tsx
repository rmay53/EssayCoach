import Navigation from "@/components/navigation";
import HeroSection from "@/components/hero-section";
import ProfessionalBackground from "@/components/professional-background";
import EssayPackage from "@/components/essay-package";
import SchedulingSection from "@/components/scheduling-section";
import ContactSection from "@/components/contact-section";
import Footer from "@/components/footer";

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      <Navigation />
      <HeroSection />
      <ProfessionalBackground />
      <EssayPackage />
      <SchedulingSection />
      <ContactSection />
      <Footer />
    </div>
  );
}
