import { Link } from 'react-router-dom';
import { ShieldCheck, Users, Clock, Award, CheckCircle2, ArrowRight } from 'lucide-react';
import { useSiteSettings } from '../../hooks/useSiteSettings';

export default function About() {
  const settings = useSiteSettings();
  const primaryColor = settings.primaryColor;

  const buttonRadius = settings.buttonStyle === 'rounded-full' ? '9999px' : settings.buttonStyle === 'rounded-none' ? '0px' : settings.borderRadius;
  const cardRadius = settings.buttonStyle === 'rounded-none' ? '0px' : settings.borderRadius;

  return (
    <div 
      className="w-full bg-white text-slate-800 min-h-screen pt-32 pb-24 font-sans text-left"
      style={{ backgroundColor: settings.backgroundColor }}
    >
      <div className="container max-w-7xl mx-auto px-6">
        
        {/* Hero Section */}
        <div className="text-center max-w-3xl mx-auto mb-20 space-y-4">
          <span className="text-xs font-extrabold uppercase tracking-widest px-3 py-1 bg-slate-100 rounded-full inline-block" style={{ color: primaryColor }}>About Us</span>
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight mt-2 text-slate-900 leading-tight">
            Committed to Delivering Pure Excellence
          </h1>
          <p className="text-lg text-slate-500 font-normal leading-relaxed">
            We offer premium, highly-rated local services built on reliability, professional training, and absolute precision.
          </p>
        </div>

        {/* Brand Story */}
        <div className="grid lg:grid-cols-12 gap-16 items-center mb-24">
          <div 
            className="lg:col-span-6 relative aspect-4/3 overflow-hidden border border-slate-200 shadow-lg group"
            style={{ borderRadius: cardRadius }}
          >
            <img 
              src={settings.aboutImage} 
              alt="Our Professional Team" 
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              referrerPolicy="no-referrer"
            />
          </div>
          
          <div className="lg:col-span-6 space-y-6">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 leading-tight">Our Story & Core Mission</h2>
            <p className="text-slate-600 leading-relaxed text-base font-normal">
              {settings.aboutDescription}
            </p>
            {settings.aboutMission && (
              <p className="text-slate-500 leading-relaxed text-sm font-normal border-l-4 pl-4 border-slate-200 italic">
                "{settings.aboutMission}"
              </p>
            )}
            <p className="text-slate-500 leading-relaxed text-sm font-normal">
              Every job we handle is executed by fully licensed, background-checked specialists who are passionate about the spaces we service. We do not compromise on quality, safety, or cleanliness.
            </p>

            <div className="grid grid-cols-2 gap-6 pt-4">
              <div className="flex items-start space-x-3">
                <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" style={{ color: settings.accentColor }} />
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">Eco-Friendly</h4>
                  <p className="text-xs text-slate-400">Green practices & products</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" style={{ color: settings.accentColor }} />
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">Fully Insured</h4>
                  <p className="text-xs text-slate-400">Multi-million dollar policy</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Why Choose Us Grid */}
        <div 
          className="bg-slate-50 border border-slate-200/50 p-12 mb-24 relative overflow-hidden text-left"
          style={{ borderRadius: cardRadius }}
        >
          <div className="max-w-xl mb-12">
            <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mb-2">The {settings.companyName} Standard</h3>
            <p className="text-slate-500 text-sm font-normal">How we distinguish ourselves to protect your assets and peace of mind.</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="space-y-3">
              <div className="w-12 h-12 bg-white border border-slate-200/50 rounded-2xl flex items-center justify-center shadow-xs">
                <ShieldCheck className="w-6 h-6" style={{ color: primaryColor }} />
              </div>
              <h4 className="font-bold text-slate-900 text-lg">Strict Security</h4>
              <p className="text-sm text-slate-500 font-normal leading-relaxed">
                Comprehensive vetting and thorough background checks for all team members.
              </p>
            </div>

            <div className="space-y-3">
              <div className="w-12 h-12 bg-white border border-slate-200/50 rounded-2xl flex items-center justify-center shadow-xs">
                <Users className="w-6 h-6 text-purple-600" />
              </div>
              <h4 className="font-bold text-slate-900 text-lg">Elite Training</h4>
              <p className="text-sm text-slate-500 font-normal leading-relaxed">
                Ongoing professional development, safe operation practices, and certifications.
              </p>
            </div>

            <div className="space-y-3">
              <div className="w-12 h-12 bg-white border border-slate-200/50 rounded-2xl flex items-center justify-center shadow-xs">
                <Clock className="w-6 h-6 text-amber-500" />
              </div>
              <h4 className="font-bold text-slate-900 text-lg">Always On Time</h4>
              <p className="text-sm text-slate-500 font-normal leading-relaxed">
                Advanced dispatch routers and active mobile arrival window notifications.
              </p>
            </div>

            <div className="space-y-3">
              <div className="w-12 h-12 bg-white border border-slate-200/50 rounded-2xl flex items-center justify-center shadow-xs">
                <Award className="w-6 h-6 text-emerald-600" />
              </div>
              <h4 className="font-bold text-slate-900 text-lg">Satisfaction Lock</h4>
              <p className="text-sm text-slate-500 font-normal leading-relaxed">
                If any detail falls short of perfection, we will return and fix it completely for free.
              </p>
            </div>
          </div>
        </div>

        {/* CTA Banner */}
        <div 
          className="text-center py-16 bg-slate-50 border border-slate-200/80 relative overflow-hidden"
          style={{ borderRadius: cardRadius }}
        >
          <div className="relative z-10 max-w-2xl mx-auto space-y-6">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">Ready to Experience True Quality?</h2>
            <p className="text-slate-500 text-sm font-normal">
              Book a service or request an instant, transparent quote today. No hidden charges, completely secure.
            </p>
            <div className="pt-4 flex justify-center">
              <Link 
                to="/estimate" 
                className="text-white font-bold px-8 py-4 transition-all flex items-center group shadow-lg"
                style={{ backgroundColor: primaryColor, borderRadius: buttonRadius }}
              >
                Get Started Now
                <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
