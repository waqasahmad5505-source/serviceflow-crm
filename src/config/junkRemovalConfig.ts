export const junkRemovalConfig = {
  companyName: "ServiceFlow Junk Removal",
  companyLogo: "", // fallback to icon
  companySlogan: "Fast, reliable, and eco-friendly junk disposal.",
  
  // Theme styling
  primaryColor: "#2563EB", // Blue primary
  secondaryColor: "#1d4ed8",
  accentColor: "#10B981", // Accent green
  backgroundColor: "#0a0a0a", // Dark background
  fontFamily: "sans", // Inter default
  theme: "dark" as const,

  // Hero Section
  heroBadge: "Eco-Friendly Disposal Experts",
  heroTitle: "Reclaim Your Space. We'll Take Care of the Rest.",
  heroSubtitle: "Premium, white-glove junk removal and property services for residential and commercial spaces. Fast, fully insured, and eco-friendly practices.",
  heroImage: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1200&auto=format&fit=crop",
  ctaButtonText: "Get Free Estimate",
  heroPhone: "(555) 123-4567",
  heroOverlay: 60,
  heroRating: 5,
  heroStats: [
    { label: "Happy Customers", value: "2,500+" },
    { label: "Verified Reviews", value: "4.9★" },
    { label: "Years Experience", value: "15+" },
  ],

  // About Section
  aboutExperience: "Our Journey",
  aboutTitle: "Eco-Conscious Disposal and Elite Service Standards",
  aboutDescription: "Founded on the principles of reliability, professionalism, and community service, our junk removal company has grown into a leading premium property service provider. We utilize state-of-the-art dispatching, carry comprehensive insurance, and maintain an unwavering commitment to recycling and donating over 60% of all collected items.",
  aboutMission: "To clean our communities responsibly by keeping usable items out of landfills.",
  aboutVision: "To set the national gold-standard for sustainable local property cleanup operations.",
  aboutImage: "https://images.unsplash.com/photo-1581578731548-c64695cc6952?q=80&w=800&auto=format&fit=crop",

  // Contact Details
  contactPhone: "(555) 123-4567",
  contactEmail: "contact@serviceflow.example.com",
  contactAddress: "123 Premium Way, Suite 100, San Francisco, CA 94105",
  googleMap: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d193595.1583091352!2d-74.11976373059815!3d40.69766374859258!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x89c24fa5d33f083b%3A0xc80b8f06e177fe62!2sNew%20York%2C%20NY%2C%20USA!5e0!3m2!1sen!2s!4v1652711654321!5m2!1sen!2s",
  serviceAreas: ["San Francisco", "Oakland", "Berkeley", "San Jose", "San Mateo", "Marin County"],
  businessHours: {
    weekdays: "7:00 AM - 9:00 PM",
    weekends: "8:00 AM - 6:00 PM"
  },

  // Trust / Features Badges
  features: [
    {
      icon: "ShieldCheck",
      title: "Strict Security",
      desc: "Comprehensive vetting and background checks for all crew members."
    },
    {
      icon: "Award",
      title: "Elite Training",
      desc: "Ongoing professional development and strict safety protocols."
    },
    {
      icon: "Clock",
      title: "Always On Time",
      desc: "Fully digital dispatch and active arrival window tracking."
    },
    {
      icon: "ThumbsUp",
      title: "Satisfaction Guarantee",
      desc: "If something isn't perfect, we'll return and correct it immediately."
    }
  ],

  // Work Process Steps
  processSteps: [
    {
      step: 1,
      title: "Book Online or Call",
      desc: "Select a convenient two-hour arrival window online or call our support specialists directly."
    },
    {
      step: 2,
      title: "Get a Free On-Site Quote",
      desc: "Our team calls 15 minutes before arrival and provides a guaranteed, transparent estimate."
    },
    {
      step: 3,
      title: "We Clear & Clean Up",
      desc: "We lift, load, and clear away the junk, finishing with a sweep of the entire area."
    },
    {
      step: 4,
      title: "Eco-Friendly Sorting",
      desc: "We sort items to donate to local charities and recycle at certified centers before landfilling."
    }
  ],

  // Services Catalog (3-8 dynamic items)
  services: [
    {
      id: "srv-furniture",
      service_name: "Furniture Removal",
      slug: "furniture-removal",
      description: "Get rid of old sofas, mattresses, dining tables, desks, and dressers. Our crew handles the heavy lifting, navigating tight hallways, stairs, and doorways so you don't have to lift a finger.",
      shortDescription: "Professional heavy-lifting removal of couches, mattresses, beds, and heavy furniture.",
      icon: "Sofa",
      featuredImage: "https://images.unsplash.com/photo-1540574163026-643ea20ade25?q=80&w=800&auto=format&fit=crop",
      price: "150",
      pricingType: "Flat-rate basis",
      category: "Residential"
    },
    {
      id: "srv-appliance",
      service_name: "Appliance Removal",
      slug: "appliance-removal",
      description: "Proper disposal and recycling of refrigerators, washing machines, dryers, ovens, and air conditioners. We guarantee all appliances are recycled responsibly at certified facilities.",
      shortDescription: "Safe extraction and eco-friendly recycling of refrigerators, washers, and heavy appliances.",
      icon: "Refrigerator",
      featuredImage: "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?q=80&w=800&auto=format&fit=crop",
      price: "125",
      pricingType: "Flat-rate basis",
      category: "Residential"
    },
    {
      id: "srv-yard",
      service_name: "Yard Waste Cleanup",
      slug: "yard-waste-cleanup",
      description: "Remove fallen tree branches, piled leaves, soil, old fences, and gardening waste. We load, clear, and turn your outdoor garden back into a beautiful, trash-free oasis.",
      shortDescription: "Removal of branches, trimmings, soil, wood waste, and garden debris.",
      icon: "Leaf",
      featuredImage: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=800&auto=format&fit=crop",
      price: "175",
      pricingType: "By volume",
      category: "Outdoor"
    },
    {
      id: "srv-estate",
      service_name: "Estate & House Cleanout",
      slug: "estate-cleanout",
      description: "A complete, compassionate service to clear out entire houses, attics, basements, or commercial estates. We work at your pace, sorting through items to preserve heirlooms and clear clutter.",
      shortDescription: "Full-scale comprehensive sorting, clearing, and sweeping for residential estates.",
      icon: "Home",
      featuredImage: "https://images.unsplash.com/photo-1581578731548-c64695cc6952?q=80&w=800&auto=format&fit=crop",
      price: "350",
      pricingType: "Custom Quote",
      category: "Estate"
    },
    {
      id: "srv-debris",
      service_name: "Construction Debris",
      slug: "construction-debris",
      description: "Quick removal of remodeling leftovers, drywall, tiles, timber, concrete, and roofing materials. Perfect for contractors and DIY renovators seeking clean project sites.",
      shortDescription: "Fast pickup of drywall, tiles, wood, concrete, and renovation waste.",
      icon: "Hammer",
      featuredImage: "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?q=80&w=800&auto=format&fit=crop",
      price: "250",
      pricingType: "By volume",
      category: "Commercial"
    },
    {
      id: "srv-office",
      service_name: "Office Electronics Disposal",
      slug: "office-electronics-disposal",
      description: "Complete electronics recycling and desk cleanout for offices. We recycle computers, monitors, servers, desks, chairs, and filing cabinets securely and responsibly.",
      shortDescription: "Commercial-grade removal and secure recycling of office computers, servers, and furniture.",
      icon: "Building2",
      featuredImage: "https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=800&auto=format&fit=crop",
      price: "299",
      pricingType: "By volume",
      category: "Commercial"
    }
  ],

  // Testimonials (dynamic list)
  testimonials: [
    {
      id: "t-1",
      name: "Sarah Jenkins",
      role: "Homeowner",
      text: "Incredible service! They arrived on time, were extremely polite, and cleared out my entire garage in under an hour. Worth every penny.",
      rating: 5,
      imageUrl: "https://i.pravatar.cc/150?img=44"
    },
    {
      id: "t-2",
      name: "Michael Chang",
      role: "Property Manager",
      text: "As a property manager, I need reliable vendors. ServiceFlow has been my go-to for estate cleanouts. Fast, professional, and zero headaches.",
      rating: 5,
      imageUrl: "https://i.pravatar.cc/150?img=11"
    },
    {
      id: "t-3",
      name: "Emily Rodriguez",
      role: "Business Owner",
      text: "They handled our office relocation cleanup flawlessly. Professional crew, upfront pricing, and they swept up afterwards. Highly recommend.",
      rating: 5,
      imageUrl: "https://i.pravatar.cc/150?img=5"
    }
  ],

  // FAQs
  faqList: [
    {
      q: "How does your pricing work?",
      a: "Our pricing is mostly based on volume—specifically, how much space your items take up in our custom heavy-duty trucks. We offer multiple price tiers starting from a single item up to a full truckload. All quotes include labor, travel, and recycling disposal fees."
    },
    {
      q: "Are you licensed and insured?",
      a: "Yes, absolutely! We carry comprehensive multi-million dollar general liability, property damage, and workers' compensation insurance policies to guarantee absolute safety and peace of mind on your property."
    },
    {
      q: "What items can you NOT take?",
      a: "Due to safety regulations and environmental hazard laws, we are unable to haul hazardous materials. This includes chemicals, wet paint, oil, gasoline, asbestos, propane tanks, and biohazard waste."
    },
    {
      q: "What do you do with the junk?",
      a: "We are deeply committed to green practices! We sort every load to divert as much from landfills as possible. Over 60% of what we pick up is donated to local charities, thrift shops, and shelters, or taken to dedicated material recycling centers."
    }
  ],

  // Portfolio / Gallery Images
  galleryImages: [
    {
      id: "g-1",
      imageUrl: "https://images.unsplash.com/photo-1540574163026-643ea20ade25?q=80&w=800&auto=format&fit=crop",
      title: "Garage Cleanup Restoration"
    },
    {
      id: "g-2",
      imageUrl: "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?q=80&w=800&auto=format&fit=crop",
      title: "Commercial Appliance Extraction"
    },
    {
      id: "g-3",
      imageUrl: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=800&auto=format&fit=crop",
      title: "Yard Debris Extraction & Clearance"
    }
  ],

  // Footer / Socials
  socialLinks: {
    facebook: "https://facebook.com",
    twitter: "https://twitter.com",
    instagram: "https://instagram.com"
  },
  footerCopyright: "© 2026 ServiceFlow Junk Removal Inc. All rights reserved."
};
