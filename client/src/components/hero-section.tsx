import { Button } from "@/components/ui/button";
import { Link } from "wouter";

export default function HeroSection() {
  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="py-16 px-6">
      <div className="max-w-4xl mx-auto">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h1 className="text-4xl md:text-5xl font-semibold mb-6 leading-tight">
              Elizabeth May<br />
              <span className="text-2xl md:text-3xl font-normal">College Essay Consulting</span>
            </h1>
            <p className="text-lg mb-8 leading-relaxed">
              Professional one-on-one college essay consulting with a focus on unique topic selection and creative storytelling. More than 25 years of marketing communications experience.
            </p>
            <div className="space-y-4 sm:space-y-0 sm:space-x-4 sm:flex">
              <Button 
                onClick={() => scrollToSection('schedule')}
                className="w-full sm:w-auto bg-accent text-white px-8 py-3 hover:bg-accent/90 transition-colors"
              >
                Schedule Consultation
              </Button>
              <Button 
                variant="outline"
                onClick={() => scrollToSection('services')}
                className="w-full sm:w-auto border border-primary px-8 py-3 hover:bg-gray-50 transition-colors"
              >
                View Services
              </Button>
            </div>
          </div>
          <div>
            <img 
              src="https://images.unsplash.com/photo-1517971071642-34a2d3ecc9cd?fm=jpg&q=60&w=800&h=600&fit=crop" 
              alt="Professional writing consultation - person writing on paper with pen" 
              className="w-full h-64 md:h-80 object-cover rounded-lg shadow-lg"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
