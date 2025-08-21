export default function Footer() {
  return (
    <footer className="py-8 px-6 border-t border-gray-200">
      <div className="max-w-4xl mx-auto text-center">
        <div className="mb-4">
          <h3 className="text-lg font-semibold">Elizabeth May</h3>
          <p className="text-sm text-gray-600">College Essay Consulting</p>
        </div>
        
        <div className="text-sm text-gray-600 space-y-1">
          <p>For more info: elizabethamaywriter@gmail.com or 412-401-1064</p>
          <p className="font-semibold uppercase tracking-wide">Referral Discounts Available</p>
        </div>
        
        <div className="mt-6 pt-6 border-t border-gray-200 text-xs text-gray-500">
          <p>&copy; 2024 Elizabeth May College Essay Consulting. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
