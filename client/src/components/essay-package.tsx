import { Button } from "@/components/ui/button";
import { Link } from "wouter";

export default function EssayPackage() {
  return (
    <section id="services" className="py-16 px-6">
      <div className="max-w-4xl mx-auto">
        <h2 className="text-2xl font-bold uppercase tracking-wide mb-12 text-center">Essay Package Information</h2>
        
        <div className="bg-white border-2 border-gray-200 p-8 md:p-12 shadow-lg">
          <div className="text-center mb-8">
            <h3 className="text-3xl font-bold uppercase tracking-wide mb-4">Complete Essay Package: $400</h3>
          </div>
          
          <div className="space-y-6 text-base leading-relaxed">
            <div className="flex items-start space-x-4">
              <span className="text-2xl">•</span>
              <p>Includes 1 hr. in-person or virtual essay topic brainstorming session.</p>
            </div>
            
            <div className="flex items-start space-x-4">
              <span className="text-2xl">•</span>
              <p>Up-to-date information on current personal statement essay prompts and word counts (for Common App & others).</p>
            </div>
            
            <div className="flex items-start space-x-4">
              <span className="text-2xl">•</span>
              <p>Guidance on essay writing style & approach.</p>
            </div>
            
            <div className="flex items-start space-x-4">
              <span className="text-2xl">•</span>
              <p>First & second draft essay reviews with conceptual & structural feedback, includes both written comments & in-person or virtual working sessions as needed.</p>
            </div>
            
            <div className="flex items-start space-x-4">
              <span className="text-2xl">•</span>
              <p>Final draft review, including basic (proofreading) and advanced edits (comprehensive audit of more advanced techniques, including active voice, concise wording, redundancy fixes, and more).</p>
            </div>
            
            <div className="flex items-start space-x-4">
              <span className="text-2xl">•</span>
              <p>Hours for additional drafts (beyond three), or for supplemental essay consulting / editing / proofreading available on an a la carte basis. (These additional essays are often key for merit scholarships!)</p>
            </div>
          </div>
          
          <div className="text-center mt-12">
            <Link href="/checkout">
              <Button className="bg-accent text-white px-12 py-4 text-lg font-semibold hover:bg-accent/90 transition-colors">
                Purchase Complete Package - $400
              </Button>
            </Link>
            <p className="text-sm text-gray-600 mt-4">Secure payment processing via Stripe</p>
          </div>
        </div>
        
        <div className="text-center mt-8">
          <p className="text-lg font-semibold uppercase tracking-wide">Referral Discounts Available</p>
        </div>
      </div>
    </section>
  );
}
