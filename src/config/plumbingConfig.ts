export const plumbingConfig = {
  companyName: "Apex Plumbing & Drain",
  companySlogan: "Elite, 24/7 plumbing, drainage, and water heating solutions.",
  companyLogo: "", // fallback to icon
  
  // Theme styling
  primaryColor: "#2563EB", // Blue primary
  secondaryColor: "#1d4ed8",
  accentColor: "#10B981", // Accent green
  backgroundColor: "#0a0a0a", // Dark background
  fontFamily: "sans", // Inter default
  theme: "dark" as const,

  // Hero Section
  heroBadge: "24/7 Emergency Plumbers Available",
  heroTitle: "Expert Plumbing Done Right. No Mess, No Stress.",
  heroSubtitle: "Premium residential and commercial plumbing, sewer cleaning, and hot water services. Fully licensed, background-checked plumbers, and upfront flat-rate quotes.",
  heroImage: "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?q=80&w=1200&auto=format&fit=crop",
  ctaButtonText: "Schedule plumber Now",
  heroPhone: "(555) 999-PLUM",
  heroOverlay: 60,
  heroRating: 5,
  heroStats: [
    { label: "Emergency Dispatched", value: "10,000+" },
    { label: "5-Star Local Reviews", value: "4.9★" },
    { label: "Years in Business", value: "20+" },
  ],

  // About Section
  aboutExperience: "Our Heritage",
  aboutTitle: "Uncompromising Quality, Honest Pricing & On-Time Response",
  aboutDescription: "With over two decades of local community service, Apex Plumbing & Drain is the trusted name in commercial and residential plumbing. From minor repairs to major drain inspections and heating system overhauls, our background-checked master plumbers combine advanced digital diagnostics with decades of master-craftsmanship.",
  aboutMission: "To deliver elite, clean, and completely guaranteed plumbing services with zero hidden costs.",
  aboutVision: "To lead our region as the most trusted, response-driven emergency plumbing team.",
  aboutImage: "https://images.unsplash.com/photo-1581578731548-c64695cc6952?q=80&w=800&auto=format&fit=crop",

  // Contact Details
  contactPhone: "(555) 999-PLUM",
  contactEmail: "dispatch@apexplumb.example.com",
  contactAddress: "740 Pipeline Blvd, Suite A, San Francisco, CA 94107",
  googleMap: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d193595.1583091352!2d-74.11976373059815!3d40.69766374859258!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x89c24fa5d33f083b%3A0xc80b8f06e177fe62!2sNew%20York%2C%20NY%2C%20USA!5e0!3m2!1sen!2s!4v1652711654321!5m2!1sen!2s",
  serviceAreas: ["San Francisco", "Oakland", "Berkeley", "San Mateo", "San Jose", "Marin County"],
  businessHours: {
    weekdays: "24 Hours Operational",
    weekends: "24 Hours Operational"
  },

  // Trust / Features Badges
  features: [
    {
      icon: "ShieldCheck",
      title: "Licensed & Bonded",
      desc: "Licensed master plumbers backed by a $2,000,000 liability protection coverage."
    },
    {
      icon: "Award",
      title: "Background Vetted",
      desc: "All technicians are heavily background-screened, drug-tested, and elite-trained."
    },
    {
      icon: "Clock",
      title: "Rapid Emergency Response",
      desc: "Local plumbing service trucks fully loaded for immediate single-trip resolutions."
    },
    {
      icon: "ThumbsUp",
      title: "Upfront Pricing",
      desc: "Accurate flat-rates provided before work starts. Absolutely zero hidden fees."
    }
  ],

  // Work Process Steps
  processSteps: [
    {
      step: 1,
      title: "Request Online or Call",
      desc: "Submit your plumbing requirement online or dial our 24/7 hotline for emergency dispatches."
    },
    {
      step: 2,
      title: "Technician Dispatched",
      desc: "We send a fully loaded truck. You get a text notification with tracking and technician details."
    },
    {
      step: 3,
      title: "Diagnose & Price Estimate",
      desc: "We diagnose your issues using hydro-cameras or pressure tests and present a transparent flat-rate."
    },
    {
      step: 4,
      title: "Instant Quality Resolution",
      desc: "Our plumber completes the job cleanly and backs it with our signature Lifetime Workmanship Warranty."
    }
  ],

  // Services Catalog (3-8 dynamic items)
  services: [
    {
      id: "srv-clog",
      service_name: "Drain Cleaning & Clog Repair",
      slug: "drain-cleaning-clog-repair",
      description: "Our plumbers use state-of-the-art camera systems and high-pressure hydro-jetting to completely clean out greases, hairs, soaps, and intrusive tree roots from your drains, sewer pipelines, and grease traps.",
      shortDescription: "High-pressure hydro-jetting, pipe diagnostics, and professional removal of sink and toilet clogs.",
      icon: "Wrench",
      featuredImage: "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?q=80&w=800&auto=format&fit=crop",
      price: "185",
      pricingType: "Flat-rate",
      category: "Drains"
    },
    {
      id: "srv-leak",
      service_name: "Water Leak Detection & Repair",
      slug: "water-leak-detection-repair",
      description: "Mysterious pooling or skyrocketing utility bills? We employ advanced ultrasonic acoustic sensors and thermal cameras to pinpoint hidden leaks deep inside concrete slabs or wall structures and repair them permanently.",
      shortDescription: "Non-invasive electronic leak detection, structural pipe patches, and complete water line repairs.",
      icon: "Sparkles",
      featuredImage: "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?q=80&w=800&auto=format&fit=crop",
      price: "220",
      pricingType: "Service quote",
      category: "Repairs"
    },
    {
      id: "srv-heater",
      service_name: "Water Heater Installation & Repair",
      slug: "water-heater-installation-repair",
      description: "Never run out of hot water again. We repair and install premium energy-efficient tank water heaters and tankless continuous-flow models. Same-day installation is available for standard units.",
      shortDescription: "Complete diagnostics, element replacements, tank flushing, and eco-friendly tankless conversions.",
      icon: "Home",
      featuredImage: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=800&auto=format&fit=crop",
      price: "299",
      pricingType: "Diagnostics quote",
      category: "Appliances"
    },
    {
      id: "srv-emergency",
      service_name: "Emergency Sewer Lines",
      slug: "emergency-sewer-lines",
      description: "Disastrous main sewer backup? Don't panic. Our emergency plumbing truck dispatches immediately with root cutters and industrial vac-suctions to restore plumbing flow to your residential property.",
      shortDescription: "24/7 rapid-response sewer main line clearings, excavations, and structural trenchless relining.",
      icon: "ShieldCheck",
      featuredImage: "https://images.unsplash.com/photo-1581578731548-c64695cc6952?q=80&w=800&auto=format&fit=crop",
      price: "350",
      pricingType: "Starting rate",
      category: "Emergency"
    },
    {
      id: "srv-fixture",
      service_name: "Fixture & Faucet Installation",
      slug: "fixture-faucet-installation",
      description: "Upgrade your bathroom and kitchen. We install luxury sinks, premium performance faucets, modern high-efficiency toilets, showers, and garbage disposals with professional plumbing seals and guarantees.",
      shortDescription: "Installation of water-efficient toilets, designer kitchen faucets, shower heads, and disposals.",
      icon: "Hammer",
      featuredImage: "https://images.unsplash.com/photo-1540574163026-643ea20ade25?q=80&w=800&auto=format&fit=crop",
      price: "120",
      pricingType: "Flat-rate",
      category: "Fixtures"
    }
  ],

  // Testimonials (dynamic list)
  testimonials: [
    {
      id: "t-1",
      name: "Marcus Vance",
      role: "Commercial Manager",
      text: "Our restaurant's main drain backed up on a Friday evening. Apex Plumbers arrived within 30 minutes with hydro-jetting gear and cleared it completely. They saved our business night. Life savers!",
      rating: 5,
      imageUrl: "https://i.pravatar.cc/150?img=12"
    },
    {
      id: "t-2",
      name: "Brenda Larson",
      role: "Homeowner",
      text: "They installed a tankless water heater for us. Super clean workmanship, very polite crew, and they explained how to operate the electronic panel. We are highly impressed by Apex.",
      rating: 5,
      imageUrl: "https://i.pravatar.cc/150?img=32"
    },
    {
      id: "t-3",
      name: "David Sterling",
      role: "Real Estate Broker",
      text: "Upfront flat rates. I use Apex for all my residential sale compliance inspections and leak repairs. Extremely consistent, highly professional.",
      rating: 5,
      imageUrl: "https://i.pravatar.cc/150?img=60"
    }
  ],

  // FAQs
  faqList: [
    {
      q: "What constitutes a plumbing emergency?",
      a: "A plumbing emergency is any issue that causes immediate water damage to your property, presents a health hazard, or completely prevents you from using your plumbing. Examples include burst water pipes, major sewage backups, gas line leaks, and overflowing toilets."
    },
    {
      q: "Do you charge extra for weekends or holidays?",
      a: "No! Unlike other companies that double their rates on weekends, holidays, or after-hours, Apex maintains flat-rate pricing 24 hours a day, 7 days a week. True customer service means being there when you need us most without penalty pricing."
    },
    {
      q: "How long does a typical tankless conversion take?",
      a: "A standard conversion from a traditional storage tank water heater to an advanced energy-efficient tankless model takes between 4 to 8 hours depending on line gas pressure adjustments and electrical requirements. We complete 95% of installs in a single day."
    },
    {
      q: "Are your plumbers licensed and background-checked?",
      a: "Absolutely. Every plumber on our team holds an active state plumbing license, is bonded, fully insured, and has cleared rigorous federal background vetting and ongoing safety screenings."
    }
  ],

  // Portfolio / Gallery Images
  galleryImages: [
    {
      id: "g-1",
      imageUrl: "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?q=80&w=800&auto=format&fit=crop",
      title: "Hydro-Jetting Pipe Cleared"
    },
    {
      id: "g-2",
      imageUrl: "https://images.unsplash.com/photo-1540574163026-643ea20ade25?q=80&w=800&auto=format&fit=crop",
      title: "Premium Faucet Installed"
    },
    {
      id: "g-3",
      imageUrl: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=800&auto=format&fit=crop",
      title: "Commercial Water Line Setup"
    }
  ],

  // Footer / Socials
  socialLinks: {
    facebook: "https://facebook.com",
    twitter: "https://twitter.com",
    instagram: "https://instagram.com"
  },
  footerCopyright: "© 2026 Apex Plumbing & Drain Services. All rights reserved."
};
