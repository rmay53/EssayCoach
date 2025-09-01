export default function ProfessionalBackground() {
  return (
    <section id="about" className="py-16 px-6 bg-muted">
      <div className="max-w-4xl mx-auto">
        <h2 className="text-2xl font-bold uppercase tracking-wide mb-12 text-center">Professional Background</h2>
        
        <div className="grid md:grid-cols-2 gap-12">
          <div>
            <h3 className="text-xl font-bold uppercase tracking-wide mb-6">Marketing Communications</h3>
            <div className="space-y-4 text-base leading-relaxed">
              <p>More than 25 yrs. experience as a marketing communications professional/writer in the Pittsburgh region with articles published in Pitt Magazine, Pitt Med Magazine, The Pittsburgh Post-Gazette and more.</p>
              <p>4+ years working for the Peters Township Public Library in Youth Services & Marketing and PR.</p>
              <p>All clearances up-to-date.</p>
            </div>
          </div>
          
          <div>
            <img 
              src="https://images.unsplash.com/photo-1501504905252-473c47e087f8?fm=jpg&q=60&w=800&h=600&fit=crop" 
              alt="Academic writing workspace - MacBook Pro with open book representing 25+ years experience" 
              className="w-full h-64 md:h-80 object-cover rounded-lg shadow-lg"
            />
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-12 mt-12">
          <div>
            <img 
              src="https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?fm=jpg&q=60&w=800&h=600&fit=crop" 
              alt="One-on-one academic consultation - student working with laptop" 
              className="w-full h-64 md:h-80 object-cover rounded-lg shadow-lg"
            />
          </div>
          
          <div>
            <h3 className="text-xl font-bold uppercase tracking-wide mb-6">College Essay Consulting</h3>
            <div className="space-y-4 text-base leading-relaxed">
              <p>One-on-one comprehensive college essay consultant, with a focus on unique topic selection and creative storytelling.</p>
              <p>Co-creator and presenter of College Essay Writing 101 Workshop at the Peters Township Public Library, 2023, 2024, 2025.</p>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-12 mt-12">
          <div>
            <h3 className="text-xl font-bold uppercase tracking-wide mb-6">Creative Writing</h3>
            <div className="space-y-4 text-base leading-relaxed">
              <p>Agented middle-grade fiction writer, currently on submission to major publishers with a middle-grade mystery novel.</p>
              <p>Creator and facilitator of Peters Township Public Library's tween and teen creative writing groups, meeting twice a month, year-round since Sept. 2021.</p>
              <p>Creator, coordinator, and judge of PTPL's annual tween and teen Creative Writing Contest.</p>
            </div>
          </div>
          
          <div>
            <img 
              src="https://images.unsplash.com/photo-1434030216411-0b793f4b4173?fm=jpg&q=60&w=800&h=600&fit=crop" 
              alt="Creative writing - person writing on paper near coffee mug" 
              className="w-full h-64 md:h-80 object-cover rounded-lg shadow-lg"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
