import React, { createContext, useContext, useState, useEffect } from 'react';
import { SystemData, Settings } from '../types';
import { supabase, isSupabasePlaceholder } from '../lib/supabase';
import { useAuth } from './AuthContext';
import { generateUUID } from '../lib/uuid';

export const toCamel = (obj: any): any => {
  if (Array.isArray(obj)) {
    return obj.map((v) => toCamel(v));
  } else if (obj !== null && obj !== undefined && obj.constructor === Object) {
    return Object.keys(obj).reduce((result, key) => {
      const camelKey = key.replace(/_([a-z])/g, (g) => g[1].toUpperCase());
      result[camelKey] = toCamel(obj[key]);
      return result;
    }, {} as any);
  }
  return obj;
};

export const toSnake = (obj: any): any => {
  if (Array.isArray(obj)) {
    return obj.map((v) => toSnake(v));
  } else if (obj !== null && obj !== undefined && obj.constructor === Object) {
    return Object.keys(obj).reduce((result, key) => {
      const snakeKey = key.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
      result[snakeKey] = toSnake(obj[key]);
      return result;
    }, {} as any);
  }
  return obj;
};

const defaultSettings: Settings = {
    companyLogo: '',
    companyName: 'ServiceFlow Demo Inc.',
    ownerName: 'James Wilson',
    businessEmail: 'contact@serviceflow.example.com',
    businessPhone: '(555) 123-4567',
    website: 'https://serviceflow.example.com',
    streetAddress: '123 Main St',
    city: 'Springfield',
    state: 'IL',
    zipCode: '62701',
    country: 'USA',
    businessLicense: '',
    taxId: '',
    primaryColor: '#4f46e5',
    invoiceFooterText: 'Thank you for your business!',
    estimateFooterText: 'Estimates are valid for 30 days.',
    companySlogan: 'Fast, reliable property services.',
    invoicePrefix: 'INV-',
    startingInvoiceNumber: 1001,
    estimatePrefix: 'EST-',
    jobPrefix: 'JOB-',
    enableTax: true,
    defaultTaxRate: 8.5,
    taxName: 'Sales Tax',
    currency: 'USD',
    currencySymbol: '$',
    decimalFormat: '.',
    thousandsSeparator: ',',
    timezone: 'UTC',
    dateFormat: 'MM/DD/YYYY',
    timeFormat: '12h',
    businessHours: {
      monday: { open: '08:00', close: '18:00', closed: false },
      tuesday: { open: '08:00', close: '18:00', closed: false },
      wednesday: { open: '08:00', close: '18:00', closed: false },
      thursday: { open: '08:00', close: '18:00', closed: false },
      friday: { open: '08:00', close: '18:00', closed: false },
      saturday: { open: '09:00', close: '15:00', closed: false },
      sunday: { open: '09:00', close: '15:00', closed: true },
    },
    services: [],
    paymentMethods: {
      cash: true,
      card: true,
      check: true,
      bankTransfer: false,
      other: false,
    },
    notifications: {
      newLead: true,
      estimateApproved: true,
      jobCompleted: true,
      invoicePaid: true,
      documentUploaded: false,
    },
    theme: 'dark',
    language: 'en',
};

const emptyData: SystemData = {
  leads: [],
  customers: [],
  estimates: [],
  jobs: [],
  invoices: [],
  documents: [],
  settings: defaultSettings,
  websiteSettings: null,
  testimonials: [],
  galleryImages: []
};

export const initialMockData: SystemData = {
  leads: [
    {
      id: "lead-1",
      name: "Wade Warren",
      phone: "(555) 012-3456",
      email: "wade@example.com",
      address: "1485 Pine St",
      city: "Springfield",
      zipCode: "62701",
      serviceType: "Furniture Removal",
      leadSource: "Website Booking",
      priority: "High",
      estimatedValue: "350",
      notes: "Needs mattress, sofa, and two dressers removed from second floor.",
      status: "New",
      createdAt: "2026-07-09T14:30:00Z",
      updatedAt: "2026-07-09T14:30:00Z"
    },
    {
      id: "lead-2",
      name: "Jenny Wilson",
      phone: "(555) 019-8765",
      email: "jenny@example.com",
      address: "2401 Oak Ave",
      city: "Springfield",
      zipCode: "62702",
      serviceType: "Appliance Removal",
      leadSource: "Google Search",
      priority: "Normal",
      estimatedValue: "150",
      notes: "Old refrigerator in the garage needs disposal.",
      status: "Contacted",
      createdAt: "2026-07-08T11:20:00Z",
      updatedAt: "2026-07-08T15:40:00Z"
    },
    {
      id: "lead-3",
      name: "Albert Flores",
      phone: "(555) 014-4321",
      email: "albert@example.com",
      address: "782 Elm St",
      city: "Springfield",
      zipCode: "62703",
      serviceType: "Yard Waste Removal",
      leadSource: "Yelp",
      priority: "Low",
      estimatedValue: "200",
      notes: "Trimmings and branches pile in the backyard.",
      status: "Quoted",
      createdAt: "2026-07-07T09:15:00Z",
      updatedAt: "2026-07-07T14:10:00Z"
    }
  ],
  customers: [
    {
      id: "customer-1",
      name: "Eleanor Pena",
      phone: "(555) 015-6789",
      email: "eleanor@example.com",
      address: "890 Maple Ave, Springfield, IL 62701",
      notes: "Commercial office customer. Requires net-7 invoicing.",
      createdAt: "2026-07-01T09:00:00Z",
      updatedAt: "2026-07-01T09:00:00Z",
      totalRevenue: 1200
    },
    {
      id: "customer-2",
      name: "Guy Hawkins",
      phone: "(555) 018-9999",
      email: "guy@example.com",
      address: "122 Hickory Ln, Springfield, IL 62704",
      notes: "Residential customer. Very friendly.",
      createdAt: "2026-07-02T10:30:00Z",
      updatedAt: "2026-07-02T10:30:00Z",
      totalRevenue: 450
    }
  ],
  estimates: [
    {
      id: "estimate-1",
      estimateNumber: "EST-1001",
      customerId: "customer-1",
      customerName: "Eleanor Pena",
      customerPhone: "(555) 015-6789",
      customerEmail: "eleanor@example.com",
      customerAddress: "890 Maple Ave, Springfield, IL 62701",
      services: ["Appliance Removal", "Garage Cleanout"],
      items: [
        { id: "ei-1", name: "Large Refrigerator", quantity: 1, unitPrice: 150, total: 150 },
        { id: "ei-2", name: "Garage cleanout & organization", quantity: 1, unitPrice: 250, total: 250 }
      ],
      subtotal: 400,
      tax: 34,
      discount: 0,
      price: 434,
      notes: "Includes all material costs and recycling.",
      expirationDate: "2026-08-01",
      status: "Sent",
      createdAt: "2026-07-08T10:00:00Z",
      updatedAt: "2026-07-08T10:00:00Z"
    }
  ],
  jobs: [
    {
      id: "job-1",
      jobNumber: "JOB-1001",
      customerId: "customer-1",
      customerName: "Eleanor Pena",
      customerPhone: "(555) 015-6789",
      customerEmail: "eleanor@example.com",
      address: "890 Maple Ave, Springfield, IL 62701",
      date: "2026-07-10",
      time: "09:00 AM",
      services: ["Appliance Removal"],
      notes: "Park on the side alley. Need extra heavy-duty dolly.",
      status: "Scheduled",
      createdAt: "2026-07-08T10:15:00Z",
      updatedAt: "2026-07-08T10:15:00Z"
    },
    {
      id: "job-2",
      jobNumber: "JOB-1002",
      customerId: "customer-2",
      customerName: "Guy Hawkins",
      customerPhone: "(555) 018-9999",
      customerEmail: "guy@example.com",
      address: "122 Hickory Ln, Springfield, IL 62704",
      date: "2026-07-11",
      time: "02:00 PM",
      services: ["Furniture Removal"],
      notes: "Removing old sectional sofa.",
      status: "Scheduled",
      createdAt: "2026-07-09T16:00:00Z",
      updatedAt: "2026-07-09T16:00:00Z"
    }
  ],
  invoices: [
    {
      id: "invoice-1",
      invoiceNumber: "INV-1001",
      customerId: "customer-1",
      jobId: "job-1",
      date: "2026-07-10",
      dueDate: "2026-07-17",
      items: [
        { id: "inv-it-1", description: "Appliance Removal", quantity: 1, unitPrice: 150, amount: 150 }
      ],
      subtotal: 150,
      discount: 0,
      tax: 12.75,
      total: 162.75,
      amount: 162.75,
      status: "Sent",
      createdAt: "2026-07-10T09:30:00Z",
      updatedAt: "2026-07-10T09:30:00Z"
    }
  ],
  documents: [],
  settings: defaultSettings,
  websiteSettings: {
    heroTitle: "We Take Care of the Job. You Enjoy the Space.",
    heroSubtitle: "Premium, white-glove property services for residential and commercial spaces. Fast, fully insured, and eco-friendly practices.",
    heroImage: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1200&auto=format&fit=crop",
    ctaButton: "Get Free Estimate",
    aboutDescription: "Founded on the principles of reliability, professionalism, and community service, our company has grown into a leading premium property service provider. We utilize state-of-the-art equipment, carry comprehensive insurance, and maintain an unwavering commitment to eco-friendly practices.",
    aboutImage: "https://images.unsplash.com/photo-1581578731548-c64695cc6952?q=80&w=800&auto=format&fit=crop",
    contactPhone: "(555) 123-4567",
    contactEmail: "contact@serviceflow.example.com",
    contactAddress: "123 Main St, Springfield, IL 62701",
    googleMap: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d193595.1583091352!2d-74.11976373059815!3d40.69766374859258!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x89c24fa5d33f083b%3A0xc80b8f06e177fe62!2sNew%20York%2C%20NY%2C%20USA!5e0!3m2!1sen!2s!4v1652711654321!5m2!1sen!2s",
    footerCopyright: "© 2026 ServiceFlow Demo Inc. All rights reserved.",
    socialLinks: {
      facebook: "https://facebook.com",
      twitter: "https://twitter.com",
      instagram: "https://instagram.com"
    },
    seoMetaTitle: "Premium Property Services | ServiceFlow",
    seoMetaDescription: "Professional residential and commercial services. Safe, insured, and environment-friendly.",
    seoFavicon: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=32&auto=format&fit=crop",
    companyLogo: "",
    companyName: "ServiceFlow Demo Inc.",
    primaryColor: "#3b82f6",
    secondaryColor: "#1d4ed8"
  },
  testimonials: [
    { id: "t-1", name: "Sarah Jenkins", role: "Homeowner", text: "Incredible service! They arrived on time, were extremely polite, and cleared out my entire garage in under an hour. Worth every penny.", rating: 5, imageUrl: "https://i.pravatar.cc/150?img=44" },
    { id: "t-2", name: "Michael Chang", role: "Property Manager", text: "As a property manager, I need reliable vendors. ServiceFlow has been my go-to for estate cleanouts. Fast, professional, and zero headaches.", rating: 5, imageUrl: "https://i.pravatar.cc/150?img=11" },
    { id: "t-3", name: "Emily Rodriguez", role: "Business Owner", text: "They handled our office relocation cleanup flawlessly. Professional crew, upfront pricing, and they swept up afterwards. Highly recommend.", rating: 5, imageUrl: "https://i.pravatar.cc/150?img=5" },
  ],
  galleryImages: [
    { id: "g-1", imageUrl: "https://images.unsplash.com/photo-1540574163026-643ea20ade25?q=80&w=800&auto=format&fit=crop", title: "Modern Living Room cleanup", displayOrder: 0 },
    { id: "g-2", imageUrl: "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?q=80&w=800&auto=format&fit=crop", title: "Kitchen Appliance Removal", displayOrder: 1 },
    { id: "g-3", imageUrl: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=800&auto=format&fit=crop", title: "House Exterior Cleanup", displayOrder: 2 },
  ]
};

const getInitialData = (): SystemData => {
  if (typeof window !== 'undefined') {
    const LOCAL_KEY = 'propertyflow_os_local_data';
    const LEGACY_KEY = 'junkflow_os_local_data';
    const stored = localStorage.getItem(LOCAL_KEY) || localStorage.getItem(LEGACY_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (!localStorage.getItem(LOCAL_KEY)) {
          localStorage.setItem(LOCAL_KEY, stored);
        }
        return parsed;
      } catch (e) {
        return initialMockData;
      }
    } else {
      localStorage.setItem(LOCAL_KEY, JSON.stringify(initialMockData));
      return initialMockData;
    }
  }
  return initialMockData;
};

