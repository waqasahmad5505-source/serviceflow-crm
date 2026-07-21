import React, { useState } from 'react';
import { MapPin, CheckCircle2 } from 'lucide-react';
import { siteConfig } from '../../config/siteConfig';
import { toast } from 'react-hot-toast';

const POPULAR_AREAS = [
  { city: 'San Francisco', coverage: 'Full Coverage', neighborhoods: ['Downtown', 'SOMA', 'Mission', 'Presidio', 'Noe Valley'] },
  { city: 'Oakland', coverage: 'Full Coverage', neighborhoods: ['Downtown', 'Grand Lake', 'Rockridge', 'Montclair', 'Temescal'] },
  { city: 'Berkeley', coverage: 'Full Coverage', neighborhoods: ['Downtown', 'Elmwood', 'Thousand Oaks', 'North Hills', 'Claremont'] },
  { city: 'San Jose', coverage: 'Partial Coverage', neighborhoods: ['Downtown', 'Willow Glen', 'Almaden Valley', 'Rose Garden'] },
  { city: 'San Mateo', coverage: 'Full Coverage', neighborhoods: ['Downtown', 'Hillsdale', 'Baywood', 'Foster City'] },
  { city: 'Marin County', coverage: 'Partial Coverage', neighborhoods: ['Sausalito', 'Mill Valley', 'Tiburon', 'San Rafael'] },
];

const POPULAR_ZIPS = [
  '94102', '94103', '94105', '94107', '94109', '94110', '94114', '94115', '94117', '94118', '94121', '94122', '94123', '94124', '94133',
  '94601', '94602', '94605', '94606', '94607', '94608', '94609', '94610', '94611', '94612', '94618', '94619',
  '94702', '94703', '94704', '94705', '94707', '94708', '94709', '94710',
  '95110', '95112', '95113', '95120', '95125', '95126',
  '94401', '94402', '94403', '94404'
];

export default function ServiceAreas() {
  const primaryColor = siteConfig.primaryColor || '#2563EB';

  const [zipInput, setZipInput] = useState('');
  const [zipStatus, setZipStatus] = useState<'idle' | 'success' | 'failed'>('idle');

  const handleCheckZip = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanZip = zipInput.trim();
    if (!cleanZip) {
      toast.error('Please enter a ZIP code.');
      return;
    }
    
    if (POPULAR_ZIPS.includes(cleanZip)) {
      setZipStatus('success');
      toast.success('🎉 Great news! We provide full coverage in your area.');
    } else {
      setZipStatus('failed');
      toast.error("We don't serve this ZIP code directly yet, but we may cover it for larger custom projects!");
    }
  };

  return (
    <div className="w-full bg-[#0a0a0a] text-white min-h-screen pt-32 pb-24 font-sans">
      <div className="container max-w-7xl mx-auto px-6">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-20 space-y-4">
          <span className="text-sm font-bold tracking-widest uppercase" style={{ color: primaryColor }}>Service Areas</span>
          <h1 className="text-4xl sm:text-6xl font-black tracking-tight mt-2">Where We Operate</h1>
          <p className="text-lg text-neutral-400 font-light leading-relaxed">
            Proudly delivering premium property services across major metropolitan areas, tech corridors, and surrounding residential communities.
          </p>
        </div>

        {/* ZIP Check Widget */}
        <div className="bg-white/5 border border-white/5 rounded-3xl p-8 sm:p-12 mb-20 relative overflow-hidden max-w-4xl mx-auto">
          <div className="absolute top-0 right-0 w-80 h-80 bg-blue-500/10 blur-[100px] rounded-full pointer-events-none"></div>
          
          <div className="grid md:grid-cols-12 gap-8 items-center relative z-10 text-left">
            <div className="md:col-span-7 space-y-3">
              <h3 className="text-2xl font-bold tracking-tight">Check Your Coverage Instantly</h3>
              <p className="text-sm text-neutral-400 font-light leading-relaxed">
                Enter your 5-digit ZIP code below to verify if our service trucks can dispatch to your residence or enterprise.
              </p>
            </div>

            <div className="md:col-span-5">
              <form onSubmit={handleCheckZip} className="space-y-3">
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    placeholder="94105"
                    maxLength={5}
                    value={zipInput}
                    onChange={(e) => {
                      setZipInput(e.target.value.replace(/\D/g, ''));
                      setZipStatus('idle');
                    }}
                    className="flex-1 px-4 py-3 rounded-xl border border-white/10 bg-black focus:outline-none focus:ring-2 focus:ring-blue-500 text-white font-bold tracking-widest text-center"
                  />
                  <button
                    type="submit"
                    className="px-6 py-3 rounded-xl text-white font-bold text-sm hover:opacity-95 transition-opacity"
                    style={{ backgroundColor: primaryColor }}
                  >
                    Check
                  </button>
                </div>
                {zipStatus === 'success' && (
                  <p className="text-xs text-emerald-400 font-bold flex items-center justify-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Service Available in {zipInput}!
                  </p>
                )}
                {zipStatus === 'failed' && (
                  <p className="text-xs text-red-400 font-semibold text-center">
                    No direct coverage for {zipInput}. Contact us for custom dispatch options!
                  </p>
                )}
              </form>
            </div>
          </div>
        </div>

        {/* Areas Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-24 text-left">
          {POPULAR_AREAS.map((area, idx) => (
            <div key={idx} className="p-8 rounded-3xl bg-neutral-900/60 border border-white/5 relative overflow-hidden group hover:border-white/10 transition-all">
              <div className="absolute top-4 right-4 text-xs font-bold px-2.5 py-1 rounded-full bg-white/5 text-neutral-400 border border-white/10">
                {area.coverage}
              </div>
              
              <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center mb-6">
                <MapPin className="w-5 h-5" style={{ color: primaryColor }} />
              </div>

              <h4 className="text-2xl font-bold tracking-tight mb-2 text-white">{area.city}</h4>
              <p className="text-xs text-neutral-500 mb-4">Core neighborhoods and surrounding sectors served:</p>
              
              <div className="flex flex-wrap gap-2">
                {area.neighborhoods.map((n, i) => (
                  <span key={i} className="text-xs bg-white/5 border border-white/5 px-2.5 py-1 rounded-lg text-neutral-400">
                    {n}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Coverage Map Background Callout */}
        {siteConfig.googleMap && (
          <div className="rounded-3xl overflow-hidden border border-white/10 h-96 relative shadow-lg">
            <iframe 
              src={siteConfig.googleMap} 
              className="w-full h-full border-0 grayscale opacity-75 focus:outline-none" 
              allowFullScreen={true}
              loading="lazy" 
              referrerPolicy="no-referrer-when-downgrade"
              title="Coverage Map"
            />
          </div>
        )}

      </div>
    </div>
  );
}
