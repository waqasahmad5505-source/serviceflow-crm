import { useAppStore } from '../store/DataContext';
import { siteConfig } from '../config/siteConfig';

export interface SectionStyle {
  backgroundColor: string;
  backgroundGradient: string;
  backgroundImage: string;
  backgroundVideo: string;
  backgroundOverlayColor: string;
  overlayOpacity: number;
  backgroundPosition: string;
  backgroundSize: 'cover' | 'contain' | 'auto';
  backgroundRepeat: 'no-repeat' | 'repeat' | 'repeat-x' | 'repeat-y';
  fixedBackground: boolean;

  containerWidth: number;
  fullWidth: boolean;
  paddingTop: number;
  paddingBottom: number;
  paddingLeft: number;
  paddingRight: number;
  sectionMarginTop: number;
  sectionMarginBottom: number;
  borderRadius: number;
  borderWidth: number;
  borderStyle: 'none' | 'solid' | 'dashed' | 'dotted';
  borderColor: string;
  shadow: 'none' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'inner';

  headingColor: string;
  descriptionColor: string;
  linkColor: string;
  buttonColorOverride: string;
  accentColorOverride: string;

  showSection: boolean;
  visibleOnDesktop: boolean;
  visibleOnTablet: boolean;
  visibleOnMobile: boolean;

  animationType: 'fade' | 'slide-up' | 'zoom' | 'none';

  // Template and advanced styling options
  templateId?: string;
  textAlignment?: 'left' | 'center' | 'right';
  buttonStyle?: 'rounded-none' | 'rounded-lg' | 'rounded-xl' | 'rounded-full';
  cardStyle?: 'flat' | 'bordered' | 'shadowed' | 'glass';
  sectionWidth?: 'boxed' | 'full';
  fontFamily?: 'sans' | 'serif' | 'mono' | 'space';
}

export const defaultSectionStyle = (sectionId: string): SectionStyle => {
  const isDark = sectionId === 'Footer';
  const isSlateBg = ['About', 'Why Choose Us', 'WhyChooseUs', 'Gallery', 'FAQ', 'Workflow'].includes(sectionId);
  return {
    backgroundColor: isDark ? '#0f172a' : (isSlateBg ? '#f8fafc' : '#ffffff'),
    backgroundGradient: '',
    backgroundImage: '',
    backgroundVideo: '',
    backgroundOverlayColor: '#000000',
    overlayOpacity: sectionId === 'Hero' ? 50 : 0,
    backgroundPosition: 'center',
    backgroundSize: 'cover',
    backgroundRepeat: 'no-repeat',
    fixedBackground: false,

    containerWidth: 1280,
    fullWidth: false,
    paddingTop: sectionId === 'Hero' ? 112 : 80,
    paddingBottom: sectionId === 'Hero' ? 96 : 80,
    paddingLeft: 24,
    paddingRight: 24,
    sectionMarginTop: 0,
    sectionMarginBottom: 0,
    borderRadius: 12,
    borderWidth: 0,
    borderStyle: 'none',
    borderColor: '#e2e8f0',
    shadow: 'none',

    headingColor: isDark ? '#ffffff' : '#0f172a',
    descriptionColor: isDark ? '#94a3b8' : '#475569',
    linkColor: '#3b82f6',
    buttonColorOverride: '',
    accentColorOverride: '',

    showSection: true,
    visibleOnDesktop: true,
    visibleOnTablet: true,
    visibleOnMobile: true,

    animationType: 'fade',

    templateId: 'template_1',
    textAlignment: 'left',
    buttonStyle: 'rounded-xl',
    cardStyle: 'shadowed',
    sectionWidth: 'boxed',
    fontFamily: 'sans'
  };
};

export const sectionIds = [
  'Hero',
  'About',
  'Services',
  'Why Choose Us',
  'Workflow',
  'Gallery',
  'Reviews',
  'FAQ',
  'Contact',
  'Footer'
];

