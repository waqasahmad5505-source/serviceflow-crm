import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardContent, Input, Label, Button } from '../../components/ui';
import { useSiteSettings } from '../../hooks/useSiteSettings';
import { CheckCircle2, ArrowLeft, Calendar, ShieldCheck, HelpCircle, PhoneCall } from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function Booking() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const settings = useSiteSettings();
  const services = settings.services || [];
  
  const initialServiceId = searchParams.get('serviceId') || '';
  const initialServiceParam = searchParams.get('service') || '';
  
  const preselectedService = services.find((s: any) => {
    const sName = s.service_name || s.name || '';
    const sSlug = (s.slug || sName).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
    return s.id === initialServiceId || 
           sSlug === initialServiceParam.toLowerCase() || 
           sName.toLowerCase() === initialServiceParam.toLowerCase();
  });
  
  const preselectedName = preselectedService ? (preselectedService.service_name || (preselectedService as any).name) : initialServiceParam;

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    serviceType: '',
    notes: '',
  });

  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Set default service type once services are loaded
  useEffect(() => {
    if (services.length > 0 && !formData.serviceType) {
      setFormData(prev => ({
        ...prev,
        serviceType: preselectedName || services[0].service_name || (services[0] as any).name || 'General Quote'
      }));
    }
  }, [services, preselectedName]);

  const buttonRadius = settings.buttonStyle === 'rounded-full' ? '9999px' : settings.buttonStyle === 'rounded-none' ? '0px' : settings.borderRadius;
  const cardRadius = settings.buttonStyle === 'rounded-none' ? '0px' : settings.borderRadius;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim() || !formData.phone.trim()) {
      toast.error('Please complete all required fields.');
      return;
    }

    setIsSubmitting(true);
    try {
      const leadData = {
        name: formData.name,
        phone: formData.phone,
        email: formData.email,
        address: formData.address,
        serviceType: formData.serviceType,
        leadSource: 'Website Booking Form',
        priority: 'Normal',
        notes: formData.notes || 'Requested custom quote online.',
        status: 'New'
      };

      if (settings.addRecord) {
        await settings.addRecord('leads', leadData as any);
        setSubmitted(true);
        toast.success(settings.formSuccessMessage || 'Estimate request submitted successfully!');
      } else {
        throw new Error('CRM context not available.');
      }
    } catch (err: any) {
      console.error('Error submitting booking lead:', err);
      toast.error('Failed to submit estimate request. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="w-full min-h-screen bg-slate-50 text-slate-800 flex flex-col items-center justify-center p-6 pt-32 text-left">
        <Card className="max-w-xl w-full text-center border border-slate-200 bg-white p-8 sm:p-12 shadow-xl" style={{ borderRadius: cardRadius }}>
          <CardContent className="space-y-6 pt-6">
            <div className="w-16 h-16 bg-green-50 text-green-500 rounded-full flex items-center justify-center mx-auto border border-green-200">
              <CheckCircle2 className="w-8 h-8" style={{ color: settings.accentColor }} />
            </div>
            <div className="space-y-2">
              <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">Request Confirmed!</h2>
              <p className="text-slate-500 text-sm">
                Thank you, <span className="font-semibold text-slate-800">{formData.name}</span>. Your dispatch ticket and estimate reservation have been received.
              </p>
            </div>
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 text-left text-xs space-y-2 text-slate-600 max-w-sm mx-auto">
              <p><strong>Service Requested:</strong> {formData.serviceType}</p>
              <p><strong>Contact phone:</strong> {formData.phone}</p>
              <p><strong>Target Address:</strong> {formData.address}</p>
            </div>
            <p className="text-xs text-slate-400">
              An estimator from {settings.companyName} will call you shortly to coordinate arrival details.
            </p>
            <Button 
              onClick={() => navigate('/')} 
              className="mt-6 px-6 py-3 text-sm font-bold text-white hover:opacity-90 transition-opacity"
              style={{ backgroundColor: settings.primaryColor, borderRadius: buttonRadius }}
            >
              Return Home
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="w-full bg-slate-50 text-slate-800 min-h-screen pt-32 pb-24 text-left">
      <div className="container max-w-6xl mx-auto px-6 grid lg:grid-cols-12 gap-16 items-start">
        
        {/* Left Side: Dynamic Value Prop Panel */}
        <div className="lg:col-span-5 space-y-8">
          <div className="space-y-4">
            <button 
              onClick={() => navigate('/')} 
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors uppercase tracking-widest bg-white px-3 py-1.5 rounded-lg border border-slate-200"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Home
            </button>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-[1.1]">
              Book Your Free Estimate
            </h1>
            <p className="text-slate-500 text-base leading-relaxed font-normal">
              Schedule with {settings.companyName} today. Our certified professionals deliver upfront, premium-tier local property solutions with standard-backed multi-million dollar satisfaction.
            </p>
          </div>

          {/* Core Guarantees Checklist */}
          <div className="space-y-5 border-t border-slate-200 pt-8">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 shrink-0" style={{ color: settings.primaryColor, backgroundColor: `${settings.primaryColor}10` }}>
                <Calendar className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h4 className="font-bold text-slate-900 text-sm">Flexible Arrival Windows</h4>
                <p className="text-xs text-slate-500 font-normal">Pick a date that works. We dispatch precise notification alerts prior to arrival.</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 shrink-0" style={{ color: settings.accentColor, backgroundColor: `${settings.accentColor}10` }}>
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h4 className="font-bold text-slate-900 text-sm">Licensed & Insured Crews</h4>
                <p className="text-xs text-slate-500 font-normal">All specialists are background-checked, insured, and thoroughly certified.</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-600 shrink-0">
                <PhoneCall className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h4 className="font-bold text-slate-900 text-sm">Need immediate dispatch?</h4>
                <p className="text-xs text-slate-500 font-normal">Call us directly at <span className="font-bold text-slate-800">{settings.contactPhone}</span> for active dispatch requests.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: High-converting Booking Form */}
        <div className="lg:col-span-7">
          <Card className="w-full border border-slate-200 bg-white shadow-xl p-8 sm:p-10" style={{ borderRadius: cardRadius }}>
            <CardHeader className="p-0 pb-6 border-b border-slate-100">
              <CardTitle className="text-xl font-bold tracking-tight text-slate-900">Secure Consultation Reservation</CardTitle>
              <p className="text-xs text-slate-400 mt-1 font-normal">Complete details below. Guaranteed no upfront deposits and zero cancellation fees.</p>
            </CardHeader>
            <CardContent className="p-0 pt-6">
              <form onSubmit={handleSubmit} className="space-y-6">
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="name" className="text-xs font-bold text-slate-700">Full Name *</Label>
                    <Input 
                      id="name" 
                      required 
                      placeholder="Jane Doe"
                      value={formData.name}
                      onChange={e => setFormData({...formData, name: e.target.value})}
                      className="w-full text-xs"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone" className="text-xs font-bold text-slate-700">Phone Number *</Label>
                    <Input 
                      id="phone" 
                      required 
                      type="tel"
                      placeholder="(555) 000-0000"
                      value={formData.phone}
                      onChange={e => setFormData({...formData, phone: e.target.value})}
                      className="w-full text-xs"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email" className="text-xs font-bold text-slate-700">Email Address *</Label>
                  <Input 
                    id="email" 
                    type="email" 
                    required 
                    placeholder="jane@example.com"
                    value={formData.email}
                    onChange={e => setFormData({...formData, email: e.target.value})}
                    className="w-full text-xs"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="address" className="text-xs font-bold text-slate-700">Service Address *</Label>
                  <Input 
                    id="address" 
                    required 
                    placeholder="123 Premium Way, Suite 100, City, Zip"
                    value={formData.address}
                    onChange={e => setFormData({...formData, address: e.target.value})}
                    className="w-full text-xs"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="service" className="text-xs font-bold text-slate-700">Type of Service Requested *</Label>
                  <select 
                    id="service"
                    className="flex h-11 w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs text-slate-900 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-500 shadow-2xs"
                    value={formData.serviceType}
                    onChange={e => setFormData({...formData, serviceType: e.target.value})}
                  >
                    {services.map((s: any) => {
                      const sName = s.service_name || s.name || '';
                      return (
                        <option key={s.id} value={sName}>{sName}</option>
                      );
                    })}
                    <option value="General Consultation">General Consultation / Diagnostic Inquiry</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="notes" className="text-xs font-bold text-slate-700">Additional Project Notes & Details</Label>
                  <textarea 
                    id="notes" 
                    rows={4}
                    className="flex w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-500 shadow-2xs"
                    placeholder="Describe specific details, size/dimension constraints, or accessibility requirements..."
                    value={formData.notes}
                    onChange={e => setFormData({...formData, notes: e.target.value})}
                  ></textarea>
                </div>

                <Button 
                  type="submit" 
                  size="lg" 
                  disabled={isSubmitting}
                  className="w-full py-4 text-white text-sm font-bold transition-all hover:scale-[1.01] hover:shadow-lg flex items-center justify-center gap-2"
                  style={{ backgroundColor: settings.primaryColor, borderRadius: buttonRadius }}
                >
                  {isSubmitting ? 'Reserving Your Slot...' : 'Confirm Estimate Reservation'}
                </Button>
                
                <p className="text-[10px] text-center text-slate-400">
                  By submitting, you agree to receive follow-up coordination alerts from {settings.companyName}.
                </p>
              </form>
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );
}
