import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { useSiteSettings } from '../../hooks/useSiteSettings';
import { toast } from 'react-hot-toast';
import {
  HeroTemplates,
  ServicesTemplates,
  WhyChooseUsTemplates,
  AboutTemplates,
  GalleryTemplates,
  WorkflowTemplates,
  TestimonialsTemplates,
  FAQTemplates,
  ContactTemplates
} from '../../components/SectionTemplates';

interface HomeProps {
  previewSettings?: any;
}

export default function Home({ previewSettings }: HomeProps = {}) {
  const storeSettings = useSiteSettings();
  const settings = previewSettings || storeSettings;

  const maxContainerClass = 'max-w-7xl';

  const getSectionStyles = (sectionId: string) => {
    const styleData = settings.sectionStyles?.[sectionId];
    const isVisible = styleData ? styleData.showSection !== false : true;

    const styleObj: React.CSSProperties = {};
    let className = '';

    if (styleData) {
      if (styleData.showSection === false) {
        className += ' hidden';
      } else {
        if (styleData.visibleOnDesktop === false) className += ' lg:hidden';
        if (styleData.visibleOnTablet === false) className += ' md:max-lg:hidden';
        if (styleData.visibleOnMobile === false) className += ' max-md:hidden';
      }
    }

    const hasCustomBg = styleData && (
      (styleData.backgroundColor && styleData.backgroundColor.trim() !== '') ||
      (styleData.backgroundGradient && styleData.backgroundGradient.trim() !== '') ||
      (styleData.backgroundImage && styleData.backgroundImage.trim() !== '')
    );

    if (hasCustomBg && styleData) {
      // Background color
      if (styleData.backgroundColor) {
        styleObj.backgroundColor = styleData.backgroundColor;
      }

      // Background gradient
      if (styleData.backgroundGradient) {
        styleObj.backgroundImage = styleData.backgroundGradient;
      }

      // Background image
      if (styleData.backgroundImage) {
        styleObj.backgroundImage = `url(${styleData.backgroundImage})`;
        styleObj.backgroundPosition = styleData.backgroundPosition || 'center';
        styleObj.backgroundSize = styleData.backgroundSize || 'cover';
        styleObj.backgroundRepeat = styleData.backgroundRepeat || 'no-repeat';
        if (styleData.fixedBackground) {
          styleObj.backgroundAttachment = 'fixed';
        }
      }
    } else {
      const sectionDefaults: Record<string, { backgroundColor?: string; backgroundImage?: string }> = {
        Hero: { backgroundColor: 'transparent' },
        WhyChooseUs: { backgroundColor: '#f8fafc' },
        Services: { backgroundColor: '#ffffff' },
        About: { backgroundColor: '#f8fafc' },
        Gallery: { backgroundColor: '#f8fafc' },
        Reviews: { backgroundColor: '#ffffff' },
        FAQ: { backgroundColor: '#f8fafc' },
        Contact: { backgroundColor: '#FAFBFC' },
        Footer: { backgroundColor: '#0f172a' }
      };

      const defaultStyle = sectionDefaults[sectionId] || { backgroundColor: '#ffffff' };
      if (defaultStyle.backgroundColor) {
        styleObj.backgroundColor = defaultStyle.backgroundColor;
      }
      if (defaultStyle.backgroundImage) {
        styleObj.backgroundImage = defaultStyle.backgroundImage;
      }
    }

    if (styleData) {
      // Padding settings
      if (styleData.paddingTop !== undefined) {
        styleObj.paddingTop = `${styleData.paddingTop}px`;
      } else {
        styleObj.paddingTop = '80px';
      }
      if (styleData.paddingBottom !== undefined) {
        styleObj.paddingBottom = `${styleData.paddingBottom}px`;
      } else {
        styleObj.paddingBottom = '80px';
      }
      if (styleData.paddingLeft !== undefined) {
        styleObj.paddingLeft = `${styleData.paddingLeft}px`;
      }
      if (styleData.paddingRight !== undefined) {
        styleObj.paddingRight = `${styleData.paddingRight}px`;
      }

      // Margin settings
      if (styleData.sectionMarginTop !== undefined) {
        styleObj.marginTop = `${styleData.sectionMarginTop}px`;
      }
      if (styleData.sectionMarginBottom !== undefined) {
        styleObj.marginBottom = `${styleData.sectionMarginBottom}px`;
      }

      // Border and radius
      if (styleData.borderRadius !== undefined) {
        styleObj.borderRadius = `${styleData.borderRadius}px`;
      }
      if (styleData.borderWidth !== undefined && styleData.borderWidth > 0) {
        styleObj.borderWidth = `${styleData.borderWidth}px`;
        styleObj.borderStyle = styleData.borderStyle || 'solid';
        styleObj.borderColor = styleData.borderColor || '#cbd5e1';
      }

      // Shadow mapping
      if (styleData.shadow && styleData.shadow !== 'none') {
        const shadows: Record<string, string> = {
          sm: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
          md: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
          lg: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
          xl: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
          '2xl': '0 25px 50px -12px rgb(0 0 0 / 0.25)',
          inner: 'inset 0 2px 4px 0 rgb(0 0 0 / 0.06)'
        };
        styleObj.boxShadow = shadows[styleData.shadow] || styleData.shadow;
      }
    } else {
      styleObj.paddingTop = '80px';
      styleObj.paddingBottom = '80px';
    }

    return { 
      style: styleObj, 
      className, 
      isVisible,
      headingColor: styleData?.headingColor || undefined,
      descriptionColor: styleData?.descriptionColor || undefined,
      accentColorOverride: styleData?.accentColorOverride || undefined,
      buttonColorOverride: styleData?.buttonColorOverride || undefined,
      hasCustomBg
    };
  };

  const SectionBackdrop = ({ sectionId }: { sectionId: string }) => {
    const styleData = settings.sectionStyles?.[sectionId];
    if (!styleData) return null;

    return (
      <>
        {/* Background Video */}
        {styleData.backgroundVideo && (
          <div className="absolute inset-0 overflow-hidden z-0 pointer-events-none">
            <video
              autoPlay
              loop
              muted
              playsInline
              className="w-full h-full object-cover"
              src={styleData.backgroundVideo}
            />
          </div>
        )}
        {/* Overlay Color and Opacity */}
        {styleData.backgroundOverlayColor && styleData.overlayOpacity !== undefined && styleData.overlayOpacity > 0 && (
          <div
            className="absolute inset-0 z-0 pointer-events-none transition-opacity duration-300"
            style={{
              backgroundColor: styleData.backgroundOverlayColor,
              opacity: styleData.overlayOpacity / 100
            }}
          />
        )}
      </>
    );
  };

  const animationVariants = settings.animationsEnabled ? {
    hidden: { opacity: 0, y: settings.animationType === 'slide' ? 40 : 0, scale: settings.animationType === 'scale' ? 0.95 : 1 },
    visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.6, ease: 'easeOut' } }
  } : {
    hidden: { opacity: 1, y: 0, scale: 1 },
    visible: { opacity: 1, y: 0, scale: 1 }
  };

  const defaultSectionsList = [
    { id: 'Hero', type: 'Hero' },
    { id: 'Services', type: 'Services' },
    { id: 'WhyChooseUs', type: 'Why Choose Us' },
    { id: 'About', type: 'About' },
    { id: 'Workflow', type: 'Workflow' },
    { id: 'Gallery', type: 'Gallery' },
    { id: 'Reviews', type: 'Testimonials' },
    { id: 'FAQ', type: 'FAQ' },
    { id: 'Contact', type: 'Contact' }
  ];

  // We filter out any legacy 'Footer' section because only the modern global footer in PublicLayout should render
  const sectionsList = (settings.sections || defaultSectionsList).filter(
    (s: { id: string; type: string }) => s.id.toLowerCase() !== 'footer' && s.type.toLowerCase() !== 'footer'
  );

  return (
    <div 
      className="w-full flex flex-col overflow-hidden text-slate-800"
      style={{ 
        backgroundColor: settings.backgroundColor,
        fontFamily: settings.fontFamily === 'serif' ? 'Georgia, serif' : settings.fontFamily === 'mono' ? 'monospace' : settings.fontFamily === 'space' ? '"Space Grotesk", sans-serif' : 'Inter, sans-serif' 
      }}
    >
      {sectionsList.map((section: { id: string; type: string }) => {
        const styleData = settings.sectionStyles?.[section.id] || {};
        const isVisible = styleData.showSection !== false;
        if (!isVisible) return null;

        const sectionStyles = getSectionStyles(section.id);
        const typeKey = section.type.toLowerCase().replace(/[\s_]+/g, '');

        let renderContent = null;
        if (typeKey === 'hero') {
          renderContent = (
            <HeroTemplates
              settings={settings}
              style={styleData}
              getSectionStyles={getSectionStyles}
              SectionBackdrop={SectionBackdrop}
              animationVariants={animationVariants}
              sectionId={section.id}
            />
          );
        } else if (typeKey === 'services') {
          renderContent = (
            <ServicesTemplates
              settings={settings}
              style={styleData}
              getSectionStyles={getSectionStyles}
              SectionBackdrop={SectionBackdrop}
              animationVariants={animationVariants}
              sectionId={section.id}
            />
          );
        } else if (typeKey === 'whychooseus') {
          renderContent = (
            <WhyChooseUsTemplates
              settings={settings}
              style={styleData}
              getSectionStyles={getSectionStyles}
              SectionBackdrop={SectionBackdrop}
              animationVariants={animationVariants}
              sectionId={section.id}
            />
          );
        } else if (typeKey === 'about') {
          renderContent = (
            <AboutTemplates
              settings={settings}
              style={styleData}
              getSectionStyles={getSectionStyles}
              SectionBackdrop={SectionBackdrop}
              animationVariants={animationVariants}
              sectionId={section.id}
            />
          );
        } else if (typeKey === 'gallery') {
          renderContent = (
            <GalleryTemplates
              settings={settings}
              style={styleData}
              getSectionStyles={getSectionStyles}
              SectionBackdrop={SectionBackdrop}
              animationVariants={animationVariants}
              sectionId={section.id}
            />
          );
        } else if (typeKey === 'workflow') {
          renderContent = (
            <WorkflowTemplates
              settings={settings}
              style={styleData}
              getSectionStyles={getSectionStyles}
              SectionBackdrop={SectionBackdrop}
              animationVariants={animationVariants}
              sectionId={section.id}
            />
          );
        } else if (typeKey === 'testimonials' || typeKey === 'reviews') {
          renderContent = (
            <TestimonialsTemplates
              settings={settings}
              style={styleData}
              getSectionStyles={getSectionStyles}
              SectionBackdrop={SectionBackdrop}
              animationVariants={animationVariants}
              sectionId={section.id}
            />
          );
        } else if (typeKey === 'faq') {
          renderContent = (
            <FAQTemplates
              settings={settings}
              style={styleData}
              getSectionStyles={getSectionStyles}
              SectionBackdrop={SectionBackdrop}
              animationVariants={animationVariants}
              sectionId={section.id}
            />
          );
        } else if (typeKey === 'contact' || typeKey === 'quote') {
          renderContent = (
            <ContactTemplates
              settings={settings}
              style={styleData}
              getSectionStyles={getSectionStyles}
              SectionBackdrop={SectionBackdrop}
              animationVariants={animationVariants}
              sectionId={section.id}
            />
          );
        }

        return (
          <section
            key={section.id}
            id={section.id.toLowerCase()}
            className={`relative overflow-hidden ${sectionStyles.className}`}
            style={sectionStyles.style}
          >
            <SectionBackdrop sectionId={section.id} />
            <div className={`container ${maxContainerClass} mx-auto px-6 relative z-10 w-full`}>
              {renderContent}
            </div>
          </section>
        );
      })}
    </div>
  );
}