export function useSiteSettings() {
  const store = useAppStore();
  const data = store?.data;
  const settings = data?.websiteSettings as any;
  const builderData = settings?.socialLinks?.builderData || {};

  const savedSectionStyles = builderData.sectionStyles || {};
  const sectionStyles = sectionIds.reduce((acc, id) => {
    const key = id === 'Why Choose Us' ? 'WhyChooseUs' : id;
    acc[key] = {
      ...defaultSectionStyle(id),
      ...(savedSectionStyles[key] || savedSectionStyles[id] || {})
    };
    return acc;
  }, {} as Record<string, SectionStyle>);

  const companyName = settings?.companyName || siteConfig.companyName || 'ServiceFlow';
  const companyLogo = settings?.companyLogo || siteConfig.companyLogo || '';
  const companySlogan = settings?.companySlogan || siteConfig.companySlogan || 'Fast, reliable local property services.';
  const primaryColor = settings?.primaryColor || siteConfig.primaryColor || '#2563EB';
  const secondaryColor = settings?.secondaryColor || siteConfig.secondaryColor || '#1D4ED8';
  
  const accentColor = builderData.accentColor || siteConfig.accentColor || '#10B981';
  const backgroundColor = builderData.backgroundColor || settings?.backgroundColor || siteConfig.backgroundColor || '#FFFFFF';
  const fontFamily = builderData.fontFamily || settings?.fontFamily || siteConfig.fontFamily || 'sans';
  const buttonStyle = builderData.buttonStyle || 'rounded-xl';
  const borderRadius = builderData.borderRadius || '18px';

  // Header settings
  const stickyHeader = builderData.stickyHeader !== undefined ? builderData.stickyHeader : true;
  const transparentHeader = builderData.transparentHeader !== undefined ? builderData.transparentHeader : false;
  const navCtaText = builderData.navCtaText || siteConfig.ctaButtonText || 'Get Free Estimate';
  const navCtaLink = builderData.navCtaLink || '/estimate';

  const headerLayout = builderData.headerLayout || 'sticky';
  const headerKeepTransparentAtTop = builderData.headerKeepTransparentAtTop !== undefined ? builderData.headerKeepTransparentAtTop : true;
  const headerScrollBgColor = builderData.headerScrollBgColor || '#FFFFFF';
  const headerScrollBlur = builderData.headerScrollBlur !== undefined ? builderData.headerScrollBlur : 8;
  const headerScrollShadow = builderData.headerScrollShadow || 'shadow-md';
  const headerScrollHeight = builderData.headerScrollHeight !== undefined ? builderData.headerScrollHeight : 70;
  const headerScrollLogoSize = builderData.headerScrollLogoSize !== undefined ? builderData.headerScrollLogoSize : 32;
  const headerScrollMenuColor = builderData.headerScrollMenuColor || '#1F2937';
  const headerScrollButtonColor = builderData.headerScrollButtonColor || '#2563EB';
  const headerScrollAnim = builderData.headerScrollAnim || 'fade';
  const headerScrollAnimDuration = builderData.headerScrollAnimDuration !== undefined ? builderData.headerScrollAnimDuration : 0.3;

  const headerBgColor = builderData.headerBgColor || '#FFFFFF';
  const headerTextColor = builderData.headerTextColor || '#1F2937';
  const headerMenuHoverColor = builderData.headerMenuHoverColor || '#2563EB';
  const headerMenuActiveColor = builderData.headerMenuActiveColor || '#2563EB';
  const headerPhoneIconColor = builderData.headerPhoneIconColor || '#2563EB';
  const headerCtaBgColor = builderData.headerCtaBgColor || '#2563EB';
  const headerCtaTextColor = builderData.headerCtaTextColor || '#FFFFFF';
  const headerCtaHoverColor = builderData.headerCtaHoverColor || '#1D4ED8';
  const headerAdminBtnColor = builderData.headerAdminBtnColor || '#4B5563';
  const headerHamburgerColor = builderData.headerHamburgerColor || '#1F2937';

  const showTopBar = builderData.showTopBar !== undefined ? builderData.showTopBar : false;
  const topBarPhone = builderData.topBarPhone || '';
  const topBarEmail = builderData.topBarEmail || '';
  const topBarHours = builderData.topBarHours || '';
  const topBarSocials = builderData.topBarSocials || ['facebook', 'instagram', 'twitter'];

  const companyLogoWhite = builderData.companyLogoWhite || '';
  const companyLogoDark = builderData.companyLogoDark || '';
  const headerAutoSwitchLogo = builderData.headerAutoSwitchLogo !== undefined ? builderData.headerAutoSwitchLogo : true;
  const logoWidth = builderData.logoWidth !== undefined ? builderData.logoWidth : 140;
  const logoHeight = builderData.logoHeight !== undefined ? builderData.logoHeight : 40;

  const headerMenuFont = builderData.headerMenuFont || 'sans';
  const headerMenuFontSize = builderData.headerMenuFontSize !== undefined ? builderData.headerMenuFontSize : 14;
  const headerMenuLetterSpacing = builderData.headerMenuLetterSpacing || 'normal';
  const headerMenuWeight = builderData.headerMenuWeight || 'font-semibold';
  const headerMenuAlignment = builderData.headerMenuAlignment || 'center';
  const headerMenuItemGap = builderData.headerMenuItemGap !== undefined ? builderData.headerMenuItemGap : 24;
  const headerMenuHoverEffect = builderData.headerMenuHoverEffect || 'none';

  const headerWidthMode = builderData.headerWidthMode || 'boxed';
  const headerContainerWidth = builderData.headerContainerWidth !== undefined ? builderData.headerContainerWidth : 1280;
  const headerPadding = builderData.headerPadding !== undefined ? builderData.headerPadding : 16;

  const headerBtnPrimaryText = builderData.headerBtnPrimaryText || '';
  const headerBtnPrimaryBg = builderData.headerBtnPrimaryBg || '';
  const headerBtnPrimaryTextColor = builderData.headerBtnPrimaryTextColor || '';
  const headerBtnPrimaryRadius = builderData.headerBtnPrimaryRadius || '';
  const headerBtnPrimaryPadding = builderData.headerBtnPrimaryPadding || '';
  const headerBtnPrimaryShadow = builderData.headerBtnPrimaryShadow || '';
  const headerBtnPrimaryHoverAnim = builderData.headerBtnPrimaryHoverAnim || 'grow';

  const headerBtnSecondaryText = builderData.headerBtnSecondaryText || 'Admin';
  const headerBtnSecondaryBg = builderData.headerBtnSecondaryBg || '';
  const headerBtnSecondaryTextColor = builderData.headerBtnSecondaryTextColor || '';
  const headerBtnSecondaryRadius = builderData.headerBtnSecondaryRadius || '';
  const headerBtnSecondaryPadding = builderData.headerBtnSecondaryPadding || '';
  const headerBtnSecondaryShadow = builderData.headerBtnSecondaryShadow || '';
  const headerBtnSecondaryHoverAnim = builderData.headerBtnSecondaryHoverAnim || 'none';

  const mobileLogoSize = builderData.mobileLogoSize !== undefined ? builderData.mobileLogoSize : 36;
  const mobileHamburgerColor = builderData.mobileHamburgerColor || '#1F2937';
  const mobileDrawerBg = builderData.mobileDrawerBg || '#FFFFFF';
  const mobileDrawerTextColor = builderData.mobileDrawerTextColor || '#1F2937';
  const mobileDrawerAnim = builderData.mobileDrawerAnim || 'slide-left';

  const contactPhone = settings?.contactPhone || siteConfig.contactPhone || '(1-800-555-SERV)';
  const contactEmail = settings?.contactEmail || siteConfig.contactEmail || 'hello@serviceflow.com';
  const contactAddress = settings?.contactAddress || siteConfig.contactAddress || '123 Premium Way, Suite 100, San Francisco, CA 94105';
  const googleMap = settings?.googleMap || siteConfig.googleMap || '';
  const footerCopyright = settings?.footerCopyright || siteConfig.footerCopyright || `© ${new Date().getFullYear()} ${companyName}. All rights reserved.`;

  const heroPhone = contactPhone;
  const heroTitle = settings?.heroTitle || siteConfig.heroTitle || 'Your Trusted Local Service Experts';
  const heroSubtitle = settings?.heroSubtitle || siteConfig.heroSubtitle || 'We deliver top-quality services with professional technicians and upfront lock prices.';
  const heroImage = settings?.heroImage || siteConfig.heroImage || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1200&auto=format&fit=crop';
  const heroOverlay = builderData.heroOverlay !== undefined ? builderData.heroOverlay : 50;
  const heroVideoUrl = builderData.heroVideoUrl || '';
  const heroRating = builderData.heroRating !== undefined ? builderData.heroRating : 5;
  const heroBadge = builderData.heroBadge || siteConfig.heroBadge || 'Trusted Local Professionals';
  const heroStats = builderData.heroStats || siteConfig.heroStats || [
    { label: 'Rating', value: '5 Stars' },
    { label: 'Clients Served', value: '2,500+' }
  ];

  const aboutTitle = builderData.aboutTitle || siteConfig.aboutTitle || 'Committed to Excellence';
  const aboutExperience = builderData.aboutExperience || siteConfig.aboutExperience || 'Established Crew';
  const aboutDescription = settings?.aboutDescription || siteConfig.aboutDescription || 'We are dedicated to offering prompt, clean, and reliable local business services for homeowners and property managers alike.';
  const aboutImage = settings?.aboutImage || siteConfig.aboutImage || 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?q=80&w=800&auto=format&fit=crop';
  const aboutMission = builderData.aboutMission || siteConfig.aboutMission || '';
  const aboutVision = builderData.aboutVision || siteConfig.aboutVision || '';

  const servicesLayout = builderData.servicesLayout || 'grid';
  const servicesShowPrice = builderData.servicesShowPrice !== undefined ? builderData.servicesShowPrice : true;
  const servicesButtonText = builderData.servicesButtonText || 'Book Service Now';

  // Fallback services catalog
  const services = data?.settings?.services?.length 
    ? data.settings.services.filter((s: any) => s.status === 'Public' || s.visibility === 'public')
    : siteConfig.services || [];

  const features = builderData.features || builderData.featuresList || siteConfig.features || [
    { icon: 'ShieldCheck', title: 'Licensed & Insured', desc: 'Full liability protection on all assignments.' },
    { icon: 'Clock', title: 'On-Time Dispatch', desc: 'Real-time arrival notification and active status tracking.' }
  ];

  const galleryImages = builderData.galleryImages || data?.galleryImages || siteConfig.galleryImages || [];

  const testimonials = builderData.testimonials || builderData.manualTestimonials || data?.testimonials || siteConfig.testimonials || [];

  const faqList = builderData.faqList || siteConfig.faqList || [
    { q: 'How does your service process work?', a: 'You can request a free quote online or call us directly. We schedule a convenient arrival window, perform the work with full safety protocols, and follow up to ensure absolute satisfaction.' }
  ];

  const footerColumns = builderData.footerColumns || [
    { 
      title: 'Services', 
      items: services.slice(0, 5).map((s: any) => ({ 
        label: s.service_name || s.name, 
        link: `/services/${s.slug}` 
      })) 
    },
    { 
      title: 'Company', 
      items: [
        { label: 'About Us', link: '/about' },
        { label: 'Our Work', link: '/#gallery' },
        { label: 'Reviews', link: '/reviews' },
        { label: 'Contact', link: '/contact' }
      ]
    },
    {
      title: 'Legal',
      items: [
        { label: 'Privacy Policy', link: '#' },
        { label: 'Terms of Service', link: '#' },
        { label: 'Sitemap', link: '#' }
      ]
    }
  ];

  const anySettings = (settings || {}) as any;
  const seoMetaTitle = anySettings.seoMetaTitle || (siteConfig as any).seoMetaTitle || `${companyName} | Premium Local Services`;
  const seoMetaDescription = anySettings.seoMetaDescription || (siteConfig as any).seoMetaDescription || 'Professional local service company. Licensed, insured, and highly-rated.';
  const seoFavicon = anySettings.seoFavicon || (siteConfig as any).seoFavicon || '';
  const seoKeywords = builderData.seoKeywords || '';
  const seoAnalytics = builderData.seoAnalytics || '';

  const formTitle = builderData.formTitle || 'Request a Free Quote';
  const formSuccessMessage = builderData.formSuccessMessage || 'Thank you for your request! We will get back to you shortly.';
  const formEnablePhone = builderData.formEnablePhone !== undefined ? builderData.formEnablePhone : true;
  const formEnableMessage = builderData.formEnableMessage !== undefined ? builderData.formEnableMessage : true;
  const formSubmitButtonText = builderData.formSubmitButtonText || 'Submit Quote Request';

  const socialLinks = {
    facebook: builderData.facebook || settings?.socialLinks?.facebook || siteConfig.socialLinks?.facebook || '',
    twitter: builderData.twitter || settings?.socialLinks?.twitter || siteConfig.socialLinks?.twitter || '',
    instagram: builderData.instagram || settings?.socialLinks?.instagram || siteConfig.socialLinks?.instagram || '',
    linkedin: builderData.linkedin || '',
    youtube: builderData.youtube || ''
  };

  const businessHours = builderData.businessHours || siteConfig.businessHours || {
    weekdays: '8:00 AM - 6:00 PM',
    weekends: '9:00 AM - 4:00 PM'
  };

  const serviceAreas = builderData.serviceAreas || siteConfig.serviceAreas || ['San Francisco', 'Oakland', 'San Jose'];

  const animationsEnabled = builderData.animationsEnabled !== undefined ? builderData.animationsEnabled : true;
  const animationType = builderData.animationType || 'fade';

  const processSteps = builderData.processSteps || siteConfig.processSteps || [
    { step: '1', title: 'Request Quote', desc: 'Fill out our secure contact form.' },
    { step: '2', title: 'Schedule Dispatch', desc: 'Choose a convenient slot.' },
    { step: '3', title: 'We Execute', desc: 'Experts complete the work neatly.' },
    { step: '4', title: 'Sign-off', desc: 'Check and approve the work.' }
  ];

  return {
    companyName,
    companyLogo,
    companySlogan,
    primaryColor,
    secondaryColor,
    accentColor,
    backgroundColor,
    fontFamily,
    buttonStyle,
    borderRadius,
    stickyHeader,
    transparentHeader,
    navCtaText,
    navCtaLink,
    heroPhone,
    heroTitle,
    heroSubtitle,
    heroImage,
    heroOverlay,
    heroVideoUrl,
    heroRating,
    heroBadge,
    heroStats,
    aboutTitle,
    aboutExperience,
    aboutDescription,
    aboutImage,
    aboutMission,
    aboutVision,
    servicesLayout,
    servicesShowPrice,
    servicesButtonText,
    services,
    features,
    galleryImages,
    testimonials,
    faqList,
    contactPhone,
    contactEmail,
    contactAddress,
    googleMap,
    footerCopyright,
    footerColumns,
    seoMetaTitle,
    seoMetaDescription,
    seoFavicon,
    seoKeywords,
    seoAnalytics,
    formTitle,
    formSuccessMessage,
    formEnablePhone,
    formEnableMessage,
    formSubmitButtonText,
    socialLinks,
    businessHours,
    serviceAreas,
    animationsEnabled,
    animationType,
    processSteps,
    addRecord: store?.addRecord,
    
    // Header Advanced settings
    headerLayout,
    headerKeepTransparentAtTop,
    headerScrollBgColor,
    headerScrollBlur,
    headerScrollShadow,
    headerScrollHeight,
    headerScrollLogoSize,
    headerScrollMenuColor,
    headerScrollButtonColor,
    headerScrollAnim,
    headerScrollAnimDuration,
    headerBgColor,
    headerTextColor,
    headerMenuHoverColor,
    headerMenuActiveColor,
    headerPhoneIconColor,
    headerCtaBgColor,
    headerCtaTextColor,
    headerCtaHoverColor,
    headerAdminBtnColor,
    headerHamburgerColor,
    showTopBar,
    topBarPhone,
    topBarEmail,
    topBarHours,
    topBarSocials,
    companyLogoWhite,
    companyLogoDark,
    headerAutoSwitchLogo,
    logoWidth,
    logoHeight,
    headerMenuFont,
    headerMenuFontSize,
    headerMenuLetterSpacing,
    headerMenuWeight,
    headerMenuAlignment,
    headerMenuItemGap,
    headerMenuHoverEffect,
    headerWidthMode,
    headerContainerWidth,
    headerPadding,
    headerBtnPrimaryText,
    headerBtnPrimaryBg,
    headerBtnPrimaryTextColor,
    headerBtnPrimaryRadius,
    headerBtnPrimaryPadding,
    headerBtnPrimaryShadow,
    headerBtnPrimaryHoverAnim,
    headerBtnSecondaryText,
    headerBtnSecondaryBg,
    headerBtnSecondaryTextColor,
    headerBtnSecondaryRadius,
    headerBtnSecondaryPadding,
    headerBtnSecondaryShadow,
    headerBtnSecondaryHoverAnim,
    mobileLogoSize,
    mobileHamburgerColor,
    mobileDrawerBg,
    mobileDrawerTextColor,
    mobileDrawerAnim,
    sectionStyles
  };
}
