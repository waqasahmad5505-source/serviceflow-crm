import { useState, useEffect } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { 
  Phone, Facebook, Instagram, Twitter, Linkedin, Youtube, 
  MapPin, Mail, Clock, Menu, X, Wrench, ShieldCheck, CheckCircle2 
} from 'lucide-react';
import { useSiteSettings } from '../hooks/useSiteSettings';
import Home from '../pages/public/Home';

export function PublicLayout({ previewSettings }: { previewSettings?: any }) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();
  const storeSettings = useSiteSettings();
  const settings = previewSettings || storeSettings;

  // Listen to page scroll
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 30) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const menuItems = settings.menuItems || [
    { label: 'Home', link: '/' },
    { label: 'Services', link: '/services' },
    { label: 'About', link: '/about' },
    { label: 'Gallery', link: '/#gallery' },
    { label: 'Reviews', link: '/reviews' },
    { label: 'FAQ', link: '/#faq' },
    { label: 'Contact', link: '/contact' }
  ];

  // Map dynamic border radius
  const buttonRadius = settings.buttonStyle === 'rounded-full' ? '9999px' : settings.buttonStyle === 'rounded-none' ? '0px' : settings.borderRadius;
  const cardRadius = settings.buttonStyle === 'rounded-none' ? '0px' : settings.borderRadius;

  // Header dynamic states
  const layoutMode = settings.headerLayout || 'sticky'; // 'transparent' | 'solid' | 'glassmorphism' | 'floating' | 'sticky'
  const isTransparent = layoutMode === 'transparent';
  const isGlass = layoutMode === 'glassmorphism';
  const isFloating = layoutMode === 'floating';
  const isSticky = layoutMode === 'sticky';

  // Keep transparent while at top is active
  const keepTransparentAtTop = settings.headerKeepTransparentAtTop !== false;
  const useTransparentStyle = (isTransparent || isGlass) && keepTransparentAtTop && !isScrolled;

  // Logo selection
  let logoToShow = settings.companyLogo;
  if (settings.headerAutoSwitchLogo !== false) {
    if (useTransparentStyle) {
      logoToShow = settings.companyLogoWhite || settings.companyLogo;
    } else {
      logoToShow = settings.companyLogoDark || settings.companyLogo;
    }
  }

  // Animation configuration
  const durationMs = (settings.headerScrollAnimDuration !== undefined ? settings.headerScrollAnimDuration : 0.3) * 1000;
  const scrollAnim = settings.headerScrollAnim || 'fade'; // 'fade' | 'slide' | 'scale'

  // Header background style
  let headerBgStyle = settings.headerBgColor || '#FFFFFF';
  let headerTextStyle = settings.headerTextColor || '#1F2937';
  let headerShadowClass = '';
  let headerBlurClass = '';

  if (useTransparentStyle) {
    headerBgStyle = 'transparent';
    headerTextStyle = '#FFFFFF'; // Over hero, white is readable
    headerShadowClass = 'shadow-none';
    headerBlurClass = isGlass ? 'backdrop-blur-md bg-white/10' : 'backdrop-blur-none';
  } else if (isScrolled) {
    headerBgStyle = settings.headerScrollBgColor || '#FFFFFF';
    headerTextStyle = settings.headerScrollMenuColor || '#1F2937';
    headerShadowClass = settings.headerScrollShadow || 'shadow-md';
    headerBlurClass = `backdrop-blur-[${settings.headerScrollBlur || 8}px]`;
  } else {
    // Top, not scrolled, non-transparent
    headerBgStyle = settings.headerBgColor || '#FFFFFF';
    headerTextStyle = settings.headerTextColor || '#1F2937';
    const isBgWhite = !settings.headerBgColor || 
                      settings.headerBgColor.toLowerCase() === '#ffffff' || 
                      settings.headerBgColor.toLowerCase() === 'white' || 
                      settings.headerBgColor.toLowerCase() === '#fff';
    headerShadowClass = isFloating ? 'shadow-lg border border-slate-100/40' : `border-b ${isBgWhite ? 'border-slate-100' : 'border-transparent'}`;
    headerBlurClass = isGlass ? 'backdrop-blur-xl bg-white/75' : '';
  }

  // Top Bar configuration
  const showTopBar = settings.showTopBar === true;
  const topBarPhone = settings.topBarPhone || settings.contactPhone;
  const topBarEmail = settings.topBarEmail || settings.contactEmail;
  const topBarHours = settings.topBarHours || (settings.businessHours ? settings.businessHours.weekdays : '9:00 AM - 5:00 PM');
  const topBarSocials = settings.topBarSocials || ['facebook', 'instagram', 'twitter'];

  // Button styles
  const btnPrimaryStyle = {
    backgroundColor: settings.headerBtnPrimaryBg || 'var(--primary-color)',
    color: settings.headerBtnPrimaryTextColor || '#FFFFFF',
    borderRadius: settings.headerBtnPrimaryRadius || buttonRadius,
    boxShadow: settings.headerBtnPrimaryShadow || 'none',
  };

  const btnSecondaryStyle = {
    backgroundColor: settings.headerBtnSecondaryBg || 'transparent',
    color: settings.headerBtnSecondaryTextColor || headerTextStyle,
    borderRadius: settings.headerBtnSecondaryRadius || buttonRadius,
    boxShadow: settings.headerBtnSecondaryShadow || 'none',
    borderColor: 'currentColor',
  };

  // Hover animations for buttons
  const getButtonHoverClass = (animType: string) => {
    if (animType === 'grow') return 'hover:scale-[1.04] transition-transform duration-200';
    if (animType === 'shrink') return 'hover:scale-[0.96] transition-transform duration-200';
    return 'transition-all';
  };

  const primaryBtnClass = `px-5 py-2.5 text-xs md:text-sm font-bold text-center block ${getButtonHoverClass(settings.headerBtnPrimaryHoverAnim || 'grow')}`;
  const secondaryBtnClass = `px-4 py-2 text-xs md:text-sm font-bold border text-center block ${getButtonHoverClass(settings.headerBtnSecondaryHoverAnim || 'none')}`;

  // Menu alignment logic
  const renderAlignmentSpacers = () => {
    const align = settings.headerMenuAlignment || 'center';
    return {
      leftSpacer: align === 'center' || align === 'right' ? <div className="flex-1" /> : null,
      rightSpacer: align === 'center' || align === 'left' ? <div className="flex-1" /> : null
    };
  };

  const { leftSpacer, rightSpacer } = renderAlignmentSpacers();

  // Menu Letter Spacing Class
  const getLetterSpacingClass = (spacing: string) => {
    if (spacing === 'tight') return 'tracking-tight';
    if (spacing === 'wide') return 'tracking-wide';
    if (spacing === 'wider') return 'tracking-wider';
    return 'tracking-normal';
  };

  // Hover Effect Classes
  const getHoverEffectClass = (effect: string) => {
    if (effect === 'underline') return 'hover:underline';
    if (effect === 'background') return 'hover:bg-black/5 dark:hover:bg-white/5 px-3 py-1.5 rounded-lg';
    if (effect === 'scale') return 'hover:scale-105 transition-transform duration-200';
    return '';
  };

  // Switch font class
  const fontClass = settings.headerMenuFont === 'mono' ? 'font-mono' : settings.headerMenuFont === 'serif' ? 'font-serif' : 'font-sans';

  // Drawer animation classes
  const getDrawerAnimationClass = () => {
    if (!isMobileMenuOpen) {
      if (settings.mobileDrawerAnim === 'slide-right') return 'translate-x-full';
      if (settings.mobileDrawerAnim === 'fade') return 'opacity-0 pointer-events-none';
      return '-translate-x-full'; // default slide-left
    }
    return 'translate-x-0 opacity-100';
  };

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
        Footer: { backgroundColor: '#000000' }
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
      // Padding settings (dynamic paddings)
      if (styleData.paddingTop !== undefined) {
        styleObj.paddingTop = `${styleData.paddingTop}px`;
      }
      if (styleData.paddingBottom !== undefined) {
        styleObj.paddingBottom = `${styleData.paddingBottom}px`;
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

  return (
    <div className="min-h-screen bg-white text-slate-950 flex flex-col font-sans selection:bg-blue-500 selection:text-white relative">
      <style>{`
        :root {
          --primary-color: ${settings.primaryColor || '#2563EB'};
          --secondary-color: ${settings.secondaryColor || '#1D4ED8'};
          --accent-color: ${settings.accentColor || '#10B981'};
          --header-menu-hover: ${settings.headerMenuHoverColor || '#2563EB'};
          --header-menu-active: ${settings.headerMenuActiveColor || '#2563EB'};
        }
        
        .header-transition {
          transition-property: all;
          transition-duration: ${durationMs}ms;
          transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
        }

        .menu-hover-line {
          position: relative;
        }
        .menu-hover-line::after {
          content: '';
          position: absolute;
          bottom: -4px;
          left: 50%;
          transform: translateX(-50%);
          width: 0;
          height: 2px;
          background-color: var(--header-menu-hover);
          transition: width 250ms ease;
        }
        .menu-hover-line:hover::after {
          width: 100%;
        }

        /* Slide animation for scrolling state change */
        .scroll-anim-slide.is-scrolled-state {
          animation: slideDown ${durationMs}ms forwards;
        }

        @keyframes slideDown {
          from { transform: translateY(-100%); }
          to { transform: translateY(0); }
        }

        /* Scale animation on scroll state change */
        .scroll-anim-scale {
          transition: transform ${durationMs}ms ease-out;
        }
      `}</style>

      {/* Top Bar */}
      {showTopBar && (
        <div 
          className="w-full text-xs py-2 px-6 border-b border-neutral-100/10 z-50 flex flex-col sm:flex-row items-center justify-between gap-2 header-transition"
          style={{ 
            backgroundColor: useTransparentStyle ? 'rgba(0,0,0,0.15)' : settings.headerBgColor || '#FFFFFF',
            color: useTransparentStyle ? '#FFFFFF' : settings.headerTextColor || '#4B5563'
          }}
        >
          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6">
            {topBarPhone && (
              <a href={`tel:${topBarPhone}`} className="flex items-center gap-1.5 hover:opacity-85 font-semibold">
                <Phone className="w-3.5 h-3.5" style={{ color: settings.headerPhoneIconColor || 'var(--primary-color)' }} />
                {topBarPhone}
              </a>
            )}
            {topBarEmail && (
              <a href={`mailto:${topBarEmail}`} className="flex items-center gap-1.5 hover:opacity-85">
                <Mail className="w-3.5 h-3.5" style={{ color: settings.headerPhoneIconColor || 'var(--primary-color)' }} />
                {topBarEmail}
              </a>
            )}
            {topBarHours && (
              <div className="flex items-center gap-1.5 opacity-80">
                <Clock className="w-3.5 h-3.5" />
                <span>{topBarHours}</span>
              </div>
            )}
          </div>
          
          <div className="flex items-center gap-3">
            {topBarSocials.includes('facebook') && settings.socialLinks?.facebook && (
              <a href={settings.socialLinks.facebook} target="_blank" rel="noopener noreferrer" className="hover:opacity-85">
                <Facebook className="w-3.5 h-3.5" />
              </a>
            )}
            {topBarSocials.includes('instagram') && settings.socialLinks?.instagram && (
              <a href={settings.socialLinks.instagram} target="_blank" rel="noopener noreferrer" className="hover:opacity-85">
                <Instagram className="w-3.5 h-3.5" />
              </a>
            )}
            {topBarSocials.includes('twitter') && settings.socialLinks?.twitter && (
              <a href={settings.socialLinks.twitter} target="_blank" rel="noopener noreferrer" className="hover:opacity-85">
                <Twitter className="w-3.5 h-3.5" />
              </a>
            )}
            {topBarSocials.includes('linkedin') && settings.socialLinks?.linkedin && (
              <a href={settings.socialLinks.linkedin} target="_blank" rel="noopener noreferrer" className="hover:opacity-85">
                <Linkedin className="w-3.5 h-3.5" />
              </a>
            )}
            {topBarSocials.includes('youtube') && settings.socialLinks?.youtube && (
              <a href={settings.socialLinks.youtube} target="_blank" rel="noopener noreferrer" className="hover:opacity-85">
                <Youtube className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        </div>
      )}

      {/* Dynamic Header */}
      <header 
        className={`z-40 w-full header-transition ${headerShadowClass} ${headerBlurClass} ${
          isSticky || isTransparent || isGlass || isFloating ? 'sticky top-0' : 'relative'
        } ${
          isTransparent && !isScrolled ? 'absolute top-0 inset-x-0' : ''
        } ${
          isFloating && !isScrolled ? 'my-4 mx-auto w-[95%] rounded-2xl border border-slate-100/50 shadow-lg' : ''
        } ${
          scrollAnim === 'slide' && isScrolled ? 'scroll-anim-slide is-scrolled-state' : ''
        } ${
          scrollAnim === 'scale' && isScrolled ? 'scroll-anim-scale scale-[0.98]' : ''
        }`}
        style={{ 
          backgroundColor: headerBgStyle,
          color: headerTextStyle,
          height: isScrolled ? `${settings.headerScrollHeight || 70}px` : 'auto',
          boxShadow: isScrolled ? undefined : (isFloating ? '0 10px 15px -3px rgba(0, 0, 0, 0.1)' : 'none')
        }}
      >
        <div 
          className="mx-auto flex items-center justify-between header-transition"
          style={{
            maxWidth: settings.headerWidthMode === 'full' ? '100%' : `${settings.headerContainerWidth || 1280}px`,
            paddingLeft: `${settings.headerPadding || 16}px`,
            paddingRight: `${settings.headerPadding || 16}px`,
            paddingTop: isScrolled ? '8px' : `${settings.headerPadding || 16}px`,
            paddingBottom: isScrolled ? '8px' : `${settings.headerPadding || 16}px`,
          }}
        >
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2.5 group shrink-0" onClick={() => setIsMobileMenuOpen(false)}>
            {logoToShow ? (
              <img 
                src={logoToShow} 
                alt={settings.companyName} 
                className="object-contain header-transition" 
                style={{ 
                  height: isScrolled ? `${settings.headerScrollLogoSize || 32}px` : `${settings.logoHeight || 40}px`,
                  width: `${settings.logoWidth || 140}px`
                }}
              />
            ) : (
              <div className="flex items-center space-x-2">
                <div 
                  className="rounded-lg flex items-center justify-center shadow-sm transition-all group-hover:scale-105"
                  style={{ 
                    backgroundColor: 'var(--primary-color)',
                    width: isScrolled ? '32px' : '38px',
                    height: isScrolled ? '32px' : '38px'
                  }}
                >
                  <Wrench className="w-4 h-4 text-white" />
                </div>
                <span className="font-extrabold tracking-tight uppercase header-transition" style={{ fontSize: isScrolled ? '1rem' : '1.25rem' }}>
                  {settings.companyName}
                </span>
              </div>
            )}
          </Link>
          
          {/* Left spacer for alignments */}
          {leftSpacer}

          {/* Desktop Navigation */}
          <nav 
            className={`hidden lg:flex items-center ${fontClass} ${settings.headerMenuWeight || 'font-semibold'}`}
            style={{ 
              gap: `${settings.headerMenuItemGap || 24}px`,
              fontSize: `${settings.headerMenuFontSize || 14}px`
            }}
          >
            {menuItems.map((item: any, i: number) => {
              const isActive = location.pathname === item.link || (item.link === '/' && location.pathname === '');
              return (
                <Link 
                  key={i} 
                  to={item.link} 
                  className={`transition-colors py-2 uppercase ${getLetterSpacingClass(settings.headerMenuLetterSpacing)} ${
                    settings.headerMenuHoverEffect === 'line' ? 'menu-hover-line' : ''
                  } ${getHoverEffectClass(settings.headerMenuHoverEffect)}`}
                  style={{ 
                    color: isActive ? 'var(--header-menu-active)' : undefined,
                  }}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right spacer for alignments */}
          {rightSpacer}

          {/* Buttons & Contact info */}
          <div className="flex items-center gap-4 shrink-0">
            {settings.contactPhone && (
              <div className="hidden md:flex flex-col items-end text-right">
                <span className="text-[9px] uppercase tracking-wider opacity-60">Call Direct</span>
                <a href={`tel:${settings.contactPhone}`} className="font-bold text-xs md:text-sm flex items-center gap-1 hover:opacity-85">
                  <Phone className="w-3 h-3" style={{ color: settings.headerPhoneIconColor || 'var(--primary-color)' }} />
                  {settings.contactPhone}
                </a>
              </div>
            )}
            
            <Link 
              to={settings.navCtaLink || '/estimate'} 
              className={primaryBtnClass}
              style={btnPrimaryStyle}
            >
              {settings.headerBtnPrimaryText || settings.navCtaText || 'Get Estimate'}
            </Link>

            <Link 
              to="/admin" 
              className={secondaryBtnClass}
              style={btnSecondaryStyle}
            >
              {settings.headerBtnSecondaryText || 'Admin'}
            </Link>

            <button 
              className="lg:hidden p-2 focus:outline-none"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              style={{ color: settings.mobileHamburgerColor || settings.headerHamburgerColor || 'currentColor' }}
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu Drawer */}
        <div 
          className={`lg:hidden fixed inset-0 z-45 transition-all duration-300 ${
            isMobileMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
          }`}
        >
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/60 backdrop-blur-xs" onClick={() => setIsMobileMenuOpen(false)} />

          {/* Drawer content */}
          <div 
            className={`absolute top-0 bottom-0 w-4/5 max-w-sm p-6 flex flex-col justify-between shadow-2xl transition-transform duration-300 ${
              settings.mobileDrawerAnim === 'slide-right' ? 'right-0' : 'left-0'
            } ${getDrawerAnimationClass()}`}
            style={{ 
              backgroundColor: settings.mobileDrawerBg || '#FFFFFF',
              color: settings.mobileDrawerTextColor || '#1F2937'
            }}
          >
            <div>
              {/* Header inside drawer */}
              <div className="flex items-center justify-between pb-6 border-b border-slate-100">
                <span className="font-extrabold text-lg uppercase">{settings.companyName}</span>
                <button 
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-1 rounded-full bg-slate-100/50 hover:bg-slate-200/50"
                  style={{ color: settings.mobileDrawerTextColor || 'currentColor' }}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Navigation list */}
              <nav className="flex flex-col mt-6 space-y-4">
                {menuItems.map((item: any, i: number) => {
                  const isActive = location.pathname === item.link;
                  return (
                    <Link 
                      key={i} 
                      to={item.link} 
                      className="text-lg font-bold py-2.5 block border-b border-neutral-100/50 hover:opacity-80" 
                      style={{ color: isActive ? 'var(--header-menu-active)' : undefined }}
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
            </div>
            
            {/* Drawer footer details */}
            <div className="space-y-6 pt-6 border-t border-slate-100">
              {settings.contactPhone && (
                <div className="flex flex-col space-y-1">
                  <span className="text-[10px] uppercase font-bold opacity-50 tracking-wider">Need Fast Assistance?</span>
                  <a 
                    href={`tel:${settings.contactPhone}`} 
                    className="text-xl font-extrabold flex items-center gap-2"
                    style={{ color: 'var(--primary-color)' }}
                  >
                    <Phone className="w-5 h-5" />
                    {settings.contactPhone}
                  </a>
                </div>
              )}

              <Link 
                to={settings.navCtaLink || '/estimate'} 
                className="w-full text-center py-3 text-sm font-bold block shadow-sm text-white" 
                style={{ 
                  backgroundColor: 'var(--primary-color)', 
                  borderRadius: buttonRadius 
                }}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                {settings.headerBtnPrimaryText || settings.navCtaText}
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full relative">
        {previewSettings ? (
          <Home previewSettings={previewSettings} />
        ) : (
          <Outlet />
        )}
      </main>

      {/* Dynamic Footer Layout */}
      {(() => {
        const footerStyles = getSectionStyles('Footer');
        if (!footerStyles.isVisible) return null;
        
        return (
          <footer 
            className={`w-full py-20 border-t border-white/10 relative overflow-hidden text-left text-neutral-300 ${footerStyles.className}`}
            style={{ ...footerStyles.style }}
          >
            <SectionBackdrop sectionId="Footer" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-neutral-900/40 via-black to-black pointer-events-none z-0"></div>
            <div className="container px-6 max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 relative z-10">
              
              <div className="space-y-6">
                <Link to="/" className="flex items-center space-x-3">
                  {settings.companyLogo ? (
                    <img src={settings.companyLogo} alt={settings.companyName} className="h-8 w-auto object-contain" />
                  ) : (
                    <div className="flex items-center space-x-3">
                      <div 
                        className="w-8 h-8 rounded-lg flex items-center justify-center"
                        style={{ backgroundColor: footerStyles.buttonColorOverride || 'var(--primary-color)' }}
                      >
                        <Wrench className="w-4 h-4 text-white" />
                      </div>
                      <span className="font-bold text-xl tracking-tight text-white uppercase" style={{ color: footerStyles.headingColor || undefined }}>
                        {settings.companyName}
                      </span>
                    </div>
                  )}
                </Link>
                <p className="text-neutral-400 text-sm leading-relaxed max-w-xs" style={{ color: footerStyles.descriptionColor || undefined }}>
                  {settings.companySlogan}
                </p>
                <div className="flex items-center space-x-4 pt-2">
                  {settings.socialLinks?.facebook && (
                    <a href={settings.socialLinks.facebook} target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-neutral-400 hover:bg-neutral-800 hover:text-white transition-all">
                      <Facebook className="w-4 h-4" />
                    </a>
                  )}
                  {settings.socialLinks?.instagram && (
                    <a href={settings.socialLinks.instagram} target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-neutral-400 hover:bg-neutral-800 hover:text-white transition-all">
                      <Instagram className="w-4 h-4" />
                    </a>
                  )}
                  {settings.socialLinks?.twitter && (
                    <a href={settings.socialLinks.twitter} target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-neutral-400 hover:bg-neutral-800 hover:text-white transition-all">
                      <Twitter className="w-4 h-4" />
                    </a>
                  )}
                  {settings.socialLinks?.linkedin && (
                    <a href={settings.socialLinks.linkedin} target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-neutral-400 hover:bg-neutral-800 hover:text-white transition-all">
                      <Linkedin className="w-4 h-4" />
                    </a>
                  )}
                  {settings.socialLinks?.youtube && (
                    <a href={settings.socialLinks.youtube} target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-neutral-400 hover:bg-neutral-800 hover:text-white transition-all">
                      <Youtube className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </div>
              
              {settings.footerColumns && settings.footerColumns.map((col: any, idx: number) => (
                <div key={idx}>
                  <h4 className="font-semibold text-lg text-white mb-6" style={{ color: footerStyles.headingColor || undefined }}>{col.title}</h4>
                  <ul className="space-y-3 text-sm text-neutral-400" style={{ color: footerStyles.descriptionColor || undefined }}>
                    {col.items && col.items.map((item: any, sIdx: number) => (
                      <li key={sIdx}>
                        <Link to={item.link} className="hover:text-neutral-200 transition-colors flex items-center">
                          <span className="w-1.5 h-1.5 rounded-full mr-2" style={{ backgroundColor: footerStyles.buttonColorOverride || 'var(--primary-color)' }}></span>
                          {item.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}

              <div>
                <h4 className="font-semibold text-lg text-white mb-6" style={{ color: footerStyles.headingColor || undefined }}>HQ Coordinates</h4>
                <ul className="space-y-4 text-sm text-neutral-400" style={{ color: footerStyles.descriptionColor || undefined }}>
                  {settings.contactPhone && (
                    <li className="flex items-start">
                      <Phone className="w-5 h-5 mr-3 shrink-0" style={{ color: footerStyles.buttonColorOverride || 'var(--primary-color)' }} />
                      <span>{settings.contactPhone}<br/><span className="text-xs text-neutral-500">Dispatch Support</span></span>
                    </li>
                  )}
                  {settings.contactEmail && (
                    <li className="flex items-start">
                      <Mail className="w-5 h-5 mr-3 shrink-0" style={{ color: footerStyles.buttonColorOverride || 'var(--primary-color)' }} />
                      <span>{settings.contactEmail}</span>
                    </li>
                  )}
                  {settings.contactAddress && (
                    <li className="flex items-start">
                      <MapPin className="w-5 h-5 mr-3 shrink-0" style={{ color: footerStyles.buttonColorOverride || 'var(--primary-color)' }} />
                      <span>{settings.contactAddress}</span>
                    </li>
                  )}
                  {settings.businessHours && (
                    <li className="flex items-start">
                      <Clock className="w-5 h-5 mr-3 shrink-0" style={{ color: footerStyles.buttonColorOverride || 'var(--primary-color)' }} />
                      <span>Mon-Sat: {settings.businessHours.weekdays}<br/>Sun: {settings.businessHours.weekends}</span>
                    </li>
                  )}
                </ul>
              </div>
            </div>

            <div className="container max-w-7xl mx-auto px-6 mt-16 pt-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between text-xs text-neutral-500 relative z-10" style={{ color: footerStyles.descriptionColor || undefined, borderColor: footerStyles.descriptionColor ? `${footerStyles.descriptionColor}22` : undefined }}>
              <p>{settings.footerCopyright}</p>
              <div className="flex space-x-6 mt-4 md:mt-0">
                <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
                <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
                <a href="#" className="hover:text-white transition-colors">Sitemap</a>
              </div>
            </div>
          </footer>
        );
      })()}

    </div>
  );
}