interface DataContextType {
  data: SystemData;
  updateData: (newData: Partial<SystemData>) => void;
  addRecord: <K extends Exclude<keyof SystemData, 'settings' | 'websiteSettings'>>(collection: K, record: SystemData[K][0]) => Promise<any>;
  updateRecord: <K extends Exclude<keyof SystemData, 'settings' | 'websiteSettings'>>(collection: K, id: string, updates: Partial<SystemData[K][0]>) => void;
  deleteRecord: <K extends Exclude<keyof SystemData, 'settings' | 'websiteSettings'>>(collection: K, id: string) => void;
  convertLeadToCustomer: (leadId: string) => void;
  approveEstimate: (estimateId: string) => void;
  rejectEstimate: (estimateId: string) => void;
  completeJob: (jobId: string) => void;
  refreshData: () => Promise<void>;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [data, setData] = useState<SystemData>(() => {
    if (isSupabasePlaceholder) {
      return getInitialData();
    }
    return emptyData;
  });
  const [isLoaded, setIsLoaded] = useState(false);
  const { session } = useAuth();

  const fetchAllData = async () => {
    if (isSupabasePlaceholder) {
      setData(getInitialData());
      setIsLoaded(true);
      return;
    }
    try {
      const [
        { data: leads },
        { data: customers },
        { data: services },
        { data: estimates },
        { data: estimateItems },
        { data: jobs },
        { data: invoices },
        { data: invoiceItems },
        { data: documents },
        { data: businessSettings },
      ] = await Promise.all([
        supabase.from('leads').select('*').order('created_at', { ascending: false }),
        supabase.from('customers').select('*').order('created_at', { ascending: false }),
        supabase.from('services').select('*').order('created_at', { ascending: false }),
        supabase.from('estimates').select('*, customers(first_name, last_name, email, phone, address, city, state, zip_code)').order('created_at', { ascending: false }),
        supabase.from('estimate_items').select('*'),
        supabase.from('jobs').select('*').order('created_at', { ascending: false }),
        supabase.from('invoices').select('*').order('created_at', { ascending: false }),
        supabase.from('invoice_items').select('*'),
        supabase.from('documents').select('*').order('created_at', { ascending: false }),
        supabase.from('business_settings').select('*').maybeSingle(),
      ]);

      const camelLeads = toCamel(leads || []).map((l: any) => ({
        ...l,
        name: [l.firstName, l.lastName].filter(Boolean).join(' ') || 'Unknown',
        serviceType: l.serviceName || 'Unknown',
        leadSource: l.source || 'Website'
      }));
      const camelCustomers = toCamel(customers || []).map((c: any) => ({
        ...c,
        name: c.name || [c.firstName, c.lastName].filter(Boolean).join(' ') || 'Unknown'
      }));
      
      const camelEstimateItems = toCamel(estimateItems || []);
      const camelEstimates = toCamel(estimates || []).map((e: any) => {
         const lead = camelLeads.find((l: any) => l.id === e.leadId);
         const customer = camelCustomers.find((c: any) => c.id === e.customerId);
         const joinedCustomer = e.customers;
         return {
             ...e,
             services: e.serviceName ? e.serviceName.split(', ') : [],
             customerName: joinedCustomer ? [joinedCustomer.firstName, joinedCustomer.lastName].filter(Boolean).join(' ') : (customer?.name || lead?.name || 'Unknown'),
             customerEmail: joinedCustomer?.email || customer?.email || lead?.email || '',
             customerPhone: joinedCustomer?.phone || customer?.phone || lead?.phone || '',
             customerAddress: joinedCustomer?.address || customer?.address || lead?.address || '',
             price: e.total,
             expirationDate: e.expiryDate,
             items: camelEstimateItems.filter((i: any) => i.estimateId === e.id)
         };
      });

      const camelInvoiceItems = toCamel(invoiceItems || []);
      const camelInvoices = toCamel(invoices || []).map((i: any) => ({
         ...i,
         date: i.issueDate,
         internalNotes: i.notes,
         items: camelInvoiceItems.filter((item: any) => item.invoiceId === i.id)
      }));

      const camelJobs = toCamel(jobs || []).map((j: any) => {
         const sCustomer = camelCustomers.find((c: any) => c.id === j.customerId);
         return {
             ...j,
             date: j.scheduledDate,
             time: j.arrivalTime,
             appointmentDate: j.scheduledDate,
             appointment_date: j.scheduledDate,
             appointmentTime: j.arrivalTime,
             appointment_time: j.arrivalTime,
             lastUpdated: j.updatedAt,
             last_updated: j.updatedAt,
             services: Array.isArray(j.services) ? j.services : (j.serviceName ? j.serviceName.split(', ') : []),
             customerName: sCustomer ? `${sCustomer.firstName} ${sCustomer.lastName}` : j.customerName || 'Unknown Customer',
             customerPhone: sCustomer?.phone || j.customerPhone,
             address: j.address || (sCustomer ? `${sCustomer.address}, ${sCustomer.city}` : '')
         };
      });
      const camelServices = toCamel(services || []).map((s: any) => {
          const isPublished = s.status === 'published' || s.status === 'Public' || s.visibility === 'public';
          
          let meta: any = {};
          let cleanDesc = s.description || '';
          
          // Extract from HTML comment metadata embedded in description
          const descStr = s.description || '';
          const match = descStr.match(/<!--METADATA:([\s\S]*?)-->/);
          if (match) {
              try {
                  meta = JSON.parse(match[1]);
                  cleanDesc = descStr.replace(/\s*<!--METADATA:[\s\S]*?-->/g, '');
              } catch (e) {
                  console.error("Error parsing embedded metadata:", e);
              }
          }

          // Fallback to checking if s.before_after_images was somehow present
          if (Object.keys(meta).length === 0) {
              if (s.beforeAfterImages && typeof s.beforeAfterImages === 'object' && !Array.isArray(s.beforeAfterImages)) {
                  meta = s.beforeAfterImages;
              } else if (s.before_after_images && typeof s.before_after_images === 'object' && !Array.isArray(s.before_after_images)) {
                  meta = s.before_after_images;
              }
          }

          return {
              ...s,
              description: cleanDesc,
              shortDescription: cleanDesc,
              service_name: s.serviceName || s.service_name || s.name || '',
              price: s.price ?? s.defaultPrice ?? 0,
              visibility: isPublished ? 'public' : 'draft',
              status: isPublished ? 'Public' : 'Draft',
              featuredImage: s.featuredImage || s.featured_image || '',
              featured_image: s.featuredImage || s.featured_image || '',
              galleryImages: s.galleryImages || s.gallery_images || [],
              gallery_images: s.galleryImages || s.gallery_images || [],
              publishedAt: s.publishedAt || s.published_at || null,
              published_at: s.publishedAt || s.published_at || null,

              // Custom fields unpacked
              pricingType: meta.pricingType || s.pricingType || 'Fixed Price',
              duration: meta.duration !== undefined ? Number(meta.duration) : (s.duration !== undefined ? Number(s.duration) : 60),
              bufferTime: meta.bufferTime !== undefined ? Number(meta.bufferTime) : (s.bufferTime !== undefined ? Number(s.bufferTime) : 15),
              taxable: meta.taxable !== undefined ? meta.taxable : (s.taxable !== undefined ? s.taxable : true),
              bookingEnabled: meta.bookingEnabled !== undefined ? meta.bookingEnabled : (s.bookingEnabled !== undefined ? s.bookingEnabled : true),
              featuredService: meta.featuredService !== undefined ? meta.featuredService : (s.featuredService !== undefined ? s.featuredService : false),

              shortTagline: meta.shortTagline || s.shortTagline || '',
              estimatedCrewSize: meta.estimatedCrewSize || s.estimatedCrewSize || '',
              estimatedTruckSize: meta.estimatedTruckSize || s.estimatedTruckSize || '',
              emergencyService: meta.emergencyService !== undefined ? meta.emergencyService : (s.emergencyService || false),
              minimumNotice: meta.minimumNotice || s.minimumNotice || '24',
              maximumAdvanceBooking: meta.maximumAdvanceBooking || s.maximumAdvanceBooking || '90',
              availableDays: meta.availableDays || s.availableDays || ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
              workingHours: meta.workingHours || s.workingHours || { start: '08:00', end: '17:00' },
              autoAssignCrew: meta.autoAssignCrew !== undefined ? meta.autoAssignCrew : (s.autoAssignCrew || false),
              videoUrl: meta.videoUrl || s.videoUrl || '',
              showOnHomepage: meta.showOnHomepage !== undefined ? meta.showOnHomepage : (s.showOnHomepage || false),
              seoTitle: meta.seoTitle || s.seoTitle || '',
              seoDescription: meta.seoDescription || s.seoDescription || '',
              buttonLabel: meta.buttonLabel || s.buttonLabel || '',
          };
      });
      const camelDocuments = toCamel(documents || []).map((d: any) => ({
          ...d,
          originalFileName: d.originalName || d.fileName,
          storageUrl: d.fileUrl || d.storagePath,
          fileType: d.mimeType || 'unknown',
          categoryId: d.category || 'Other Files',
          storagePath: d.storagePath
      }));

      const camelBusinessSettings = businessSettings ? toCamel(businessSettings) : {};
      
      const settings = { 
        ...defaultSettings, 
        services: camelServices,
        companyName: camelBusinessSettings.companyName || defaultSettings.companyName,
        companyLogo: camelBusinessSettings.logoUrl || camelBusinessSettings.companyLogo || defaultSettings.companyLogo,
        ownerName: camelBusinessSettings.ownerName || defaultSettings.ownerName,
        businessEmail: camelBusinessSettings.businessEmail || defaultSettings.businessEmail,
        businessPhone: camelBusinessSettings.businessPhone || defaultSettings.businessPhone,
        website: camelBusinessSettings.website || defaultSettings.website,
        streetAddress: camelBusinessSettings.streetAddress || defaultSettings.streetAddress,
        city: camelBusinessSettings.city || defaultSettings.city,
        state: camelBusinessSettings.state || defaultSettings.state,
        zipCode: camelBusinessSettings.zipCode || defaultSettings.zipCode,
        country: camelBusinessSettings.country || defaultSettings.country,
        businessLicense: camelBusinessSettings.businessLicense || defaultSettings.businessLicense,
        taxId: camelBusinessSettings.taxId || defaultSettings.taxId,
        
        primaryColor: camelBusinessSettings.primaryColor || defaultSettings.primaryColor,
        invoiceFooterText: camelBusinessSettings.invoiceFooterText || defaultSettings.invoiceFooterText,
        estimateFooterText: camelBusinessSettings.estimateFooterText || defaultSettings.estimateFooterText,
        companySlogan: camelBusinessSettings.companySlogan || defaultSettings.companySlogan,
        
        invoicePrefix: camelBusinessSettings.invoicePrefix || defaultSettings.invoicePrefix,
        startingInvoiceNumber: camelBusinessSettings.startingInvoiceNumber || defaultSettings.startingInvoiceNumber,
        estimatePrefix: camelBusinessSettings.estimatePrefix || defaultSettings.estimatePrefix,
        jobPrefix: camelBusinessSettings.jobPrefix || defaultSettings.jobPrefix,
        
        enableTax: camelBusinessSettings.enableTax !== undefined ? camelBusinessSettings.enableTax : defaultSettings.enableTax,
        defaultTaxRate: camelBusinessSettings.taxRate !== undefined ? camelBusinessSettings.taxRate : (camelBusinessSettings.defaultTaxRate !== undefined ? camelBusinessSettings.defaultTaxRate : defaultSettings.defaultTaxRate),
        taxName: camelBusinessSettings.taxName || defaultSettings.taxName,
        
        currency: camelBusinessSettings.currency || defaultSettings.currency,
        currencySymbol: camelBusinessSettings.currencySymbol || defaultSettings.currencySymbol,
        decimalFormat: camelBusinessSettings.decimalFormat || defaultSettings.decimalFormat,
        thousandsSeparator: camelBusinessSettings.thousandsSeparator || defaultSettings.thousandsSeparator,
        
        timezone: camelBusinessSettings.timezone || defaultSettings.timezone,
        dateFormat: camelBusinessSettings.dateFormat || defaultSettings.dateFormat,
        timeFormat: camelBusinessSettings.timeFormat || defaultSettings.timeFormat,
        
        businessHours: camelBusinessSettings.businessHours || defaultSettings.businessHours,
      };

      let websiteSettings = null;
      let testimonials: any[] = [];
      let galleryImages: any[] = [];

      try {
        const { data: wsData, error: wsError } = await supabase.from('website_settings').select('*').maybeSingle();
        if (!wsError && wsData) {
          websiteSettings = toCamel(wsData);
        } else if (wsError && wsError.code !== 'PGRST205') {
          console.error("Error fetching website_settings:", wsError);
        }
      } catch (e) {
        console.error("Exception fetching website_settings:", e);
      }

      try {
        const { data: tData, error: tError } = await supabase.from('testimonials').select('*').order('created_at', { ascending: true });
        if (!tError && tData) {
          testimonials = toCamel(tData);
        } else if (tError && tError.code !== 'PGRST205') {
          console.error("Error fetching testimonials:", tError);
        }
      } catch (e) {
        console.error("Exception fetching testimonials:", e);
      }

      try {
        const { data: giData, error: giError } = await supabase.from('gallery_images').select('*').order('display_order', { ascending: true });
        if (!giError && giData) {
          galleryImages = toCamel(giData);
        } else if (giError && giError.code !== 'PGRST205') {
          console.error("Error fetching gallery_images:", giError);
        }
      } catch (e) {
        console.error("Exception fetching gallery_images:", e);
      }

      // Load fallbacks from localStorage if they aren't fully populated in Supabase
      if (typeof window !== 'undefined') {
        const stored = localStorage.getItem('propertyflow_os_local_data');
        if (stored) {
          try {
            const parsed = JSON.parse(stored);
            if (!websiteSettings && parsed.websiteSettings) {
              websiteSettings = parsed.websiteSettings;
            }
            if (testimonials.length === 0 && parsed.testimonials && parsed.testimonials.length > 0) {
              testimonials = parsed.testimonials;
            }
            if (galleryImages.length === 0 && parsed.galleryImages && parsed.galleryImages.length > 0) {
              galleryImages = parsed.galleryImages;
            }
          } catch (e) {
            // ignore
          }
        }
      }

      // Final default fallbacks
      if (!websiteSettings) {
        websiteSettings = {
          heroTitle: "We Take Care of the Job. You Enjoy the Space.",
          heroSubtitle: "Premium, white-glove property services for residential and commercial spaces. Fast, fully insured, and eco-friendly practices.",
          heroImage: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1200&auto=format&fit=crop",
          ctaButton: "Get Free Estimate",
          aboutDescription: "Founded on the principles of reliability, professionalism, and community service, our company has grown into a leading premium property service provider. We utilize state-of-the-art equipment, carry comprehensive insurance, and maintain an unwavering commitment to eco-friendly practices.",
          aboutImage: "https://images.unsplash.com/photo-1581578731548-c64695cc6952?q=80&w=800&auto=format&fit=crop",
          contactPhone: "(555) 123-4567",
          contactEmail: "contact@serviceflow.example.com",
          contactAddress: "123 Main St, Springfield, IL 62701",
          googleMap: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d193595.1583091352!2d-74.11976373059815!3d40.69766374859258!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x89c24fa5d33f083b%3A0xc80b8f06e177fe62!2sNew%20York%2C%20NY%2C%20USA!5e0!3m2!1sen!2s!4v1652711654321!5m2!1sen!2s",
          footerCopyright: "© 2026 ServiceFlow Demo Inc. All rights reserved.",
          socialLinks: {
            facebook: "https://facebook.com",
            twitter: "https://twitter.com",
            instagram: "https://instagram.com"
          },
          seoMetaTitle: "Premium Property Services | ServiceFlow",
          seoMetaDescription: "Professional residential and commercial services. Safe, insured, and environment-friendly.",
          seoFavicon: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=32&auto=format&fit=crop",
          companyLogo: "",
          companyName: "ServiceFlow Demo Inc.",
          primaryColor: "#3b82f6",
          secondaryColor: "#1d4ed8"
        };
      }
      if (testimonials.length === 0) {
        testimonials = [
          { id: "t-1", name: "Sarah Jenkins", role: "Homeowner", text: "Incredible service! They arrived on time, were extremely polite, and cleared out my entire garage in under an hour. Worth every penny.", rating: 5, imageUrl: "https://i.pravatar.cc/150?img=44" },
          { id: "t-2", name: "Michael Chang", role: "Property Manager", text: "As a property manager, I need reliable vendors. ServiceFlow has been my go-to for estate cleanouts. Fast, professional, and zero headaches.", rating: 5, imageUrl: "https://i.pravatar.cc/150?img=11" },
          { id: "t-3", name: "Emily Rodriguez", role: "Business Owner", text: "They handled our office relocation cleanup flawlessly. Professional crew, upfront pricing, and they swept up afterwards. Highly recommend.", rating: 5, imageUrl: "https://i.pravatar.cc/150?img=5" },
        ];
      }
      if (galleryImages.length === 0) {
        galleryImages = [
          { id: "g-1", imageUrl: "https://images.unsplash.com/photo-1540574163026-643ea20ade25?q=80&w=800&auto=format&fit=crop", title: "Modern Living Room cleanup", displayOrder: 0 },
          { id: "g-2", imageUrl: "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?q=80&w=800&auto=format&fit=crop", title: "Kitchen Appliance Removal", displayOrder: 1 },
          { id: "g-3", imageUrl: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=800&auto=format&fit=crop", title: "House Exterior Cleanup", displayOrder: 2 },
        ];
      }

      setData({
        leads: camelLeads,
        customers: camelCustomers,
        estimates: camelEstimates,
        jobs: camelJobs,
        invoices: camelInvoices,
        documents: camelDocuments, 
        settings,
        websiteSettings,
        testimonials,
        galleryImages
      });
    } catch (err) {
      console.error('Error fetching from Supabase', err);
    } finally {
      setIsLoaded(true);
    }
  };

  useEffect(() => {
    if (isSupabasePlaceholder) {
      setIsLoaded(true);
      return;
    }
    fetchAllData();

    const channel = supabase.channel('db-estimates')
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'estimates' },
        (payload) => {
          console.log('Realtime estimate update:', payload);
          setData(prev => ({
            ...prev,
            estimates: prev.estimates.map(e =>
              e.id === payload.new.id ? { ...e, status: payload.new.status, updatedAt: payload.new.updated_at } : e
            )
          }));
        }
      )
      .subscribe((status) => {
        console.log('Realtime subscription status:', status);
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [session]);

  const updateData = async (newData: Partial<SystemData>) => {
    if (newData.settings) {
       const settingsToSave = newData.settings;
       
       if (settingsToSave.services) {
           // Map IDs to valid UUIDs and filter/sanitize services
           const sanitizedServices = settingsToSave.services.map(s => {
               const isValidUUID = (id?: string) => id && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
               const sanitizedId = isValidUUID(s.id) ? s.id : generateUUID();
               return { ...s, id: sanitizedId };
           });
           settingsToSave.services = sanitizedServices;
           const newServices = sanitizedServices;
           const oldServices = data.settings.services || [];
           
           const deleted = oldServices.filter(o => !newServices.find(n => n.id === o.id));
           for (const d of deleted) {
               await supabase.from('services').delete().eq('id', d.id);
           }
           
           const { data: { user: authUser } } = await supabase.auth.getUser();
            const activeUserId = authUser?.id || session?.user?.id;

            if (newServices.length > 0 && activeUserId) {
                const toInsert = newServices.map(s => {
                    const isPublished = s.status === 'Public' || s.status === 'published' || s.visibility === 'public';
                    const sName = s.service_name || (s as any).serviceName || (s as any).name || '';
                    
                    // Pack metadata into description
                    const meta = {
                        pricingType: s.pricingType || 'Fixed Price',
                        duration: s.duration !== undefined ? Number(s.duration) : 60,
                        bufferTime: s.bufferTime !== undefined ? Number(s.bufferTime) : 15,
                        taxable: s.taxable !== undefined ? s.taxable : true,
                        bookingEnabled: s.bookingEnabled !== undefined ? s.bookingEnabled : true,
                        featuredService: s.featuredService !== undefined ? s.featuredService : false,
                        shortTagline: s.shortTagline || '',
                        estimatedCrewSize: s.estimatedCrewSize || '',
                        estimatedTruckSize: s.estimatedTruckSize || '',
                        emergencyService: s.emergencyService !== undefined ? s.emergencyService : false,
                        minimumNotice: s.minimumNotice || '24',
                        maximumAdvanceBooking: s.maximumAdvanceBooking || '90',
                        availableDays: s.availableDays || ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
                        workingHours: s.workingHours || { start: '08:00', end: '17:00' },
                        autoAssignCrew: s.autoAssignCrew !== undefined ? s.autoAssignCrew : false,
                        videoUrl: s.videoUrl || '',
                        showOnHomepage: s.showOnHomepage !== undefined ? s.showOnHomepage : false,
                        seoTitle: s.seoTitle || '',
                        seoDescription: s.seoDescription || '',
                        buttonLabel: s.buttonLabel || ''
                    };
                    
                    const baseDescription = s.description || s.shortDescription || '';
                    const cleanDescription = baseDescription.replace(/\s*<!--METADATA:[\s\S]*?-->/g, '');
                    const packedDescription = `${cleanDescription}\n<!--METADATA:${JSON.stringify(meta)}-->`;

                    return {
                        id: s.id,
                        service_name: sName,
                        default_price: Number(s.defaultPrice ?? s.price ?? (s as any).default_price ?? 0),
                        description: packedDescription,
                        icon: s.icon || 'Wrench',
                        color: s.color || '#3b82f6',
                        user_id: activeUserId,
                        status: isPublished ? 'published' : 'draft',
                        featured_image: s.featuredImage || s.featured_image || '',
                        gallery_images: s.galleryImages || s.gallery_images || [],
                        slug: s.slug || sName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '') || '',
                        published_at: isPublished ? (s.publishedAt || s.published_at || new Date().toISOString()) : null
                    };
                });
                const { error } = await supabase.from('services').upsert(toInsert);
                if (error) {
                    console.error("Error upserting services to Supabase:", error);
                    throw new Error(error.message || JSON.stringify(error));
                }
            }
       }

       // Save business settings
       const { data: { user } } = await supabase.auth.getUser();
       if (user) {
           const businessSettingsPayload = {
               user_id: user.id,
               company_name: settingsToSave.companyName,
               owner_name: settingsToSave.ownerName,
               logo_url: settingsToSave.companyLogo,
               business_email: settingsToSave.businessEmail,
               business_phone: settingsToSave.businessPhone,
               website: settingsToSave.website,
               street_address: settingsToSave.streetAddress,
               city: settingsToSave.city,
               state: settingsToSave.state,
               zip_code: settingsToSave.zipCode,
               country: settingsToSave.country,
               business_license: settingsToSave.businessLicense,
               tax_id: settingsToSave.taxId,
               primary_color: settingsToSave.primaryColor,
               invoice_footer_text: settingsToSave.invoiceFooterText,
               estimate_footer_text: settingsToSave.estimateFooterText,
               company_slogan: settingsToSave.companySlogan,
               invoice_prefix: settingsToSave.invoicePrefix,
               starting_invoice_number: settingsToSave.startingInvoiceNumber,
               estimate_prefix: settingsToSave.estimatePrefix,
               job_prefix: settingsToSave.jobPrefix,
               enable_tax: settingsToSave.enableTax,
               tax_rate: settingsToSave.defaultTaxRate,
               tax_name: settingsToSave.taxName,
               currency: settingsToSave.currency,
               currency_symbol: settingsToSave.currencySymbol,
               decimal_format: settingsToSave.decimalFormat,
               thousands_separator: settingsToSave.thousandsSeparator,
               timezone: settingsToSave.timezone,
               date_format: settingsToSave.dateFormat,
               time_format: settingsToSave.timeFormat,
               business_hours: settingsToSave.businessHours,
           };

           const { error } = await supabase
               .from('business_settings')
               .upsert(businessSettingsPayload, { onConflict: 'user_id' });

           if (error) {
               console.error("Error saving business settings:", error);
               throw new Error(error.message);
           }
       }
    }
    
    // Save website settings
    if (newData.websiteSettings) {
      const wsToSave = newData.websiteSettings;
      supabase.auth.getUser().then(({ data: { user } }) => {
        if (user) {
          const wsPayload = {
            user_id: user.id,
            hero_title: wsToSave.heroTitle,
            hero_subtitle: wsToSave.heroSubtitle,
            hero_image: wsToSave.heroImage,
            cta_button: wsToSave.ctaButton,
            about_description: wsToSave.aboutDescription,
            about_image: wsToSave.aboutImage,
            contact_phone: wsToSave.contactPhone,
            contact_email: wsToSave.contactEmail,
            contact_address: wsToSave.contactAddress,
            google_map: wsToSave.googleMap,
            footer_copyright: wsToSave.footerCopyright,
            social_links: wsToSave.socialLinks || {},
            seo_meta_title: wsToSave.seoMetaTitle,
            seo_meta_description: wsToSave.seoMetaDescription,
            seo_favicon: wsToSave.seoFavicon,
            company_logo: wsToSave.companyLogo,
            company_name: wsToSave.companyName,
            primary_color: wsToSave.primaryColor,
            secondary_color: wsToSave.secondaryColor
          };
          supabase.from('website_settings').upsert(wsPayload, { onConflict: 'user_id' }).then(({ error }) => {
            if (error) {
              if (error.code === 'PGRST205') {
                console.warn("website_settings table is missing in Supabase. Website settings are saved in local storage for now.");
              } else {
                console.error("Error upserting website_settings:", error);
              }
            }
          });
        }
      }).catch(err => console.error("Error fetching user:", err));
    }

    // Save testimonials
    if (newData.testimonials) {
      const testimonialsToSave = newData.testimonials;
      supabase.auth.getUser().then(({ data: { user } }) => {
        if (user) {
          supabase.from('testimonials').select('id').then(({ data: currentTestimonials }) => {
            const currentIds = (currentTestimonials || []).map(t => t.id);
            const newIds = testimonialsToSave.map(t => t.id).filter(id => id && !id.startsWith('t-'));
            const toDelete = currentIds.filter(id => !newIds.includes(id));
            
            toDelete.forEach(id => {
              supabase.from('testimonials').delete().eq('id', id).then(() => {});
            });

            testimonialsToSave.forEach(t => {
              const payload: any = {
                user_id: user.id,
                name: t.name,
                role: t.role,
                text: t.text,
                rating: t.rating || 5,
                image_url: t.imageUrl
              };
              if (t.id && !t.id.startsWith('t-')) {
                payload.id = t.id;
              }
              supabase.from('testimonials').upsert(payload).then(() => {});
            });
          });
        }
      }).catch(err => console.error("Error saving testimonials:", err));
    }

    // Save gallery images
    if (newData.galleryImages) {
      const imagesToSave = newData.galleryImages;
      supabase.auth.getUser().then(({ data: { user } }) => {
        if (user) {
          supabase.from('gallery_images').select('id').then(({ data: currentImages }) => {
            const currentIds = (currentImages || []).map(g => g.id);
            const newIds = imagesToSave.map(g => g.id).filter(id => id && !id.startsWith('g-'));
            const toDelete = currentIds.filter(id => !newIds.includes(id));
            
            toDelete.forEach(id => {
              supabase.from('gallery_images').delete().eq('id', id).then(() => {});
            });

            imagesToSave.forEach(g => {
              const payload: any = {
                user_id: user.id,
                image_url: g.imageUrl,
                title: g.title,
                display_order: g.displayOrder || 0
              };
              if (g.id && !g.id.startsWith('g-')) {
                payload.id = g.id;
              }
              supabase.from('gallery_images').upsert(payload).then(() => {});
            });
          });
        }
      }).catch(err => console.error("Error saving gallery images:", err));
    }

    setData((prev) => {
      const next = { ...prev, ...newData };
      if (typeof window !== 'undefined') {
        localStorage.setItem('propertyflow_os_local_data', JSON.stringify(next));
      }
      return next;
    });
    await fetchAllData();
  };

  const addRecord = async <K extends Exclude<keyof SystemData, 'settings' | 'websiteSettings'>>(collection: K, record: any) => {
    if (isSupabasePlaceholder) {
      const newId = record.id || `${collection.slice(0, 3).toUpperCase()}-${Date.now()}`;
      const newRecord = {
        ...record,
        id: newId,
        createdAt: record.createdAt || new Date().toISOString(),
        updatedAt: record.updatedAt || new Date().toISOString()
      };

      // Handle items nesting
      let items: any[] = [];
      if (collection === 'estimates' || collection === 'invoices') {
        if (record.items) {
          items = record.items.map((it: any) => ({
            ...it,
            id: it.id || `item-${Math.random().toString(36).substr(2, 9)}`
          }));
          newRecord.items = items;
        }
      }

      setData((prev) => {
        const updatedCollection = [newRecord, ...prev[collection]];
        const next = {
          ...prev,
          [collection]: updatedCollection
        };
        localStorage.setItem('propertyflow_os_local_data', JSON.stringify(next));
        return next;
      });

      return newRecord;
    }

    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
        alert("Authentication session expired");
        window.location.href = '/login';
        return;
    }

    let items = null;
    let itemsTable = null;
    let recordToSave = { ...record, user_id: user.id };
    delete recordToSave.id; // Always let Supabase generate a valid UUID/ID for new records

    if (collection === 'documents') {
        const allowedDocumentKeys = [
            'customer_id', 'job_id', 'invoice_id', 'file_name', 'original_name', 
            'storage_path', 'file_url', 'file_size', 'mime_type', 'category', 'notes', 'created_at'
        ];
        
        recordToSave.customer_id = recordToSave.customerId;
        recordToSave.job_id = recordToSave.jobId;
        recordToSave.invoice_id = recordToSave.invoiceId;
        recordToSave.file_name = recordToSave.fileName;
        recordToSave.original_name = recordToSave.originalFileName;
        recordToSave.file_url = recordToSave.storageUrl;
        recordToSave.storage_path = recordToSave.storagePath || recordToSave.storageUrl;
        recordToSave.file_size = recordToSave.fileSize;
        recordToSave.mime_type = recordToSave.fileType;
        recordToSave.category = recordToSave.categoryId;
        
        for (const key of Object.keys(recordToSave)) {
            if (!allowedDocumentKeys.includes(key)) {
                delete recordToSave[key];
            }
        }
    }

    if (collection === 'leads') {
        const [firstName, ...lastNames] = (recordToSave.name || '').split(' ');
        recordToSave.firstName = firstName || '';
        recordToSave.lastName = lastNames.join(' ');
        recordToSave.serviceName = recordToSave.serviceType;
        recordToSave.source = recordToSave.leadSource;
        delete recordToSave.name;
        delete recordToSave.serviceType;
        delete recordToSave.leadSource;
        delete recordToSave.preferredDate;
        delete recordToSave.preferredTime;
        delete recordToSave.photos;
        
        if ('estimatedValue' in recordToSave) {
            const parsed = Number(recordToSave.estimatedValue);
            recordToSave.estimatedValue = isNaN(parsed) ? null : parsed;
        }

        const validPriorities = ['Low', 'Normal', 'High', 'Urgent'];
        if (recordToSave.priority === 'Medium') {
            recordToSave.priority = 'Normal';
        } else if (!validPriorities.includes(recordToSave.priority)) {
            recordToSave.priority = 'Normal'; // Fallback
        }

        const validStatuses = ['New', 'Contacted', 'Quoted', 'Won', 'Lost'];
        if (recordToSave.status === 'Open' || recordToSave.status === 'Pending' || recordToSave.status === 'Lead' || recordToSave.status === 'New Lead') {
            recordToSave.status = 'New';
        } else if (!validStatuses.includes(recordToSave.status)) {
            recordToSave.status = 'New'; // Fallback
        }
    }

    if (collection === 'estimates') {
        if (recordToSave.items) {
            items = recordToSave.items;
            itemsTable = 'estimate_items';
        }

        if (recordToSave.services && Array.isArray(recordToSave.services)) {
            recordToSave.serviceName = recordToSave.services.join(', ');
        }

        recordToSave.total = recordToSave.price || recordToSave.total;
        recordToSave.expiryDate = recordToSave.expirationDate || recordToSave.expiryDate;
        
        const allowedEstimateKeys = [
            'id', 'createdAt', 'updatedAt', 'userId', 'user_id', 'leadId', 'customerId', 
            'estimateNumber', 'status', 'issueDate', 'expiryDate', 'serviceName', 
            'subtotal', 'discount', 'tax', 'total', 'notes'
        ];

        for (const key of Object.keys(recordToSave)) {
             if (!allowedEstimateKeys.includes(key)) {
                 delete recordToSave[key];
             }
        }

        if (!recordToSave.status) recordToSave.status = "Draft";
        if (recordToSave.discount === undefined || recordToSave.discount === null) recordToSave.discount = 0;
        if (recordToSave.tax === undefined || recordToSave.tax === null) recordToSave.tax = 0;
        if (!recordToSave.notes) recordToSave.notes = "";
        if (!recordToSave.issueDate) recordToSave.issueDate = new Date().toISOString();
    } else if (collection === 'jobs') {
        const allowedJobKeys = [
            'id', 'createdAt', 'updatedAt', 'userId', 'user_id', 'customerId', 'estimateId',
            'jobNumber', 'serviceName', 'status', 'scheduledDate', 'arrivalTime',
            'completedAt', 'address', 'city', 'state', 'zipCode', 'notes', 'internalNotes'
        ];

        if (recordToSave.date && !recordToSave.scheduledDate) recordToSave.scheduledDate = recordToSave.date;
        if (recordToSave.appointmentDate && !recordToSave.scheduledDate) recordToSave.scheduledDate = recordToSave.appointmentDate;
        if (recordToSave.appointment_date && !recordToSave.scheduledDate) recordToSave.scheduledDate = recordToSave.appointment_date;

        if (recordToSave.time && !recordToSave.arrivalTime) recordToSave.arrivalTime = recordToSave.time;
        if (recordToSave.appointmentTime && !recordToSave.arrivalTime) recordToSave.arrivalTime = recordToSave.appointmentTime;
        if (recordToSave.appointment_time && !recordToSave.arrivalTime) recordToSave.arrivalTime = recordToSave.appointment_time;

        if (recordToSave.lastUpdated && !recordToSave.updatedAt) recordToSave.updatedAt = recordToSave.lastUpdated;
        if (recordToSave.last_updated && !recordToSave.updatedAt) recordToSave.updatedAt = recordToSave.last_updated;

        if (recordToSave.services && Array.isArray(recordToSave.services)) {
            recordToSave.serviceName = recordToSave.services.join(', ');
        }

        for (const key of Object.keys(recordToSave)) {
             if (!allowedJobKeys.includes(key)) {
                 delete recordToSave[key];
             }
        }
    } else if (collection === 'invoices') {
        if (recordToSave.items) {
            items = recordToSave.items;
            delete recordToSave.items;
            itemsTable = 'invoice_items';
        }
        
        const allowedInvoiceKeys = [
            'createdAt', 'updatedAt', 'updated_at', 'userId', 'user_id', 'customerId', 'jobId',
            'invoiceNumber', 'status', 'issueDate', 'dueDate',
            'subtotal', 'discount', 'tax', 'total', 'notes'
        ];
        delete recordToSave.id;

        if (recordToSave.date && !recordToSave.issueDate) recordToSave.issueDate = recordToSave.date;
        if (recordToSave.customerNotes || recordToSave.internalNotes) {
            recordToSave.notes = [recordToSave.customerNotes, recordToSave.internalNotes].filter(Boolean).join('\n');
        }

        for (const key of Object.keys(recordToSave)) {
             if (!allowedInvoiceKeys.includes(key)) {
                 delete recordToSave[key];
             }
        }
    }

    const finalPayload = toSnake(recordToSave);
    
    if (collection === 'estimates') {
        console.log("Authenticated User ID", user.id);
        console.log("Lead ID", finalPayload.lead_id);
        console.log("Final Insert Payload", finalPayload);
    } else if (collection === 'leads') {
        console.log("Authenticated User ID", user.id);
        console.log("Final Priority Value:", recordToSave.priority);
        console.log("Lead Payload", finalPayload);
    } else if (collection === 'jobs') {
        console.log("FINAL JOB INSERT PAYLOAD", finalPayload);
    }
    
    const result = await supabase.from(collection).insert(finalPayload).select().single();
    
    if (collection === 'estimates') {
        console.log("Supabase Response", result);
        console.log("Created Estimate ID", result.data?.id);
    } else if (collection === 'leads') {
        console.log(result);
    } else if (collection === 'jobs') {
        console.log("Supabase Response:", result);
    }
    
    const { data: insertedData, error } = result;
    if (error) {
        console.error(`Supabase error inserting into ${collection}:`, error);
        return;
    }

    if (items && itemsTable && insertedData) {
        const itemsToSave = items.map((i: any) => {
            if (collection === 'estimates') {
                return {
                    estimate_id: insertedData.id,
                    service_name: i.name || '',
                    description: i.description || '',
                    quantity: i.quantity || 1,
                    unit_price: i.unitPrice || 0,
                    line_total: i.total || 0
                };
            } else {
                const copy = { ...i };
                delete copy.id; // Let Supabase generate a valid UUID/ID
                return {
                    ...copy,
                    invoiceId: insertedData.id,
                    user_id: session?.user?.id
                };
            }
        });
        await supabase.from(itemsTable).insert(collection === 'estimates' ? itemsToSave : toSnake(itemsToSave));
    }

    await fetchAllData();
    return insertedData;
  };

