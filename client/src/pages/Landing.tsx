import { Link } from 'react-router-dom';
import {
  Sprout,
  Camera,
  MapPin,
  CloudRain,
  CheckCircle,
  ArrowRight,
  ShieldCheck,
  Clock,
  AlertTriangle,
} from 'lucide-react';

export function Landing() {
  return (
    <div className="bg-white">
      {/* ── Hero ── */}
      <section className="relative bg-gradient-to-br from-green-800 via-green-700 to-green-600 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-64 h-64 bg-white rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-green-300 rounded-full blur-3xl" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-green-900/40 border border-green-500/30 rounded-full text-green-200 text-sm font-medium mb-6">
              <Sprout className="w-4 h-4" aria-hidden="true" />
              AI-Powered Agriculture Advisory
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6">
              Know what's wrong with your crop.{' '}
              <span className="text-green-300">Act at the right time.</span>
            </h1>
            <p className="text-xl text-green-100 leading-relaxed mb-8 max-w-2xl">
              Take a photo of your affected plant. CropGuard AI identifies the disease, 
              checks local weather, and tells you exactly when and how to treat — 
              in plain language farmers can act on.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                to="/diagnose"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-white text-green-800 font-bold text-lg rounded-xl hover:bg-green-50 transition-colors shadow-lg"
              >
                <Camera className="w-5 h-5" aria-hidden="true" />
                Check My Crop
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </Link>
              <a
                href="#how-it-works"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 border-2 border-green-300 text-green-100 font-semibold text-lg rounded-xl hover:bg-green-700 transition-colors"
              >
                How It Works
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ── Example Advisory Card ── */}
      <section className="bg-green-50 py-12" aria-label="Example advisory">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <p className="text-center text-sm font-semibold text-green-700 uppercase tracking-wider mb-6">
            Example Advisory
          </p>
          <div className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden">
            <div className="bg-green-700 text-white px-6 py-4 flex items-center justify-between">
              <div>
                <p className="text-green-200 text-sm">🌱 Tomato</p>
                <h2 className="text-xl font-bold">Likely Issue: Early Blight</h2>
              </div>
              <div className="text-right">
                <p className="text-green-200 text-xs">Confidence</p>
                <p className="text-2xl font-bold">87%</p>
              </div>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <h3 className="font-semibold text-gray-800 mb-2">✅ What to do now</h3>
                <ul className="space-y-1 text-sm text-gray-700">
                  <li>• Remove severely affected leaves</li>
                  <li>• Improve airflow around plants</li>
                  <li>• Avoid overhead irrigation</li>
                </ul>
              </div>
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg">
                <p className="font-semibold text-amber-800 text-sm flex items-center gap-2">
                  <CloudRain className="w-4 h-4" aria-hidden="true" />
                  ⚠️ Weather Check — Rain expected within 6 hours
                </p>
                <p className="text-amber-700 text-sm mt-1">
                  <strong>WAIT</strong> before applying foliar treatment.
                </p>
                <p className="text-amber-600 text-xs mt-1">
                  Next suitable window: Tomorrow, 7:00–10:00 AM
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── How It Works ── */}
      <section id="how-it-works" className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <h2 className="text-3xl font-bold text-gray-900">How It Works</h2>
          <p className="mt-3 text-gray-500 text-lg">Four simple steps to smart crop advice</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {[
            {
              step: '1',
              icon: Camera,
              title: 'Take a Photo',
              desc: 'Photograph the affected leaf, stem, or fruit — or upload from your gallery.',
              color: 'bg-green-100 text-green-700',
            },
            {
              step: '2',
              icon: MapPin,
              title: 'Share Location',
              desc: 'Share your farm location so we can get local weather conditions.',
              color: 'bg-blue-100 text-blue-700',
            },
            {
              step: '3',
              icon: Sprout,
              title: 'AI Analysis',
              desc: 'Our AI examines the photo and identifies the most likely crop issue.',
              color: 'bg-purple-100 text-purple-700',
            },
            {
              step: '4',
              icon: CloudRain,
              title: 'Weather-Smart Advice',
              desc: 'Get treatment timing advice that accounts for rain, wind, and temperature.',
              color: 'bg-amber-100 text-amber-700',
            },
          ].map(({ step, icon: Icon, title, desc, color }) => (
            <div key={step} className="flex flex-col items-center text-center">
              <div className={`w-16 h-16 rounded-2xl ${color} flex items-center justify-center mb-4 relative`}>
                <Icon className="w-7 h-7" aria-hidden="true" />
                <span className="absolute -top-2 -right-2 w-6 h-6 bg-green-600 text-white text-xs font-bold rounded-full flex items-center justify-center">
                  {step}
                </span>
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">{title}</h3>
              <p className="text-gray-500 text-sm leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
        <div className="text-center mt-12">
          <Link to="/diagnose" className="btn-primary text-lg px-10 py-4">
            Start Crop Check
            <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* ── Key Benefits ── */}
      <section className="bg-gray-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-gray-900">Built for Farmers</h2>
            <p className="mt-3 text-gray-500 text-lg">Simple. Safe. Actionable.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: CheckCircle,
                title: 'Clear Language',
                desc: '"Your crop may have Early Blight" — not technical jargon. Advice you can act on immediately.',
                color: 'text-green-600',
              },
              {
                icon: Clock,
                title: 'Right Time to Act',
                desc: 'Weather-aware timing so you don\'t waste treatment on a day before rain or in unsafe wind conditions.',
                color: 'text-blue-600',
              },
              {
                icon: ShieldCheck,
                title: 'Safe Guidance',
                desc: 'We never invent pesticide brands or dosages. All guidance follows safety-first agricultural practices.',
                color: 'text-purple-600',
              },
            ].map(({ icon: Icon, title, desc, color }) => (
              <div key={title} className="card flex flex-col items-start gap-4">
                <Icon className={`w-8 h-8 ${color}`} aria-hidden="true" />
                <div>
                  <h3 className="text-lg font-bold text-gray-900 mb-1">{title}</h3>
                  <p className="text-gray-500 text-sm leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Trust / Disclaimer ── */}
      <section className="py-16 max-w-4xl mx-auto px-4 sm:px-6 text-center">
        <div className="p-6 bg-amber-50 border border-amber-200 rounded-2xl">
          <AlertTriangle className="w-8 h-8 text-amber-600 mx-auto mb-3" aria-hidden="true" />
          <h2 className="text-lg font-bold text-amber-800 mb-2">Important Notice</h2>
          <p className="text-amber-700 text-sm leading-relaxed">
            CropGuard AI provides informational guidance to assist farmers. It does not replace 
            advice from a qualified agricultural professional, local extension officer, or the 
            product label. Always consult a certified agronomist for serious crop health issues 
            and follow local agricultural authority guidelines.
          </p>
        </div>

        <div className="mt-12">
          <Link to="/diagnose" className="btn-primary text-lg px-10 py-4">
            <Camera className="w-5 h-5" aria-hidden="true" />
            Check My Crop Now
          </Link>
        </div>
      </section>
    </div>
  );
}
