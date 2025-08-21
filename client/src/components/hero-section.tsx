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
            <div className="w-full h-64 md:h-80 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg shadow-lg flex items-center justify-center">
              {/* Professional one-on-one consultation SVG illustration */}
              <svg width="300" height="200" viewBox="0 0 300 200" className="text-blue-700">
                {/* Desk */}
                <rect x="50" y="120" width="200" height="60" fill="currentColor" opacity="0.3" rx="5" />
                {/* Student (left side) */}
                <circle cx="100" cy="90" r="18" fill="currentColor" opacity="0.6" />
                <rect x="85" y="105" width="30" height="40" fill="currentColor" opacity="0.6" rx="15" />
                <text x="100" y="180" textAnchor="middle" className="text-xs fill-current">Student</text>
                {/* Consultant (right side) */}
                <circle cx="200" cy="85" r="20" fill="currentColor" opacity="0.8" />
                <rect x="183" y="100" width="34" height="45" fill="currentColor" opacity="0.8" rx="17" />
                <text x="200" y="180" textAnchor="middle" className="text-xs fill-current">Elizabeth</text>
                {/* Papers/Documents on desk */}
                <rect x="120" y="130" width="60" height="30" fill="white" stroke="currentColor" strokeWidth="1" rx="2" />
                <line x1="130" y1="140" x2="170" y2="140" stroke="currentColor" strokeWidth="1" />
                <line x1="130" y1="145" x2="160" y2="145" stroke="currentColor" strokeWidth="1" />
                <line x1="130" y1="150" x2="165" y2="150" stroke="currentColor" strokeWidth="1" />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
