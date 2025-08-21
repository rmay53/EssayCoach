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
            <div className="w-full h-64 md:h-80 bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg shadow-lg flex items-center justify-center">
              {/* Marketing communications illustration */}
              <svg width="300" height="200" viewBox="0 0 300 200" className="text-gray-700">
                {/* Desk/workspace */}
                <rect x="50" y="120" width="200" height="60" fill="currentColor" opacity="0.2" rx="5" />
                {/* Computer/laptop */}
                <rect x="80" y="100" width="80" height="45" fill="currentColor" opacity="0.4" rx="3" />
                <rect x="85" y="105" width="70" height="35" fill="white" stroke="currentColor" strokeWidth="1" rx="2" />
                {/* Documents/articles */}
                <rect x="180" y="110" width="50" height="35" fill="white" stroke="currentColor" strokeWidth="1" rx="2" />
                <line x1="185" y1="120" x2="220" y2="120" stroke="currentColor" strokeWidth="1" />
                <line x1="185" y1="125" x2="215" y2="125" stroke="currentColor" strokeWidth="1" />
                <line x1="185" y1="130" x2="218" y2="130" stroke="currentColor" strokeWidth="1" />
                <text x="150" y="175" textAnchor="middle" className="text-xs fill-current">25+ Years Experience</text>
              </svg>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-12 mt-12">
          <div>
            <div className="w-full h-64 md:h-80 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg shadow-lg flex items-center justify-center">
              {/* One-on-one consultation - only two people */}
              <svg width="300" height="200" viewBox="0 0 300 200" className="text-blue-700">
                {/* Table/desk surface */}
                <rect x="60" y="130" width="180" height="40" fill="currentColor" opacity="0.2" rx="5" />
                {/* Elizabeth (consultant) - right side */}
                <circle cx="200" cy="80" r="22" fill="currentColor" opacity="0.8" />
                <rect x="180" y="95" width="40" height="50" fill="currentColor" opacity="0.8" rx="20" />
                {/* Student - left side */}
                <circle cx="100" cy="85" r="20" fill="currentColor" opacity="0.6" />
                <rect x="82" y="100" width="36" height="45" fill="currentColor" opacity="0.6" rx="18" />
                {/* Essay/documents between them */}
                <rect x="130" y="135" width="40" height="25" fill="white" stroke="currentColor" strokeWidth="1" rx="2" />
                <line x1="135" y1="142" x2="165" y2="142" stroke="currentColor" strokeWidth="1" />
                <line x1="135" y1="147" x2="160" y2="147" stroke="currentColor" strokeWidth="1" />
                <line x1="135" y1="152" x2="162" y2="152" stroke="currentColor" strokeWidth="1" />
                <text x="150" y="185" textAnchor="middle" className="text-xs fill-current">One-on-One Consulting</text>
              </svg>
            </div>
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
            <div className="w-full h-64 md:h-80 bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg shadow-lg flex items-center justify-center">
              {/* Creative writing illustration */}
              <svg width="300" height="200" viewBox="0 0 300 200" className="text-purple-700">
                {/* Books/writing materials */}
                <rect x="70" y="120" width="160" height="50" fill="currentColor" opacity="0.2" rx="5" />
                {/* Open book */}
                <rect x="100" y="110" width="100" height="40" fill="white" stroke="currentColor" strokeWidth="1" rx="3" />
                <line x1="150" y1="110" x2="150" y2="150" stroke="currentColor" strokeWidth="1" />
                {/* Pen/pencil */}
                <rect x="180" y="125" width="30" height="3" fill="currentColor" opacity="0.7" rx="1" />
                <circle cx="175" cy="126" r="2" fill="currentColor" opacity="0.7" />
                {/* Creative writing symbols */}
                <text x="110" y="125" className="text-xs fill-current" fontSize="8">Once upon</text>
                <text x="160" y="135" className="text-xs fill-current" fontSize="8">a time...</text>
                <text x="150" y="175" textAnchor="middle" className="text-xs fill-current">Creative Writing</text>
              </svg>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