  const updateRecord = async <K extends Exclude<keyof SystemData, 'settings' | 'websiteSettings'>>(collection: K, id: string, updates: any) => {
    if (isSupabasePlaceholder) {
      setData((prev) => {
        const updatedCollection = prev[collection].map((item: any) => {
          if (item.id === id) {
            return {
              ...item,
              ...updates,
              updatedAt: new Date().toISOString()
            };
          }
          return item;
        });
        const next = {
          ...prev,
          [collection]: updatedCollection
        };
        localStorage.setItem('propertyflow_os_local_data', JSON.stringify(next));
        return next;
      });
      return;
    }

    let items = null;
    let itemsTable = null;
    let recordToUpdate = { ...updates, updated_at: new Date().toISOString() };

    if (collection === 'documents') {
        const allowedDocumentKeysUpdate = [
            'file_name', 'category', 'notes'
        ];
        
        if (recordToUpdate.fileName !== undefined) recordToUpdate.file_name = recordToUpdate.fileName;
        if (recordToUpdate.categoryId !== undefined) recordToUpdate.category = recordToUpdate.categoryId;
        
        delete recordToUpdate.fileName;
        delete recordToUpdate.categoryId;
        delete recordToUpdate.updated_at;
        
        for (const key of Object.keys(recordToUpdate)) {
            if (!allowedDocumentKeysUpdate.includes(key)) {
                delete recordToUpdate[key];
            }
        }
    }

    if (collection === 'leads') {
        if (recordToUpdate.name) {
            const [firstName, ...lastNames] = recordToUpdate.name.split(' ');
            recordToUpdate.firstName = firstName || '';
            recordToUpdate.lastName = lastNames.join(' ');
            delete recordToUpdate.name;
        }
        if (recordToUpdate.serviceType) {
            recordToUpdate.serviceName = recordToUpdate.serviceType;
            delete recordToUpdate.serviceType;
        }
        if (recordToUpdate.leadSource) {
            recordToUpdate.source = recordToUpdate.leadSource;
            delete recordToUpdate.leadSource;
        }
        delete recordToUpdate.preferredDate;
        delete recordToUpdate.preferredTime;
        delete recordToUpdate.photos;
        
        if ('estimatedValue' in recordToUpdate) {
            const parsed = Number(recordToUpdate.estimatedValue);
            recordToUpdate.estimatedValue = isNaN(parsed) ? null : parsed;
        }

        if ('priority' in recordToUpdate) {
            const validPriorities = ['Low', 'Normal', 'High', 'Urgent'];
            if (recordToUpdate.priority === 'Medium') {
                recordToUpdate.priority = 'Normal';
            } else if (recordToUpdate.priority && !validPriorities.includes(recordToUpdate.priority)) {
                recordToUpdate.priority = 'Normal'; // Fallback
            }
        }

        if ('status' in recordToUpdate) {
            const validStatuses = ['New', 'Contacted', 'Quoted', 'Won', 'Lost'];
            if (recordToUpdate.status === 'Open' || recordToUpdate.status === 'Pending' || recordToUpdate.status === 'Lead' || recordToUpdate.status === 'New Lead') {
                recordToUpdate.status = 'New';
            } else if (recordToUpdate.status && !validStatuses.includes(recordToUpdate.status)) {
                recordToUpdate.status = 'New'; // Fallback
            }
        }
    }

    if (collection === 'estimates') {
        if ('items' in recordToUpdate) {
            items = recordToUpdate.items;
            itemsTable = 'estimate_items';
        }

        if (recordToUpdate.services && Array.isArray(recordToUpdate.services)) {
            recordToUpdate.serviceName = recordToUpdate.services.join(', ');
        }

        if (recordToUpdate.price !== undefined) recordToUpdate.total = recordToUpdate.price;
        if (recordToUpdate.expirationDate !== undefined) recordToUpdate.expiryDate = recordToUpdate.expirationDate;

        const allowedEstimateKeys = [
            'id', 'createdAt', 'updatedAt', 'userId', 'user_id', 'leadId', 'customerId', 
            'estimateNumber', 'status', 'issueDate', 'expiryDate', 'serviceName', 
            'subtotal', 'discount', 'tax', 'total', 'notes'
        ];

        for (const key of Object.keys(recordToUpdate)) {
             if (!allowedEstimateKeys.includes(key)) {
                 delete recordToUpdate[key];
             }
        }
    } else if (collection === 'jobs') {
        const allowedJobKeys = [
            'id', 'createdAt', 'updatedAt', 'userId', 'user_id', 'customerId', 'estimateId',
            'jobNumber', 'serviceName', 'status', 'scheduledDate', 'arrivalTime',
            'completedAt', 'address', 'city', 'state', 'zipCode', 'notes', 'internalNotes'
        ];

        if (recordToUpdate.date && !recordToUpdate.scheduledDate) recordToUpdate.scheduledDate = recordToUpdate.date;
        if (recordToUpdate.appointmentDate && !recordToUpdate.scheduledDate) recordToUpdate.scheduledDate = recordToUpdate.appointmentDate;
        if (recordToUpdate.appointment_date && !recordToUpdate.scheduledDate) recordToUpdate.scheduledDate = recordToUpdate.appointment_date;

        if (recordToUpdate.time && !recordToUpdate.arrivalTime) recordToUpdate.arrivalTime = recordToUpdate.time;
        if (recordToUpdate.appointmentTime && !recordToUpdate.arrivalTime) recordToUpdate.arrivalTime = recordToUpdate.appointmentTime;
        if (recordToUpdate.appointment_time && !recordToUpdate.arrivalTime) recordToUpdate.arrivalTime = recordToUpdate.appointment_time;

        if (recordToUpdate.lastUpdated && !recordToUpdate.updatedAt) recordToUpdate.updatedAt = recordToUpdate.lastUpdated;
        if (recordToUpdate.last_updated && !recordToUpdate.updatedAt) recordToUpdate.updatedAt = recordToUpdate.last_updated;

        if (recordToUpdate.services && Array.isArray(recordToUpdate.services)) {
            recordToUpdate.serviceName = recordToUpdate.services.join(', ');
        }

        for (const key of Object.keys(recordToUpdate)) {
             if (!allowedJobKeys.includes(key)) {
                 delete recordToUpdate[key];
             }
        }
    } else if (collection === 'invoices') {
        if ('items' in recordToUpdate) {
            items = recordToUpdate.items;
            delete recordToUpdate.items;
            itemsTable = 'invoice_items';
        }
        
        const allowedInvoiceKeysUpdate = [
            'createdAt', 'updatedAt', 'updated_at', 'userId', 'user_id', 'customerId', 'jobId',
            'invoiceNumber', 'status', 'issueDate', 'dueDate',
            'subtotal', 'discount', 'tax', 'total', 'notes'
        ];
        delete recordToUpdate.id;

        if (recordToUpdate.date && !recordToUpdate.issueDate) recordToUpdate.issueDate = recordToUpdate.date;
        if (recordToUpdate.customerNotes || recordToUpdate.internalNotes) {
            recordToUpdate.notes = [recordToUpdate.customerNotes, recordToUpdate.internalNotes].filter(Boolean).join('\n');
        }

        for (const key of Object.keys(recordToUpdate)) {
             if (!allowedInvoiceKeysUpdate.includes(key)) {
                 delete recordToUpdate[key];
             }
        }
    }

    const finalPayload = toSnake(recordToUpdate);
    console.log(`Supabase Update Payload (${collection}):`, finalPayload);

    const { error } = await supabase.from(collection).update(finalPayload).eq('id', id);
    if (error) {
        console.error(`Supabase error updating ${collection} (${id}):`, error);
        return;
    }

    if (items && itemsTable) {
        await supabase.from(itemsTable).delete().eq(collection === 'estimates' ? 'estimate_id' : 'invoice_id', id);
        const itemsToSave = items.map((i: any) => {
            if (collection === 'estimates') {
                return {
                    estimate_id: id,
                    service_name: i.name || '',
                    description: i.description || '',
                    quantity: i.quantity || 1,
                    unit_price: i.unitPrice || 0,
                    line_total: i.total || 0
                };
            } else {
                const copy = { ...i };
                delete copy.id; // Let Supabase generate a valid UUID/ID
                return {
                    ...copy,
                    invoiceId: id,
                    user_id: session?.user?.id
                };
            }
        });
        if (itemsToSave.length > 0) {
            await supabase.from(itemsTable).insert(collection === 'estimates' ? itemsToSave : toSnake(itemsToSave));
        }
    }

    await fetchAllData();
  };

