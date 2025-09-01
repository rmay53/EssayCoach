import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Menu, X } from "lucide-react";

export default function Navigation() {
  const [isOpen, setIsOpen] = useState(false);

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
      setIsOpen(false);
    }
  };

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-4xl mx-auto px-6 py-4">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-xl font-semibold tracking-wide">Elizabeth May</h1>
            <p className="text-sm text-gray-600">College Essay Consulting</p>
          </div>
          
          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8 text-sm">
            <button 
              onClick={() => scrollToSection('about')}
              className="hover:text-accent transition-colors"
            >
              About
            </button>
            <button 
              onClick={() => scrollToSection('services')}
              className="hover:text-accent transition-colors"
            >
              Services
            </button>
            <button 
              onClick={() => scrollToSection('schedule')}
              className="hover:text-accent transition-colors"
            >
              Schedule
            </button>
            <button 
              onClick={() => scrollToSection('upload')}
              className="hover:text-accent transition-colors"
            >
              Upload Essay
            </button>
            <button 
              onClick={() => scrollToSection('contact')}
              className="hover:text-accent transition-colors"
            >
              Contact
            </button>
            <Button size="sm" variant="outline" asChild>
              <a href="/auth" data-testid="link-student-portal">
                Student Portal
              </a>
            </Button>
          </div>

          {/* Mobile Menu Button */}
          <Button 
            variant="ghost" 
            size="sm" 
            className="md:hidden"
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </Button>
        </div>

        {/* Mobile Navigation */}
        {isOpen && (
          <div className="md:hidden mt-4 pb-4 space-y-2">
            <button 
              onClick={() => scrollToSection('about')}
              className="block w-full text-left py-2 hover:text-accent transition-colors"
            >
              About
            </button>
            <button 
              onClick={() => scrollToSection('services')}
              className="block w-full text-left py-2 hover:text-accent transition-colors"
            >
              Services
            </button>
            <button 
              onClick={() => scrollToSection('schedule')}
              className="block w-full text-left py-2 hover:text-accent transition-colors"
            >
              Schedule
            </button>
            <button 
              onClick={() => scrollToSection('upload')}
              className="block w-full text-left py-2 hover:text-accent transition-colors"
            >
              Upload Essay
            </button>
            <button 
              onClick={() => scrollToSection('contact')}
              className="block w-full text-left py-2 hover:text-accent transition-colors"
            >
              Contact
            </button>
            <a 
              href="/auth"
              className="block w-full text-left py-2 hover:text-accent transition-colors"
              onClick={() => setIsOpen(false)}
            >
              Student Portal
            </a>
          </div>
        )}
      </div>
    </nav>
  );
}
