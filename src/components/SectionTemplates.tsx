import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Phone, Mail, MapPin, Clock, ArrowRight, ShieldCheck, Check, Star, 
  Play, ChevronDown, ChevronRight, Send, Search, Sparkles, AlertCircle,
  Briefcase, Wrench, Award, ThumbsUp
} from 'lucide-react';
import { SectionStyle } from '../hooks/useSiteSettings';

interface TemplateProps {
  settings: any;
  style: SectionStyle;
  getSectionStyles: (id: string) => any;
  SectionBackdrop: React.ComponentType<{ sectionId: string }>;
  animationVariants: any;
  sectionId: string;
}

// Helper to resolve Tailwind card style based on user settings
const getCardStyleClass = (cardStyle: string | undefined, defaultStyle = 'bg-white border border-slate-200 shadow-sm') => {
  if (!cardStyle) return defaultStyle;
  switch (cardStyle) {
    case 'flat':
      return 'bg-slate-50 border-0 shadow-none';
    case 'bordered':
      return 'bg-transparent border border-slate-200 shadow-none';
    case 'shadowed':
      return 'bg-white border border-slate-100 shadow-lg hover:shadow-xl transition-all';
    case 'glass':
      return 'bg-white/60 backdrop-blur-md border border-white/20 shadow-md';
    default:
      return defaultStyle;
  }
};

// Helper to resolve Tailwind button style based on user settings
const getButtonStyleClass = (buttonStyle: string | undefined, defaultStyle = 'rounded-xl') => {
  if (!buttonStyle) return defaultStyle;
  switch (buttonStyle) {
    case 'rounded-none':
      return 'rounded-none';
    case 'rounded-lg':
      return 'rounded-lg';
    case 'rounded-xl':
      return 'rounded-xl';
    case 'rounded-full':
    case 'pill':
      return 'rounded-full';
    default:
      return defaultStyle;
  }
};

// ----------------------------------------------------
// 1. HERO SECTION TEMPLATES
// ----------------------------------------------------
export const HeroTemplates = ({ settings, style, SectionBackdrop, animationVariants, sectionId }: TemplateProps) => {
  const templateId = style.templateId || 'template_1';
  const headingColor = style.headingColor || '#0f172a';
  const descriptionColor = style.descriptionColor || '#475569';
  const accentColor = style.accentColorOverride || settings.accentColor || '#10B981';
  const buttonBg = style.buttonColorOverride || settings.primaryColor || '#2563EB';
  const btnStyle = getButtonStyleClass(style.buttonStyle);

  const renderBadge = () => {
    if (!settings.heroBadge) return null;
    return (
      <span 
        className="text-xs font-extrabold uppercase tracking-widest px-3 py-1 bg-slate-100/40 border border-slate-200/20 rounded-full inline-block" 
        style={{ color: accentColor }}
      >
        {settings.heroBadge}
      </span>
    );
  };

  const renderCTAButtons = () => {
    return (
      <div className={`flex flex-wrap gap-4 ${style.textAlignment === 'center' ? 'justify-center' : style.textAlignment === 'right' ? 'justify-end' : 'justify-start'}`}>
        <a
          href="/estimate"
          className={`px-8 py-4 text-white font-bold hover:brightness-110 transition-all shadow-md hover:shadow-lg inline-flex items-center gap-2 ${btnStyle}`}
          style={{ backgroundColor: buttonBg }}
        >
          {settings.ctaButton || "Get Free Estimate"}
          <ArrowRight className="w-5 h-5" />
        </a>
        {settings.heroPhone && (
          <a
            href={`tel:${settings.heroPhone}`}
            className={`px-8 py-4 bg-slate-100/80 backdrop-blur-xs hover:bg-slate-200/80 text-slate-900 font-bold transition-all border border-slate-200/30 inline-flex items-center gap-2 ${btnStyle}`}
          >
            <Phone className="w-5 h-5 text-slate-500" style={{ color: buttonBg }} />
            {settings.heroPhone}
          </a>
        )}
      </div>
    );
  };

  const renderRating = () => {
    if (!settings.heroRating) return null;
    return (
      <div className={`flex items-center gap-2 ${style.textAlignment === 'center' ? 'justify-center' : style.textAlignment === 'right' ? 'justify-end' : 'justify-start'}`}>
        <div className="flex text-amber-500">
          {[...Array(5)].map((_, i) => (
            <Star key={i} className="w-4 h-4 fill-current" />
          ))}
        </div>
        <span className="text-sm font-semibold text-slate-500" style={{ color: descriptionColor }}>
          {settings.heroRating} Star Rated Services
        </span>
      </div>
    );
  };

  const renderStats = () => {
    if (!settings.heroStats || settings.heroStats.length === 0) return null;
    return (
      <div className="grid grid-cols-2 gap-6 pt-6 border-t border-slate-100/30">
        {settings.heroStats.map((stat: any, idx: number) => (
          <div key={idx}>
            <span className="block text-2xl md:text-3xl font-extrabold" style={{ color: headingColor }}>
              {stat.value}
            </span>
            <span className="text-xs text-slate-500 font-bold uppercase tracking-wide" style={{ color: descriptionColor }}>
              {stat.label}
            </span>
          </div>
        ))}
      </div>
    );
  };

  const textAlignmentClass = style.textAlignment === 'center' ? 'text-center' : style.textAlignment === 'right' ? 'text-right' : 'text-left';

  // Template 1: Classic Minimalist Hero (No secondary image, overlaying main background)
  if (templateId === 'template_1') {
    return (
      <div className="relative z-10 w-full flex flex-col justify-center py-12 md:py-20 min-h-[55vh]">
        <motion.div 
          className={`max-w-4xl space-y-6 ${style.textAlignment === 'center' ? 'mx-auto text-center' : style.textAlignment === 'right' ? 'ml-auto text-right' : 'text-left'}`}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={animationVariants}
        >
          {renderBadge()}
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-tight" style={{ color: headingColor }}>
            {settings.heroTitle}
          </h1>
          <p className="text-lg text-slate-600 max-w-2xl leading-relaxed" style={{ color: descriptionColor }}>
            {settings.heroSubtitle}
          </p>
          {renderCTAButtons()}
          {renderRating()}
          {renderStats()}
        </motion.div>
      </div>
    );
  }

  // Template 2: Centered Elegant
  if (templateId === 'template_2') {
    return (
      <div className="flex flex-col items-center justify-center text-center relative z-10 w-full max-w-4xl mx-auto space-y-8">
        <motion.div 
          className="space-y-6 w-full text-center"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={animationVariants}
        >
          {renderBadge()}
          <h1 className="text-4xl md:text-7xl font-extrabold tracking-tight leading-tight" style={{ color: headingColor }}>
            {settings.heroTitle}
          </h1>
          <p className="text-xl text-slate-600 max-w-3xl mx-auto leading-relaxed" style={{ color: descriptionColor }}>
            {settings.heroSubtitle}
          </p>
          {renderCTAButtons()}
          <div className="flex flex-col items-center justify-center gap-4 pt-2">
            {renderRating()}
            <div className="w-full max-w-md mx-auto">
              {renderStats()}
            </div>
          </div>
        </motion.div>
        
        {settings.heroImage && (
          <motion.div 
            className="w-full relative pt-4"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={animationVariants}
          >
            <div className="absolute -inset-3 bg-gradient-to-r from-blue-500/10 to-teal-500/10 rounded-3xl blur-2xl opacity-50"></div>
            <img 
              src={settings.heroImage} 
              alt="Hero Preview Centered" 
              className="relative w-full aspect-[21/9] object-cover shadow-2xl border border-slate-100" 
              style={{ borderRadius: `${style.borderRadius || 24}px` }}
            />
          </motion.div>
        )}
      </div>
    );
  }

  // Template 3: Full-height Hero with Glass Card
  if (templateId === 'template_3') {
    return (
      <div className="flex items-center min-h-[75vh] relative z-10 w-full">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8">
          <motion.div 
            className={`lg:col-span-8 xl:col-span-6 p-8 sm:p-12 bg-white/80 backdrop-blur-md border border-white/30 shadow-2xl ${textAlignmentClass}`}
            style={{ borderRadius: `${style.borderRadius || 24}px` }}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={animationVariants}
          >
            <div className="space-y-6">
              {renderBadge()}
              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight" style={{ color: headingColor }}>
                {settings.heroTitle}
              </h1>
              <p className="text-base sm:text-lg text-slate-700 leading-relaxed" style={{ color: descriptionColor }}>
                {settings.heroSubtitle}
              </p>
              {renderCTAButtons()}
              <div className="pt-4 border-t border-slate-200/40 space-y-3">
                {renderRating()}
                {renderStats()}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  // Template 4: Minimal Stark/Grid Accent
  if (templateId === 'template_4') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center relative z-10 w-full py-12">
        <motion.div 
          className={`space-y-8 ${textAlignmentClass}`}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={animationVariants}
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 border border-neutral-300 rounded-full text-xs font-mono font-bold uppercase tracking-wider bg-white">
            <span className="w-2 h-2 rounded-full bg-blue-600 animate-ping"></span>
            {settings.heroBadge || "Live Status: Available"}
          </div>
          <h1 className="text-4xl md:text-6xl font-black tracking-tight leading-none text-slate-900" style={{ color: headingColor }}>
            {settings.heroTitle}
          </h1>
          <p className="text-lg text-slate-500 font-mono" style={{ color: descriptionColor }}>
            {settings.heroSubtitle}
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <a
              href="/estimate"
              className={`px-8 py-4 bg-slate-900 text-white font-mono uppercase tracking-widest text-xs font-bold hover:bg-slate-800 transition-all text-center ${btnStyle}`}
            >
              {settings.ctaButton || "Book Dispatch"}
            </a>
            {settings.heroPhone && (
              <a
                href={`tel:${settings.heroPhone}`}
                className={`px-8 py-4 border-2 border-slate-900 text-slate-900 font-mono uppercase tracking-widest text-xs font-bold hover:bg-slate-50 transition-all text-center ${btnStyle}`}
              >
                Call: {settings.heroPhone}
              </a>
            )}
          </div>
          {renderRating()}
        </motion.div>
        
        <motion.div 
          className="relative bg-slate-100 p-8 border-4 border-slate-900 flex flex-col justify-between aspect-square"
          style={{ borderRadius: `${style.borderRadius || 0}px` }}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={animationVariants}
        >
          <div className="font-mono text-xs space-y-2 text-slate-600">
            <div className="text-slate-400">// EXPERT SERVICE DIRECT</div>
            <div>STATUS: READY TO DISPATCH</div>
            <div>LOCATION: DETAILED SERVICE COVERAGE</div>
          </div>
          
          <img 
            src={settings.heroImage} 
            alt="Stark Minimal Background" 
            className="w-full h-1/2 object-cover border-2 border-slate-900"
            style={{ borderRadius: `${style.borderRadius ? style.borderRadius / 2 : 0}px` }}
          />
          
          <div className="flex flex-wrap justify-between items-end border-t border-slate-300 pt-4 gap-4">
            {settings.heroStats && settings.heroStats.length > 0 ? (
              settings.heroStats.map((stat: any, idx: number) => (
                <div key={idx}>
                  <div className="text-2xl font-black text-slate-900">{stat.value}</div>
                  <div className="text-[10px] font-mono text-slate-500 uppercase">{stat.label}</div>
                </div>
              ))
            ) : (
              <div>
                <div className="text-3xl font-black text-slate-900">5★</div>
                <div className="text-[10px] font-mono text-slate-500">2,500+ SERVED</div>
              </div>
            )}
            <div className="text-slate-400 font-mono text-[10px]">VERIFIED OK</div>
          </div>
        </motion.div>
      </div>
    );
  }

  // Template 5: Modern Bento Grid Collage
  if (templateId === 'template_5') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10 w-full">
        <motion.div 
          className={`lg:col-span-6 space-y-6 ${textAlignmentClass}`}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={animationVariants}
        >
          {renderBadge()}
          <h1 className="text-4xl md:text-6xl font-black tracking-tight leading-tight" style={{ color: headingColor }}>
            {settings.heroTitle}
          </h1>
          <p className="text-lg text-slate-500 leading-relaxed" style={{ color: descriptionColor }}>
            {settings.heroSubtitle}
          </p>
          {renderCTAButtons()}
          {renderRating()}
          <div className="pt-4 max-w-sm">
            {renderStats()}
          </div>
        </motion.div>
        
        <motion.div 
          className="lg:col-span-6 grid grid-cols-12 gap-4"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={animationVariants}
        >
          {/* Bento Box 1 */}
          <div 
            className="col-span-8 bg-slate-100 aspect-video rounded-3xl overflow-hidden shadow-md relative group border border-slate-200/50"
            style={{ borderRadius: `${style.borderRadius || 24}px` }}
          >
            <img src={settings.heroImage} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" alt="Bento grid 1" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent p-4 flex items-end">
              <span className="text-white text-xs font-bold">Guaranteed Performance</span>
            </div>
          </div>
          
          {/* Bento Box 2 */}
          <div 
            className="col-span-4 bg-blue-600 flex flex-col justify-between p-5 text-white shadow-md"
            style={{ 
              backgroundColor: buttonBg,
              borderRadius: `${style.borderRadius || 24}px`
            }}
          >
            <Sparkles className="w-6 h-6 text-white/80 animate-spin" style={{ animationDuration: '6s' }} />
            <div>
              <div className="text-2xl font-black leading-none">100%</div>
              <div className="text-[9px] uppercase tracking-wider text-white/75 font-extrabold mt-1">Insured & Protected</div>
            </div>
          </div>

          {/* Bento Box 3 */}
          <div 
            className="col-span-4 bg-teal-500 flex flex-col justify-between p-5 text-white shadow-md"
            style={{ 
              backgroundColor: accentColor,
              borderRadius: `${style.borderRadius || 24}px`
            }}
          >
            <Clock className="w-6 h-6 text-white/80" />
            <div>
              <div className="text-lg font-black leading-none">Fast</div>
              <div className="text-[9px] uppercase tracking-wider text-white/75 font-extrabold mt-1">Response Time</div>
            </div>
          </div>

          {/* Bento Box 4 */}
          <div 
            className="col-span-8 bg-slate-50 aspect-video rounded-3xl overflow-hidden shadow-md relative group border border-slate-200/50"
            style={{ borderRadius: `${style.borderRadius || 24}px` }}
          >
            <img src={settings.aboutImage || settings.heroImage} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" alt="Bento grid 2" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent p-4 flex items-end">
              <span className="text-white text-xs font-bold">Licensed Specialists</span>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  return null;
};

