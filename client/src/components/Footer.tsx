import { Sprout, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="bg-green-900 text-green-100 mt-auto" role="contentinfo">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Sprout className="w-6 h-6 text-green-300" aria-hidden="true" />
              <span className="font-bold text-lg text-white">CropGuard AI</span>
            </div>
            <p className="text-green-300 text-sm leading-relaxed">
              AI-powered crop disease diagnosis and weather-aware agronomic advisory for farmers.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold text-white mb-3">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/diagnose" className="text-green-300 hover:text-white transition-colors">
                  Check My Crop
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="text-green-300 hover:text-white transition-colors">
                  Dashboard
                </Link>
              </li>
              <li>
                <Link to="/history" className="text-green-300 hover:text-white transition-colors">
                  Diagnosis History
                </Link>
              </li>
            </ul>
          </div>

          {/* Disclaimer */}
          <div>
            <h3 className="font-semibold text-white mb-3">Important Notice</h3>
            <p className="text-green-300 text-sm leading-relaxed">
              AI-generated guidance is informational only. Always consult a qualified agricultural 
              professional and follow product label instructions before applying any treatment.
            </p>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-green-800 flex flex-col sm:flex-row justify-between items-center gap-3 text-sm text-green-400">
          <p>© 2024 CropGuard AI. Built for Agriculture & Climate Resilience.</p>
          <p className="flex items-center gap-1">
            Made with <Heart className="w-3.5 h-3.5 text-red-400" aria-hidden="true" /> for farmers
          </p>
        </div>
      </div>
    </footer>
  );
}