  const deleteRecord = async <K extends Exclude<keyof SystemData, 'settings' | 'websiteSettings'>>(collection: K, id: string) => {
    if (isSupabasePlaceholder) {
      setData((prev) => {
        const updatedCollection = prev[collection].filter((item: any) => item.id !== id);
        const next = {
          ...prev,
          [collection]: updatedCollection
        };
        localStorage.setItem('propertyflow_os_local_data', JSON.stringify(next));
        return next;
      });
      return;
    }
    await supabase.from(collection).delete().eq('id', id);
    await fetchAllData();
  };

  const convertLeadToCustomer = async (leadId: string) => {
    if (isSupabasePlaceholder) {
      const lead = data.leads.find(l => l.id === leadId);
      if (!lead) return;

      const newCustomer = {
        id: `customer-${Date.now()}`,
        name: lead.name,
        phone: lead.phone,
        email: lead.email,
        address: lead.address,
        notes: `Converted from lead ${lead.name}`,
        totalRevenue: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      setData((prev) => {
        const next = {
          ...prev,
          customers: [newCustomer, ...prev.customers],
          leads: prev.leads.map(l => l.id === leadId ? { ...l, status: 'Won' as const, updatedAt: new Date().toISOString() } : l)
        };
        localStorage.setItem('propertyflow_os_local_data', JSON.stringify(next));
        return next;
      });
      return;
    }
    const lead = data.leads.find(l => l.id === leadId);
    if (!lead) return;
    
    const newCustomer = {
      first_name: lead.name ? lead.name.split(' ')[0] : '',
      last_name: lead.name ? lead.name.split(' ').slice(1).join(' ') : '',
      phone: lead.phone,
      email: lead.email,
      address: lead.address,
      notes: `Converted from lead ${lead.name}`,
      user_id: session?.user?.id
    };

    await supabase.from('customers').insert(toSnake(newCustomer));
    await supabase.from('leads').update(toSnake({ status: 'Won', updatedAt: new Date().toISOString() })).eq('id', leadId);
    
    await fetchAllData();
  };

  const approveEstimate = async (estimateId: string) => {
    if (isSupabasePlaceholder) {
      const estimate = data.estimates.find(e => e.id === estimateId);
      if (!estimate) return;

      let nextEstimates = [...data.estimates];
      let nextLeads = [...data.leads];
      let nextCustomers = [...data.customers];
      let nextJobs = [...data.jobs];

      // Update estimate status
      nextEstimates = nextEstimates.map(e =>
        e.id === estimateId ? { ...e, status: 'Approved' as const, updatedAt: new Date().toISOString() } : e
      );

      let customerId = estimate.customerId;

      // Find or create customer
      const lead = estimate.leadId ? data.leads.find(l => l.id === estimate.leadId) : null;
      let customer = nextCustomers.find(c => c.id === estimate.customerId || (lead && c.email === lead.email));

      if (!customer && lead) {
        const latestCustomer = nextCustomers
          .filter(c => c.customerNumber?.startsWith('CUS-'))
          .sort((a, b) => {
            const numA = parseInt(a.customerNumber.split('-')[1] || '0');
            const numB = parseInt(b.customerNumber.split('-')[1] || '0');
            return numB - numA;
          })[0];
        const nextCustNum = latestCustomer ? parseInt(latestCustomer.customerNumber.split('-')[1]) + 1 : 1001;

        customer = {
          id: `customer-${Date.now()}`,
          customerNumber: `CUS-${nextCustNum}`,
          name: lead.name,
          phone: lead.phone,
          email: lead.email,
          address: lead.address,
          city: lead.city || '',
          state: lead.state || '',
          zipCode: lead.zipCode || '',
          status: 'Active',
          notes: `Converted from lead ${lead.name} upon estimate approval\n` + (lead.notes || ''),
          totalRevenue: 0,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        nextCustomers = [customer, ...nextCustomers];
      }

      if (customer) {
        customerId = customer.id;

        // Update lead status if exists
        if (lead) {
          nextLeads = nextLeads.map(l =>
            l.id === lead.id ? { ...l, converted: true, convertedCustomerId: customer.id, status: 'Won' as const, updatedAt: new Date().toISOString() } : l
          );
        }

        // Update estimate with customer id
        nextEstimates = nextEstimates.map(e =>
          e.id === estimateId ? {
            ...e,
            customerId: customer.id,
            customerName: customer.name,
            customerEmail: customer.email,
            customerPhone: customer.phone,
            customerAddress: customer.address,
            updatedAt: new Date().toISOString()
          } : e
        );

        // Check and create/update job
        const existingJob = nextJobs.find(j => j.estimateId === estimateId);
        const jobDate = estimate.scheduledDate || estimate.date || lead?.preferredDate || (existingJob ? existingJob.date : new Date().toISOString().split('T')[0]);
        const jobTime = estimate.scheduledTime || estimate.time || lead?.preferredTime || (existingJob ? existingJob.time : '09:00 AM');

        if (existingJob) {
          nextJobs = nextJobs.map(j => 
            j.id === existingJob.id ? {
              ...j,
              customerId: customer.id,
              customerName: customer.name,
              customerPhone: customer.phone,
              customerEmail: customer.email,
              services: estimate.services || [],
              address: estimate.customerAddress || customer.address,
              notes: estimate.notes || '',
              estimateTotal: estimate.price || estimate.subtotal || 0,
              date: jobDate,
              time: jobTime,
              updatedAt: new Date().toISOString()
            } : j
          );
        } else {
          const latestJob = nextJobs
            .filter(j => j.jobNumber?.startsWith('JOB-'))
            .sort((a, b) => {
              const numA = parseInt(a.jobNumber.split('-')[1] || '0');
              const numB = parseInt(b.jobNumber.split('-')[1] || '0');
              return numB - numA;
            })[0];
          const nextJobNum = latestJob ? parseInt(latestJob.jobNumber.split('-')[1]) + 1 : 1001;

          const newJob = {
            id: `job-${Date.now()}`,
            estimateId: estimateId,
            customerId: customer.id,
            customerName: customer.name,
            customerPhone: customer.phone,
            customerEmail: customer.email,
            jobNumber: `JOB-${nextJobNum}`,
            services: estimate.services || [],
            status: 'Scheduled' as const,
            date: jobDate,
            time: jobTime,
            address: estimate.customerAddress || customer.address,
            notes: estimate.notes || '',
            internalNotes: '',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          };
          nextJobs = [newJob, ...nextJobs];
        }
      }

      setData((prev) => {
        const next = {
          ...prev,
          estimates: nextEstimates,
          leads: nextLeads,
          customers: nextCustomers,
          jobs: nextJobs
        };
        localStorage.setItem('propertyflow_os_local_data', JSON.stringify(next));
        return next;
      });
      return;
    }
    try {
      console.log("Estimate Approved");
      const { error: estErr } = await supabase.from('estimates').update(toSnake({ status: 'Approved', updatedAt: new Date().toISOString() })).eq('id', estimateId);
      if (estErr) throw new Error(estErr.message);
      
      setData(prev => ({
        ...prev,
        estimates: prev.estimates.map(e =>
          e.id === estimateId
            ? {
                ...e,
                status: 'Approved',
                updatedAt: new Date().toISOString()
              }
            : e
        )
      }));

      // Fresh data fetch from Supabase to keep state in sync
      const { data: freshEstimates } = await supabase
        .from('estimates')
        .select('*');
      if (freshEstimates) {
        setData(prev => ({
          ...prev,
          estimates: freshEstimates.map(e => toCamel(e))
        }));
      }

      const estimate = data.estimates.find(e => e.id === estimateId);
      if (estimate && estimate.leadId) {
          console.log("Lead Loaded");
          const lead = data.leads.find(l => l.id === estimate.leadId);
          if (lead) {
              const userId = estimate.userId || lead.userId;
              
              // Find customer by email or name since lead_id column does not exist on Supabase customers table
              let customer = data.customers.find(c => 
                  c.userId === userId && 
                  ((c.email && lead.email && c.email.toLowerCase() === lead.email.toLowerCase()) || 
                   (c.name && lead.name && c.name.toLowerCase() === lead.name.toLowerCase()))
              );
              
              if (customer) {
                  console.log("Existing Customer Found", customer.id);
              } else {
                  // Build a clean customer payload using ONLY columns that exist in public.customers table schema
                  const newCustomer = {
                     user_id: userId,
                     first_name: lead.firstName || lead.name.split(' ')[0] || '',
                     last_name: lead.lastName || lead.name.split(' ').slice(1).join(' ') || '',
                     name: lead.name || `${lead.firstName || ''} ${lead.lastName || ''}`.trim(),
                     phone: lead.phone || '',
                     email: lead.email || '',
                     address: lead.address || '',
                     city: lead.city || '',
                     state: lead.state || '',
                     zip_code: lead.zipCode || '',
                     notes: `Converted from lead ${lead.name} upon estimate approval\n` + (lead.notes || ''),
                     created_at: new Date().toISOString(),
                     updated_at: new Date().toISOString()
                  };

                  console.log("Authenticated User", userId);
                  console.log("Customer Payload", newCustomer);
                  const { data: insertedCust, error: custErr } = await supabase.from('customers').insert(newCustomer).select().single();
                  console.log("Customer Insert Response", { data: insertedCust, error: custErr });
                  
                  if (custErr) {
                      console.log("Supabase Error Code", custErr?.code);
                      console.log("Supabase Error Message", custErr?.message);
                      console.error("Failed to create customer", custErr);
                      throw new Error(custErr.message || "Failed to create customer record in the database.");
                  } else if (insertedCust) {
                      console.log("Customer Created");
                      customer = toCamel(insertedCust);
                  }
              }

              if (customer) {
                  const leadUpdate = { 
                      converted: true, 
                      converted_customer_id: customer.id, 
                      status: 'Won', 
                      updated_at: new Date().toISOString() 
                  };
                  const { error: leadUpdateErr } = await supabase.from('leads').update(leadUpdate).eq('id', lead.id);
                  if (leadUpdateErr) {
                      console.error("Failed to update lead status:", leadUpdateErr);
                      throw new Error(leadUpdateErr.message || "Failed to update lead status in the database.");
                  }
                  console.log("Lead Updated");
                  
                  const { error: estUpdateErr } = await supabase.from('estimates').update({ 
                      customer_id: customer.id,
                      updated_at: new Date().toISOString()
                  }).eq('id', estimateId);
                  if (estUpdateErr) {
                      console.error("Failed to update estimate customer_id:", estUpdateErr);
                      throw new Error(estUpdateErr.message || "Failed to assign customer to estimate in the database.");
                  }
                  console.log("Estimate Updated");
                  
                  console.log("Creating/Updating Job...");
                  let existingJob = data.jobs.find(j => j.estimateId === estimateId);
                  
                  // Determine date & time
                  const scheduledDate = estimate.scheduledDate || estimate.date || lead?.preferredDate || (existingJob ? existingJob.scheduledDate : new Date().toISOString().split('T')[0]);
                  const arrivalTime = estimate.scheduledTime || estimate.time || lead?.preferredTime || (existingJob ? existingJob.arrivalTime : '09:00 AM');

                  if (existingJob) {
                      console.log("Existing Job Found", existingJob.id);
                      const updatedJobPayload = {
                          customer_id: customer.id,
                          service_name: estimate.services?.join(', ') || lead?.serviceName || lead?.serviceType || '',
                          scheduled_date: scheduledDate,
                          arrival_time: arrivalTime,
                          address: estimate.customerAddress || customer.address || '',
                          city: estimate.customerCity || customer.city || '',
                          state: estimate.customerState || customer.state || '',
                          zip_code: estimate.customerZip || customer.zipCode || '',
                          notes: estimate.notes || '',
                          updated_at: new Date().toISOString()
                      };
                      const { data: updatedJob, error: jobErr } = await supabase.from('jobs').update(toSnake(updatedJobPayload)).eq('id', existingJob.id).select().single();
                      if (jobErr) {
                          console.error("Failed to update job", jobErr);
                          throw new Error(jobErr.message || "Failed to update job record in the database.");
                      }
                      console.log("Job Updated", updatedJob);
                  } else {
                      const latestJob = data.jobs
                          .filter(j => j.jobNumber?.startsWith('JOB-'))
                          .sort((a, b) => {
                              const numA = parseInt(a.jobNumber.split('-')[1] || '0');
                              const numB = parseInt(b.jobNumber.split('-')[1] || '0');
                              return numB - numA;
                          })[0];
                      const nextJobNum = latestJob ? parseInt(latestJob.jobNumber.split('-')[1]) + 1 : 1001;
                      
                      const newJob = {
                          user_id: userId,
                          customer_id: customer.id,
                          estimate_id: estimateId,
                          job_number: `JOB-${nextJobNum}`,
                          service_name: estimate.services?.join(', ') || lead?.serviceName || lead?.serviceType || '',
                          status: 'Pending',
                          scheduled_date: scheduledDate,
                          arrival_time: arrivalTime,
                          completed_at: null,
                          address: estimate.customerAddress || customer?.address || '',
                          city: estimate.customerCity || customer?.city || '',
                          state: estimate.customerState || customer?.state || '',
                          zip_code: estimate.customerZip || customer?.zipCode || '',
                          notes: estimate.notes || '',
                          internal_notes: '',
                          created_at: new Date().toISOString(),
                          updated_at: new Date().toISOString()
                      };
                      
                      console.log("FINAL JOB INSERT PAYLOAD", newJob);
                      const { data: insertedJob, error: jobErr } = await supabase.from('jobs').insert(newJob).select().single();
                      console.log("Supabase Response:", { data: insertedJob, error: jobErr });
                      
                      if (jobErr) {
                          console.error("Failed to create job", jobErr);
                          throw new Error(jobErr.message || "Failed to create job record in the database.");
                      } else if (insertedJob) {
                          console.log("Job Created");
                          const { error: estJobLinkErr } = await supabase.from('estimates').update({ job_id: insertedJob.id }).eq('id', estimateId);
                          if (estJobLinkErr) {
                              console.error("Failed to link job to estimate:", estJobLinkErr);
                          }
                      }
                  }
              }
          }
      }
      
      console.log("Workflow Complete");
      await fetchAllData();
    } catch (error: any) {
      console.error("Error in approveEstimate workflow:", error);
      throw error;
    }
  };

  const rejectEstimate = async (estimateId: string) => {
    if (isSupabasePlaceholder) {
      const estimate = data.estimates.find(e => e.id === estimateId);
      setData((prev) => {
        let nextEstimates = prev.estimates.map(e =>
          e.id === estimateId ? { ...e, status: 'Rejected' as const, updatedAt: new Date().toISOString() } : e
        );
        let nextLeads = prev.leads;
        if (estimate && estimate.leadId) {
          nextLeads = prev.leads.map(l =>
            l.id === estimate.leadId ? { ...l, status: 'Lost' as const, updatedAt: new Date().toISOString() } : l
          );
        }
        const next = {
          ...prev,
          estimates: nextEstimates,
          leads: nextLeads
        };
        localStorage.setItem('propertyflow_os_local_data', JSON.stringify(next));
        return next;
      });
      return;
    }
    try {
      const { error: rejectErr } = await supabase.from('estimates').update(toSnake({ status: 'Rejected', updatedAt: new Date().toISOString() })).eq('id', estimateId);
      if (rejectErr) throw new Error(rejectErr.message);
      
      const estimate = data.estimates.find(e => e.id === estimateId);
      if (estimate && estimate.leadId) {
          const { error: leadErr } = await supabase.from('leads').update(toSnake({ status: 'Lost', updatedAt: new Date().toISOString() })).eq('id', estimate.leadId);
          if (leadErr) throw new Error(leadErr.message);
      }
      
      await fetchAllData();
    } catch (error: any) {
      console.error("Error in rejectEstimate workflow:", error);
      throw error;
    }
  };

  const completeJob = async (jobId: string) => {
    if (isSupabasePlaceholder) {
      const job = data.jobs.find(j => j.id === jobId);
      if (!job || !job.customerId) return;

      const estimate = job.estimateId ? data.estimates.find(e => e.id === job.estimateId) : null;

      let items: any[] = [];
      if (estimate && estimate.items && estimate.items.length > 0) {
        items = estimate.items.map(ei => ({
          id: ei.id,
          description: ei.name || ei.description,
          quantity: ei.quantity,
          unitPrice: ei.unitPrice,
          amount: ei.total
        }));
      } else if (job.services && job.services.length > 0) {
        items = job.services.map((s, i) => ({
          id: i.toString(),
          description: s,
          quantity: 1,
          unitPrice: estimate?.price ? estimate.price / job.services.length : 150,
          amount: estimate?.price ? estimate.price / job.services.length : 150
        }));
      } else {
        items = [{
          id: '1',
          description: 'General Service',
          quantity: 1,
          unitPrice: estimate?.price || 150,
          amount: estimate?.price || 150
        }];
      }

      const discount = estimate?.discount || 0;
      const tax = estimate?.tax || 0;
      const subtotal = items.reduce((sum, item) => sum + item.amount, 0);
      const total = subtotal - discount + tax;

      const latestInvoice = data.invoices
        .filter(i => i.invoiceNumber?.startsWith(data.settings.invoicePrefix))
        .sort((a, b) => {
          const numA = parseInt(a.invoiceNumber.replace(data.settings.invoicePrefix, '') || '0');
          const numB = parseInt(b.invoiceNumber.replace(data.settings.invoicePrefix, '') || '0');
          return numB - numA;
        })[0];
      const nextNum = latestInvoice ? parseInt(latestInvoice.invoiceNumber.replace(data.settings.invoicePrefix, '')) + 1 : data.settings.startingInvoiceNumber;

      const newInvoice = {
        id: `invoice-${Date.now()}`,
        invoiceNumber: `${data.settings.invoicePrefix}${nextNum}`,
        customerId: job.customerId,
        jobId: job.id,
        date: new Date().toISOString().split('T')[0],
        dueDate: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
        items,
        subtotal,
        discount,
        tax,
        total,
        amount: total,
        status: 'Draft' as const,
        notes: [estimate?.notes, job.notes, job.internalNotes].filter(Boolean).join('\n'),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      setData((prev) => {
        const next = {
          ...prev,
          jobs: prev.jobs.map(j => j.id === jobId ? { ...j, status: 'Completed' as const, completedAt: new Date().toISOString(), updatedAt: new Date().toISOString() } : j),
          invoices: [newInvoice, ...prev.invoices]
        };
        localStorage.setItem('propertyflow_os_local_data', JSON.stringify(next));
        return next;
      });
      return;
    }

    const job = data.jobs.find(j => j.id === jobId);
    if (!job || !job.customerId) return;

    const estimate = job.estimateId ? data.estimates.find(e => e.id === job.estimateId) : null;

    let items: any[] = [];
    if (estimate && estimate.items && estimate.items.length > 0) {
       items = estimate.items.map(ei => ({
          id: ei.id,
          description: ei.name || ei.description,
          quantity: ei.quantity,
          unitPrice: ei.unitPrice,
          amount: ei.total
       }));
    } else if (job.services && job.services.length > 0) {
       items = job.services.map((s, i) => ({
          id: i.toString(),
          description: s,
          quantity: 1,
          unitPrice: estimate?.price ? estimate.price / job.services.length : 0,
          amount: estimate?.price ? estimate.price / job.services.length : 0
       }));
    } else {
       items = [{
          id: '1',
          description: 'General Service',
          quantity: 1,
          unitPrice: estimate?.price || 0,
          amount: estimate?.price || 0
       }];
    }

    const discount = estimate?.discount || 0;
    const tax = estimate?.tax || 0;
    const subtotal = items.reduce((sum, item) => sum + item.amount, 0);
    const total = subtotal - discount + tax;

    const nextNum = Math.max(data.settings.startingInvoiceNumber, data.invoices.length ? parseInt(data.invoices[0].invoiceNumber.replace(data.settings.invoicePrefix, '')) + 1 : data.settings.startingInvoiceNumber) || data.settings.startingInvoiceNumber;

    const newInvoice = {
      invoiceNumber: `${data.settings.invoicePrefix}${nextNum}`,
      customerId: job.customerId,
      jobId: job.id,
      issueDate: new Date().toISOString(),
      dueDate: new Date(Date.now() + 7 * 86400000).toISOString(),
      subtotal,
      discount,
      tax,
      total,
      status: 'Draft' as const,
      notes: [estimate?.notes, job.notes, job.internalNotes].filter(Boolean).join('\n'),
      user_id: session?.user?.id
    };

    const { data: insertedInv, error: invErr } = await supabase.from('invoices').insert(toSnake(newInvoice)).select().single();
    if (!invErr && insertedInv) {
        const itemsToSave = items.map(i => {
            const copy = { ...i };
            delete copy.id; // Let Supabase generate a valid UUID/ID
            return {
                ...copy,
                invoiceId: insertedInv.id,
                user_id: session?.user?.id
            };
        });
        await supabase.from('invoice_items').insert(toSnake(itemsToSave));
    }
    
    await supabase.from('jobs').update(toSnake({ status: 'Completed', updatedAt: new Date().toISOString() })).eq('id', jobId);

    await fetchAllData();
  };

  if (!isLoaded) {
      return <div className="min-h-screen bg-neutral-950 flex flex-col items-center justify-center p-4 text-white">Loading CRM Data...</div>;
  }

  return (
    <DataContext.Provider value={{ 
      data, updateData, addRecord, updateRecord, deleteRecord, 
      convertLeadToCustomer, approveEstimate, rejectEstimate, completeJob,
      refreshData: fetchAllData
    }}>
      {children}
    </DataContext.Provider>
  );
};

export const useAppStore = () => {
  const context = useContext(DataContext);
  if (!context) throw new Error('useAppStore must be used within DataProvider');
  return context;
};