// ----------------------------------------------------
// 2. SERVICES SECTION TEMPLATES
// ----------------------------------------------------
export const ServicesTemplates = ({ settings, style, SectionBackdrop, animationVariants, sectionId }: TemplateProps) => {
  const templateId = style.templateId || 'template_1';
  const headingColor = style.headingColor || '#0f172a';
  const descriptionColor = style.descriptionColor || '#475569';
  const accentColor = style.accentColorOverride || settings.accentColor || '#10B981';
  const buttonBg = style.buttonColorOverride || settings.primaryColor || '#2563EB';
  const btnStyle = getButtonStyleClass(style.buttonStyle);
  const cardRadiusClass = style.borderRadius !== undefined ? `${style.borderRadius}px` : '16px';
  const cardStyleClass = getCardStyleClass(style.cardStyle);

  const services = settings.services || [];

  const renderHeader = () => (
    <div className="max-w-3xl mx-auto space-y-4 text-center mb-12">
      <span className="text-xs font-extrabold uppercase tracking-widest px-3 py-1 bg-slate-100 rounded-full inline-block" style={{ color: buttonBg }}>
        OUR OFFERINGS
      </span>
      <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight mt-2" style={{ color: headingColor }}>
        Our Services
      </h2>
      <p className="text-lg text-slate-500 max-w-2xl mx-auto leading-relaxed" style={{ color: descriptionColor }}>
        We provide premium and fully-insured property solutions. Choose a service category to learn more.
      </p>
      <div className="pt-2">
        <a 
          href="/estimate"
          className={`px-6 py-3 text-white font-bold inline-flex items-center gap-2 hover:brightness-110 transition-all shadow-md ${btnStyle}`}
          style={{ backgroundColor: buttonBg }}
        >
          {settings.ctaButtonText || settings.ctaButton || "Get Free Estimate"}
          <ArrowRight className="w-4 h-4" />
        </a>
      </div>
    </div>
  );

  if (services.length === 0) {
    return (
      <div className="text-center py-10 z-10 relative">
        <AlertCircle className="w-8 h-8 mx-auto text-slate-400 mb-2" />
        <p className="text-slate-500">No public services configured in catalog yet.</p>
      </div>
    );
  }

  const renderServiceCard = (service: any, idx: number, cardClass = "") => {
    const serviceImg = service.featuredImage || service.image || service.imageUrl;
    const serviceTitle = service.service_name || service.name;
    const serviceDesc = service.shortDescription || service.description;

    return (
      <motion.div 
        key={service.id || idx}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={animationVariants}
        className={`${cardStyleClass} overflow-hidden flex flex-col h-full group ${cardClass}`}
        style={{ borderRadius: cardRadiusClass }}
      >
        <div className="aspect-[16/10] overflow-hidden relative bg-slate-50 border-b border-slate-100">
          {serviceImg ? (
            <img 
              src={serviceImg} 
              alt={serviceTitle} 
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 p-4">
              <Sparkles className="w-8 h-8 mb-2 opacity-50" style={{ color: buttonBg }} />
              <span className="text-[10px] font-bold tracking-wider uppercase text-slate-400">Premium Service</span>
            </div>
          )}
          {settings.servicesShowPrice && service.price && !(service.pricingType === 'Custom' || (service.pricingType && service.pricingType.toLowerCase().includes('custom'))) && (
            <span 
              className="absolute top-4 right-4 px-3 py-1 text-xs font-black text-white rounded-full shadow-md"
              style={{ backgroundColor: buttonBg }}
            >
              ${service.price}
            </span>
          )}
        </div>
        <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <h4 className="text-xl font-bold text-slate-900 group-hover:text-blue-600 transition-colors" style={{ color: headingColor }}>
              {serviceTitle}
            </h4>
            <p className="text-slate-500 text-sm leading-relaxed line-clamp-3" style={{ color: descriptionColor }}>
              {serviceDesc}
            </p>
          </div>
          
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
            {!(service.pricingType === 'Custom' || (service.pricingType && service.pricingType.toLowerCase().includes('custom'))) && service.duration && (
              <span className="text-xs text-slate-400 inline-flex items-center gap-1 font-semibold shrink-0">
                <Clock className="w-3.5 h-3.5" />
                {service.duration} mins
              </span>
            )}
            <a 
              href={`/services/${service.slug || service.id}`}
              className={`px-4 py-2 text-xs font-extrabold text-white flex items-center justify-center gap-1.5 hover:brightness-110 transition-all ${btnStyle}`}
              style={{ backgroundColor: buttonBg }}
            >
              {settings.servicesButtonText || "Book Service Now"}
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </motion.div>
    );
  };

  // Template 1: Classic Card Grid - SERVICES DEFAULT
  if (templateId === 'template_1') {
    return (
      <div className="space-y-12 relative z-10 w-full text-center">
        {renderHeader()}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 text-left">
          {services.map((service: any, idx: number) => renderServiceCard(service, idx))}
        </div>
      </div>
    );
  }

  // Template 2: Interactive Service Rows List
  if (templateId === 'template_2') {
    return (
      <div className="space-y-12 relative z-10 w-full">
        {renderHeader()}
        <div className="space-y-4">
          {services.map((service: any, idx: number) => (
            <motion.div
              key={service.id || idx}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={animationVariants}
              className={`p-6 border border-slate-200/60 bg-white hover:shadow-lg transition-all flex flex-col md:flex-row items-center gap-6 justify-between group ${cardStyleClass}`}
              style={{ borderRadius: cardRadiusClass }}
            >
              {service.imageUrl && (
                <img 
                  src={service.imageUrl} 
                  className="w-20 h-20 rounded-xl object-cover shrink-0" 
                  alt="Service Thumbnail" 
                />
              )}
              <div className="flex-1 text-center md:text-left space-y-1">
                <h4 className="text-lg font-bold text-slate-900" style={{ color: headingColor }}>
                  {service.service_name || service.name}
                </h4>
                <p className="text-sm text-slate-500 line-clamp-2 max-w-2xl" style={{ color: descriptionColor }}>
                  {service.description}
                </p>
              </div>
              <div className="flex items-center gap-6 shrink-0 w-full md:w-auto justify-between md:justify-end">
                <div className="text-right">
                  {!(service.pricingType === 'Custom' || (service.pricingType && service.pricingType.toLowerCase().includes('custom'))) && (
                    <>
                      {settings.servicesShowPrice && service.price && (
                        <span className="block font-black text-slate-900 text-md" style={{ color: accentColor }}>
                          ${service.price}
                        </span>
                      )}
                      {service.duration && (
                        <span className="text-xs text-slate-400 font-mono">
                          {service.duration} mins
                        </span>
                      )}
                    </>
                  )}
                </div>
                <a 
                  href={`/services/${service.slug || service.id}`}
                  className={`w-10 h-10 rounded-full flex items-center justify-center text-white transition-all group-hover:scale-110`}
                  style={{ backgroundColor: buttonBg }}
                >
                  <ArrowRight className="w-5 h-5" />
                </a>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    );
  }

  // Template 3: Alternating Row Blocks
  if (templateId === 'template_3') {
    return (
      <div className="space-y-12 relative z-10 w-full">
        {renderHeader()}
        <div className="space-y-16">
          {services.map((service: any, idx: number) => {
            const isEven = idx % 2 === 0;
            return (
              <motion.div
                key={service.id || idx}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={animationVariants}
                className={`grid grid-cols-1 lg:grid-cols-12 gap-8 items-center ${cardStyleClass} p-8`}
                style={{ borderRadius: cardRadiusClass }}
              >
                <div className={`lg:col-span-5 ${isEven ? 'lg:order-1' : 'lg:order-2'}`}>
                  {service.imageUrl && (
                    <img 
                      src={service.imageUrl} 
                      className="w-full aspect-video object-cover shadow-md"
                      style={{ borderRadius: `${parseInt(cardRadiusClass) / 2}px` }}
                      alt="Service Detail Layout" 
                    />
                  )}
                </div>
                <div className={`lg:col-span-7 space-y-4 text-left ${isEven ? 'lg:order-2' : 'lg:order-1'}`}>
                  <div className="flex justify-between items-start">
                    <h4 className="text-2xl font-extrabold text-slate-900" style={{ color: headingColor }}>
                      {service.service_name || service.name}
                    </h4>
                    {settings.servicesShowPrice && service.price && !(service.pricingType === 'Custom' || (service.pricingType && service.pricingType.toLowerCase().includes('custom'))) && (
                      <span className="px-3 py-1 bg-slate-100 text-slate-800 text-xs font-bold rounded-full">
                        ${service.price}
                      </span>
                    )}
                  </div>
                  <p className="text-slate-600 leading-relaxed" style={{ color: descriptionColor }}>
                    {service.description}
                  </p>
                  <div className="flex gap-4 items-center">
                    {!(service.pricingType === 'Custom' || (service.pricingType && service.pricingType.toLowerCase().includes('custom'))) && service.duration && (
                      <span className="text-xs text-slate-400 inline-flex items-center gap-1 font-semibold">
                        <Clock className="w-3.5 h-3.5" />
                        {service.duration} mins
                      </span>
                    )}
                    <a 
                      href="/estimate"
                      className={`px-5 py-2 text-white font-bold text-xs hover:brightness-110 transition-all ${btnStyle}`}
                      style={{ backgroundColor: buttonBg }}
                    >
                      {settings.servicesButtonText || "Book This Service"}
                    </a>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    );
  }

  // Template 4: Bento Service Box
  if (templateId === 'template_4') {
    return (
      <div className="space-y-12 relative z-10 w-full">
        {renderHeader()}
        <div className="grid grid-cols-1 md:grid-cols-6 gap-6">
          {services.map((service: any, idx: number) => {
            // Determine bento width (e.g. first two are 3-col, rest are 2-col or alternating)
            const bentoSpan = idx === 0 || idx === 1 ? 'md:col-span-3' : 'md:col-span-2';
            return renderServiceCard(service, idx, bentoSpan);
          })}
        </div>
      </div>
    );
  }

  // Template 5: Carousel Cards Slider
  if (templateId === 'template_5') {
    return (
      <div className="space-y-12 relative z-10 w-full">
        {renderHeader()}
        <div className="overflow-hidden">
          <div className="flex gap-6 overflow-x-auto pb-6 scrollbar-thin scrollbar-thumb-slate-200 snap-x snap-mandatory">
            {services.map((service: any, idx: number) => (
              <div key={service.id || idx} className="w-[300px] sm:w-[350px] shrink-0 snap-start">
                {renderServiceCard(service, idx)}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return null;
};

// ----------------------------------------------------
// 3. WHY CHOOSE US SECTION TEMPLATES
// ----------------------------------------------------
export const WhyChooseUsTemplates = ({ settings, style, SectionBackdrop, animationVariants, sectionId }: TemplateProps) => {
  const templateId = style.templateId || 'template_1';
  const headingColor = style.headingColor || '#0f172a';
  const descriptionColor = style.descriptionColor || '#475569';
  const accentColor = style.accentColorOverride || settings.accentColor || '#10B981';
  const buttonBg = style.buttonColorOverride || settings.primaryColor || '#2563EB';
  const cardRadiusClass = style.borderRadius !== undefined ? `${style.borderRadius}px` : '16px';
  const cardStyleClass = getCardStyleClass(style.cardStyle);

  const features = settings.features || [];

  const resolveIcon = (iconName: string) => {
    switch (iconName) {
      case 'ShieldCheck':
        return <ShieldCheck className="w-6 h-6" />;
      case 'Clock':
        return <Clock className="w-6 h-6" />;
      case 'Award':
        return <Award className="w-6 h-6" />;
      case 'ThumbsUp':
        return <ThumbsUp className="w-6 h-6" />;
      default:
        return <Sparkles className="w-6 h-6" />;
    }
  };

  const renderHeader = () => (
    <div className="max-w-3xl mx-auto space-y-4 text-center mb-12">
      <span className="text-xs font-extrabold uppercase tracking-widest px-3 py-1 bg-slate-100 rounded-full inline-block" style={{ color: buttonBg }}>
        WHY CHOOSE US
      </span>
      <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight mt-2" style={{ color: headingColor }}>
        {settings.whyChooseUsTitle || `The ${settings.companyName || "ServiceFlow"} Standard`}
      </h2>
      <p className="text-lg text-slate-500 max-w-2xl mx-auto leading-relaxed" style={{ color: descriptionColor }}>
        {settings.whyChooseUsDesc || "We differentiate ourselves through transparency, professional training, and eco-friendly standards."}
      </p>
    </div>
  );

  if (features.length === 0) {
    return null;
  }

  // Template 1: Grid of Badges/Cards - WHY CHOOSE US DEFAULT
  if (templateId === 'template_1') {
    return (
      <div className="space-y-12 relative z-10 w-full text-center">
        {renderHeader()}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-left">
          {features.map((feat: any, idx: number) => (
            <motion.div 
              key={idx} 
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={animationVariants}
              className={`p-8 border border-slate-200/60 flex gap-5 items-start text-left hover:shadow-lg transition-all ${cardStyleClass}`}
              style={{ borderRadius: cardRadiusClass }}
            >
              <div 
                className="p-3 shrink-0 rounded-xl"
                style={{ backgroundColor: `${buttonBg}10`, color: buttonBg }}
              >
                {resolveIcon(feat.icon)}
              </div>
              <div className="space-y-2">
                <h4 className="text-xl font-bold text-slate-900" style={{ color: headingColor }}>
                  {feat.title}
                </h4>
                <p className="text-slate-500 text-sm leading-relaxed" style={{ color: descriptionColor }}>
                  {feat.desc}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    );
  }

  // Template 2: Feature Split Column
  if (templateId === 'template_2') {
    return (
      <div className="relative z-10 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 text-left">
          <div className="lg:col-span-5 space-y-4">
            <span className="text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-slate-100" style={{ color: accentColor }}>
              WHY CHOOSE US
            </span>
            <h3 className="text-3xl md:text-4xl font-extrabold leading-tight" style={{ color: headingColor }}>
              {settings.whyChooseUsTitle || `The ${settings.companyName || "ServiceFlow"} Standard`}
            </h3>
            <p className="text-slate-500 leading-relaxed" style={{ color: descriptionColor }}>
              {settings.whyChooseUsDesc || "We differentiate ourselves through transparency, professional training, and eco-friendly standards."}
            </p>
          </div>
          <div className="lg:col-span-7 space-y-4">
            {features.map((feat: any, idx: number) => (
              <motion.div
                key={idx}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={animationVariants}
                className={`p-5 flex gap-4 items-center bg-white border border-slate-200/60 ${cardStyleClass}`}
                style={{ borderRadius: cardRadiusClass }}
              >
                <div className="w-10 h-10 rounded-full flex items-center justify-center text-white" style={{ backgroundColor: buttonBg }}>
                  {resolveIcon(feat.icon)}
                </div>
                <div>
                  <h5 className="font-bold text-slate-900 text-base" style={{ color: headingColor }}>{feat.title}</h5>
                  <p className="text-slate-500 text-xs" style={{ color: descriptionColor }}>{feat.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Template 3: Numbered Horizontal Timeline
  if (templateId === 'template_3') {
    return (
      <div className="space-y-12 relative z-10 w-full">
        {renderHeader()}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feat: any, idx: number) => (
            <motion.div
              key={idx}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={animationVariants}
              className={`p-6 text-center space-y-4 relative ${cardStyleClass}`}
              style={{ borderRadius: cardRadiusClass }}
            >
              <div className="w-12 h-12 mx-auto rounded-full bg-slate-100 flex items-center justify-center font-black text-xl text-slate-800" style={{ color: buttonBg, backgroundColor: `${buttonBg}10` }}>
                0{idx + 1}
              </div>
              <h4 className="font-bold text-slate-900 text-lg" style={{ color: headingColor }}>{feat.title}</h4>
              <p className="text-slate-500 text-xs leading-relaxed" style={{ color: descriptionColor }}>{feat.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    );
  }

  // Template 4: Wide Chevron Card List
  if (templateId === 'template_4') {
    return (
      <div className="space-y-12 relative z-10 w-full text-left">
        {renderHeader()}
        <div className="space-y-4">
          {features.map((feat: any, idx: number) => (
            <motion.div
              key={idx}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={animationVariants}
              className={`p-6 flex items-center justify-between border border-slate-200/50 bg-white hover:border-slate-300 transition-colors ${cardStyleClass}`}
              style={{ borderRadius: cardRadiusClass }}
            >
              <div className="flex items-center gap-6">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ color: accentColor, backgroundColor: `${accentColor}10` }}>
                  {resolveIcon(feat.icon)}
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-lg" style={{ color: headingColor }}>{feat.title}</h4>
                  <p className="text-slate-500 text-sm hidden sm:block" style={{ color: descriptionColor }}>{feat.desc}</p>
                </div>
              </div>
              <Check className="w-5 h-5 text-emerald-500 shrink-0" style={{ color: accentColor }} />
            </motion.div>
          ))}
        </div>
      </div>
    );
  }

  // Template 5: Stat-centric Bento Grid
  if (templateId === 'template_5') {
    return (
      <div className="space-y-12 relative z-10 w-full">
        {renderHeader()}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 text-left">
          <div className="md:col-span-8 bg-slate-900 p-8 text-white flex flex-col justify-between" style={{ backgroundColor: buttonBg, borderRadius: cardRadiusClass }}>
            <Sparkles className="w-8 h-8 text-white/80" />
            <div className="space-y-2 mt-8">
              <h3 className="text-2xl sm:text-3xl font-black">{settings.whyChooseUsTitle || "Elite Performance Rating"}</h3>
              <p className="text-white/80 text-sm leading-relaxed max-w-lg">
                {settings.whyChooseUsDesc || "We focus on standard procedures, active response times, and white-glove cleanout finishing for all local customers."}
              </p>
            </div>
          </div>
          
          {features.map((feat: any, idx: number) => (
            <motion.div
              key={idx}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={animationVariants}
              className={`md:col-span-4 p-6 flex flex-col justify-between bg-white border border-slate-200/60 ${cardStyleClass}`}
              style={{ borderRadius: cardRadiusClass }}
            >
              <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ color: accentColor, backgroundColor: `${accentColor}10` }}>
                {resolveIcon(feat.icon)}
              </div>
              <div className="space-y-1 mt-6">
                <h4 className="font-bold text-slate-900 text-base" style={{ color: headingColor }}>{feat.title}</h4>
                <p className="text-slate-500 text-xs leading-relaxed" style={{ color: descriptionColor }}>{feat.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    );
  }

  return null;
};

// ----------------------------------------------------
// 4. ABOUT SECTION TEMPLATES
// ----------------------------------------------------
export const AboutTemplates = ({ settings, style, SectionBackdrop, animationVariants, sectionId }: TemplateProps) => {
  const templateId = style.templateId || 'template_1';
  const headingColor = style.headingColor || '#0f172a';
  const descriptionColor = style.descriptionColor || '#475569';
  const accentColor = style.accentColorOverride || settings.accentColor || '#10B981';
  const buttonBg = style.buttonColorOverride || settings.primaryColor || '#2563EB';
  const cardRadiusClass = style.borderRadius !== undefined ? `${style.borderRadius}px` : '16px';
  const cardStyleClass = getCardStyleClass(style.cardStyle);

  const textAlignmentClass = style.textAlignment === 'center' ? 'text-center' : style.textAlignment === 'right' ? 'text-right' : 'text-left';

  // Template 1: Standard Editorial Split (Left Image with Experience Badge, Right Content)
  if (templateId === 'template_1') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10 w-full text-left">
        <div className="lg:col-span-5 relative">
          <div className="relative">
            <img 
              src={settings.aboutImage} 
              alt="About Us" 
              className="w-full object-cover aspect-[4/5] shadow-2xl"
              style={{ borderRadius: cardRadiusClass }}
            />
            {settings.aboutExperience && (
              <div 
                className="absolute -bottom-6 -right-6 p-6 shadow-xl text-white font-bold hidden sm:block max-w-[200px]"
                style={{ backgroundColor: buttonBg, borderRadius: cardRadiusClass }}
              >
                <span className="block text-3xl font-extrabold leading-none mb-1">Crew</span>
                <span className="text-xs uppercase tracking-wider text-white/90">{settings.aboutExperience}</span>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-7 space-y-6">
          <span className="text-xs font-bold uppercase tracking-widest px-3 py-1 bg-slate-100 rounded-full inline-block" style={{ color: accentColor }}>
            ABOUT US
          </span>
          <h3 className="text-3xl md:text-4xl font-extrabold text-slate-900 leading-tight" style={{ color: headingColor }}>
            {settings.aboutTitle || "About Us Title"}
          </h3>
          <p className="text-slate-600 text-base leading-relaxed" style={{ color: descriptionColor }}>
            {settings.aboutDescription}
          </p>

          {/* Mission & Vision cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 border-t border-slate-100">
            <div>
              <span className="block font-bold text-slate-900 text-sm mb-1" style={{ color: headingColor }}>Our Mission</span>
              <p className="text-xs text-slate-500 leading-relaxed" style={{ color: descriptionColor }}>
                {settings.aboutMission || "To clean our communities responsibly by keeping usable items out of landfills."}
              </p>
            </div>
            <div>
              <span className="block font-bold text-slate-900 text-sm mb-1" style={{ color: headingColor }}>Our Vision</span>
              <p className="text-xs text-slate-500 leading-relaxed" style={{ color: descriptionColor }}>
                {settings.aboutVision || "To set the national gold-standard for sustainable local property cleanup operations."}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Template 2: Mission & Vision Cards
  if (templateId === 'template_2') {
    return (
      <div className="space-y-12 relative z-10 w-full">
        <div className="max-w-3xl mx-auto text-center space-y-4">
          <span className="text-xs font-bold uppercase tracking-widest px-3 py-1 bg-slate-100 rounded-full inline-block" style={{ color: accentColor }}>
            Our Mission & Slogan
          </span>
          <h3 className="text-3xl md:text-5xl font-black text-slate-900" style={{ color: headingColor }}>
            {settings.aboutTitle || "Our Core Purpose"}
          </h3>
          <p className="text-slate-600 text-lg leading-relaxed" style={{ color: descriptionColor }}>
            {settings.aboutDescription}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-left">
          <div className={`p-8 border border-slate-200/60 bg-white ${cardStyleClass}`} style={{ borderRadius: cardRadiusClass }}>
            <h4 className="text-xl font-bold text-slate-900 mb-3" style={{ color: headingColor }}>Our Mission</h4>
            <p className="text-slate-500 text-sm leading-relaxed" style={{ color: descriptionColor }}>
              {settings.aboutMission || "To provide outstanding local property services with complete upfront pricing, transparent timelines, and unmatched safety procedures."}
            </p>
          </div>
          <div className={`p-8 border border-slate-200/60 bg-white ${cardStyleClass}`} style={{ borderRadius: cardRadiusClass }}>
            <h4 className="text-xl font-bold text-slate-900 mb-3" style={{ color: headingColor }}>Our Vision</h4>
            <p className="text-slate-500 text-sm leading-relaxed" style={{ color: descriptionColor }}>
              {settings.aboutVision || "To be the leading, most trustworthy name in local white-glove cleanouts and dispatch services throughout the state."}
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Template 3: Three-Column Storyboard
  if (templateId === 'template_3') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-center relative z-10 w-full text-left">
        <div className="space-y-4">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500" style={{ color: accentColor }}>
            // OUR HISTORY STORY
          </span>
          <h3 className="text-3xl font-extrabold text-slate-900" style={{ color: headingColor }}>
            {settings.aboutTitle || "How We Started"}
          </h3>
          <p className="text-slate-500 text-sm leading-relaxed" style={{ color: descriptionColor }}>
            {settings.aboutDescription}
          </p>
        </div>
        <div>
          <img 
            src={settings.aboutImage} 
            className="w-full object-cover aspect-square shadow-lg" 
            style={{ borderRadius: cardRadiusClass }}
            alt="About Story" 
          />
        </div>
        <div className="space-y-6">
          <div className={`p-5 bg-slate-50 border border-slate-150 ${cardStyleClass}`} style={{ borderRadius: cardRadiusClass }}>
            <span className="block text-2xl font-black text-slate-900" style={{ color: headingColor }}>100%</span>
            <span className="text-xs font-bold text-slate-500 uppercase" style={{ color: descriptionColor }}>Satisfaction Guarantee</span>
          </div>
          <div className={`p-5 bg-slate-50 border border-slate-150 ${cardStyleClass}`} style={{ borderRadius: cardRadiusClass }}>
            <span className="block text-2xl font-black text-slate-900" style={{ color: headingColor }}>2,500+</span>
            <span className="text-xs font-bold text-slate-500 uppercase" style={{ color: descriptionColor }}>Jobs Finished Locally</span>
          </div>
        </div>
      </div>
    );
  }

  // Template 4: History Timeline Story
  if (templateId === 'template_4') {
    const defaultMilestones = [
      { year: '2018', title: 'Company Founded', desc: 'Started with just one single truck and two determined crew members.' },
      { year: '2021', title: 'Fleet Expansion', desc: 'Acquired state-of-the-art commercial containers and doubled dispatch speed.' },
      { year: '2024', title: 'Go Eco-Friendly', desc: 'Pledged to recycle or donate over 60% of collected cleanout materials.' }
    ];

    return (
      <div className="space-y-8 relative z-10 w-full text-left">
        <div className="text-center max-w-2xl mx-auto space-y-4 mb-12">
          <h3 className="text-3xl font-extrabold text-slate-900" style={{ color: headingColor }}>{settings.aboutTitle || "Our Story"}</h3>
          <p className="text-slate-500 text-sm" style={{ color: descriptionColor }}>{settings.aboutDescription}</p>
        </div>

        <div className="relative border-l-2 border-slate-200 ml-4 md:ml-32 space-y-12 pb-4">
          {defaultMilestones.map((mile, i) => (
            <div key={i} className="relative pl-8">
              <span className="absolute -left-3 top-0.5 w-6 h-6 rounded-full border-4 border-white shadow-md flex items-center justify-center text-xs" style={{ backgroundColor: buttonBg }}></span>
              <div className="absolute -left-20 md:-left-28 top-0.5 hidden sm:block">
                <span className="text-xl font-black text-slate-800" style={{ color: buttonBg }}>{mile.year}</span>
              </div>
              <div className={`p-6 bg-white border border-slate-200/60 ${cardStyleClass}`} style={{ borderRadius: cardRadiusClass }}>
                <h4 className="font-bold text-slate-900 text-lg mb-1" style={{ color: headingColor }}>{mile.title}</h4>
                <p className="text-slate-500 text-sm" style={{ color: descriptionColor }}>{mile.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Template 5: Premium Minimalist Quote (Editorial Card)
  if (templateId === 'template_5') {
    return (
      <div className="relative z-10 w-full max-w-4xl mx-auto">
        <motion.div 
          className={`p-10 md:p-16 bg-slate-900 text-white relative overflow-hidden flex flex-col items-center text-center space-y-6 ${cardStyleClass}`}
          style={{ backgroundColor: buttonBg, borderRadius: cardRadiusClass }}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={animationVariants}
        >
          <span className="text-7xl font-serif text-white/20 select-none absolute top-4 left-6">“</span>
          
          <h3 className="text-2xl md:text-3xl font-extrabold italic leading-relaxed relative z-10 max-w-2xl">
            "{settings.aboutDescription}"
          </h3>

          <div className="w-16 h-1 bg-white/40 rounded-full"></div>

          <div className="relative z-10">
            <span className="block font-black text-lg">{settings.companyName || "ServiceFlow Inc."}</span>
            <span className="text-xs uppercase tracking-wider text-white/70">{settings.aboutExperience || "Trusted Professionals"}</span>
          </div>

          <span className="text-7xl font-serif text-white/20 select-none absolute bottom-4 right-6">”</span>
        </motion.div>
      </div>
    );
  }

  return null;
};

// ----------------------------------------------------
// 5. GALLERY SECTION TEMPLATES
// ----------------------------------------------------
export const GalleryTemplates = ({ settings, style, SectionBackdrop, animationVariants, sectionId }: TemplateProps) => {
  const templateId = style.templateId || 'template_1';
  const headingColor = style.headingColor || '#0f172a';
  const descriptionColor = style.descriptionColor || '#475569';
  const buttonBg = style.buttonColorOverride || settings.primaryColor || '#2563EB';
  const cardRadiusClass = style.borderRadius !== undefined ? `${style.borderRadius}px` : '16px';
  const cardStyleClass = getCardStyleClass(style.cardStyle);

  const images = settings.galleryImages || [];
  const [activeTab, setActiveTab] = useState('All');
  const [lightboxImg, setLightboxImg] = useState<string | null>(null);
  const [galleryActiveIndex, setGalleryActiveIndex] = useState(0);

  const renderHeader = () => (
    <div className="max-w-3xl mx-auto space-y-4 text-center mb-12">
      <span className="text-xs font-extrabold uppercase tracking-widest px-3 py-1 bg-slate-100 rounded-full inline-block" style={{ color: buttonBg }}>
        OUR GALLERY
      </span>
      <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight mt-2" style={{ color: headingColor }}>
        {settings.galleryTitle || "Our Work Portfolio"}
      </h2>
      <p className="text-lg text-slate-500 max-w-2xl mx-auto leading-relaxed" style={{ color: descriptionColor }}>
        {settings.galleryDesc || "Take a look at some of our recent projects and exceptional cleanup results delivered to our clients."}
      </p>
    </div>
  );

  if (images.length === 0) {
    return (
      <div className="text-center py-10 z-10 relative">
        <AlertCircle className="w-8 h-8 mx-auto text-slate-400 mb-2" />
        <p className="text-slate-500">No images inside the gallery catalog yet.</p>
      </div>
    );
  }

  // Find unique categories
  const categories = ['All', ...Array.from(new Set(images.map((img: any) => (img.category as string) || 'Work')))] as string[];
  const filteredImages = activeTab === 'All' ? images : images.filter((img: any) => img.category === activeTab);

  // Template 1: Masonry Grid Layout (Standard spaced grid) - GALLERY DEFAULT
  if (templateId === 'template_1') {
    return (
      <div className="space-y-12 relative z-10 w-full text-center">
        {renderHeader()}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 text-left">
          {images.map((img: any, idx: number) => (
            <motion.div
              key={img.id || idx}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={animationVariants}
              className={`overflow-hidden relative group aspect-[4/3] cursor-pointer shadow-md ${cardStyleClass}`}
              style={{ borderRadius: cardRadiusClass }}
              onClick={() => setLightboxImg(img.imageUrl)}
            >
              <img src={img.imageUrl} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" alt={img.title} />
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center p-4">
                <span className="text-white text-center font-bold text-sm">{img.title}</span>
              </div>
            </motion.div>
          ))}
        </div>
        {lightboxImg && (
          <div className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center p-4 pointer-events-auto" onClick={() => setLightboxImg(null)}>
            <img src={lightboxImg} className="max-w-full max-h-[90vh] object-contain rounded-lg" alt="Full screen preview" />
          </div>
        )}
      </div>
    );
  }

  // Template 2: Slideshow with Thumbnail Strip
  if (templateId === 'template_2') {
    const activeImage = images[galleryActiveIndex] || images[0];

    return (
      <div className="space-y-12 relative z-10 w-full">
        {renderHeader()}
        <div className="max-w-4xl mx-auto space-y-4">
          <div 
            className="aspect-video relative overflow-hidden shadow-xl"
            style={{ borderRadius: cardRadiusClass }}
          >
            <img src={activeImage.imageUrl} className="w-full h-full object-cover" alt={activeImage.title} />
            <div className="absolute bottom-0 inset-x-0 bg-black/60 p-4 text-white">
              <span className="block font-bold text-base">{activeImage.title}</span>
            </div>
          </div>

          <div className="flex gap-2 overflow-x-auto py-2">
            {images.map((img: any, idx: number) => (
              <button
                key={img.id || idx}
                onClick={() => setGalleryActiveIndex(idx)}
                className={`w-24 aspect-[16/10] shrink-0 overflow-hidden rounded-lg transition-all border-2 ${idx === galleryActiveIndex ? 'border-blue-600 scale-95 shadow-md' : 'border-transparent opacity-60'}`}
                style={{ borderColor: idx === galleryActiveIndex ? buttonBg : 'transparent' }}
              >
                <img src={img.imageUrl} className="w-full h-full object-cover" alt="Thumbnail" />
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Template 3: Bento Grid
  if (templateId === 'template_3') {
    return (
      <div className="space-y-12 relative z-10 w-full">
        {renderHeader()}
        <div className="grid grid-cols-12 gap-4">
          {images.map((img: any, idx: number) => {
            const gridClass = idx === 0 ? 'col-span-12 md:col-span-8 aspect-video' : idx === 1 ? 'col-span-6 md:col-span-4 aspect-square' : 'col-span-6 md:col-span-4 aspect-square';
            return (
              <motion.div
                key={img.id || idx}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={animationVariants}
                className={`${gridClass} overflow-hidden relative group cursor-pointer shadow-md ${cardStyleClass}`}
                style={{ borderRadius: cardRadiusClass }}
                onClick={() => setLightboxImg(img.imageUrl)}
              >
                <img src={img.imageUrl} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" alt={img.title} />
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center p-4">
                  <span className="text-white text-center font-bold text-xs">{img.title}</span>
                </div>
              </motion.div>
            );
          })}
        </div>
        {lightboxImg && (
          <div className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center p-4 pointer-events-auto" onClick={() => setLightboxImg(null)}>
            <img src={lightboxImg} className="max-w-full max-h-[90vh] object-contain rounded-lg" alt="Lightbox" />
          </div>
        )}
      </div>
    );
  }

  // Template 4: Filterable Categories
  if (templateId === 'template_4') {
    return (
      <div className="space-y-12 relative z-10 w-full text-center">
        {renderHeader()}
        <div className="space-y-6">
          <div className="flex flex-wrap justify-center gap-2 mb-6">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveTab(cat)}
                className={`px-4 py-1.5 text-xs font-bold rounded-full transition-all border ${cat === activeTab ? 'text-white' : 'bg-white text-slate-700 hover:bg-slate-50'}`}
                style={{ 
                  backgroundColor: cat === activeTab ? buttonBg : undefined,
                  borderColor: cat === activeTab ? buttonBg : '#cbd5e1'
                }}
              >
                {cat}
              </button>
            ))}
          </div>

          <AnimatePresence mode="popLayout">
            <motion.div 
              layout 
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {filteredImages.map((img: any, idx: number) => (
                <motion.div
                  key={img.id || idx}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className={`overflow-hidden relative group aspect-[4/3] cursor-pointer shadow-md ${cardStyleClass}`}
                  style={{ borderRadius: cardRadiusClass }}
                  onClick={() => setLightboxImg(img.imageUrl)}
                >
                  <img src={img.imageUrl} className="w-full h-full object-cover" alt={img.title} />
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center p-4">
                    <span className="text-white font-bold text-xs">{img.title}</span>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </AnimatePresence>

          {lightboxImg && (
            <div className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center p-4 pointer-events-auto" onClick={() => setLightboxImg(null)}>
              <img src={lightboxImg} className="max-w-full max-h-[90vh] object-contain rounded-lg" alt="Lightbox filter" />
            </div>
          )}
        </div>
      </div>
    );
  }

  // Template 5: Gapless Minimal Immersive Grid
  if (templateId === 'template_5') {
    return (
      <div className="space-y-12 relative z-10 w-full">
        {renderHeader()}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-0 relative overflow-hidden" style={{ borderRadius: cardRadiusClass }}>
          {images.map((img: any, idx: number) => (
            <div 
              key={img.id || idx} 
              className="aspect-square relative overflow-hidden group cursor-pointer"
              onClick={() => setLightboxImg(img.imageUrl)}
            >
              <img src={img.imageUrl} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt={img.title} />
              <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center p-4">
                <span className="text-white text-center font-bold text-xs">{img.title}</span>
              </div>
            </div>
          ))}
          {lightboxImg && (
            <div className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center p-4 pointer-events-auto" onClick={() => setLightboxImg(null)}>
              <img src={lightboxImg} className="max-w-full max-h-[90vh] object-contain" alt="Lightbox gapless" />
            </div>
          )}
        </div>
      </div>
    );
  }

  return null;
};

// ----------------------------------------------------
// 6. WORKFLOW SECTION TEMPLATES
// ----------------------------------------------------
export const WorkflowTemplates = ({ settings, style, SectionBackdrop, animationVariants, sectionId }: TemplateProps) => {
  const templateId = style.templateId || 'template_1';
  const headingColor = style.headingColor || '#0f172a';
  const descriptionColor = style.descriptionColor || '#475569';
  const buttonBg = style.buttonColorOverride || settings.primaryColor || '#2563EB';
  const cardRadiusClass = style.borderRadius !== undefined ? `${style.borderRadius}px` : '16px';
  const cardStyleClass = getCardStyleClass(style.cardStyle);

  const steps = settings.processSteps || [];
  const [workflowActiveStep, setWorkflowActiveStep] = useState(0);

  if (steps.length === 0) {
    return null;
  }

  const renderHeader = () => (
    <div className="max-w-3xl mx-auto space-y-4 text-center mb-12">
      <span className="text-xs font-extrabold uppercase tracking-widest px-3 py-1 bg-slate-100 rounded-full inline-block" style={{ color: buttonBg }}>
        OUR PROCESS
      </span>
      <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight mt-2" style={{ color: headingColor }}>
        {settings.workflowTitle || settings.processTitle || "How It Works"}
      </h2>
      <p className="text-lg text-slate-500 max-w-2xl mx-auto leading-relaxed" style={{ color: descriptionColor }}>
        {settings.workflowDescription || settings.workflowDesc || settings.processDescription || "Our seamless workflow guarantees an easy, stress-free cleanup or plumbing service."}
      </p>
    </div>
  );

  // Template 1: Horizontal Connected Circles Steps - WORKFLOW DEFAULT
  if (templateId === 'template_1') {
    return (
      <div className="space-y-12 relative z-10 w-full text-center">
        {renderHeader()}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 text-center">
          {steps.map((step: any, i: number) => (
            <motion.div 
              key={i} 
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={animationVariants}
              className="space-y-4 group"
            >
              <div 
                className="w-16 h-16 border font-extrabold text-2xl flex items-center justify-center mx-auto transition-transform duration-300 group-hover:scale-110 relative"
                style={{ 
                  borderColor: `${buttonBg}30`, 
                  backgroundColor: `${buttonBg}08`,
                  color: buttonBg,
                  borderRadius: '50%'
                }}
              >
                {step.step}
                {/* Connected Line helper (only for screens that fit) */}
                {i < steps.length - 1 && (
                  <div className="absolute left-16 top-1/2 w-full h-[2px] bg-slate-200/50 hidden lg:block -z-10"></div>
                )}
              </div>
              <h4 className="text-xl font-bold text-slate-900" style={{ color: headingColor }}>{step.title}</h4>
              <p className="text-slate-500 text-sm leading-relaxed" style={{ color: descriptionColor }}>{step.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    );
  }

  // Template 2: Vertical Zig-Zag timeline
  if (templateId === 'template_2') {
    return (
      <div className="space-y-12 relative z-10 w-full text-left">
        {renderHeader()}
        <div className="relative border-l-2 border-slate-200/60 ml-4 md:ml-1/2 space-y-12">
          {steps.map((step: any, i: number) => {
            const isEven = i % 2 === 0;
            return (
              <motion.div 
                key={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={animationVariants}
                className="relative pl-8 md:pl-0"
              >
                <div className="absolute -left-3 md:left-1/2 md:-ml-3 top-1.5 w-6 h-6 rounded-full border-4 border-white shadow-md" style={{ backgroundColor: buttonBg }}></div>
                <div className={`md:w-5/12 ${isEven ? 'md:mr-auto md:text-right md:pr-8' : 'md:ml-auto md:pl-8'}`}>
                  <div className={`p-6 border border-slate-150 bg-white ${cardStyleClass}`} style={{ borderRadius: cardRadiusClass }}>
                    <span className="text-xs font-black uppercase tracking-widest text-slate-400 mb-1 block">Step {step.step}</span>
                    <h4 className="font-bold text-slate-900 text-lg mb-2" style={{ color: headingColor }}>{step.title}</h4>
                    <p className="text-slate-500 text-sm leading-relaxed" style={{ color: descriptionColor }}>{step.desc}</p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    );
  }

  // Template 3: Side-by-Side Split List
  if (templateId === 'template_3') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 relative z-10 w-full text-left">
        <div className="lg:col-span-4 space-y-4">
          <span className="text-xs font-bold uppercase tracking-widest px-3 py-1 bg-slate-100 rounded-full inline-block" style={{ color: buttonBg }}>
            Simple Workflow
          </span>
          <h3 className="text-3xl font-extrabold text-slate-900 leading-tight" style={{ color: headingColor }}>
            {settings.workflowTitle || settings.processTitle || "How We Execute Work Seamlessly From Start to Finish"}
          </h3>
          <p className="text-slate-500 text-sm" style={{ color: descriptionColor }}>
            {settings.workflowDescription || settings.workflowDesc || settings.processDescription || "We've refined our scheduling and dispatch operations so that property owners get stress-free white-glove cleanouts."}
          </p>
        </div>
        <div className="lg:col-span-8 space-y-4">
          {steps.map((step: any, i: number) => (
            <motion.div
              key={i}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={animationVariants}
              className={`p-6 border border-slate-200/60 bg-white flex gap-5 items-center ${cardStyleClass}`}
              style={{ borderRadius: cardRadiusClass }}
            >
              <span className="text-3xl font-black text-slate-300" style={{ color: `${buttonBg}40` }}>0{step.step}</span>
              <div>
                <h4 className="font-bold text-slate-900 text-base" style={{ color: headingColor }}>{step.title}</h4>
                <p className="text-slate-500 text-xs mt-1" style={{ color: descriptionColor }}>{step.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    );
  }

  // Template 4: Large Card Bento Process
  if (templateId === 'template_4') {
    return (
      <div className="space-y-12 relative z-10 w-full text-left">
        {renderHeader()}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {steps.map((step: any, i: number) => (
            <motion.div
              key={i}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={animationVariants}
              className={`p-8 border border-slate-200/60 bg-white shadow-sm flex flex-col justify-between aspect-[16/10] hover:shadow-md transition-all ${cardStyleClass}`}
              style={{ borderRadius: cardRadiusClass }}
            >
              <span className="text-5xl font-extrabold text-slate-200 block" style={{ color: `${buttonBg}20` }}>0{step.step}</span>
              <div className="space-y-2 mt-4">
                <h4 className="text-xl font-bold text-slate-900" style={{ color: headingColor }}>{step.title}</h4>
                <p className="text-slate-500 text-sm" style={{ color: descriptionColor }}>{step.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    );
  }

  // Template 5: Interactive Process Tabs Accordion
  if (templateId === 'template_5') {
    const activeData = steps[workflowActiveStep] || steps[0];

    return (
      <div className="space-y-12 relative z-10 w-full text-left">
        {renderHeader()}
        <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-5 space-y-2">
            {steps.map((step: any, i: number) => (
              <button
                key={i}
                onClick={() => setWorkflowActiveStep(i)}
                className={`w-full p-4 rounded-xl flex items-center justify-between text-left transition-all border ${i === workflowActiveStep ? 'bg-white shadow-md font-bold' : 'border-transparent text-slate-500 hover:bg-slate-50/50'}`}
                style={{ borderColor: i === workflowActiveStep ? buttonBg : 'transparent' }}
              >
                <span>{step.step}. {step.title}</span>
                <ChevronRight className={`w-4 h-4 transition-transform ${i === workflowActiveStep ? 'rotate-90' : ''}`} style={{ color: i === workflowActiveStep ? buttonBg : undefined }} />
              </button>
            ))}
          </div>
          <div className="md:col-span-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={workflowActiveStep}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className={`p-8 bg-slate-50 border border-slate-150 ${cardStyleClass}`}
                style={{ borderRadius: cardRadiusClass }}
              >
                <span className="text-xs font-extrabold uppercase tracking-widest text-slate-400">Section Step 0{activeData.step}</span>
                <h4 className="text-2xl font-black text-slate-900 mt-2 mb-4" style={{ color: headingColor }}>{activeData.title}</h4>
                <p className="text-slate-600 leading-relaxed text-sm" style={{ color: descriptionColor }}>{activeData.desc}</p>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    );
  }

  return null;
};

// ----------------------------------------------------
// 7. TESTIMONIALS SECTION TEMPLATES (REVIEWS)
// ----------------------------------------------------
export const TestimonialsTemplates = ({ settings, style, SectionBackdrop, animationVariants, sectionId }: TemplateProps) => {
  const templateId = style.templateId || 'template_1';
  const headingColor = style.headingColor || '#0f172a';
  const descriptionColor = style.descriptionColor || '#475569';
  const buttonBg = style.buttonColorOverride || settings.primaryColor || '#2563EB';
  const cardRadiusClass = style.borderRadius !== undefined ? `${style.borderRadius}px` : '16px';
  const cardStyleClass = getCardStyleClass(style.cardStyle);

  const reviews = settings.testimonials || [];
  const [reviewActiveIndex, setReviewActiveIndex] = useState(0);

  if (reviews.length === 0) {
    return null;
  }

  const renderRatingStars = (rating: number) => {
    return (
      <div className="flex text-amber-500">
        {[...Array(rating || 5)].map((_, i) => (
          <Star key={i} className="w-4 h-4 fill-current" />
        ))}
      </div>
    );
  };

  const renderHeader = () => (
    <div className="max-w-3xl mx-auto space-y-4 text-center mb-12">
      <span className="text-xs font-extrabold uppercase tracking-widest px-3 py-1 bg-slate-100 rounded-full inline-block" style={{ color: buttonBg }}>
        REVIEWS
      </span>
      <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight mt-2" style={{ color: headingColor }}>
        {settings.reviewsTitle || settings.testimonialsTitle || "What Our Customers Say"}
      </h2>
      <p className="text-lg text-slate-500 max-w-2xl mx-auto leading-relaxed" style={{ color: descriptionColor }}>
        {settings.reviewsDescription || settings.reviewsDesc || settings.testimonialsDescription || "Read verified feedback from our residential and commercial clients across the service area."}
      </p>
    </div>
  );

  // Template 1: Classic Masonry Grid - TESTIMONIALS DEFAULT
  if (templateId === 'template_1') {
    return (
      <div className="space-y-12 relative z-10 w-full text-center">
        {renderHeader()}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
          {reviews.map((rev: any, idx: number) => (
            <motion.div
              key={rev.id || idx}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={animationVariants}
              className={`p-8 border border-slate-200/60 flex flex-col justify-between hover:shadow-xl transition-all bg-white ${cardStyleClass}`}
              style={{ borderRadius: cardRadiusClass }}
            >
              <div className="space-y-4">
                {renderRatingStars(rev.rating)}
                <p className="text-slate-600 italic text-sm leading-relaxed" style={{ color: descriptionColor }}>
                  "{rev.text}"
                </p>
              </div>
              
              <div className="flex items-center gap-4 mt-6 pt-4 border-t border-slate-100">
                {rev.imageUrl && (
                  <img src={rev.imageUrl} className="w-10 h-10 rounded-full object-cover" alt={rev.name} referrerPolicy="no-referrer" />
                )}
                <div>
                  <span className="block font-bold text-slate-900 text-sm" style={{ color: headingColor }}>{rev.name}</span>
                  <span className="block text-xs text-slate-400">{rev.role || "Verified Client"}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    );
  }

  // Template 2: Single Highlight Slider Carousel
  if (templateId === 'template_2') {
    const rev = reviews[reviewActiveIndex] || reviews[0];

    return (
      <div className="space-y-12 relative z-10 w-full text-center">
        {renderHeader()}
        <div className="max-w-3xl mx-auto text-center space-y-6">
          <div className="flex justify-center mb-2">
            {renderRatingStars(rev.rating)}
          </div>
          
          <AnimatePresence mode="wait">
            <motion.p
              key={reviewActiveIndex}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="text-xl sm:text-2xl font-serif italic text-slate-800 leading-relaxed max-w-2xl mx-auto"
              style={{ color: descriptionColor }}
            >
              "{rev.text}"
            </motion.p>
          </AnimatePresence>

          <div className="flex flex-col items-center gap-3">
            {rev.imageUrl && (
              <img src={rev.imageUrl} className="w-16 h-16 rounded-full object-cover border-2" style={{ borderColor: buttonBg }} alt={rev.name} />
            )}
            <div>
              <span className="block font-bold text-slate-900 text-base" style={{ color: headingColor }}>{rev.name}</span>
              <span className="text-xs text-slate-400">{rev.role || "Verified Client"}</span>
            </div>
          </div>

          <div className="flex justify-center gap-2 pt-4">
            {reviews.map((_: any, i: number) => (
              <button
                key={i}
                onClick={() => setReviewActiveIndex(i)}
                className={`w-2.5 h-2.5 rounded-full transition-all ${i === reviewActiveIndex ? 'w-6' : 'bg-slate-300'}`}
                style={{ backgroundColor: i === reviewActiveIndex ? buttonBg : undefined }}
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Template 3: Dual Column Highlight Feed
  if (templateId === 'template_3') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 relative z-10 w-full text-left">
        <div className="lg:col-span-4 space-y-4">
          <div className="flex text-amber-500 text-3xl font-extrabold gap-1 items-center">
            <span>4.9</span>
            <Star className="w-6 h-6 fill-current" />
          </div>
          <h3 className="text-2xl md:text-3xl font-extrabold text-slate-900 leading-tight" style={{ color: headingColor }}>
            {settings.reviewsTitle || settings.testimonialsTitle || "What Our Customers Say About Service Excellence"}
          </h3>
          <p className="text-slate-500 text-sm" style={{ color: descriptionColor }}>
            {settings.reviewsDescription || settings.reviewsDesc || settings.testimonialsDescription || "Our white-glove dispatched crews carry out standard cleanouts and eco-friendly practices across the region."}
          </p>
          <a
            href="/estimate"
            className="inline-block text-xs font-bold uppercase tracking-wider text-blue-600 hover:underline"
            style={{ color: buttonBg }}
          >
            Claim Your Free Estimate Now
          </a>
        </div>
        <div className="lg:col-span-8 space-y-4">
          {reviews.slice(0, 3).map((rev: any, idx: number) => (
            <motion.div
              key={rev.id || idx}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={animationVariants}
              className={`p-6 border border-slate-200/60 bg-white flex gap-4 items-start ${cardStyleClass}`}
              style={{ borderRadius: cardRadiusClass }}
            >
              {rev.imageUrl && (
                <img src={rev.imageUrl} className="w-12 h-12 rounded-full object-cover shrink-0" alt="Client Avatar" />
              )}
              <div className="space-y-2">
                <div className="flex justify-between items-center w-full">
                  <span className="font-bold text-slate-900 text-sm" style={{ color: headingColor }}>{rev.name}</span>
                  {renderRatingStars(rev.rating)}
                </div>
                <p className="text-xs text-slate-500 italic leading-relaxed" style={{ color: descriptionColor }}>
                  "{rev.text}"
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    );
  }

  // Template 4: Bubble Dialogues Layout
  if (templateId === 'template_4') {
    return (
      <div className="space-y-12 relative z-10 w-full text-center">
        {renderHeader()}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 text-left">
          {reviews.map((rev: any, idx: number) => (
            <div key={rev.id || idx} className="space-y-4">
              <div 
                className={`p-6 bg-slate-50 border border-slate-200/50 shadow-xs relative rounded-3xl ${cardStyleClass}`}
                style={{ borderRadius: cardRadiusClass }}
              >
                {renderRatingStars(rev.rating)}
                <p className="text-slate-600 text-sm leading-relaxed italic mt-3" style={{ color: descriptionColor }}>
                  "{rev.text}"
                </p>
                {/* Message tail */}
                <div className="absolute -bottom-2.5 left-8 w-5 h-5 bg-slate-50 border-r border-b border-slate-200/50 rotate-45" style={{ backgroundColor: style.backgroundColor || '#f8fafc' }}></div>
              </div>
              
              <div className="flex items-center gap-3 pl-4">
                {rev.imageUrl && (
                  <img src={rev.imageUrl} className="w-8 h-8 rounded-full object-cover" alt={rev.name} />
                )}
                <div>
                  <span className="block font-bold text-slate-900 text-xs" style={{ color: headingColor }}>{rev.name}</span>
                  <span className="block text-[10px] text-slate-400">{rev.role || "Verified Client"}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Template 5: Grid of Text Blocks (Separator divided list)
  if (templateId === 'template_5') {
    return (
      <div className="space-y-12 relative z-10 w-full text-center">
        {renderHeader()}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12 text-left">
          {reviews.map((rev: any, idx: number) => (
            <motion.div
              key={rev.id || idx}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={animationVariants}
              className="space-y-4 border-l-2 border-slate-200 pl-6 py-2 text-left"
            >
              {renderRatingStars(rev.rating)}
              <p className="text-slate-600 text-sm italic leading-relaxed" style={{ color: descriptionColor }}>
                "{rev.text}"
              </p>
              <div>
                <span className="block font-bold text-slate-900 text-sm" style={{ color: headingColor }}>{rev.name}</span>
                <span className="block text-xs text-slate-400">{rev.role || "Client Testimonial"}</span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    );
  }

  return null;
};

// ----------------------------------------------------
// 8. FAQ SECTION TEMPLATES
// ----------------------------------------------------
export const FAQTemplates = ({ settings, style, SectionBackdrop, animationVariants, sectionId }: TemplateProps) => {
  const templateId = style.templateId || 'template_1';
  const headingColor = style.headingColor || '#0f172a';
  const descriptionColor = style.descriptionColor || '#475569';
  const buttonBg = style.buttonColorOverride || settings.primaryColor || '#2563EB';
  const cardRadiusClass = style.borderRadius !== undefined ? `${style.borderRadius}px` : '16px';
  const cardStyleClass = getCardStyleClass(style.cardStyle);

  const faqs = settings.faqList || [];
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  if (faqs.length === 0) {
    return null;
  }

  const filteredFaqs = faqs.filter((f: any) => 
    f.q.toLowerCase().includes(searchQuery.toLowerCase()) || 
    f.a.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderHeader = () => (
    <div className="max-w-3xl mx-auto space-y-4 text-center mb-12">
      <span className="text-xs font-extrabold uppercase tracking-widest px-3 py-1 bg-slate-100 rounded-full inline-block" style={{ color: buttonBg }}>
        FAQ
      </span>
      <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight mt-2" style={{ color: headingColor }}>
        {settings.faqTitle || "Frequently Asked Questions"}
      </h2>
      <p className="text-lg text-slate-500 max-w-2xl mx-auto leading-relaxed" style={{ color: descriptionColor }}>
        {settings.faqDescription || settings.faqDesc || "Got questions? We have quick answers about scheduling, flat pricing and our service guidelines."}
      </p>
    </div>
  );

  // Template 1: Classic Accordion - FAQ DEFAULT
  if (templateId === 'template_1') {
    return (
      <div className="space-y-12 relative z-10 w-full text-center">
        {renderHeader()}
        <div className="max-w-3xl mx-auto space-y-4 text-left">
          {faqs.map((faq: any, idx: number) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div 
                key={idx} 
                className={`border border-slate-200/60 overflow-hidden bg-white hover:border-slate-300 transition-colors ${cardStyleClass}`}
                style={{ borderRadius: cardRadiusClass }}
              >
                <button
                  type="button"
                  onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                  className="w-full p-6 text-left flex items-center justify-between gap-4 font-bold text-slate-900 transition-colors"
                  style={{ color: headingColor }}
                >
                  <span>{faq.q}</span>
                  <ChevronDown className={`w-5 h-5 text-slate-400 shrink-0 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} style={{ color: buttonBg }} />
                </button>
                
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: 'auto' }}
                      exit={{ height: 0 }}
                      transition={{ duration: 0.25, ease: 'easeInOut' }}
                    >
                      <div className="px-6 pb-6 pt-1 text-slate-500 border-t border-slate-100 text-sm leading-relaxed" style={{ color: descriptionColor }}>
                        {faq.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Template 2: Two-Column Left Banner, Right Accordion
  if (templateId === 'template_2') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 relative z-10 w-full text-left">
        <div className="lg:col-span-4 space-y-4">
          <span className="text-xs font-bold uppercase tracking-widest px-3 py-1 bg-slate-100 rounded-full inline-block" style={{ color: buttonBg }}>
            Help Center FAQ
          </span>
          <h3 className="text-3xl font-extrabold text-slate-900 leading-tight" style={{ color: headingColor }}>
            {settings.faqTitle || "Commonly Asked Questions about Pricing & Logistics"}
          </h3>
          <p className="text-slate-500 text-sm" style={{ color: descriptionColor }}>
            {settings.faqDescription || settings.faqDesc || "Can't find your answer here? Please feel free to call our dispatch coordinators directly anytime at your convenience."}
          </p>
        </div>
        <div className="lg:col-span-8 space-y-3">
          {faqs.map((faq: any, idx: number) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div 
                key={idx} 
                className={`border border-slate-200/60 overflow-hidden bg-white hover:border-slate-300 transition-colors ${cardStyleClass}`}
                style={{ borderRadius: cardRadiusClass }}
              >
                <button
                  type="button"
                  onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                  className="w-full p-5 text-left flex items-center justify-between gap-4 font-bold text-slate-900"
                  style={{ color: headingColor }}
                >
                  <span>{faq.q}</span>
                  <ChevronDown className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} style={{ color: buttonBg }} />
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 text-slate-500 border-t border-slate-100 text-xs leading-relaxed" style={{ color: descriptionColor }}>
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Template 3: Dynamic Grid FAQs (Open rows)
  if (templateId === 'template_3') {
    return (
      <div className="space-y-12 relative z-10 w-full text-left">
        {renderHeader()}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {faqs.map((faq: any, idx: number) => (
            <motion.div
              key={idx}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={animationVariants}
              className={`p-6 bg-slate-50 border border-slate-200/50 ${cardStyleClass}`}
              style={{ borderRadius: cardRadiusClass }}
            >
              <h4 className="font-bold text-slate-900 text-base mb-2" style={{ color: headingColor }}>{faq.q}</h4>
              <p className="text-slate-500 text-xs leading-relaxed" style={{ color: descriptionColor }}>{faq.a}</p>
            </motion.div>
          ))}
        </div>
      </div>
    );
  }

  // Template 4: Categorized Tabs FAQ
  if (templateId === 'template_4') {
    return (
      <div className="space-y-12 relative z-10 w-full text-left max-w-4xl mx-auto">
        {renderHeader()}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4 flex flex-col gap-2">
            <span className="font-bold text-xs uppercase tracking-wider text-slate-400 px-3">Help Categories</span>
            <button className="p-3 rounded-xl bg-slate-900 text-white font-bold text-xs text-left" style={{ backgroundColor: buttonBg }}>General Logistics</button>
            <button className="p-3 rounded-xl hover:bg-slate-50 text-slate-600 font-semibold text-xs text-left">Pricing & Insurance</button>
          </div>
          <div className="lg:col-span-8 space-y-3">
            {faqs.map((faq: any, idx: number) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div key={idx} className={`bg-white border border-slate-200/50 ${cardStyleClass}`} style={{ borderRadius: cardRadiusClass }}>
                  <button onClick={() => setOpenFaqIdx(isOpen ? null : idx)} className="w-full p-4 font-bold text-slate-800 text-sm flex justify-between items-center" style={{ color: headingColor }}>
                    <span>{faq.q}</span>
                    <ChevronDown className="w-4 h-4 text-slate-400" />
                  </button>
                  {isOpen && (
                    <div className="p-4 bg-slate-50/50 text-xs text-slate-500 border-t border-slate-100" style={{ color: descriptionColor }}>
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // Template 5: Searchable Support Center
  if (templateId === 'template_5') {
    return (
      <div className="space-y-12 relative z-10 w-full text-left max-w-3xl mx-auto">
        {renderHeader()}
        <div className="space-y-6">
          <div className="relative">
            <Search className="w-5 h-5 text-slate-400 absolute left-4 top-3.5" />
            <input
              type="text"
              placeholder="Search questions or terms..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 text-sm bg-white border border-slate-200 shadow-3xs rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="space-y-3">
            {filteredFaqs.length > 0 ? (
              filteredFaqs.map((faq: any, idx: number) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div key={idx} className={`bg-white border border-slate-150 ${cardStyleClass}`} style={{ borderRadius: cardRadiusClass }}>
                    <button onClick={() => setOpenFaqIdx(isOpen ? null : idx)} className="w-full p-4 font-bold text-slate-800 text-sm flex justify-between items-center" style={{ color: headingColor }}>
                      <span>{faq.q}</span>
                      <ChevronDown className="w-4 h-4 text-slate-400" />
                    </button>
                    {isOpen && (
                      <div className="p-4 text-xs text-slate-500 border-t" style={{ color: descriptionColor }}>
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })
            ) : (
              <div className="text-center py-6 text-slate-400 text-xs">No matching questions found.</div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return null;
};

// ----------------------------------------------------
// 9. CONTACT SECTION TEMPLATES
// ----------------------------------------------------
export const ContactTemplates = ({ settings, style, SectionBackdrop, animationVariants, sectionId }: TemplateProps) => {
  const templateId = style.templateId || 'template_1';
  const headingColor = style.headingColor || '#0f172a';
  const descriptionColor = style.descriptionColor || '#475569';
  const accentColor = style.accentColorOverride || settings.accentColor || '#10B981';
  const buttonBg = style.buttonColorOverride || settings.primaryColor || '#2563EB';
  const cardRadiusClass = style.borderRadius !== undefined ? `${style.borderRadius}px` : '16px';
  const cardStyleClass = getCardStyleClass(style.cardStyle);
  const btnStyle = getButtonStyleClass(style.buttonStyle);

  // Quote Form inputs
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [serviceType, setServiceType] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [step, setStep] = useState(1);

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setStep(3); // success view
      setName('');
      setEmail('');
      setPhone('');
      setAddress('');
      setMessage('');
    }, 1200);
  };

  const renderContactDetails = () => {
    return (
      <div className="space-y-8 mt-8">
        {settings.contactPhone && (
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center shrink-0">
              <Phone className="w-5 h-5 text-slate-600" style={{ color: buttonBg }} />
            </div>
            <div>
              <span className="block text-xs text-slate-400 font-bold uppercase tracking-wider">Phone</span>
              <a href={`tel:${settings.contactPhone}`} className="text-slate-800 font-bold hover:underline text-base leading-tight mt-1 block" style={{ color: headingColor }}>
                {settings.contactPhone}
              </a>
            </div>
          </div>
        )}

        {settings.contactEmail && (
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center shrink-0">
              <Mail className="w-5 h-5 text-slate-600" style={{ color: buttonBg }} />
            </div>
            <div>
              <span className="block text-xs text-slate-400 font-bold uppercase tracking-wider">Email</span>
              <a href={`mailto:${settings.contactEmail}`} className="text-slate-800 font-bold hover:underline text-base leading-tight mt-1 block" style={{ color: headingColor }}>
                {settings.contactEmail}
              </a>
            </div>
          </div>
        )}

        {settings.contactAddress && (
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center shrink-0">
              <MapPin className="w-5 h-5 text-slate-600" style={{ color: buttonBg }} />
            </div>
            <div>
              <span className="block text-xs text-slate-400 font-bold uppercase tracking-wider">Office Location</span>
              <span className="text-slate-800 font-bold text-base leading-tight mt-1 block" style={{ color: headingColor }}>{settings.contactAddress}</span>
            </div>
          </div>
        )}

        {settings.businessHours && (
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5 text-slate-600" style={{ color: buttonBg }} />
            </div>
            <div>
              <span className="block text-xs text-slate-400 font-bold uppercase tracking-wider">Operational Hours</span>
              <span className="text-slate-800 font-bold text-base leading-tight mt-1 block" style={{ color: headingColor }}>
                Mon-Sat: {settings.businessHours.weekdays} <span className="text-slate-300 font-normal mx-2">|</span> Sun: {settings.businessHours.weekends}
              </span>
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderForm = (compact = false) => {
    if (step === 3) {
      return (
        <div className="text-center py-8 space-y-4 bg-white p-6 rounded-2xl">
          <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
            <Check className="w-6 h-6" />
          </div>
          <h4 className="text-xl font-bold text-slate-900">Request Received!</h4>
          <p className="text-sm text-slate-500">
            {settings.formSuccessMessage || "Thank you! Our dispatch coordinators will contact you shortly to confirm."}
          </p>
          <button onClick={() => setStep(1)} className={`px-6 py-2 bg-slate-900 text-white font-bold text-xs rounded-full`}>Submit Another</button>
        </div>
      );
    }

    return (
      <form onSubmit={handleFormSubmit} className="space-y-6 text-xs text-left">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <label className="block text-slate-500 font-bold uppercase tracking-wider text-[10px] mb-2">Your Name *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Full Name"
              className="w-full px-4 py-3 bg-slate-50/50 border border-slate-200 focus:bg-white focus:border-slate-400 focus:outline-none rounded-xl text-slate-800 transition-all text-sm h-[48px]"
            />
          </div>
          <div>
            <label className="block text-slate-500 font-bold uppercase tracking-wider text-[10px] mb-2">Email Address *</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full px-4 py-3 bg-slate-50/50 border border-slate-200 focus:bg-white focus:border-slate-400 focus:outline-none rounded-xl text-slate-800 transition-all text-sm h-[48px]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {settings.formEnablePhone && (
            <div>
              <label className="block text-slate-500 font-bold uppercase tracking-wider text-[10px] mb-2">Phone Number</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="(555) 000-0000"
                className="w-full px-4 py-3 bg-slate-50/50 border border-slate-200 focus:bg-white focus:border-slate-400 focus:outline-none rounded-xl text-slate-800 transition-all text-sm h-[48px]"
              />
            </div>
          )}
          <div>
            <label className="block text-slate-500 font-bold uppercase tracking-wider text-[10px] mb-2">Property Location</label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="City or Address"
              className="w-full px-4 py-3 bg-slate-50/50 border border-slate-200 focus:bg-white focus:border-slate-400 focus:outline-none rounded-xl text-slate-800 transition-all text-sm h-[48px]"
            />
          </div>
        </div>

        <div>
          <label className="block text-slate-500 font-bold uppercase tracking-wider text-[10px] mb-2">Select Service Tier</label>
          <select
            value={serviceType}
            onChange={(e) => setServiceType(e.target.value)}
            className="w-full px-4 py-3 bg-slate-50/50 border border-slate-200 focus:bg-white focus:border-slate-400 focus:outline-none rounded-xl text-slate-800 transition-all text-sm h-[48px]"
          >
            <option value="">General Property Cleanout</option>
            {settings.services && settings.services.map((s: any, i: number) => (
              <option key={i} value={s.service_name || s.name}>{s.service_name || s.name}</option>
            ))}
          </select>
        </div>

        {settings.formEnableMessage && (
          <div>
            <label className="block text-slate-500 font-bold uppercase tracking-wider text-[10px] mb-2">Message or Special Instructions</label>
            <textarea
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Describe what we are hauling or cleanout specs..."
              className="w-full px-4 py-3 bg-slate-50/50 border border-slate-200 focus:bg-white focus:border-slate-400 focus:outline-none rounded-xl text-slate-800 transition-all text-sm"
            />
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full h-[56px] text-white font-bold hover:scale-[1.01] hover:shadow-lg hover:brightness-110 active:scale-[0.99] inline-flex items-center justify-center gap-2 text-sm rounded-full transition-all duration-300 shadow-md cursor-pointer"
          style={{ backgroundColor: buttonBg }}
        >
          {isSubmitting ? "Submitting..." : settings.formSubmitButtonText || "Submit Quote Request"}
          <Send className="w-4 h-4" />
        </button>
      </form>
    );
  };

  // Template 1: Classic Split layout
  if (templateId === 'template_1') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20 relative z-10 w-full items-center">
        <div className="lg:col-span-5 space-y-6 text-left">
          <span className="text-xs font-bold uppercase tracking-widest px-3 py-1 bg-slate-200/50 rounded-full inline-block" style={{ color: buttonBg }}>
            Get In Touch
          </span>
          <h2 className="text-3xl md:text-5xl font-black text-slate-900 leading-tight" style={{ color: headingColor }}>
            {settings.formTitle || "Request a Free Quote"}
          </h2>
          <p className="text-slate-500 text-sm leading-relaxed" style={{ color: descriptionColor }}>
            {settings.formDescription || settings.formDesc || "Fill out our dispatch request or give our local office a direct call."}
          </p>
          {renderContactDetails()}
        </div>
        <motion.div
          className="lg:col-span-7 bg-white border border-[#E5E7EB] p-8 sm:p-12 shadow-xl rounded-3xl"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={animationVariants}
        >
          {renderForm()}
        </motion.div>
      </div>
    );
  }

  // Template 2: Full Map with Floating Form
  if (templateId === 'template_2') {
    return (
      <div className="relative min-h-[500px] flex items-center justify-center relative z-10 w-full py-10">
        <div className="absolute inset-0 z-0 bg-slate-200">
          {settings.googleMap ? (
            <iframe 
              src={settings.googleMap} 
              className="w-full h-full border-0 grayscale opacity-85" 
              allowFullScreen={false} 
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center font-mono text-slate-400">Map Not Configured</div>
          )}
        </div>

        <div className="relative z-10 w-full max-w-xl p-8 sm:p-10 bg-white/95 backdrop-blur-md shadow-2xl border border-slate-200" style={{ borderRadius: cardRadiusClass }}>
          <h3 className="text-2xl font-extrabold mb-1" style={{ color: headingColor }}>{settings.formTitle || "Book Your Dispatch"}</h3>
          <p className="text-slate-500 text-xs mb-6" style={{ color: descriptionColor }}>{settings.formDescription || settings.formDesc || "Submit details for instant property evaluation."}</p>
          {renderForm()}
        </div>
      </div>
    );
  }

  // Template 3: Centered Minimalist Form
  if (templateId === 'template_3') {
    return (
      <div className="max-w-2xl mx-auto text-center space-y-8 relative z-10 w-full">
        <div className="space-y-2">
          <h2 className="text-3xl md:text-4xl font-extrabold" style={{ color: headingColor }}>{settings.formTitle || "Request Quote"}</h2>
          <p className="text-slate-500 text-sm" style={{ color: descriptionColor }}>{settings.formDescription || settings.formDesc || "Submit details for instant property evaluation & pricing dispatch."}</p>
        </div>
        <div className={`p-8 bg-white border border-slate-200/50 ${cardStyleClass}`} style={{ borderRadius: cardRadiusClass }}>
          {renderForm()}
        </div>
      </div>
    );
  }

  // Template 4: Multi-Step quiz style
  if (templateId === 'template_4') {
    const nextStep = () => setStep(step + 1);
    const prevStep = () => setStep(step - 1);

    return (
      <div className="space-y-12 relative z-10 w-full">
        <div className="text-center max-w-2xl mx-auto space-y-4">
          <h2 className="text-3xl md:text-4xl font-extrabold" style={{ color: headingColor }}>{settings.formTitle || "Request Quote"}</h2>
          <p className="text-slate-500 text-sm" style={{ color: descriptionColor }}>{settings.formDescription || settings.formDesc || "Submit details for instant property evaluation & pricing dispatch."}</p>
        </div>
        <div className="max-w-xl mx-auto bg-white border p-8 shadow-md relative z-10 w-full text-left" style={{ borderRadius: cardRadiusClass }}>
          <div className="mb-6 flex items-center justify-between border-b pb-4">
            <span className="font-extrabold text-xs uppercase text-slate-400">Step {step} of 3</span>
            <div className="flex gap-1">
              {[1, 2, 3].map((s) => (
                <span key={s} className="w-6 h-1 rounded-full transition-colors" style={{ backgroundColor: s <= step ? buttonBg : '#e2e8f0' }}></span>
              ))}
            </div>
          </div>

          {step === 1 && (
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-slate-900" style={{ color: headingColor }}>Select Service Tier</h3>
              <div className="grid grid-cols-1 gap-3">
                {settings.services && settings.services.map((s: any, i: number) => (
                  <button
                    key={i}
                    onClick={() => { setServiceType(s.service_name || s.name); nextStep(); }}
                    className="p-4 rounded-xl border hover:border-blue-600 hover:bg-slate-50 transition-all font-semibold text-xs text-left text-slate-800"
                  >
                    {s.service_name || s.name}
                  </button>
                ))}
                <button
                  onClick={() => { setServiceType('General Evaluation'); nextStep(); }}
                  className="p-4 rounded-xl border hover:border-blue-600 hover:bg-slate-50 transition-all font-semibold text-xs text-left text-slate-800"
                >
                  Other Cleanout Service
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <h3 className="text-lg font-bold" style={{ color: headingColor }}>Your Information</h3>
              <div className="space-y-3 text-xs">
                <input type="text" placeholder="Your Name" value={name} onChange={(e) => setName(e.target.value)} className="w-full p-3 border rounded-xl" />
                <input type="email" placeholder="Email Address" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full p-3 border rounded-xl" />
                <input type="tel" placeholder="Phone Number" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full p-3 border rounded-xl" />
                <input type="text" placeholder="Address/Location" value={address} onChange={(e) => setAddress(e.target.value)} className="w-full p-3 border rounded-xl" />
              </div>
              <div className="flex justify-between pt-4">
                <button onClick={prevStep} className="px-4 py-2 text-slate-500 font-bold hover:bg-slate-100 rounded-lg">Back</button>
                <button onClick={handleFormSubmit} className={`px-6 py-2 text-white font-bold ${btnStyle}`} style={{ backgroundColor: buttonBg }}>Submit</button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="text-center py-6 space-y-4">
              <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                <Check className="w-6 h-6" />
              </div>
              <h4 className="text-xl font-bold">Thank You!</h4>
              <p className="text-sm text-slate-500">We have received your multi-step dispatch details. A representative will contact you shortly.</p>
              <button onClick={() => setStep(1)} className={`px-6 py-2 bg-slate-900 text-white font-bold text-xs ${btnStyle}`}>Reset</button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Template 5: Direct Fast Buttons (No Form)
  if (templateId === 'template_5') {
    return (
      <div className="max-w-4xl mx-auto space-y-8 text-center relative z-10 w-full">
        <div className="space-y-2">
          <span className="text-xs font-bold uppercase tracking-widest px-3 py-1 bg-slate-100 rounded-full text-slate-800" style={{ color: accentColor }}>No Forms Needed</span>
          <h2 className="text-3xl md:text-5xl font-extrabold text-slate-900" style={{ color: headingColor }}>{settings.formTitle || "Ready to Start? Call Us Directly!"}</h2>
          <p className="text-slate-500 text-sm max-w-lg mx-auto" style={{ color: descriptionColor }}>{settings.formDescription || settings.formDesc || "We dispatch certified local crews to residential or commercial addresses instantly."}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
          <a
            href={`tel:${settings.contactPhone}`}
            className="p-8 border rounded-3xl bg-slate-900 text-white shadow-lg hover:shadow-xl transition-all flex flex-col justify-between"
            style={{ backgroundColor: buttonBg, borderRadius: cardRadiusClass }}
          >
            <Phone className="w-8 h-8 text-white/80 mb-6" />
            <div>
              <span className="text-xs uppercase tracking-wider text-white/70 block">Speak To Coordinator</span>
              <span className="text-2xl font-black">{settings.contactPhone}</span>
            </div>
          </a>
          <a
            href={`mailto:${settings.contactEmail}`}
            className="p-8 border rounded-3xl bg-teal-500 text-white shadow-lg hover:shadow-xl transition-all flex flex-col justify-between"
            style={{ backgroundColor: accentColor, borderRadius: cardRadiusClass }}
          >
            <Mail className="w-8 h-8 text-white/80 mb-6" />
            <div>
              <span className="text-xs uppercase tracking-wider text-white/70 block">Send Fast Email</span>
              <span className="text-2xl font-black">{settings.contactEmail}</span>
            </div>
          </a>
        </div>
      </div>
    );
  }

  return null;
};

// ----------------------------------------------------
// 10. FOOTER SECTION TEMPLATES
// ----------------------------------------------------
export const FooterTemplates = ({ settings, style, SectionBackdrop, animationVariants, sectionId }: TemplateProps) => {
  const templateId = style.templateId || 'template_1';
  const headingColor = style.headingColor || '#ffffff';
  const descriptionColor = style.descriptionColor || '#94a3b8';
  const buttonBg = style.buttonColorOverride || settings.primaryColor || '#2563EB';

  const footerCopyright = settings.footerCopyright || `© ${new Date().getFullYear()} ${settings.companyName || 'ServiceFlow'}. All rights reserved.`;

  const renderSocialIcons = () => {
    return (
      <div className="flex space-x-4">
        {settings.socialLinks?.facebook && (
          <a href={settings.socialLinks.facebook} className="text-slate-400 hover:text-white transition-colors">
            FB
          </a>
        )}
        {settings.socialLinks?.twitter && (
          <a href={settings.socialLinks.twitter} className="text-slate-400 hover:text-white transition-colors">
            TW
          </a>
        )}
        {settings.socialLinks?.instagram && (
          <a href={settings.socialLinks.instagram} className="text-slate-400 hover:text-white transition-colors">
            IG
          </a>
        )}
      </div>
    );
  };

  // Template 1: Corporate Columns
  if (templateId === 'template_1') {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 relative z-10 w-full text-left">
        <div className="space-y-6">
          <span className="text-xl font-bold block" style={{ color: headingColor }}>{settings.companyName || "ServiceFlow"}</span>
          <p className="text-sm text-slate-400" style={{ color: descriptionColor }}>
            Premium white-glove dispatched property services. Licensed, bonded, and fully insured.
          </p>
          {renderSocialIcons()}
        </div>
        <div>
          <h4 className="font-extrabold text-xs uppercase tracking-widest text-white mb-6" style={{ color: headingColor }}>Service Areas</h4>
          <ul className="space-y-3 text-xs text-slate-400" style={{ color: descriptionColor }}>
            {settings.serviceAreas && settings.serviceAreas.map((area: string, i: number) => (
              <li key={i}>{area}</li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="font-extrabold text-xs uppercase tracking-widest text-white mb-6" style={{ color: headingColor }}>Service Hours</h4>
          <ul className="space-y-3 text-xs text-slate-400" style={{ color: descriptionColor }}>
            <li>Mon-Sat: {settings.businessHours?.weekdays || "8:00 AM - 6:00 PM"}</li>
            <li>Sunday: {settings.businessHours?.weekends || "9:00 AM - 4:00 PM"}</li>
          </ul>
        </div>
        <div>
          <h4 className="font-extrabold text-xs uppercase tracking-widest text-white mb-6" style={{ color: headingColor }}>Quick Contact</h4>
          <ul className="space-y-3 text-xs text-slate-400" style={{ color: descriptionColor }}>
            <li>Phone: {settings.contactPhone}</li>
            <li>Email: {settings.contactEmail}</li>
          </ul>
          <div className="mt-6 text-[10px] text-slate-500 pt-6 border-t border-slate-800">
            {footerCopyright}
          </div>
        </div>
      </div>
    );
  }

  // Template 2: Centered Minimalist Row
  if (templateId === 'template_2') {
    return (
      <div className="flex flex-col items-center justify-center text-center space-y-6 relative z-10 w-full">
        <span className="text-2xl font-black text-white" style={{ color: headingColor }}>{settings.companyName || "ServiceFlow"}</span>
        <div className="flex flex-wrap gap-6 justify-center text-xs text-slate-400" style={{ color: descriptionColor }}>
          <a href="/about" className="hover:underline">About</a>
          <a href="/estimate" className="hover:underline">Estimate</a>
          <a href="/contact" className="hover:underline">Contact</a>
        </div>
        {renderSocialIcons()}
        <span className="text-xs text-slate-500 block pt-4 border-t border-slate-800/40 w-full">{footerCopyright}</span>
      </div>
    );
  }

  // Template 3: Split Minimalist Single Row
  if (templateId === 'template_3') {
    return (
      <div className="flex flex-col md:flex-row justify-between items-center gap-6 relative z-10 w-full">
        <div className="text-center md:text-left">
          <span className="text-lg font-bold block text-white" style={{ color: headingColor }}>{settings.companyName || "ServiceFlow"}</span>
          <span className="text-xs text-slate-400 block mt-1" style={{ color: descriptionColor }}>{footerCopyright}</span>
        </div>
        {renderSocialIcons()}
      </div>
    );
  }

  // Template 4: CTA Embedded Footer
  if (templateId === 'template_4') {
    return (
      <div className="space-y-12 relative z-10 w-full text-left">
        <div className="p-8 md:p-12 bg-blue-600 rounded-3xl flex flex-col md:flex-row justify-between items-center gap-6 text-white" style={{ backgroundColor: buttonBg }}>
          <div>
            <h3 className="text-2xl md:text-3xl font-black">Ready to Book Your Cleanout?</h3>
            <p className="text-white/80 text-xs mt-1">Contact our local crew dispatch coordinator now.</p>
          </div>
          <a href="/estimate" className="px-6 py-3 bg-white text-slate-900 font-bold text-xs rounded-xl hover:bg-slate-50 transition-colors">Request Dispatch Now</a>
        </div>

        <div className="flex flex-col md:flex-row justify-between items-center gap-6 pt-6 border-t border-slate-800/60">
          <span className="text-sm font-semibold text-slate-400" style={{ color: descriptionColor }}>{footerCopyright}</span>
          {renderSocialIcons()}
        </div>
      </div>
    );
  }

  // Template 5: Ultra Bold Typographic Footer
  if (templateId === 'template_5') {
    return (
      <div className="space-y-12 relative z-10 w-full text-left">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-12 border-b border-slate-800">
          <div>
            <span className="text-xs uppercase font-extrabold tracking-widest text-slate-500">Contact Dispatch</span>
            <span className="block text-2xl font-black text-white mt-2" style={{ color: headingColor }}>{settings.contactPhone}</span>
          </div>
          <div>
            <span className="text-xs uppercase font-extrabold tracking-widest text-slate-500">Email Direct</span>
            <span className="block text-xl font-bold text-white mt-2" style={{ color: headingColor }}>{settings.contactEmail}</span>
          </div>
          <div className="flex items-end md:justify-end">
            {renderSocialIcons()}
          </div>
        </div>
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-slate-500">
          <span>{footerCopyright}</span>
          <span className="font-mono text-[9px] uppercase">SERVICEFLOW SYSTEMS CORE PRO</span>
        </div>
      </div>
    );
  }

  return null;
};
