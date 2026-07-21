export type LeadStatus = 'New' | 'Contacted' | 'Quoted' | 'Won' | 'Lost';
export type EstimateStatus = 'Draft' | 'Sent' | 'Approved' | 'Rejected' | 'Expired';
export type JobStatus = 'Scheduled' | 'Dispatched' | 'On Route' | 'In Progress' | 'Completed' | 'Cancelled';
export type InvoiceStatus = 'Draft' | 'Sent' | 'Viewed' | 'Paid' | 'Partially Paid' | 'Overdue' | 'Cancelled' | 'Pending';
export type DocumentCategory = 'Estimate PDFs' | 'Invoice PDFs' | 'Before Photos' | 'After Photos' | 'Customer Photos' | 'Driver License' | 'Insurance Documents' | 'Contracts' | 'Signed Agreements' | 'Receipts' | 'Permits' | 'Other Files';

export interface BaseRecord {
  id?: string;
  createdAt?: string;
  updatedAt?: string;
  [key: string]: any;
}

export interface Lead extends BaseRecord {
  name: string;
  phone: string;
  email: string;
  address: string;
  city?: string;
  zipCode?: string;
  serviceType: string;
  leadSource: string;
  priority?: string;
  estimatedValue?: string;
  preferredDate?: string;
  preferredTime?: string;
  photos?: string[];
  notes: string;
  status: LeadStatus;
}

export interface Customer extends BaseRecord {
  name: string;
  phone: string;
  email: string;
  address: string;
  totalRevenue?: number;
  notes: string;
}

export interface EstimateItem {
  id: string;
  name: string;
  description?: string;
  quantity: number;
  unit?: string;
  unitPrice: number;
  total: number;
  [key: string]: any;
}

export interface Estimate extends BaseRecord {
  estimateNumber: string;
  customerId?: string;
  leadId?: string;
  customerName?: string;
  customerPhone?: string;
  customerEmail?: string;
  customerAddress?: string;
  customerCity?: string;
  customerZip?: string;
  
  services: string[];
  items?: EstimateItem[];
  subtotal?: number;
  tax?: number;
  discount?: number;
  
  price: number;
  notes: string;
  internalNotes?: string;
  expirationDate: string;
  status: EstimateStatus;
  aiMetadata?: {
    suggestedPrice: number;
    volume?: string;
    laborEstimate?: string;
    confidenceScore?: string;
    detectedItems?: string[];
    priceExplanation?: string;
    truckRecommendation?: string;
    difficulty?: string;
    disposalFee?: string;
    fuelCost?: string;
    profitMargin?: string;
    images?: string[];
    timestamp: string;
  };
}

export interface Job extends BaseRecord {
  jobNumber: string;
  customerId?: string;
  leadId?: string;
  estimateId?: string;
  customerName?: string;
  customerPhone?: string;
  customerEmail?: string;
  address: string;
  city?: string;
  zipCode?: string;
  date?: string;
  time?: string;
  activities?: { id: string; date: string; description: string; type?: string }[];
  progressNotes?: { id: string; date: string; text: string; author: string }[];
  startedAt?: string;
  completedAt?: string;
  completionDetails?: {
    notes: string;
    paymentCollected: boolean;
    paymentMethod?: string;
    signature?: string;
    beforePhotos?: string[];
    afterPhotos?: string[];
  };
  services?: string[];
  estimateTotal?: number;
  customerNotes?: string;
  notes?: string;
  internalNotes?: string;
  status: JobStatus;
}

export interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  amount: number;
}

export interface Invoice extends BaseRecord {
  invoiceNumber: string;
  customerId: string;
  jobId: string;
  estimateId?: string;
  date: string;
  dueDate: string;
  items: InvoiceItem[];
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  amount: number; // For backward compatibility/simplicity
  status: InvoiceStatus;
  paymentMethod?: string;
  internalNotes?: string;
  customerNotes?: string;
}

export interface FileDocument extends BaseRecord {
  fileName: string;
  originalFileName: string;
  storageUrl: string;
  storagePath?: string;
  fileSize: number;
  fileType: string;
  categoryId: DocumentCategory;
  customerId: string;
  leadId?: string;
  estimateId?: string;
  jobId?: string;
  invoiceId?: string;
  uploadedBy?: string;
  notes?: string;
}

export interface Service extends BaseRecord {
  service_name: string;
  defaultPrice: number;
  description: string;
  status: 'Active' | 'Inactive' | 'Draft' | 'Public' | 'published' | 'draft';
  
