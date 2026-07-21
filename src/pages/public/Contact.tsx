import React, { useState } from 'react';
import { Mail, Phone, MapPin, Clock, Send } from 'lucide-react';
import { useSiteSettings } from '../../hooks/useSiteSettings';
import { toast } from 'react-hot-toast';

export default function Contact() {
  const settings = useSiteSettings();
  const primaryColor = settings.primaryColor;

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const buttonRadius = settings.buttonStyle === 'rounded-full' ? '9999px' : settings.buttonStyle === 'rounded-none' ? '0px' : settings.borderRadius;
  const cardRadius = settings.buttonStyle === 'rounded-none' ? '0px' : settings.borderRadius;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      toast.error('Please fill out all required fields.');
      return;
    }
    setIsSubmitting(true);
    try {
      const leadData = {
        name,
        phone,
        email,
        address: '',
        serviceType: 'General Inquiry',
        leadSource: 'Contact Page Form',
        priority: 'Normal',
        notes: message,
        status: 'New'
      };

      if (settings.addRecord) {
        await settings.addRecord('leads', leadData as any);
        toast.success(settings.formSuccessMessage || 'Thank you for contacting us! We will get back to you shortly.');
        setName('');
        setEmail('');
        setPhone('');
        setMessage('');
      } else {
        throw new Error('CRM Database context is not initialized.');
      }
    } catch (err: any) {
      console.error('Error submitting contact lead:', err);
      toast.error('Failed to submit message. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div 
      className="w-full bg-[#FAFBFC] text-slate-800 min-h-screen pt-32 pb-24 font-sans text-left"
    >
      <div className="container max-w-7xl mx-auto px-6">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-20 space-y-4">
          <span className="text-xs font-bold uppercase tracking-widest px-3 py-1 bg-slate-200/50 rounded-full inline-block" style={{ color: primaryColor }}>Contact Us</span>
          <h1 className="text-4xl sm:text-6xl font-black tracking-tight mt-2 text-slate-900 leading-tight">Get in Touch</h1>
          <p className="text-lg text-slate-500 font-normal leading-relaxed">
            Have questions, custom service requests, or urgent dispatch needs? Send us a message!
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-12 lg:gap-20 items-center">
          
          {/* Contact Details Column */}
          <div className="lg:col-span-5 space-y-8">
            <div className="space-y-4">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight">Our Offices</h2>
              <p className="text-sm text-slate-500 font-normal leading-relaxed">
                Reach out by phone or email directly, or drop by our central office. Our dispatch operations are ready.
              </p>
            </div>

            <div className="space-y-8 mt-8">
              {settings.contactPhone && (
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center shrink-0">
                    <Phone className="w-5 h-5 text-slate-600" style={{ color: primaryColor }} />
                  </div>
                  <div>
                    <span className="block text-xs text-slate-400 font-bold uppercase tracking-wider">Phone</span>
                    <a href={`tel:${settings.contactPhone}`} className="text-slate-800 font-bold hover:underline text-base leading-tight mt-1 block">
                      {settings.contactPhone}
                    </a>
                  </div>
                </div>
              )}

              {settings.contactEmail && (
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center shrink-0">
                    <Mail className="w-5 h-5 text-slate-600" style={{ color: primaryColor }} />
                  </div>
                  <div>
                    <span className="block text-xs text-slate-400 font-bold uppercase tracking-wider">Email</span>
                    <a href={`mailto:${settings.contactEmail}`} className="text-slate-800 font-bold hover:underline text-base leading-tight mt-1 block">
                      {settings.contactEmail}
                    </a>
                  </div>
                </div>
              )}

              {settings.contactAddress && (
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5 text-slate-600" style={{ color: primaryColor }} />
                  </div>
                  <div>
                    <span className="block text-xs text-slate-400 font-bold uppercase tracking-wider">Office Location</span>
                    <span className="text-slate-800 font-bold text-base leading-tight mt-1 block">{settings.contactAddress}</span>
                  </div>
                </div>
              )}

              {settings.businessHours && (
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center shrink-0">
                    <Clock className="w-5 h-5 text-slate-600" style={{ color: primaryColor }} />
                  </div>
                  <div>
                    <span className="block text-xs text-slate-400 font-bold uppercase tracking-wider">Operational Hours</span>
                    <span className="text-slate-800 font-bold text-base leading-tight mt-1 block">
                      Mon-Sat: {settings.businessHours.weekdays} <span className="text-slate-300 font-normal mx-2">|</span> Sun: {settings.businessHours.weekends}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Form Column */}
          <div 
            className="lg:col-span-7 bg-white border border-[#E5E7EB] p-8 sm:p-12 shadow-xl rounded-3xl relative overflow-hidden"
          >
            <div className="mb-8 space-y-2">
              <h3 className="text-2xl font-bold tracking-tight text-slate-900">Send a Secure Message</h3>
              <p className="text-xs text-slate-400 font-normal">We protect your details with multi-layer standard enterprise-grade privacy policies.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Your Name *</label>
                  <input 
                    type="text" 
                    required
                    placeholder="Jane Doe"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-900 text-sm shadow-2xs transition-all h-[48px]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Email Address *</label>
                  <input 
                    type="email" 
                    required
                    placeholder="jane@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-900 text-sm shadow-2xs transition-all h-[48px]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Phone Number (Optional)</label>
                <input 
                  type="tel" 
                  placeholder="(555) 000-0000"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-900 text-sm shadow-2xs transition-all h-[48px]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Your Message *</label>
                <textarea 
                  required
                  placeholder="Tell us what you're looking for, space dimension, details..." 
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-900 text-sm shadow-2xs transition-all"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-[56px] text-white font-bold text-sm transition-all flex items-center justify-center space-x-2 disabled:opacity-50 shadow-md hover:scale-[1.01] hover:shadow-lg hover:brightness-110 active:scale-[0.99] rounded-full cursor-pointer"
                style={{ backgroundColor: primaryColor }}
              >
                <span>{isSubmitting ? 'Sending Message...' : 'Send Message'}</span>
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>

        {/* Google Map Embedding */}
        {settings.googleMap && (
          <div className="mt-24 rounded-3xl overflow-hidden border border-slate-200 h-96 relative shadow-md">
            <iframe 
              src={settings.googleMap} 
              className="w-full h-full border-0 grayscale hover:grayscale-0 opacity-90 transition-all duration-700 focus:outline-none" 
              allowFullScreen={true}
              loading="lazy" 
              referrerPolicy="no-referrer-when-downgrade"
              title="Operational Map"
            />
          </div>
        )}

      </div>
    </div>
  );
}
