import React, { useState, useMemo, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { 
  Clock, DollarSign, Tag, ArrowLeft, ArrowRight, CheckCircle2, 
  Send, ChevronRight, Info, Phone, Mail, Calendar, ShieldCheck, 
  HelpCircle, Maximize2, X, Star, Sparkles, MapPin, Check, ChevronDown, ChevronLeft
} from 'lucide-react';
import { useSiteSettings } from '../../hooks/useSiteSettings';
import { toast } from 'react-hot-toast';
import { motion, AnimatePresence } from 'motion/react';

export default function ServiceDetail() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const settings = useSiteSettings();
  
  const primaryColor = settings.primaryColor || '#2563eb';
  const accentColor = settings.accentColor || '#10b981';
  const buttonRadius = settings.buttonStyle === 'rounded-full' ? '9999px' : settings.buttonStyle === 'rounded-none' ? '0px' : settings.borderRadius || '12px';
  const cardRadius = settings.buttonStyle === 'rounded-none' ? '0px' : settings.borderRadius || '16px';

  // State for quote form
  const [quoteName, setQuoteName] = useState('');
  const [quoteEmail, setQuoteEmail] = useState('');
  const [quotePhone, setQuotePhone] = useState('');
  const [quoteNotes, setQuoteNotes] = useState('');
  const [isSubmittingQuote, setIsSubmittingQuote] = useState(false);

  // Gallery slider state
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  // Accordion state for FAQs
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(null);

  // Scroll to estimate form
  const quoteFormRef = useRef<HTMLDivElement>(null);
  const scrollToQuoteForm = () => {
    if (quoteFormRef.current) {
      quoteFormRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Touch states for mobile swipe in gallery
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);

  const minSwipeDistance = 50;

  const onTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;
    if (isLeftSwipe) {
      handleNextImage();
    } else if (isRightSwipe) {
      handlePrevImage();
    }
  };

  // Load public services dynamically
  const publicServices = settings.services || [];

  // Find current service by slug
  const service = useMemo<any>(() => {
    return publicServices.find((s: any) => {
      const serviceName = s.service_name || s.name || '';
      const generatedSlug = (s.slug || serviceName).toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '');
      return generatedSlug === slug;
    });
  }, [publicServices, slug]);

  const serviceName = service ? ((service as any).service_name || (service as any).name || '') : '';

  // Gallery builder (Only images uploaded inside CRM: featured_image + gallery_images)
  const gallery = useMemo(() => {
    if (!service) return [];
    const list: string[] = [];
    const featured = (service as any).featuredImage || (service as any).featured_image;
    if (featured) {
      list.push(featured);
    }
    const galleryImgs = (service as any).galleryImages || (service as any).gallery_images;
    if (Array.isArray(galleryImgs)) {
      galleryImgs.forEach((img: string) => {
        if (img && !list.includes(img)) {
          list.push(img);
        }
      });
    }
    return list;
  }, [service]);

  // Pricing Model Custom Quote detection
  const isCustomPricing = useMemo(() => {
    if (!service) return true;
    const pt = (service.pricingType || '').toLowerCase();
    return pt.includes('custom') || !service.price;
  }, [service]);

  // Dynamic FAQs
  const faqs = useMemo(() => {
    if (!service) return [];
    if (service.faqs && Array.isArray(service.faqs) && service.faqs.length > 0) {
      return service.faqs;
    }
    if (service.faqList && Array.isArray(service.faqList) && service.faqList.length > 0) {
      return service.faqList;
    }
    if (settings.faqList && Array.isArray(settings.faqList) && settings.faqList.length > 0) {
      return settings.faqList;
    }
    return [];
  }, [service, settings.faqList]);

  // Dynamic Benefits
  const benefits = useMemo(() => {
    if (!service) return [];
    if (service.benefits && Array.isArray(service.benefits) && service.benefits.length > 0) {
      return service.benefits;
    }
    if (service.features && Array.isArray(service.features) && service.features.length > 0) {
      return service.features;
    }
    if (settings.features && Array.isArray(settings.features) && settings.features.length > 0) {
      return settings.features;
    }
    return [];
  }, [service, settings.features]);

  // Find related services (max 3)
  const relatedServices = useMemo(() => {
    if (!service) return [];
    return publicServices
      .filter((s: any) => s.id !== service.id)
      .slice(0, 3);
  }, [publicServices, service]);

  const handleNextImage = () => {
    if (gallery.length === 0) return;
    setActiveImageIdx((prev) => (prev + 1) % gallery.length);
  };

  const handlePrevImage = () => {
    if (gallery.length === 0) return;
    setActiveImageIdx((prev) => (prev - 1 + gallery.length) % gallery.length);
  };

  const handleLightboxNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (lightboxIndex === null || gallery.length === 0) return;
    setLightboxIndex((prev) => (prev! + 1) % gallery.length);
  };

  const handleLightboxPrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (lightboxIndex === null || gallery.length === 0) return;
    setLightboxIndex((prev) => (prev! - 1 + gallery.length) % gallery.length);
  };

  const availabilityText = useMemo(() => {
    if (!service) return '';
    if (service.availableDays && Array.isArray(service.availableDays) && service.availableDays.length > 0) {
      const days = service.availableDays;
      if (days.length === 7) return 'Every Day (Mon - Sun)';
      if (days.length === 5 && days.includes('Monday') && days.includes('Friday') && !days.includes('Saturday') && !days.includes('Sunday')) {
        return 'Weekdays (Mon - Fri)';
      }
      return `${days[0]} - ${days[days.length - 1]}`;
    }
    return '';
  }, [service]);

  const handleQuoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quoteName.trim() || !quoteEmail.trim()) {
      toast.error('Please fill out all required fields.');
      return;
    }

    setIsSubmittingQuote(true);
    try {
      const leadData = {
        name: quoteName,
        phone: quotePhone,
        email: quoteEmail,
        address: '',
        serviceType: serviceName,
        leadSource: 'Service Detail Quote Form',
        priority: 'Normal',
        notes: quoteNotes || `Requested dynamic quote for service: ${serviceName}`,
        status: 'New'
      };

      if (settings.addRecord) {
        await settings.addRecord('leads', leadData as any);
        toast.success(settings.formSuccessMessage || 'Your quote request has been sent! An estimator will contact you shortly.');
        setQuoteName('');
        setQuoteEmail('');
        setQuotePhone('');
        setQuoteNotes('');
      } else {
        throw new Error('CRM Database context is not initialized.');
      }
    } catch (err: any) {
      console.error('Error submitting service detail lead:', err);
      toast.error('Failed to send quote request. Please try again.');
    } finally {
      setIsSubmittingQuote(false);
    }
  };

  if (!service) {
    return (
      <div className="w-full bg-white text-slate-800 min-h-screen flex flex-col items-center justify-center space-y-6 px-6 pt-32">
        <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
          <Info className="w-8 h-8" />
        </div>
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">Service Not Found</h2>
          <p className="text-slate-500 max-w-sm">
            The service path you requested does not exist or may have been drafted/removed.
          </p>
        </div>
        <Link 
          to="/services" 
          className="px-6 py-3 text-sm font-bold bg-slate-900 text-white hover:bg-slate-800 transition-colors flex items-center gap-2"
          style={{ borderRadius: buttonRadius }}
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Services
        </Link>
      </div>
    );
  }

  const featuredImage = (service as any).featuredImage || (service as any).featured_image;
  const shortTagline = service.shortTagline || '';
  const shortDescription = service.shortDescription || service.description || '';
  const fullDescription = service.fullDescription || service.description || '';

  return (
    <div 
      className="w-full min-h-screen pt-24 font-sans text-left bg-slate-50/55"
      style={{ backgroundColor: settings.backgroundColor }}
    >
      {/* Premium Hero Section */}
      <section className="relative overflow-hidden bg-white border-b border-slate-100 py-16 sm:py-24">
        <div className="container max-w-7xl mx-auto px-6 grid lg:grid-cols-12 gap-12 items-center relative z-10">
          {/* Hero text */}
          <div className="lg:col-span-7 space-y-6">
            <Link 
              to="/services" 
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors uppercase tracking-widest bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200 mb-2"
              style={{ borderRadius: buttonRadius }}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Services
            </Link>

            <div className="space-y-3">
              <span 
                className="text-xs font-black tracking-widest uppercase px-3 py-1 rounded-full border" 
                style={{ 
                  color: primaryColor, 
                  borderColor: `${primaryColor}20`, 
                  backgroundColor: `${primaryColor}10` 
                }}
              >
                {service.category || 'Premium Service'}
              </span>
              <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight leading-[1.08] text-slate-900">
                {serviceName}
              </h1>
              {shortTagline && (
                <p className="text-lg font-semibold" style={{ color: primaryColor }}>
                  {shortTagline}
                </p>
              )}
            </div>

            {shortDescription && (
              <p className="text-slate-600 text-base sm:text-lg leading-relaxed max-w-2xl font-normal">
                {shortDescription}
              </p>
            )}

            <div className="flex flex-wrap gap-4 pt-4">
              <button
                onClick={scrollToQuoteForm}
                className="px-8 py-4 text-white text-sm font-bold shadow-md hover:shadow-lg transition-all transform hover:-translate-y-0.5 active:translate-y-0 flex items-center gap-2"
                style={{ backgroundColor: primaryColor, borderRadius: buttonRadius }}
              >
                Request Estimate
                <ArrowRight className="w-4 h-4" />
              </button>

              {settings.contactPhone && (
                <a
                  href={`tel:${settings.contactPhone}`}
                  className="px-8 py-4 bg-slate-100 text-slate-800 hover:bg-slate-200 text-sm font-bold transition-all flex items-center gap-2 border border-slate-200"
                  style={{ borderRadius: buttonRadius }}
                >
                  <Phone className="w-4 h-4 text-slate-500" />
                  Call Us
                </a>
              )}
            </div>
          </div>

          {/* Hero image container */}
          <div className="lg:col-span-5 h-full flex items-center justify-center">
            {featuredImage ? (
              <motion.div 
                className="relative overflow-hidden aspect-4/3 w-full border border-slate-150 shadow-xl group cursor-zoom-in"
                style={{ borderRadius: cardRadius }}
                onClick={() => setLightboxIndex(0)}
                whileHover={{ scale: 1.015 }}
                transition={{ duration: 0.3 }}
              >
                <img 
                  src={featuredImage} 
                  alt={serviceName} 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  referrerPolicy="no-referrer"
                  loading="eager"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent"></div>
                <div className="absolute bottom-4 right-4 bg-white/90 backdrop-blur-xs p-2 rounded-lg border border-slate-100 shadow-sm text-slate-700 hover:bg-white transition-colors">
                  <Maximize2 className="w-4 h-4" />
                </div>
              </motion.div>
            ) : (
              <div 
                className="w-full aspect-4/3 bg-slate-100 flex flex-col items-center justify-center text-slate-400 p-8 border border-slate-200 border-dashed"
                style={{ borderRadius: cardRadius }}
              >
                <Sparkles className="w-12 h-12 mb-3 text-slate-300" />
                <span className="text-sm font-bold uppercase tracking-wider text-slate-500">Premium Local Solution</span>
                <span className="text-xs text-slate-400 mt-1">Ready for custom delivery</span>
              </div>
            )}
          </div>
        </div>

        {/* Backdrop visual elements */}
        <div className="absolute top-0 right-0 w-1/3 h-1/3 bg-radial from-slate-100 to-transparent opacity-50 z-0"></div>
      </section>

      {/* Main Grid Content */}
      <div className="container max-w-7xl mx-auto px-6 py-16 grid lg:grid-cols-12 gap-12 sm:gap-16 items-start">
        
        {/* Left column: Overview, Gallery, Benefits, FAQ */}
        <div className="lg:col-span-7 space-y-12">
          
          {/* Service Overview */}
          {fullDescription && (
            <section className="space-y-4 bg-white p-8 border border-slate-100 shadow-xs" style={{ borderRadius: cardRadius }}>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
                <span className="w-1.5 h-6 bg-blue-600 rounded-full" style={{ backgroundColor: primaryColor }}></span>
                Service Overview
              </h2>
              {availabilityText && (
                <div 
                  className="flex items-center gap-2 border px-3 py-1 text-xs font-bold inline-flex w-fit"
                  style={{ 
                    color: accentColor, 
                    borderColor: `${accentColor}20`, 
                    backgroundColor: `${accentColor}10`,
                    borderRadius: '9999px'
                  }}
                >
                  <span className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: accentColor }}></span>
                  Active Slot Open: {availabilityText}
                </div>
              )}
              <div className="text-slate-600 leading-relaxed font-normal text-base whitespace-pre-wrap pt-2">
                {fullDescription}
              </div>
            </section>
          )}

          {/* Dynamic Gallery Showcase */}
          {gallery.length > 0 && (
            <section className="space-y-6 bg-white p-8 border border-slate-100 shadow-xs" style={{ borderRadius: cardRadius }}>
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-2xl font-extrabold text-slate-900 tracking-tight">Project Gallery</h3>
                  <p className="text-xs text-slate-400 mt-1">Real service delivery examples from our team.</p>
                </div>
                {gallery.length > 1 && (
                  <span className="text-xs font-mono bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full font-bold">
                    {activeImageIdx + 1} / {gallery.length}
                  </span>
                )}
              </div>

              {/* Slider Main Frame */}
              <div 
                className="relative overflow-hidden aspect-video border border-slate-200 group cursor-zoom-in shadow-inner bg-slate-50"
                style={{ borderRadius: cardRadius }}
                onClick={() => setLightboxIndex(activeImageIdx)}
                onTouchStart={onTouchStart}
                onTouchMove={onTouchMove}
                onTouchEnd={onTouchEnd}
              >
                <img 
                  src={gallery[activeImageIdx]} 
                  alt={`${serviceName} showcase ${activeImageIdx + 1}`} 
                  className="w-full h-full object-cover transition-all duration-300 group-hover:scale-102"
                  referrerPolicy="no-referrer"
                  loading="lazy"
                />

                {/* Left & Right Navigation Arrows */}
                {gallery.length > 1 && (
                  <>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePrevImage();
                      }}
                      className="absolute left-4 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-white/90 backdrop-blur-xs text-slate-800 shadow-md hover:bg-white transition-all transform hover:scale-110 active:scale-95 cursor-pointer"
                      title="Previous Image"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleNextImage();
                      }}
                      className="absolute right-4 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-white/90 backdrop-blur-xs text-slate-800 shadow-md hover:bg-white transition-all transform hover:scale-110 active:scale-95 cursor-pointer"
                      title="Next Image"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </>
                )}

                {/* Maximizer overlay */}
                <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <span className="bg-neutral-900/70 text-white text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1 backdrop-blur-xs">
                    <Maximize2 className="w-3.5 h-3.5" /> View Gallery Fullscreen
                  </span>
                </div>
              </div>

              {/* Thumbnails strip */}
              {gallery.length > 1 && (
                <div className="flex gap-2.5 overflow-x-auto py-1 scrollbar-thin scrollbar-thumb-slate-200">
                  {gallery.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveImageIdx(idx)}
                      className={`relative aspect-video w-20 sm:w-24 shrink-0 overflow-hidden border-2 transition-all ${
                        activeImageIdx === idx 
                          ? 'scale-95 shadow-md' 
                          : 'border-slate-200 opacity-60 hover:opacity-100'
                      }`}
                      style={{ 
                        borderRadius: '8px', 
                        borderColor: activeImageIdx === idx ? primaryColor : 'transparent' 
                      }}
                    >
                      <img 
                        src={img} 
                        alt={`Thumbnail ${idx + 1}`} 
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </button>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* Benefits Section */}
          {benefits.length > 0 && (
            <section className="space-y-6 bg-white p-8 border border-slate-100 shadow-xs" style={{ borderRadius: cardRadius }}>
              <div>
                <h3 className="text-2xl font-extrabold text-slate-900 tracking-tight">Why Choose Us</h3>
                <p className="text-xs text-slate-400 mt-1">Our premium standard of service delivery guarantees satisfaction.</p>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                {benefits.map((benefit: any, idx: number) => {
                  const title = benefit.title || benefit.heading || (typeof benefit === 'string' ? benefit : '');
                  const desc = benefit.description || benefit.desc || '';
                  if (!title) return null;
                  return (
                    <div 
                      key={idx} 
                      className="p-5 bg-slate-50 border border-slate-100 space-y-2 hover:bg-slate-100/50 transition-colors"
                      style={{ borderRadius: '12px' }}
                    >
                      <div className="flex items-center space-x-2 text-slate-900 font-bold text-sm">
                        <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: accentColor }} />
                        <span>{title}</span>
                      </div>
                      {desc && (
                        <p className="text-xs text-slate-500 leading-relaxed font-normal pl-6">
                          {desc}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* FAQs section */}
          {faqs.length > 0 && (
            <section className="space-y-6 bg-white p-8 border border-slate-100 shadow-xs" style={{ borderRadius: cardRadius }}>
              <div>
                <h3 className="text-2xl font-extrabold text-slate-900 tracking-tight">Frequently Asked Questions</h3>
                <p className="text-xs text-slate-400 mt-1">Everything you need to know about our dynamic service process.</p>
              </div>

              <div className="space-y-3">
                {faqs.map((faq: any, idx: number) => {
                  const q = faq.q || faq.question || '';
                  const a = faq.a || faq.answer || '';
                  if (!q || !a) return null;
                  const isOpen = openFaqIdx === idx;
                  return (
                    <div 
                      key={idx} 
                      className="border border-slate-150 overflow-hidden transition-all duration-300"
                      style={{ borderRadius: '12px' }}
                    >
                      <button
                        onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                        className="w-full p-4 flex justify-between items-center text-left font-bold text-slate-900 text-sm hover:bg-slate-50 transition-colors select-none"
                      >
                        <span>{q}</span>
                        <ChevronDown className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
                      </button>

                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.25, ease: 'easeInOut' }}
                          >
                            <div className="p-4 pt-0 border-t border-slate-100 text-xs text-slate-500 leading-relaxed font-normal bg-slate-50/50">
                              {a}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Elegant Lead Request Form */}
          <section 
            id="estimate-form" 
            ref={quoteFormRef}
            className="bg-white p-8 border border-slate-100 shadow-xs space-y-6"
            style={{ borderRadius: cardRadius }}
          >
            <div className="space-y-1">
              <h4 className="text-2xl font-extrabold tracking-tight text-slate-900">Request a Free Estimate</h4>
              <p className="text-xs text-slate-400 font-normal">
                Submit details regarding your project requirements. Our coordination team will follow up within 2 hours.
              </p>
            </div>

            <form onSubmit={handleQuoteSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Full Name *</label>
                <input 
                  type="text" 
                  required
                  placeholder="John Doe"
                  value={quoteName}
                  onChange={(e) => setQuoteName(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-900 text-xs transition-all"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Email Address *</label>
                <input 
                  type="email" 
                  required
                  placeholder="john@example.com"
                  value={quoteEmail}
                  onChange={(e) => setQuoteEmail(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-900 text-xs transition-all"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Phone Number</label>
                <input 
                  type="tel" 
                  placeholder="(555) 000-0000"
                  value={quotePhone}
                  onChange={(e) => setQuotePhone(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-900 text-xs transition-all"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Project Details & Special Instructions</label>
                <textarea 
                  placeholder="Describe dimensions, location specs, scheduling preferences, or any other details..." 
                  rows={4}
                  value={quoteNotes}
                  onChange={(e) => setQuoteNotes(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-900 text-xs transition-all"
                />
              </div>

              <div className="sm:col-span-2 pt-2">
                <button
                  type="submit"
                  disabled={isSubmittingQuote}
                  className="w-full py-4 text-white font-bold text-sm transition-all flex items-center justify-center gap-2 shadow-md hover:shadow-lg hover:scale-[1.005] active:scale-[0.995] cursor-pointer"
                  style={{ backgroundColor: primaryColor, borderRadius: buttonRadius }}
                >
                  <Send className="w-4 h-4" />
                  <span>{isSubmittingQuote ? 'Sending Request...' : 'Submit Estimate Request'}</span>
                </button>
              </div>
            </form>
          </section>

        </div>

        {/* Right column: Sticky checkout & pricing summary widget */}
        <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-6">
          
          <div 
            className="bg-white border border-slate-100 shadow-md p-8 space-y-6 overflow-hidden"
            style={{ borderRadius: cardRadius }}
          >
            {/* Header info */}
            <div>
              <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Service Summary</span>
              <h4 className="text-xl font-extrabold text-slate-900 mt-1">{serviceName}</h4>
              <p className="text-xs text-slate-400 mt-0.5">{service.category || 'Local Service'}</p>
            </div>

            {/* Custom pricing widget */}
            {!isCustomPricing && (
              <div className="space-y-4">
                <div className="border-t border-slate-100 pt-4 flex justify-between items-baseline">
                  <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">
                    {service.pricingType === 'Starting From' ? 'Starting From' : 'Total Price'}
                  </span>
                  <div className="text-right">
                    <span className="text-4xl font-extrabold tracking-tight text-slate-900" style={{ color: primaryColor }}>
                      ${service.price}
                    </span>
                    {service.pricingType === 'Hourly' && (
                      <span className="text-sm font-bold text-slate-400 ml-1">/ hr</span>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 py-4 border-t border-b border-slate-150 text-xs text-slate-500 text-left">
                  {service.duration && (
                    <div className="space-y-1">
                      <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Est. Duration</span>
                      <p className="text-sm font-extrabold text-slate-800 flex items-center gap-1">
                        <Clock className="w-4 h-4 text-slate-400" />
                        {service.duration} mins
                      </p>
                    </div>
                  )}
                  <div className="space-y-1">
                    <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Pricing Type</span>
                    <p className="text-sm font-extrabold text-slate-800 flex items-center gap-1">
                      <Tag className="w-4 h-4 text-slate-400" />
                      {service.pricingType || 'Fixed Price'}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Direct Booking CTA Section */}
            <div className="space-y-3">
              <button 
                onClick={() => navigate(`/estimate?serviceId=${service.id}`)}
                className="w-full py-4 text-white text-sm font-bold transition-all hover:scale-[1.01] active:scale-[0.99] flex items-center justify-center gap-2 shadow-md cursor-pointer"
                style={{ backgroundColor: primaryColor, borderRadius: buttonRadius }}
              >
                {isCustomPricing ? 'Request Custom Quote' : 'Book Service Online'}
                <ArrowRight className="w-4 h-4" />
              </button>

              <button 
                onClick={scrollToQuoteForm}
                className="w-full py-3.5 bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs font-bold transition-all border border-slate-200 flex items-center justify-center gap-2 cursor-pointer"
                style={{ borderRadius: buttonRadius }}
              >
                Send Message / Inquire
              </button>
            </div>

            {/* Business Contact details inside card */}
            {(settings.contactPhone || settings.contactEmail) && (
              <div className="border-t border-slate-100 pt-4 space-y-3 text-xs text-slate-500">
                <span className="text-[9px] font-black uppercase text-slate-400 tracking-widest block">Direct Contact</span>
                <div className="space-y-2">
                  {settings.contactPhone && (
                    <a href={`tel:${settings.contactPhone}`} className="flex items-center gap-2 text-slate-700 hover:text-blue-600 font-medium hover:underline">
                      <Phone className="w-3.5 h-3.5 text-slate-400" />
                      {settings.contactPhone}
                    </a>
                  )}
                  {settings.contactEmail && (
                    <a href={`mailto:${settings.contactEmail}`} className="flex items-center gap-2 text-slate-700 hover:text-blue-600 font-medium hover:underline break-all">
                      <Mail className="w-3.5 h-3.5 text-slate-400" />
                      {settings.contactEmail}
                    </a>
                  )}
                </div>
              </div>
            )}

            {/* Service Guarantee badge */}
            <div className="border-t border-slate-100 pt-4 flex items-start gap-3 text-slate-400">
              <ShieldCheck className="w-5 h-5 shrink-0" style={{ color: accentColor }} />
              <div className="text-[10px] leading-relaxed">
                <span className="font-bold text-slate-700 block">100% Satisfaction Guarantee</span>
                Fully insured specialists. We make sure the service is perfect, or we fix it free of charge.
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* Related Services Recommendation Section */}
      {relatedServices.length > 0 && (
        <section className="border-t border-slate-150 bg-white py-20 mt-12">
          <div className="container max-w-7xl mx-auto px-6 space-y-12">
            <div>
              <span className="text-xs font-black uppercase tracking-widest text-slate-400">Explore More</span>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-1">Our Related Services</h3>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {relatedServices.map((r: any) => {
                const relatedName = r.service_name || r.name || '';
                const rSlug = r.slug || relatedName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
                const relatedImage = r.featuredImage || r.featured_image;
                return (
                  <Link 
                    key={r.id}
                    to={`/services/${rSlug}`}
                    className="p-5 bg-slate-50/50 hover:bg-white border border-slate-150 hover:border-slate-200 group transition-all duration-300 shadow-2xs hover:shadow-md flex flex-col justify-between"
                    style={{ borderRadius: cardRadius }}
                  >
                    <div>
                      <div className="aspect-video rounded-xl overflow-hidden border border-slate-150 mb-4 relative bg-slate-100">
                        {relatedImage ? (
                          <img 
                            src={relatedImage} 
                            alt={relatedName} 
                            className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-300"
                            referrerPolicy="no-referrer"
                            loading="lazy"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-slate-300 bg-slate-100">
                            <Sparkles className="w-8 h-8" />
                          </div>
                        )}
                      </div>
                      <div className="space-y-1.5">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{r.category || 'Service'}</span>
                        <h4 className="font-extrabold text-slate-900 text-lg group-hover:text-blue-600 transition-colors">
                          {relatedName}
                        </h4>
                        <p className="text-xs text-slate-500 font-normal line-clamp-2 leading-relaxed">
                          {r.shortDescription || r.description}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs font-black mt-5" style={{ color: primaryColor }}>
                      <span>View Details</span>
                      <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Lightbox Modal overlay with Slider support */}
      <AnimatePresence>
        {lightboxIndex !== null && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/95 z-50 flex flex-col items-center justify-center p-4 sm:p-6 select-none cursor-default"
            onClick={() => setLightboxIndex(null)}
          >
            {/* Close button */}
            <button 
              onClick={() => setLightboxIndex(null)}
              className="absolute top-4 right-4 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
              title="Close Fullscreen"
            >
              <X className="w-6 h-6" />
            </button>

            {/* Main Image Slider Frame in Lightbox */}
            <div className="relative max-h-[80vh] max-w-[90vw] flex items-center justify-center">
              <motion.img 
                key={lightboxIndex}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.25 }}
                src={gallery[lightboxIndex]} 
                alt={`${serviceName} fullscreen preview ${lightboxIndex + 1}`} 
                className="max-h-[80vh] max-w-[90vw] object-contain rounded-xl border border-white/10 shadow-2xl"
                referrerPolicy="no-referrer"
                onClick={(e) => e.stopPropagation()}
              />

              {/* Slider Arrows in Lightbox */}
              {gallery.length > 1 && (
                <>
                  <button
                    onClick={handleLightboxPrev}
                    className="absolute -left-12 sm:left-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all transform hover:scale-105 active:scale-95 cursor-pointer"
                    title="Previous Image"
                  >
                    <ChevronLeft className="w-6 h-6" />
                  </button>
                  <button
                    onClick={handleLightboxNext}
                    className="absolute -right-12 sm:right-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all transform hover:scale-105 active:scale-95 cursor-pointer"
                    title="Next Image"
                  >
                    <ChevronRight className="w-6 h-6" />
                  </button>
                </>
              )}
            </div>

            {/* Gallery Info in Lightbox */}
            {gallery.length > 0 && (
              <div className="absolute bottom-6 flex flex-col items-center text-center space-y-2">
                <span className="text-white/90 text-sm font-semibold">
                  {serviceName}
                </span>
                {gallery.length > 1 && (
                  <span className="text-white/60 text-xs font-mono">
                    {lightboxIndex + 1} of {gallery.length}
                  </span>
                )}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