  // New White-Label SaaS Service Properties
  category?: string;
  shortDescription?: string;
  fullDescription?: string;
  featuredImage?: string;
  galleryImages?: string[];
  icon?: string;
  color?: string;
  pricingType?: 'Fixed Price' | 'Starting From' | 'Hourly' | 'Custom' | 'Per Cubic Yard';
  price?: number;
  duration?: number; // in minutes
  bufferTime?: number; // in minutes
  taxable?: boolean;
  visibility?: 'public' | 'private' | 'draft';
  featuredService?: boolean;
  popularBadge?: boolean;
  displayOrder?: number;
  bookingEnabled?: boolean;
  requireApproval?: boolean;
  requireDeposit?: boolean;
  slug?: string;
  publishedAt?: string | null;

  // Packed custom metadata fields
  shortTagline?: string;
  estimatedCrewSize?: string;
  estimatedTruckSize?: string;
  emergencyService?: boolean;
  minimumNotice?: string;
  maximumAdvanceBooking?: string;
  availableDays?: string[];
  workingHours?: { start: string; end: string };
  autoAssignCrew?: boolean;
  videoUrl?: string;
  showOnHomepage?: boolean;
  seoTitle?: string;
  seoDescription?: string;
  buttonLabel?: string;
  
  // Snake case mappings for Database representation
  featured_image?: string;
  gallery_images?: string[];
  before_image?: string;
  after_image?: string;
  published_at?: string | null;
}

export interface Testimonial extends BaseRecord {
  name: string;
  role?: string;
  text: string;
  rating?: number;
  imageUrl?: string;
}

export interface GalleryImage extends BaseRecord {
  imageUrl: string;
  title?: string;
  displayOrder?: number;
}

export interface WebsiteSettings extends BaseRecord {
  heroTitle?: string;
  heroSubtitle?: string;
  heroImage?: string;
  ctaButton?: string;
  aboutDescription?: string;
  aboutImage?: string;
  contactPhone?: string;
  contactEmail?: string;
  contactAddress?: string;
  googleMap?: string;
  footerCopyright?: string;
  socialLinks?: {
    facebook?: string;
    twitter?: string;
    instagram?: string;
    linkedin?: string;
  };
  seoMetaTitle?: string;
  seoMetaDescription?: string;
  seoFavicon?: string;
  companyLogo?: string;
  companyName?: string;
  primaryColor?: string;
  secondaryColor?: string;
}


export interface Settings {
  // Business Profile
  companyLogo: string;
  companyName: string;
  ownerName: string;
  businessEmail: string;
  businessPhone: string;
  website: string;
  streetAddress: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  businessLicense: string;
  taxId: string;
  
  // Branding
  primaryColor: string;
  invoiceFooterText: string;
  estimateFooterText: string;
  companySlogan: string;
  
  // Invoice Settings
  invoicePrefix: string;
  startingInvoiceNumber: number;
  estimatePrefix: string;
  jobPrefix: string;
  paymentTerms?: string;
  
  // Tax Settings
  enableTax: boolean;
  defaultTaxRate: number;
  taxName: string;
  
  // Currency Settings
  currency: string;
  currencySymbol: string;
  decimalFormat: string;
  thousandsSeparator: string;
  
  // Date & Time
  timezone: string;
  dateFormat: string;
  timeFormat: '12h' | '24h';
  
  // Business Hours
  businessHours: {
    monday: { open: string; close: string; closed: boolean };
    tuesday: { open: string; close: string; closed: boolean };
    wednesday: { open: string; close: string; closed: boolean };
    thursday: { open: string; close: string; closed: boolean };
    friday: { open: string; close: string; closed: boolean };
    saturday: { open: string; close: string; closed: boolean };
    sunday: { open: string; close: string; closed: boolean };
  };
  
  // Services
  services: Service[];
  
  // Payment Methods
  paymentMethods: {
    cash: boolean;
    card: boolean;
    check: boolean;
    bankTransfer: boolean;
    other: boolean;
  };
  
  // Notifications
  notifications: {
    newLead: boolean;
    estimateApproved: boolean;
    jobCompleted: boolean;
    invoicePaid: boolean;
    documentUploaded: boolean;
  };
  
  // Preferences
  theme: 'dark' | 'light';
  language: string;
}

// System State
export interface SystemData {
  leads: Lead[];
  customers: Customer[];
  estimates: Estimate[];
  jobs: Job[];
  invoices: Invoice[];
  documents: FileDocument[];
  settings: Settings;
  
  // New White-Label SaaS Collections
  websiteSettings?: WebsiteSettings | null;
  testimonials?: Testimonial[];
  galleryImages?: GalleryImage[];
}
