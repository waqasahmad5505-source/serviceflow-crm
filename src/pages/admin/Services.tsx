import React, { useState, useEffect } from 'react';
import { 
  Plus, Search, Grid, List, MoreVertical, Edit, Copy, Archive, 
  Trash2, Eye, EyeOff, Check, X, Clock, DollarSign, Settings, 
  Image as ImageIcon, UploadCloud, AlertTriangle, ArrowRight, ArrowLeft, 
  Trash, Calendar, Users, Truck, Globe, Video, FileText, ChevronRight,
  Info
} from 'lucide-react';
import { useAppStore } from '../../store/DataContext';
import { Service } from '../../types';
import { toast } from 'react-hot-toast';
import { generateUUID } from '../../lib/uuid';
import { supabase } from '../../lib/supabase';

// Standard days of the week for scheduling
const DAYS_OF_WEEK = [
  'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'
];

export default function Services() {
  const { data, updateData } = useAppStore();
  const services = data.settings.services || [];

  // Local UI & List State
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedVisibility, setSelectedVisibility] = useState<string>('all');
  const [selectedPricingType, setSelectedPricingType] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'order' | 'name' | 'price'>('order');

  // Bulk Selection States
  const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>([]);
  
  // Modal/Drawer State
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editingService, setEditingService] = useState<Partial<Service> | null>(null);
  const [activeTab, setActiveTab] = useState<'basic' | 'pricing' | 'scheduling' | 'media' | 'display'>('basic');
  const [actionMenuId, setActionMenuId] = useState<string | null>(null);

  // Unsaved Changes warning
  const [showDiscardWarning, setShowDiscardWarning] = useState(false);

  // Form State
  const [formName, setFormName] = useState('');
  const [formShortTagline, setFormShortTagline] = useState('');
  const [formShortDesc, setFormShortDesc] = useState('');
  const [formFullDesc, setFormFullDesc] = useState('');
  const [formEstimatedCrewSize, setFormEstimatedCrewSize] = useState('2');
  const [formEstimatedTruckSize, setFormEstimatedTruckSize] = useState('16ft');
  const [formEnableLogistics, setFormEnableLogistics] = useState(false);
  const [formServiceStatus, setFormServiceStatus] = useState<'Active' | 'Inactive'>('Active');
  const [formDisplayOnWebsite, setFormDisplayOnWebsite] = useState(true);

  // Pricing
  const [formPricingType, setFormPricingType] = useState<'Fixed Price' | 'Starting From' | 'Hourly' | 'Custom' | 'Per Cubic Yard'>('Fixed Price');
  const [formPrice, setFormPrice] = useState(150);
  const [formDuration, setFormDuration] = useState(60);
  const [formBuffer, setFormBuffer] = useState(15);
  const [formTaxable, setFormTaxable] = useState(true);
  const [formEmergencyService, setFormEmergencyService] = useState(false);

  // Scheduling
  const [formBookingEnabled, setFormBookingEnabled] = useState(true);
  const [formMinimumNotice, setFormMinimumNotice] = useState('24');
  const [formMaximumAdvanceBooking, setFormMaximumAdvanceBooking] = useState('90');
  const [formAvailableDays, setFormAvailableDays] = useState<string[]>(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']);
  const [formWorkingHoursStart, setFormWorkingHoursStart] = useState('08:00');
  const [formWorkingHoursEnd, setFormWorkingHoursEnd] = useState('17:00');
  const [formAutoAssignCrew, setFormAutoAssignCrew] = useState(false);

  // Media
  const [formFeaturedImg, setFormFeaturedImg] = useState('');
  const [formGalleryImages, setFormGalleryImages] = useState<string[]>([]);
  const [formVideoUrl, setFormVideoUrl] = useState('');

  // Website Display
  const [formShowOnHomepage, setFormShowOnHomepage] = useState(true);
  const [formFeatured, setFormFeatured] = useState(false);
  const [formDisplayOrder, setFormDisplayOrder] = useState(0);
  const [formButtonLabel, setFormButtonLabel] = useState('Book Service');
  const [formSeoTitle, setFormSeoTitle] = useState('');
  const [formSeoDescription, setFormSeoDescription] = useState('');
  const [formSlug, setFormSlug] = useState('');

  // Initial Form State (for dirty check)
  const [initialStateHash, setInitialStateHash] = useState('');

  // Upload states
  const [isUploadingFeatured, setIsUploadingFeatured] = useState(false);
  const [isUploadingGallery, setIsUploadingGallery] = useState(false);

  // Drag states
  const [isDragOverFeatured, setIsDragOverFeatured] = useState(false);
  const [isDragOverGallery, setIsDragOverGallery] = useState(false);

  // Delete modal state
  const [serviceToDeleteId, setServiceToDeleteId] = useState<string | null>(null);

  // Auto slug generator on Name change (only when creating or editing a service without a specific slug)
  useEffect(() => {
    if (!editingService) {
      const slugified = formName.toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '');
      setFormSlug(slugified);
    }
  }, [formName]);

  // Capture clean state hash to check for modifications
  const getCurrentStateHash = () => {
    return JSON.stringify({
      formName,
      formShortTagline,
      formShortDesc,
      formFullDesc,
      formEstimatedCrewSize,
      formEstimatedTruckSize,
      formServiceStatus,
      formDisplayOnWebsite,
      formPricingType,
      formPrice,
      formDuration,
      formBuffer,
      formTaxable,
      formEmergencyService,
      formBookingEnabled,
      formMinimumNotice,
      formMaximumAdvanceBooking,
      formAvailableDays,
      formWorkingHoursStart,
      formWorkingHoursEnd,
      formAutoAssignCrew,
      formFeaturedImg,
      formGalleryImages,
      formVideoUrl,
      formShowOnHomepage,
      formFeatured,
      formDisplayOrder,
      formButtonLabel,
      formSeoTitle,
      formSeoDescription,
      formSlug
    });
  };

  // Check if form is dirty
  const isFormDirty = () => {
    return initialStateHash !== getCurrentStateHash();
  };

  // Bulk Selection Handlers
  const handleSelectService = (id: string, e: React.MouseEvent | React.ChangeEvent) => {
    e.stopPropagation();
    if (selectedServiceIds.includes(id)) {
      setSelectedServiceIds(selectedServiceIds.filter(item => item !== id));
    } else {
      setSelectedServiceIds([...selectedServiceIds, id]);
    }
  };

  const handleSelectAll = () => {
    if (selectedServiceIds.length === filteredServices.length) {
      setSelectedServiceIds([]);
    } else {
      setSelectedServiceIds(filteredServices.map(s => s.id));
    }
  };

  // Bulk Actions
  const handleBulkDelete = async () => {
    if (selectedServiceIds.length === 0) return;
    if (!window.confirm(`Are you sure you want to permanently delete these ${selectedServiceIds.length} services? This cannot be undone.`)) return;

    try {
      const updatedServices = services.filter(s => !selectedServiceIds.includes(s.id));
      await updateData({
        settings: {
          ...data.settings,
          services: updatedServices
        }
      });
      toast.success(`Successfully deleted ${selectedServiceIds.length} services.`);
      setSelectedServiceIds([]);
    } catch (err: any) {
      toast.error(err.message || 'Failed to bulk delete services.');
    }
  };

  const handleBulkVisibilityToggle = async () => {
    if (selectedServiceIds.length === 0) return;
    
    // Check if the first selected service is public; we toggle based on that
    const firstSelected = services.find(s => s.id === selectedServiceIds[0]);
    const isCurrentlyPublic = firstSelected?.visibility === 'public';
    const nextVisibility = isCurrentlyPublic ? 'draft' : 'public';
    const nextStatus = isCurrentlyPublic ? 'Draft' : 'Public';

    try {
      const updatedServices = services.map(s => {
        if (selectedServiceIds.includes(s.id)) {
          return {
            ...s,
            visibility: nextVisibility,
            status: nextStatus,
            publishedAt: nextVisibility === 'public' ? new Date().toISOString() : null
          } as Service;
        }
        return s;
      });

      await updateData({
        settings: {
          ...data.settings,
          services: updatedServices
        }
      });
      toast.success(`Updated visibility of ${selectedServiceIds.length} services to ${nextVisibility.toUpperCase()}.`);
      setSelectedServiceIds([]);
    } catch (err: any) {
      toast.error(err.message || 'Failed to update services visibility.');
    }
  };

  const handleBulkArchiveToggle = async () => {
    if (selectedServiceIds.length === 0) return;

    const firstSelected = services.find(s => s.id === selectedServiceIds[0]);
    const isCurrentlyActive = firstSelected?.status !== 'Inactive';
    const nextStatus = isCurrentlyActive ? 'Inactive' : 'Active';

    try {
      const updatedServices = services.map(s => {
        if (selectedServiceIds.includes(s.id)) {
          return {
            ...s,
            status: nextStatus
          } as Service;
        }
        return s;
      });

      await updateData({
        settings: {
          ...data.settings,
          services: updatedServices
        }
      });
      toast.success(`Set ${selectedServiceIds.length} services to ${nextStatus === 'Inactive' ? 'ARCHIVED' : 'ACTIVE'}.`);
      setSelectedServiceIds([]);
    } catch (err: any) {
      toast.error(err.message || 'Failed to update services status.');
    }
  };

  // Single Actions
  const handleToggleVisibility = async (service: Service, e: React.MouseEvent) => {
    e.stopPropagation();
    const isCurrentlyPublic = service.visibility === 'public' || service.status === 'Public' || service.status === 'published';
    const nextVisibility = isCurrentlyPublic ? 'draft' : 'public';
    const nextStatus = isCurrentlyPublic ? 'Draft' : 'Public';

    const updatedServices = services.map(s => 
      s.id === service.id 
        ? { 
            ...s, 
            visibility: nextVisibility, 
            status: nextStatus,
            publishedAt: nextVisibility === 'public' ? new Date().toISOString() : null
          } as Service 
        : s
    );

    try {
      await updateData({
        settings: {
          ...data.settings,
          services: updatedServices
        }
      });
      toast.success(isCurrentlyPublic ? 'Service set to Draft' : 'Service Published');
    } catch (err: any) {
      toast.error('Failed to change service visibility.');
    }
  };

  const handleToggleArchive = async (service: Service, e: React.MouseEvent) => {
    e.stopPropagation();
    const nextStatus = service.status === 'Inactive' ? 'Active' : 'Inactive';
    const updatedServices = services.map(s => s.id === service.id ? { ...s, status: nextStatus } as Service : s);
    
    try {
      await updateData({
        settings: {
          ...data.settings,
          services: updatedServices
        }
      });
      toast.success(nextStatus === 'Inactive' ? 'Service archived successfully' : 'Service restored successfully');
    } catch (err: any) {
      toast.error('Failed to update service status.');
    }
  };

  const handleDuplicate = async (service: Service, e: React.MouseEvent) => {
    e.stopPropagation();
    const duplicated: Service = {
      ...service,
      id: generateUUID(),
      service_name: `${service.service_name} (Copy)`,
      visibility: 'draft',
      status: 'Draft',
      displayOrder: (service.displayOrder || 0) + 1,
      slug: `${service.slug || 'copy'}-${Math.random().toString(36).substring(2, 6)}`
    };

    try {
      const updatedServices = [...services, duplicated];
      await updateData({
        settings: {
          ...data.settings,
          services: updatedServices
        }
      });
      toast.success(`Duplicated "${service.service_name}" successfully`);
    } catch (err: any) {
      toast.error('Failed to duplicate service.');
    }
  };

  const handleDeleteTrigger = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setServiceToDeleteId(id);
  };

  const handleConfirmDelete = async () => {
    if (!serviceToDeleteId) return;
    try {
      const updatedServices = services.filter(s => s.id !== serviceToDeleteId);
      await updateData({
        settings: {
          ...data.settings,
          services: updatedServices
        }
      });
      toast.success('Service deleted successfully');
      setServiceToDeleteId(null);
    } catch (err: any) {
      toast.error('Failed to delete service.');
    }
  };

  // Form Drawer opening and closing logic
  const openCreateDrawer = () => {
    setEditingService(null);
    setActiveTab('basic');
    
    // Reset form states
    setFormName('');
    setFormShortTagline('');
    setFormShortDesc('');
    setFormFullDesc('');
    setFormEstimatedCrewSize('2');
    setFormEstimatedTruckSize('16ft');
    setFormEnableLogistics(false);
    setFormServiceStatus('Active');
    setFormDisplayOnWebsite(true);
    setFormPricingType('Fixed Price');
    setFormPrice(150);
    setFormDuration(60);
    setFormBuffer(15);
    setFormTaxable(true);
    setFormEmergencyService(false);
    setFormBookingEnabled(true);
    setFormMinimumNotice('24');
    setFormMaximumAdvanceBooking('90');
    setFormAvailableDays(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']);
    setFormWorkingHoursStart('08:00');
    setFormWorkingHoursEnd('17:00');
    setFormAutoAssignCrew(false);
    setFormFeaturedImg('');
    setFormGalleryImages([]);
    setFormVideoUrl('');
    setFormShowOnHomepage(true);
    setFormFeatured(false);
    setFormDisplayOrder(services.length + 1);
    setFormButtonLabel('Book Service');
    setFormSeoTitle('');
    setFormSeoDescription('');
    setFormSlug('');

    setTimeout(() => {
      setInitialStateHash(getCurrentStateHash());
    }, 100);

    setIsDrawerOpen(true);
  };

  const openEditDrawer = (service: Service) => {
    setEditingService(service);
    setActiveTab('basic');
    
    // Load existing values
    setFormName(service.service_name || '');
    setFormShortTagline(service.shortTagline || '');
    setFormShortDesc(service.shortDescription || service.description || '');
    setFormFullDesc(service.fullDescription || service.description || '');
    setFormEstimatedCrewSize(service.estimatedCrewSize || '2');
    setFormEstimatedTruckSize(service.estimatedTruckSize || '16ft');
    
    const hasLogistics = !!(service.estimatedCrewSize && service.estimatedCrewSize !== '' && service.estimatedCrewSize !== '0') || 
                         !!(service.estimatedTruckSize && service.estimatedTruckSize !== '');
    setFormEnableLogistics(hasLogistics);

    setFormServiceStatus(service.status === 'Inactive' ? 'Inactive' : 'Active');
    setFormDisplayOnWebsite(service.visibility === 'public');
    setFormPricingType(service.pricingType || 'Fixed Price');
    setFormPrice(service.price || service.defaultPrice || 0);
    setFormDuration(service.duration || 60);
    setFormBuffer(service.bufferTime || 15);
    setFormTaxable(service.taxable !== false);
    setFormEmergencyService(!!service.emergencyService);
    setFormBookingEnabled(service.bookingEnabled !== false);
    setFormMinimumNotice(service.minimumNotice || '24');
    setFormMaximumAdvanceBooking(service.maximumAdvanceBooking || '90');
    setFormAvailableDays(service.availableDays || ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']);
    setFormWorkingHoursStart(service.workingHours?.start || '08:00');
    setFormWorkingHoursEnd(service.workingHours?.end || '17:00');
    setFormAutoAssignCrew(!!service.autoAssignCrew);
    setFormFeaturedImg(service.featuredImage || service.featured_image || '');
    setFormGalleryImages(service.galleryImages || service.gallery_images || []);
    setFormVideoUrl(service.videoUrl || '');
    setFormShowOnHomepage(service.showOnHomepage !== false);
    setFormFeatured(!!service.featuredService);
    setFormDisplayOrder(service.displayOrder || 0);
    setFormButtonLabel(service.buttonLabel || 'Book Service');
    setFormSeoTitle(service.seoTitle || '');
    setFormSeoDescription(service.seoDescription || '');
    setFormSlug(service.slug || '');

    setTimeout(() => {
      setInitialStateHash(getCurrentStateHash());
    }, 100);

    setIsDrawerOpen(true);
  };

  const handleCancelClick = () => {
    if (isFormDirty()) {
      setShowDiscardWarning(true);
    } else {
      setIsDrawerOpen(false);
    }
  };

  // Core save helper (can save draft or standard visibility)
  const executeSave = async (forceDraft: boolean = false) => {
    if (!formName.trim()) {
      toast.error('Service Name is required');
      return;
    }

    const visibilityValue = forceDraft ? 'draft' : (formDisplayOnWebsite ? 'public' : 'private');
    const statusValue = formServiceStatus === 'Inactive' ? 'Inactive' : (forceDraft ? 'Draft' : (formDisplayOnWebsite ? 'Active' : 'Draft'));

    const slugified = formSlug.trim() || formName.toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');

    const servicePayload: Partial<Service> = {
      service_name: formName,
      category: 'Junk Removal', // standard category
      shortDescription: formShortDesc,
      fullDescription: formFullDesc,
      description: formShortDesc || formName,
      featuredImage: formFeaturedImg,
      pricingType: formPricingType,
      price: Number(formPrice),
      defaultPrice: Number(formPrice),
      duration: Number(formDuration),
      bufferTime: Number(formBuffer),
      taxable: formTaxable,
      visibility: visibilityValue,
      status: statusValue as any,
      featuredService: formFeatured,
      displayOrder: Number(formDisplayOrder),
      bookingEnabled: formBookingEnabled,
      galleryImages: formGalleryImages,
      slug: slugified,
      publishedAt: visibilityValue === 'public' ? new Date().toISOString() : null,

      // Custom fields loaded via beforeAfterImages metadata on fetch
      shortTagline: formShortTagline,
      estimatedCrewSize: formEnableLogistics ? formEstimatedCrewSize : '',
      estimatedTruckSize: formEnableLogistics ? formEstimatedTruckSize : '',
      emergencyService: formEmergencyService,
      minimumNotice: formMinimumNotice,
      maximumAdvanceBooking: formMaximumAdvanceBooking,
      availableDays: formAvailableDays,
      workingHours: { start: formWorkingHoursStart, end: formWorkingHoursEnd },
      autoAssignCrew: formAutoAssignCrew,
      videoUrl: formVideoUrl,
      showOnHomepage: formShowOnHomepage,
      buttonLabel: formButtonLabel,
      seoTitle: formSeoTitle,
      seoDescription: formSeoDescription
    };

    let updatedServices;
    if (editingService?.id) {
      servicePayload.id = editingService.id;
      updatedServices = services.map(s => s.id === editingService.id ? { ...s, ...servicePayload } as Service : s);
    } else {
      const newService: Service = {
        ...servicePayload,
        id: generateUUID()
      } as Service;
      updatedServices = [...services, newService];
    }

    try {
      await updateData({
        settings: {
          ...data.settings,
          services: updatedServices
        }
      });
      toast.success(editingService ? 'Service updated successfully' : 'Service created successfully');
      setIsDrawerOpen(false);
    } catch (err: any) {
      toast.error(err.message || 'Failed to save service.');
    }
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    executeSave(false);
  };

  // Image Upload Helpers (utilizes Supabase storage)
  const uploadToStorage = async (file: File): Promise<string> => {
    const fileExt = file.name.split('.').pop()?.toLowerCase();
    const allowed = ['jpg', 'jpeg', 'png', 'webp'];
    if (!allowed.includes(fileExt || '')) {
      throw new Error('Unsupported format. Please select JPG, PNG, or WebP.');
    }
    
    const storedName = `services/${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`;
    
    const { error } = await supabase.storage
      .from('service-images')
      .upload(storedName, file, {
        cacheControl: '3600',
        upsert: true
      });
      
    if (error) {
      throw error;
    }
    
    const { data: publicUrlData } = supabase.storage.from('service-images').getPublicUrl(storedName);
    return publicUrlData.publicUrl;
  };

  const handleFeaturedUpload = async (file: File) => {
    setIsUploadingFeatured(true);
    try {
      const path = await uploadToStorage(file);
      setFormFeaturedImg(path);
      toast.success('Featured image uploaded');
    } catch (err: any) {
      toast.error(err.message || 'Featured image upload failed');
    } finally {
      setIsUploadingFeatured(false);
    }
  };

  const handleGalleryUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    if (formGalleryImages.length + files.length > 10) {
      toast.error('Maximum 10 gallery images allowed');
      return;
    }
    
    setIsUploadingGallery(true);
    let uploadedCount = 0;
    const paths = [...formGalleryImages];
    
    for (let i = 0; i < files.length; i++) {
      try {
        const path = await uploadToStorage(files[i]);
        paths.push(path);
        uploadedCount++;
      } catch (err: any) {
        toast.error(`Failed uploading ${files[i].name}`);
      }
    }
    
    setFormGalleryImages(paths);
    if (uploadedCount > 0) {
      toast.success(`Uploaded ${uploadedCount} gallery images`);
    }
    setIsUploadingGallery(false);
  };

  const removeGalleryImage = (index: number) => {
    setFormGalleryImages(formGalleryImages.filter((_, i) => i !== index));
    toast.success('Gallery image removed');
  };

  // Helper to format days beautifully on lists
  const formatDays = (days: string[]) => {
    if (!days || days.length === 0) return 'No days available';
    if (days.length === 7) return 'Every day (7 days)';
    if (days.length === 5 && days.includes('Monday') && days.includes('Friday') && !days.includes('Saturday') && !days.includes('Sunday')) {
      return 'Weekdays (Mon - Fri)';
    }
    return days.map(d => d.substring(0, 3)).join(', ');
  };

  // Filtering & Sorting Logics
  const filteredServices = services.filter(service => {
    const matchesSearch = 
      (service.service_name || '').toLowerCase().includes(searchTerm.toLowerCase()) || 
      (service.shortDescription || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (service.description || '').toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesVisibility = 
      selectedVisibility === 'all' || 
      (selectedVisibility === 'public' && service.visibility === 'public') ||
      (selectedVisibility === 'private' && service.visibility === 'private') ||
      (selectedVisibility === 'draft' && service.visibility === 'draft');

    const matchesPricingType = 
      selectedPricingType === 'all' || 
      service.pricingType === selectedPricingType;

    const isArchived = service.status === 'Inactive';
    const matchesStatus = 
      selectedStatus === 'all' || 
      (selectedStatus === 'Active' && !isArchived) ||
      (selectedStatus === 'Inactive' && isArchived);

    return matchesSearch && matchesVisibility && matchesPricingType && matchesStatus;
  }).sort((a, b) => {
    if (sortBy === 'name') {
      return (a.service_name || '').localeCompare(b.service_name || '');
    } else if (sortBy === 'price') {
      return (a.price || 0) - (b.price || 0);
    } else {
      return (a.displayOrder || 0) - (b.displayOrder || 0);
    }
  });

  return (
    <div id="services-module" className="flex flex-col space-y-6 p-4 sm:p-6 max-w-7xl mx-auto bg-neutral-50/50 min-h-screen">
      
      {/* Premium Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800 p-6 rounded-2xl shadow-xs">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-blue-600 uppercase tracking-wider mb-1">
            <Settings className="w-3.5 h-3.5" />
            Service settings & catalog
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-neutral-900 dark:text-white">
            Service Management
          </h1>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">
            Build and optimize your service packages, prices, and online scheduling. Aligned directly with your customer portal.
          </p>
        </div>
        <button 
          onClick={openCreateDrawer}
          className="inline-flex items-center justify-center bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm px-5 py-3 rounded-xl transition-all shadow-sm shadow-blue-500/10 gap-2 cursor-pointer"
        >
          <Plus className="w-5 h-5" />
          Add New Service
        </button>
      </div>

      {/* Dynamic Bulk Actions Sticky Alert */}
      {selectedServiceIds.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 dark:bg-blue-950/20 dark:border-blue-900/50 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 animate-in fade-in slide-in-from-top-4 duration-200">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white text-xs font-black">
              {selectedServiceIds.length}
            </div>
            <div>
              <p className="text-sm font-bold text-neutral-800 dark:text-neutral-200">Services Selected</p>
              <p className="text-xs text-neutral-500">Apply standard operation actions on all selected services simultaneously.</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleBulkVisibilityToggle}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold bg-white hover:bg-neutral-50 border border-neutral-200 text-neutral-700 shadow-2xs transition-all cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5" />
              Toggle Website Visibility
            </button>
            <button
              onClick={handleBulkArchiveToggle}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold bg-white hover:bg-neutral-50 border border-neutral-200 text-neutral-700 shadow-2xs transition-all cursor-pointer"
            >
              <Archive className="w-3.5 h-3.5" />
              Archive / Restore
            </button>
            <button
              onClick={handleBulkDelete}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 shadow-2xs transition-all cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Delete Permanently
            </button>
            <button
              onClick={() => setSelectedServiceIds([])}
              className="p-2 text-xs font-semibold text-neutral-500 hover:text-neutral-800"
            >
              Deselect
            </button>
          </div>
        </div>
      )}

      {/* Actions, Search, & Filters Panel */}
      <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-4 shadow-2xs">
        <div className="flex flex-col lg:flex-row gap-4 lg:items-center lg:justify-between">
          
          {/* Search Box */}
          <div className="relative w-full lg:max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-450" />
            <input 
              type="text" 
              placeholder="Search services by name or tagline..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-950 text-neutral-850 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm transition-all"
            />
          </div>

          {/* Flexible Filters Row */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Filter by Status */}
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-neutral-700 dark:text-neutral-300 focus:outline-none text-xs font-bold"
            >
              <option value="all">All Statuses</option>
              <option value="Active">Active only</option>
              <option value="Inactive">Archived only</option>
            </select>

            {/* Visibility Filter */}
            <select
              value={selectedVisibility}
              onChange={(e) => setSelectedVisibility(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-neutral-700 dark:text-neutral-300 focus:outline-none text-xs font-bold"
            >
              <option value="all">All Visibilities</option>
              <option value="public">On Website</option>
              <option value="private">Admin Portal Only</option>
              <option value="draft">Drafts</option>
            </select>

            {/* Pricing Model Filter */}
            <select
              value={selectedPricingType}
              onChange={(e) => setSelectedPricingType(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-neutral-700 dark:text-neutral-300 focus:outline-none text-xs font-bold"
            >
              <option value="all">All Pricing Models</option>
              <option value="Fixed Price">Fixed Price</option>
              <option value="Starting From">Starting From</option>
              <option value="Hourly">Hourly</option>
              <option value="Per Cubic Yard">Per Cubic Yard</option>
              <option value="Custom">Custom/Quote Only</option>
            </select>

            {/* Sort Order */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-3.5 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-neutral-700 dark:text-neutral-300 focus:outline-none text-xs font-bold"
            >
              <option value="order">Sort: Custom Order</option>
              <option value="name">Sort: Name (A-Z)</option>
              <option value="price">Sort: Price (Low-High)</option>
            </select>

            {/* Toggle View layout */}
            <div className="flex bg-neutral-100 dark:bg-neutral-950 p-1 rounded-xl border border-neutral-200 dark:border-neutral-800 ml-auto lg:ml-0">
              <button 
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-lg transition-all cursor-pointer ${viewMode === 'grid' ? 'bg-white dark:bg-neutral-800 text-blue-600 shadow-2xs' : 'text-neutral-400 hover:text-neutral-600'}`}
                title="Grid layout"
              >
                <Grid className="w-4 h-4" />
              </button>
              <button 
                onClick={() => setViewMode('table')}
                className={`p-1.5 rounded-lg transition-all cursor-pointer ${viewMode === 'table' ? 'bg-white dark:bg-neutral-800 text-blue-600 shadow-2xs' : 'text-neutral-400 hover:text-neutral-600'}`}
                title="Table list"
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* Services Listing Content */}
      {filteredServices.length === 0 ? (
        <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-16 text-center shadow-xs">
          <ImageIcon className="w-12 h-12 text-neutral-300 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-neutral-800 dark:text-neutral-200">No services found</h3>
          <p className="text-sm text-neutral-500 mt-1 max-w-sm mx-auto">
            Try adjusting your search terms or filters to show archived services, or create a brand new service!
          </p>
          <button 
            onClick={openCreateDrawer}
            className="mt-6 inline-flex items-center justify-center bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold px-5 py-2.5 rounded-xl transition-all cursor-pointer"
          >
            Create Your First Service
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        
        /* PREMIUM SERVICE CARDS GRID (Inspired by Jobber / Housecall Pro) */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredServices.map((service) => {
            const isSelected = selectedServiceIds.includes(service.id);
            const isArchived = service.status === 'Inactive';
            
            return (
              <div 
                key={service.id} 
                onClick={() => openEditDrawer(service)}
                className={`group relative bg-white dark:bg-neutral-900 border ${isSelected ? 'border-blue-600 ring-1 ring-blue-500/20' : 'border-neutral-200 dark:border-neutral-800'} rounded-2xl overflow-hidden hover:shadow-md transition-all flex flex-col h-full cursor-pointer`}
              >
                {/* Large Media Header */}
                <div className="relative h-44 overflow-hidden bg-neutral-100 dark:bg-neutral-950">
                  {/* Selective Checkbox overlay */}
                  <div className="absolute top-3 left-3 z-10" onClick={(e) => e.stopPropagation()}>
                    <input 
                      type="checkbox"
                      checked={isSelected}
                      onChange={(e) => handleSelectService(service.id, e)}
                      className="w-4.5 h-4.5 rounded-md border-neutral-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                    />
                  </div>

                  <img 
                    src={service.featuredImage || service.featured_image || "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=800&auto=format&fit=crop"} 
                    alt={service.service_name} 
                    className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-500"
                    referrerPolicy="no-referrer"
                  />

                  {/* Status Overlay Badges */}
                  <div className="absolute top-3 right-3 flex flex-col gap-1.5 items-end">
                    {/* Status Badge */}
                    <span className={`inline-flex items-center text-[10px] font-black uppercase px-2.5 py-1 rounded-md shadow-xs backdrop-blur-md ${
                      isArchived 
                        ? 'bg-neutral-800/90 text-neutral-300' 
                        : 'bg-emerald-600/90 text-white'
                    }`}>
                      {isArchived ? 'Archived' : 'Active'}
                    </span>

                    {/* Website Badge */}
                    <span className={`inline-flex items-center text-[10px] font-black uppercase px-2.5 py-1 rounded-md shadow-xs backdrop-blur-md ${
                      service.visibility === 'public' 
                        ? 'bg-blue-600/90 text-white' 
                        : 'bg-amber-600/90 text-white'
                    }`}>
                      {service.visibility === 'public' ? 'Visible on Website' : 'Admin Only'}
                    </span>
                  </div>

                  {/* Extra Highlights */}
                  <div className="absolute bottom-3 left-3 flex gap-1.5">
                    {service.featuredService && (
                      <span className="bg-orange-500 text-white text-[9px] font-black uppercase px-2 py-0.5 rounded shadow-xs">
                        Featured
                      </span>
                    )}
                    {service.emergencyService && (
                      <span className="bg-red-600 text-white text-[9px] font-black uppercase px-2 py-0.5 rounded shadow-xs">
                        Emergency
                      </span>
                    )}
                  </div>
                </div>

                {/* Card Content details */}
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between text-neutral-400">
                      <span className="text-[10px] font-mono tracking-widest uppercase">
                        SLUG: {service.slug || 'no-slug'}
                      </span>
                      {service.displayOrder !== undefined && (
                        <span className="text-[10px] font-mono">
                          Order: {service.displayOrder}
                        </span>
                      )}
                    </div>
                    
                    <h3 className="text-lg font-bold mt-1 text-neutral-900 dark:text-white group-hover:text-blue-600 transition-colors line-clamp-1">
                      {service.service_name}
                    </h3>
                    
                    {service.shortTagline && (
                      <p className="text-xs italic font-semibold text-neutral-500 dark:text-neutral-400 mt-0.5">
                        "{service.shortTagline}"
                      </p>
                    )}

                    <p className="text-xs text-neutral-400 dark:text-neutral-500 mt-2 line-clamp-2 leading-relaxed">
                      {service.shortDescription || service.description || 'No description configured.'}
                    </p>

                    {/* Meta Specs (Crew, Truck) */}
                    {service.estimatedCrewSize && service.estimatedTruckSize && (
                      <div className="flex items-center gap-3 mt-3.5 pt-3 border-t border-neutral-100 dark:border-neutral-850">
                        <div className="flex items-center gap-1 text-[11px] font-semibold text-neutral-500">
                          <Users className="w-3.5 h-3.5 text-neutral-450" />
                          <span>Crew: {service.estimatedCrewSize}</span>
                        </div>
                        <div className="flex items-center gap-1 text-[11px] font-semibold text-neutral-500">
                          <Truck className="w-3.5 h-3.5 text-neutral-450" />
                          <span>Truck: {service.estimatedTruckSize}</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Pricing and Action bottom rail */}
                  <div className="mt-4 pt-3 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between">
                    <div>
                      <span className="text-[9px] text-neutral-400 uppercase tracking-widest font-black block">Price Model</span>
                      <span className="text-lg font-black text-neutral-900 dark:text-neutral-100">
                        {service.pricingType === 'Custom' ? (
                          'Custom Quote'
                        ) : service.pricingType === 'Hourly' ? (
                          `$${service.price || service.defaultPrice || 0}/hr`
                        ) : service.pricingType === 'Starting From' ? (
                          `$${service.price || service.defaultPrice || 0}+`
                        ) : service.pricingType === 'Per Cubic Yard' ? (
                          `$${service.price || service.defaultPrice || 0}/yd³`
                        ) : (
                          `$${service.price || service.defaultPrice || 0}`
                        )}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1 text-xs text-neutral-500 bg-neutral-100/65 dark:bg-neutral-950 px-2.5 py-1 rounded-lg border border-neutral-150 dark:border-neutral-800 font-bold shrink-0">
                        <Clock className="w-3.5 h-3.5 text-neutral-450" />
                        <span>{service.duration || 60}m</span>
                      </div>

                      {/* Dropdown Options Trigger */}
                      <div className="relative" onClick={(e) => e.stopPropagation()}>
                        <button 
                          onClick={(e) => {
                            e.preventDefault();
                            setActionMenuId(actionMenuId === service.id ? null : service.id);
                          }}
                          className="p-1.5 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 border border-neutral-200 dark:border-neutral-750 text-neutral-500 hover:text-neutral-900"
                        >
                          <MoreVertical className="w-4 h-4" />
                        </button>

                        {actionMenuId === service.id && (
                          <>
                            <div className="fixed inset-0 z-10" onClick={() => setActionMenuId(null)} />
                            <div className="absolute right-0 bottom-full mb-1 w-48 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl shadow-lg py-1.5 z-20 text-xs font-bold text-neutral-700 dark:text-neutral-300">
                              <button 
                                onClick={() => { openEditDrawer(service); setActionMenuId(null); }}
                                className="w-full text-left px-4 py-2 hover:bg-neutral-50 dark:hover:bg-neutral-800 flex items-center gap-2"
                              >
                                <Edit className="w-3.5 h-3.5 text-blue-500" /> Edit Service
                              </button>
                              <button 
                                onClick={(e) => { handleDuplicate(service, e); setActionMenuId(null); }}
                                className="w-full text-left px-4 py-2 hover:bg-neutral-50 dark:hover:bg-neutral-800 flex items-center gap-2"
                              >
                                <Copy className="w-3.5 h-3.5 text-purple-500" /> Duplicate Service
                              </button>
                              <button 
                                onClick={(e) => { handleToggleVisibility(service, e); setActionMenuId(null); }}
                                className="w-full text-left px-4 py-2 hover:bg-neutral-50 dark:hover:bg-neutral-800 flex items-center gap-2"
                              >
                                {service.visibility === 'public' ? (
                                  <><EyeOff className="w-3.5 h-3.5 text-amber-500" /> Hide from Web</>
                                ) : (
                                  <><Eye className="w-3.5 h-3.5 text-emerald-500" /> Show on Web</>
                                )}
                              </button>
                              <button 
                                onClick={(e) => { handleToggleArchive(service, e); setActionMenuId(null); }}
                                className="w-full text-left px-4 py-2 hover:bg-neutral-50 dark:hover:bg-neutral-800 flex items-center gap-2"
                              >
                                <Archive className="w-3.5 h-3.5 text-slate-500" /> {isArchived ? 'Restore Service' : 'Archive Service'}
                              </button>
                              <div className="border-t border-neutral-100 dark:border-neutral-800 my-1"></div>
                              <button 
                                onClick={(e) => { handleDeleteTrigger(service.id, e); setActionMenuId(null); }}
                                className="w-full text-left px-4 py-2 hover:bg-red-50 text-red-600 flex items-center gap-2"
                              >
                                <Trash2 className="w-3.5 h-3.5" /> Delete Permanently
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        
        /* PERFORMANCE LIST TABLE LAYOUT */
        <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 text-neutral-550 dark:text-neutral-400 text-[10px] font-black uppercase tracking-wider">
                  <th className="py-4 px-6 w-12">
                    <input 
                      type="checkbox"
                      checked={selectedServiceIds.length === filteredServices.length && filteredServices.length > 0}
                      onChange={handleSelectAll}
                      className="w-4 h-4 rounded border-neutral-300 text-blue-600 focus:ring-blue-500"
                    />
                  </th>
                  <th className="py-4 px-6">Service Name</th>
                  <th className="py-4 px-6">Pricing Type</th>
                  <th className="py-4 px-6">Price</th>
                  <th className="py-4 px-6">Estimated Duration</th>
                  <th className="py-4 px-6">Specs (Crew/Truck)</th>
                  <th className="py-4 px-6">Status</th>
                  <th className="py-4 px-6">Website Visibility</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800 text-xs font-bold">
                {filteredServices.map((service) => {
                  const isSelected = selectedServiceIds.includes(service.id);
                  const isArchived = service.status === 'Inactive';
                  
                  return (
                    <tr 
                      key={service.id} 
                      onClick={() => openEditDrawer(service)}
                      className={`hover:bg-neutral-50/50 dark:hover:bg-neutral-850/30 transition-colors cursor-pointer ${isSelected ? 'bg-blue-50/20' : ''}`}
                    >
                      <td className="py-4 px-6" onClick={(e) => e.stopPropagation()}>
                        <input 
                          type="checkbox"
                          checked={isSelected}
                          onChange={(e) => handleSelectService(service.id, e)}
                          className="w-4 h-4 rounded border-neutral-300 text-blue-600 focus:ring-blue-500"
                        />
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center space-x-3">
                          <img 
                            src={service.featuredImage || service.featured_image || "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=150&auto=format&fit=crop"} 
                            alt="" 
                            className="w-10 h-10 rounded-lg object-cover border border-neutral-100"
                          />
                          <div>
                            <div className="font-bold text-neutral-850 dark:text-neutral-100 text-sm">{service.service_name}</div>
                            {service.shortTagline && <div className="text-[10px] text-neutral-400 italic font-semibold">"{service.shortTagline}"</div>}
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <span className="px-2 py-1 rounded bg-neutral-100 dark:bg-neutral-800 text-neutral-600 font-bold uppercase text-[9px] tracking-wider">
                          {service.pricingType || 'Fixed Price'}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-sm text-neutral-800">
                        {service.pricingType === 'Custom' ? 'Quote Required' : `$${service.price || service.defaultPrice || 0}`}
                      </td>
                      <td className="py-4 px-6 text-neutral-500">{service.duration || 60} mins</td>
                      <td className="py-4 px-6 text-neutral-500">
                        {service.estimatedCrewSize && service.estimatedTruckSize 
                          ? `${service.estimatedCrewSize} Crew / ${service.estimatedTruckSize} Truck`
                          : 'General / No Logistics'}
                      </td>
                      <td className="py-4 px-6">
                        <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] uppercase font-black ${isArchived ? 'bg-neutral-100 text-neutral-600' : 'bg-emerald-50 text-emerald-700'}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${isArchived ? 'bg-neutral-400' : 'bg-emerald-500'}`} />
                          {isArchived ? 'Archived' : 'Active'}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          service.visibility === 'public' 
                            ? 'bg-blue-50 text-blue-700' 
                            : 'bg-amber-50 text-amber-700'
                        }`}>
                          {service.visibility === 'public' ? 'Visible' : 'Admin Only'}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end space-x-1">
                          <button 
                            onClick={() => openEditDrawer(service)}
                            className="p-1.5 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-500 hover:text-neutral-700"
                            title="Edit Service"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={(e) => handleDuplicate(service, e)}
                            className="p-1.5 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-500 hover:text-neutral-700"
                            title="Duplicate Service"
                          >
                            <Copy className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={(e) => handleDeleteTrigger(service.id, e)}
                            className="p-1.5 rounded-lg hover:bg-red-50 text-neutral-500 hover:text-red-600"
                            title="Delete Permanently"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 
        PREMIUM DUAL-MODE SERVICE FORM DRAWER (With Sticky Footer & Multi-step Tabs)
      */}
      {isDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-3xl bg-white dark:bg-neutral-900 h-full overflow-hidden flex flex-col shadow-2xl animate-in slide-in-from-right duration-200">
            
            {/* Drawer Header */}
            <div className="px-6 py-4.5 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between bg-neutral-50/50">
              <div>
                <h2 className="text-lg font-black text-neutral-950 dark:text-white flex items-center gap-2">
                  {editingService ? <Edit className="w-5 h-5 text-blue-600" /> : <Plus className="w-5 h-5 text-blue-600" />}
                  {editingService ? `Edit CRM Service Profile` : 'Create CRM Service Offering'}
                </h2>
                <p className="text-xs text-neutral-550 mt-0.5">Optimize basic information, rates, schedule availabilities, and SEO settings.</p>
              </div>
              <button 
                onClick={handleCancelClick}
                className="p-2 rounded-xl hover:bg-neutral-200 dark:hover:bg-neutral-850 text-neutral-450 hover:text-neutral-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Premium Progress Steps / Horizontal Tabs */}
            <div className="flex border-b border-neutral-100 dark:border-neutral-800 text-xs bg-white overflow-x-auto divide-x divide-neutral-100">
              {[
                { id: 'basic', label: '1. Basic Info', icon: FileText },
                { id: 'pricing', label: '2. Pricing', icon: DollarSign },
                { id: 'scheduling', label: '3. Scheduling', icon: Calendar },
                { id: 'media', label: '4. Media Showcase', icon: ImageIcon },
                { id: 'display', label: '5. Website Display', icon: Globe },
              ].map((tab) => {
                const TabIcon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`flex-1 min-w-[120px] flex items-center justify-center gap-1.5 px-4 py-3 font-black uppercase text-[10px] tracking-wider transition-all cursor-pointer ${
                      activeTab === tab.id 
                        ? 'text-blue-600 bg-blue-50/40 border-b-2 border-blue-600' 
                        : 'text-neutral-550 hover:text-neutral-800 hover:bg-neutral-50/30'
                    }`}
                  >
                    <TabIcon className="w-3.5 h-3.5" />
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Scrollable Form Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              
              {/* TAB 1: BASIC INFORMATION */}
              {activeTab === 'basic' && (
                <div className="space-y-4 animate-in fade-in duration-150">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Service Name */}
                    <div className="col-span-2 md:col-span-1">
                      <label className="block text-[11px] font-black text-neutral-600 uppercase tracking-widest mb-1.5">Service Name *</label>
                      <input 
                        type="text" 
                        required
                        placeholder="e.g. Full Truckload Junk Removal" 
                        value={formName}
                        onChange={(e) => setFormName(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-950 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm font-semibold"
                      />
                    </div>

                    {/* Short Tagline */}
                    <div className="col-span-2 md:col-span-1">
                      <label className="block text-[11px] font-black text-neutral-600 uppercase tracking-widest mb-1.5">Short Tagline</label>
                      <input 
                        type="text" 
                        placeholder="e.g. Best price per cubic yard in town" 
                        value={formShortTagline}
                        onChange={(e) => setFormShortTagline(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-950 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm font-semibold"
                      />
                    </div>
                  </div>

                  {/* Descriptions */}
                  <div>
                    <label className="block text-[11px] font-black text-neutral-600 uppercase tracking-widest mb-1.5">Short Description</label>
                    <textarea 
                      placeholder="Visible on cards and storefront listing catalog..." 
                      rows={2}
                      value={formShortDesc}
                      onChange={(e) => setFormShortDesc(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-950 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-xs font-semibold"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-black text-neutral-600 uppercase tracking-widest mb-1.5">Full Detail Description</label>
                    <textarea 
                      placeholder="Explain in depth what is included in this junk removal service, weight limitations, items accepted, or general instructions..." 
                      rows={4}
                      value={formFullDesc}
                      onChange={(e) => setFormFullDesc(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-950 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-xs font-semibold"
                    />
                  </div>

                  {/* Optional Logistical Specifications Toggle */}
                  <div className="p-4 bg-neutral-50 rounded-xl border border-neutral-200/60 space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-xs font-black uppercase text-neutral-700 tracking-wider">Logistics & Crew Settings</h4>
                        <p className="text-[10px] text-neutral-450">Enable requirements for crew size or truck/vehicle capacity (e.g. for logistics, moving, or junk removal).</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setFormEnableLogistics(!formEnableLogistics)}
                        className={`w-11 h-6 rounded-full transition-colors relative flex items-center ${formEnableLogistics ? 'bg-blue-600 justify-end' : 'bg-neutral-200 justify-start'}`}
                      >
                        <span className="w-5 h-5 rounded-full bg-white mx-0.5 shadow-2xs" />
                      </button>
                    </div>

                    {formEnableLogistics && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-neutral-200/60 animate-in fade-in duration-150">
                        <div>
                          <label className="block text-[10px] font-black text-neutral-500 uppercase tracking-widest mb-1">Estimated Crew Size Required</label>
                          <select 
                            value={formEstimatedCrewSize}
                            onChange={(e) => setFormEstimatedCrewSize(e.target.value)}
                            className="w-full px-3.5 py-2 rounded-lg border border-neutral-200 bg-white text-xs font-bold"
                          >
                            <option value="1">1 Person</option>
                            <option value="2">2 People (Standard)</option>
                            <option value="3">3 People (Heavy Load)</option>
                            <option value="4">4+ People (Commercial)</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-[10px] font-black text-neutral-500 uppercase tracking-widest mb-1">Estimated Truck Capacity</label>
                          <select 
                            value={formEstimatedTruckSize}
                            onChange={(e) => setFormEstimatedTruckSize(e.target.value)}
                            className="w-full px-3.5 py-2 rounded-lg border border-neutral-200 bg-white text-xs font-bold"
                          >
                            <option value="10ft">10ft Mini Truckload</option>
                            <option value="12ft">12ft Light Truckload</option>
                            <option value="16ft">16ft Standard Truckload</option>
                            <option value="20ft">20ft Heavy Duty Truckload</option>
                            <option value="24ft">24ft Commercial Box Truck</option>
                          </select>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Status & Display toggles */}
                  <div className="grid grid-cols-1 gap-4">
                    {/* Status selection */}
                    <div className="p-4 bg-neutral-50 dark:bg-neutral-950 rounded-xl border border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
                      <div>
                        <h4 className="text-xs font-black uppercase text-neutral-700 dark:text-neutral-300 tracking-wider">Service Status</h4>
                        <p className="text-[10px] text-neutral-400">Control if this service is active in CRM jobs.</p>
                      </div>
                      <div className="flex bg-neutral-100 dark:bg-neutral-900 p-0.5 rounded-lg border border-neutral-200 dark:border-neutral-800">
                        <button
                          type="button"
                          onClick={() => setFormServiceStatus('Active')}
                          className={`px-3 py-1.5 rounded-md text-[10px] font-black uppercase transition-all ${formServiceStatus === 'Active' ? 'bg-white dark:bg-neutral-800 text-emerald-600 shadow-2xs' : 'text-neutral-500'}`}
                        >
                          Active
                        </button>
                        <button
                          type="button"
                          onClick={() => setFormServiceStatus('Inactive')}
                          className={`px-3 py-1.5 rounded-md text-[10px] font-black uppercase transition-all ${formServiceStatus === 'Inactive' ? 'bg-white dark:bg-neutral-800 text-neutral-500 shadow-2xs' : 'text-neutral-500'}`}
                        >
                          Inactive
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: PRICING CONFIG */}
              {activeTab === 'pricing' && (
                <div className="space-y-4 animate-in fade-in duration-150">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Pricing Model */}
                    <div>
                      <label className="block text-[11px] font-black text-neutral-600 uppercase tracking-widest mb-1.5">Pricing Model</label>
                      <select 
                        value={formPricingType}
                        onChange={(e) => setFormPricingType(e.target.value as any)}
                        className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 bg-neutral-50/50 text-sm font-semibold"
                      >
                        <option value="Fixed Price">Fixed Price</option>
                        <option value="Starting From">Starting From</option>
                        <option value="Hourly">Hourly rate</option>
                        <option value="Per Cubic Yard">Per Cubic Yard (Recommended)</option>
                        <option value="Custom">Custom Quote Required</option>
                      </select>
                    </div>

                    {/* Price Rate input */}
                    <div>
                      <label className="block text-[11px] font-black text-neutral-600 uppercase tracking-widest mb-1.5">
                        {formPricingType === 'Hourly' ? 'Hourly Rate Price ($)' : formPricingType === 'Per Cubic Yard' ? 'Price per Cubic Yard ($)' : 'Base Price ($)'}
                      </label>
                      <div className="relative">
                        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400 font-black text-sm">$</span>
                        <input 
                          type="number" 
                          disabled={formPricingType === 'Custom'}
                          value={formPrice}
                          onChange={(e) => setFormPrice(Number(e.target.value))}
                          className="w-full pl-8 pr-4 py-2.5 rounded-xl border border-neutral-200 bg-neutral-50/50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm font-semibold disabled:opacity-50"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Duration in minutes */}
                    <div>
                      <label className="block text-[11px] font-black text-neutral-600 uppercase tracking-widest mb-1.5">Estimated Duration (mins)</label>
                      <input 
                        type="number" 
                        disabled={formPricingType === 'Custom'}
                        value={formDuration}
                        onChange={(e) => setFormDuration(Number(e.target.value))}
                        className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 bg-neutral-50/50 text-sm font-semibold disabled:opacity-50"
                        placeholder="60"
                      />
                    </div>

                    {/* Buffer in minutes */}
                    <div>
                      <label className="block text-[11px] font-black text-neutral-600 uppercase tracking-widest mb-1.5">Travel Buffer Prep Time (mins)</label>
                      <input 
                        type="number" 
                        disabled={formPricingType === 'Custom'}
                        value={formBuffer}
                        onChange={(e) => setFormBuffer(Number(e.target.value))}
                        className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 bg-neutral-50/50 text-sm font-semibold disabled:opacity-50"
                        placeholder="15"
                      />
                    </div>
                  </div>

                  {/* Standard toggles */}
                  <div className="space-y-3">
                    {/* Tax toggle */}
                    <div className="flex items-center justify-between p-4 bg-neutral-50 dark:bg-neutral-950 rounded-xl border border-neutral-200 dark:border-neutral-800">
                      <div>
                        <h4 className="text-xs font-black uppercase text-neutral-700 dark:text-neutral-300 tracking-wider">Apply Business Tax rate</h4>
                        <p className="text-[10px] text-neutral-400">If enabled, standard business tax rates config will apply at invoice.</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setFormTaxable(!formTaxable)}
                        className={`w-11 h-6 rounded-full transition-colors relative flex items-center ${formTaxable ? 'bg-blue-600 justify-end' : 'bg-neutral-200 dark:bg-neutral-800 justify-start'}`}
                      >
                        <span className="w-5 h-5 rounded-full bg-white mx-0.5 shadow-2xs" />
                      </button>
                    </div>

                    {/* Emergency Toggle */}
                    <div className="flex items-center justify-between p-4 bg-neutral-50 dark:bg-neutral-950 rounded-xl border border-neutral-200 dark:border-neutral-800">
                      <div>
                        <h4 className="text-xs font-black uppercase text-neutral-700 dark:text-neutral-300 tracking-wider">Emergency / Priority service</h4>
                        <p className="text-[10px] text-neutral-450">Flags service as premium with immediate/same-day booking allowance.</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setFormEmergencyService(!formEmergencyService)}
                        className={`w-11 h-6 rounded-full transition-colors relative flex items-center ${formEmergencyService ? 'bg-red-600 justify-end' : 'bg-neutral-200 dark:bg-neutral-800 justify-start'}`}
                      >
                        <span className="w-5 h-5 rounded-full bg-white mx-0.5 shadow-2xs" />
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: SCHEDULING RULES */}
              {activeTab === 'scheduling' && (
                <div className="space-y-5 animate-in fade-in duration-150">
                  
                  {/* Allow direct booking toggle */}
                  <div className="flex items-center justify-between p-4 bg-blue-50/50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800/50 rounded-xl">
                    <div className="flex items-start gap-3">
                      <Calendar className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                      <div>
                        <h4 className="text-xs font-black uppercase text-neutral-800 dark:text-neutral-200 tracking-wider">Enable Direct Booking Calendar</h4>
                        <p className="text-[10px] text-neutral-500 dark:text-neutral-450">Allow customers to choose slots and book this service online immediately.</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setFormBookingEnabled(!formBookingEnabled)}
                      className={`w-11 h-6 rounded-full transition-colors relative flex items-center ${formBookingEnabled ? 'bg-blue-600 justify-end' : 'bg-neutral-200 dark:bg-neutral-800 justify-start'}`}
                    >
                      <span className="w-5 h-5 rounded-full bg-white mx-0.5 shadow-2xs" />
                    </button>
                  </div>

                  {formBookingEnabled && (
                    <>
                      {/* Notice limits */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[11px] font-black text-neutral-600 uppercase tracking-widest mb-1.5">Minimum notice required (Hours)</label>
                          <input 
                            type="number" 
                            value={formMinimumNotice}
                            onChange={(e) => setFormMinimumNotice(e.target.value)}
                            className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 bg-neutral-50/50 text-sm font-semibold"
                            placeholder="24"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-black text-neutral-600 uppercase tracking-widest mb-1.5">Max advance booking range (Days)</label>
                          <input 
                            type="number" 
                            value={formMaximumAdvanceBooking}
                            onChange={(e) => setFormMaximumAdvanceBooking(e.target.value)}
                            className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 bg-neutral-50/50 text-sm font-semibold"
                            placeholder="90"
                          />
                        </div>
                      </div>

                      {/* Working hours */}
                      <div className="p-4 bg-neutral-50 rounded-xl border border-neutral-200">
                        <label className="block text-[11px] font-black text-neutral-700 uppercase tracking-widest mb-2">Permitted Daily Working Hours</label>
                        <div className="flex items-center gap-3">
                          <input 
                            type="time" 
                            value={formWorkingHoursStart}
                            onChange={(e) => setFormWorkingHoursStart(e.target.value)}
                            className="px-3.5 py-2.5 rounded-lg border border-neutral-200 bg-white text-xs font-bold"
                          />
                          <span className="text-neutral-400 font-bold">to</span>
                          <input 
                            type="time" 
                            value={formWorkingHoursEnd}
                            onChange={(e) => setFormWorkingHoursEnd(e.target.value)}
                            className="px-3.5 py-2.5 rounded-lg border border-neutral-200 bg-white text-xs font-bold"
                          />
                        </div>
                      </div>

                      {/* Available Days */}
                      <div>
                        <label className="block text-[11px] font-black text-neutral-600 uppercase tracking-widest mb-2.5">Available Service Days</label>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          {DAYS_OF_WEEK.map((day) => {
                            const isAvailable = formAvailableDays.includes(day);
                            return (
                              <button
                                key={day}
                                type="button"
                                onClick={() => {
                                  if (isAvailable) {
                                    setFormAvailableDays(formAvailableDays.filter(d => d !== day));
                                  } else {
                                    setFormAvailableDays([...formAvailableDays, day]);
                                  }
                                }}
                                className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all text-center cursor-pointer ${
                                  isAvailable 
                                    ? 'border-blue-600 bg-blue-500/10 text-blue-600' 
                                    : 'border-neutral-200 bg-white text-neutral-500 hover:bg-neutral-50'
                                }`}
                              >
                                {day}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Helper to keep custom state updated */}
                      {(() => {
                        (window as any).setFormAvailableDays = setFormAvailableDays;
                      })()}

                      {/* Auto assign crew */}
                      <div className="flex items-center justify-between p-4 bg-neutral-50 dark:bg-neutral-950 rounded-xl border border-neutral-200 dark:border-neutral-800">
                        <div className="flex items-start gap-3">
                          <Users className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5" />
                          <div>
                            <h4 className="text-xs font-black uppercase text-neutral-700 dark:text-neutral-300 tracking-wider">Auto Assign Available Crew</h4>
                            <p className="text-[10px] text-neutral-400">Instantly match booking with available teams based on crew size requirements.</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setFormAutoAssignCrew(!formAutoAssignCrew)}
                          className={`w-11 h-6 rounded-full transition-colors relative flex items-center ${formAutoAssignCrew ? 'bg-blue-600 justify-end' : 'bg-neutral-200 dark:bg-neutral-800 justify-start'}`}
                        >
                          <span className="w-5 h-5 rounded-full bg-white mx-0.5 shadow-2xs" />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* TAB 4: PROFESSIONAL MEDIA UPLOADER */}
              {activeTab === 'media' && (
                <div className="space-y-6 animate-in fade-in duration-150">
                  
                  {/* Featured Banner Image */}
                  <div>
                    <label className="block text-[11px] font-black text-neutral-600 uppercase tracking-widest mb-1.5">Featured Showcase Image</label>
                    <div 
                      onDragOver={(e) => { e.preventDefault(); setIsDragOverFeatured(true); }}
                      onDragLeave={() => setIsDragOverFeatured(false)}
                      onDrop={(e) => {
                        e.preventDefault();
                        setIsDragOverFeatured(false);
                        const file = e.dataTransfer.files?.[0];
                        if (file) handleFeaturedUpload(file);
                      }}
                      className={`relative border-2 border-dashed rounded-xl p-8 transition-all flex flex-col items-center justify-center text-center cursor-pointer min-h-[160px] ${
                        isDragOverFeatured 
                          ? 'border-blue-500 bg-blue-50/20' 
                          : 'border-neutral-200 hover:border-neutral-300 bg-neutral-50/30'
                      }`}
                      onClick={() => document.getElementById('featured-file-input')?.click()}
                    >
                      <input 
                        id="featured-file-input"
                        type="file" 
                        accept="image/png, image/jpeg, image/webp"
                        className="hidden" 
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleFeaturedUpload(file);
                        }}
                      />
                      {isUploadingFeatured ? (
                        <div className="flex flex-col items-center gap-2">
                          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                          <span className="text-xs text-neutral-500">Uploading featured image...</span>
                        </div>
                      ) : formFeaturedImg ? (
                        <div className="relative w-full max-h-[180px] rounded-lg overflow-hidden group/img">
                          <img 
                            src={formFeaturedImg} 
                            alt="Featured preview" 
                            className="w-full h-auto max-h-[180px] object-cover rounded-lg"
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute inset-0 bg-black/45 opacity-0 group-hover/img:opacity-100 transition-opacity duration-150 flex items-center justify-center">
                            <span className="text-xs text-white font-bold bg-neutral-900/80 px-3 py-2 rounded-lg flex items-center gap-1.5">
                              <UploadCloud className="w-4 h-4" /> Replace Image
                            </span>
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center gap-2">
                          <UploadCloud className="w-9 h-9 text-neutral-450" />
                          <div className="text-xs text-neutral-600 font-bold">
                            <span className="text-blue-600">Click to upload</span> or drag and drop
                          </div>
                          <div className="text-[10px] text-neutral-400">JPG, PNG, or WebP up to 5MB</div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Multi-Image Gallery */}
                  <div className="border-t border-neutral-150 pt-5">
                    <div className="flex items-center justify-between mb-2">
                      <label className="block text-[11px] font-black text-neutral-600 uppercase tracking-widest">Detail Showcase Gallery</label>
                      <span className="text-[11px] text-neutral-400 font-bold">({formGalleryImages.length}/10 images)</span>
                    </div>

                    <div 
                      onDragOver={(e) => { e.preventDefault(); setIsDragOverGallery(true); }}
                      onDragLeave={() => setIsDragOverGallery(false)}
                      onDrop={(e) => {
                        e.preventDefault();
                        setIsDragOverGallery(false);
                        if (e.dataTransfer.files) handleGalleryUpload(e.dataTransfer.files);
                      }}
                      className={`relative border-2 border-dashed rounded-xl p-8 transition-all flex flex-col items-center justify-center text-center cursor-pointer ${
                        isDragOverGallery 
                          ? 'border-blue-500 bg-blue-50/20' 
                          : 'border-neutral-200 hover:border-neutral-300 bg-neutral-50/30'
                      }`}
                      onClick={() => document.getElementById('gallery-file-input')?.click()}
                    >
                      <input 
                        id="gallery-file-input"
                        type="file" 
                        accept="image/png, image/jpeg, image/webp"
                        multiple
                        className="hidden" 
                        onChange={(e) => handleGalleryUpload(e.target.files)}
                      />
                      {isUploadingGallery ? (
                        <div className="flex flex-col items-center gap-2">
                          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                          <span className="text-xs text-neutral-500">Uploading gallery images...</span>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center gap-2">
                          <UploadCloud className="w-9 h-9 text-neutral-450" />
                          <div className="text-xs text-neutral-600 font-bold">
                            <span className="text-blue-600">Click to upload multiple</span> or drag and drop
                          </div>
                          <div className="text-[10px] text-neutral-400">Select up to 10 images</div>
                        </div>
                      )}
                    </div>

                    {formGalleryImages.length > 0 && (
                      <div className="grid grid-cols-4 sm:grid-cols-5 gap-3 mt-4">
                        {formGalleryImages.map((imgUrl, idx) => (
                          <div key={idx} className="relative aspect-square rounded-xl overflow-hidden border border-neutral-200 group">
                            <img src={imgUrl} alt="Gallery" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                            <button
                              type="button"
                              onClick={() => removeGalleryImage(idx)}
                              className="absolute top-1.5 right-1.5 p-1 rounded-md bg-black/70 hover:bg-red-600 text-white backdrop-blur-xs transition-colors"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Video URL */}
                  <div className="border-t border-neutral-150 pt-5">
                    <label className="block text-[11px] font-black text-neutral-600 uppercase tracking-widest mb-1.5">Showcase Video URL</label>
                    <div className="relative">
                      <Video className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400 w-4 h-4" />
                      <input 
                        type="url" 
                        placeholder="https://youtube.com/watch?v=..." 
                        value={formVideoUrl}
                        onChange={(e) => setFormVideoUrl(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-neutral-200 bg-neutral-50/50 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 5: WEBSITE DISPLAY */}
              {activeTab === 'display' && (
                <div className="space-y-4 animate-in fade-in duration-150">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Display on Website toggle */}
                    <div className="p-4 bg-neutral-50 dark:bg-neutral-950 rounded-xl border border-neutral-200 dark:border-neutral-800 flex flex-col justify-between gap-3">
                      <div>
                        <h4 className="text-xs font-black uppercase text-neutral-700 dark:text-neutral-300 tracking-wider">Display on Website</h4>
                        <p className="text-[10px] text-neutral-400 mt-1">Make this service visible to customers for direct online booking.</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setFormDisplayOnWebsite(!formDisplayOnWebsite)}
                        className={`w-11 h-6 rounded-full transition-colors relative flex items-center ${formDisplayOnWebsite ? 'bg-blue-600 justify-end' : 'bg-neutral-200 dark:bg-neutral-800 justify-start'}`}
                      >
                        <span className="w-5 h-5 rounded-full bg-white mx-0.5 shadow-2xs" />
                      </button>
                    </div>

                    {/* Show on Homepage toggle */}
                    <div className="p-4 bg-neutral-50 dark:bg-neutral-950 rounded-xl border border-neutral-200 dark:border-neutral-800 flex flex-col justify-between gap-3">
                      <div>
                        <h4 className="text-xs font-black uppercase text-neutral-700 dark:text-neutral-300 tracking-wider">Show on Homepage</h4>
                        <p className="text-[10px] text-neutral-400 mt-1">Display this service card directly in the homepage catalog list.</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setFormShowOnHomepage(!formShowOnHomepage)}
                        className={`w-11 h-6 rounded-full transition-colors relative flex items-center ${formShowOnHomepage ? 'bg-blue-600 justify-end' : 'bg-neutral-200 dark:bg-neutral-800 justify-start'}`}
                      >
                        <span className="w-5 h-5 rounded-full bg-white mx-0.5 shadow-2xs" />
                      </button>
                    </div>

                    {/* Featured Service Toggle */}
                    <div className="p-4 bg-neutral-50 dark:bg-neutral-950 rounded-xl border border-neutral-200 dark:border-neutral-800 flex flex-col justify-between gap-3">
                      <div>
                        <h4 className="text-xs font-black uppercase text-neutral-700 dark:text-neutral-300 tracking-wider">Featured Service</h4>
                        <p className="text-[10px] text-neutral-400 mt-1">Highlight this service in premium hero section banners on the site.</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setFormFeatured(!formFeatured)}
                        className={`w-11 h-6 rounded-full transition-colors relative flex items-center ${formFeatured ? 'bg-blue-600 justify-end' : 'bg-neutral-200 dark:bg-neutral-800 justify-start'}`}
                      >
                        <span className="w-5 h-5 rounded-full bg-white mx-0.5 shadow-2xs" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Display Order */}
                    <div>
                      <label className="block text-[11px] font-black text-neutral-600 uppercase tracking-widest mb-1.5">Sort Order</label>
                      <input 
                        type="number" 
                        value={formDisplayOrder}
                        onChange={(e) => setFormDisplayOrder(Number(e.target.value))}
                        className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 bg-neutral-50/50 text-sm font-semibold"
                        placeholder="0"
                      />
                      <p className="text-[10px] text-neutral-400 mt-1">Lower values display first on your Website storefront.</p>
                    </div>

                    {/* Button Label */}
                    <div>
                      <label className="block text-[11px] font-black text-neutral-600 uppercase tracking-widest mb-1.5">Direct Booking Button Label</label>
                      <input 
                        type="text" 
                        value={formButtonLabel}
                        onChange={(e) => setFormButtonLabel(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 bg-neutral-50/50 text-sm font-semibold"
                        placeholder="Book Service"
                      />
                    </div>
                  </div>

                  {/* URL Slug */}
                  <div>
                    <label className="block text-[11px] font-black text-neutral-600 uppercase tracking-widest mb-1.5">URL Slug (For Direct Website Link)</label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400 text-xs font-bold font-mono">/services/</span>
                      <input 
                        type="text" 
                        value={formSlug}
                        onChange={(e) => setFormSlug(e.target.value)}
                        className="w-full pl-22 pr-4 py-2.5 rounded-xl border border-neutral-200 bg-neutral-50/50 text-xs font-bold font-mono focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="slug-url"
                      />
                    </div>
                    <p className="text-[10px] text-neutral-400 mt-1 font-semibold">Generates a permanent direct storefront landing page path automatically.</p>
                  </div>

                  {/* Search Engine Optimization Specs */}
                  <div className="border-t border-neutral-150 pt-5 space-y-4">
                    <h3 className="text-xs font-black uppercase text-neutral-700 tracking-wider flex items-center gap-1.5">
                      <Globe className="w-4 h-4 text-neutral-450" />
                      Search Engine Optimization (SEO) Metadata
                    </h3>

                    <div>
                      <label className="block text-[11px] font-black text-neutral-650 tracking-wider mb-1">SEO Title Tag</label>
                      <input 
                        type="text" 
                        value={formSeoTitle}
                        onChange={(e) => setFormSeoTitle(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 bg-neutral-50/50 text-xs font-bold"
                        placeholder="e.g. Eco-Friendly Appliance Removal in Boston | JunkFlow"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-black text-neutral-650 tracking-wider mb-1">SEO Meta Description</label>
                      <textarea 
                        rows={2}
                        value={formSeoDescription}
                        onChange={(e) => setFormSeoDescription(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 bg-neutral-50/50 text-xs font-semibold"
                        placeholder="e.g. Schedule quick residential appliance disposal. Same day, clean, and fully insured. Book instantly online."
                      />
                    </div>
                  </div>
                </div>
              )}

            </div>

            {/* 
              DRAWER STICKY FOOTER (Cancel, Save Draft, Save Changes)
            */}
            <div className="px-6 py-4 border-t border-neutral-200 dark:border-neutral-800 flex items-center justify-between bg-neutral-50 shadow-inner">
              <div className="text-[10px] text-neutral-450 font-bold flex items-center gap-1">
                <Info className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                <span>All changes automatically sync with live database profiles.</span>
              </div>
              
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleCancelClick}
                  className="px-4 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 hover:bg-neutral-150 bg-white font-bold text-xs text-neutral-700 transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => executeSave(true)}
                  className="px-4 py-2.5 rounded-xl border border-neutral-200 bg-neutral-50 hover:bg-neutral-100 font-bold text-xs text-neutral-600 transition-all cursor-pointer"
                >
                  Save Draft
                </button>
                <button
                  type="button"
                  onClick={handleSaveForm}
                  className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-550 text-white font-black text-xs shadow-sm shadow-blue-500/10 transition-all cursor-pointer"
                >
                  {editingService ? 'Save Changes' : 'Create Service'}
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* Custom Delete Confirmation Modal */}
      {serviceToDeleteId && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-[99]">
          <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl max-w-md w-full p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center text-red-600 shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-black text-neutral-900 dark:text-neutral-50 mb-1">Delete Service Offering</h3>
                <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed mb-6">
                  Are you absolutely sure you want to permanently delete this service profile? This action is irreversible and will remove direct direct-booking cards.
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 pt-3 border-t">
              <button
                type="button"
                onClick={() => setServiceToDeleteId(null)}
                className="px-4 py-2 rounded-lg border border-neutral-200 text-neutral-500 hover:text-neutral-800 text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-black shadow-xs cursor-pointer"
              >
                Delete Permanently
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Custom Unsaved Changes Discard Warning Modal */}
      {showDiscardWarning && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-[999]">
          <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl max-w-sm w-full p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <div className="text-center">
              <div className="w-12 h-12 rounded-full bg-amber-50 flex items-center justify-center text-amber-600 mx-auto mb-3.5">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <h3 className="text-base font-black text-neutral-900 dark:text-neutral-50 mb-1">Unsaved Changes</h3>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed mb-6">
                You have modified this service catalog. Are you sure you want to discard your edits?
              </p>
            </div>
            <div className="flex items-center justify-center gap-3 pt-3 border-t">
              <button
                type="button"
                onClick={() => setShowDiscardWarning(false)}
                className="flex-1 px-4 py-2.5 rounded-lg border border-neutral-200 text-neutral-700 text-xs font-bold cursor-pointer bg-white hover:bg-neutral-50"
              >
                Keep Editing
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowDiscardWarning(false);
                  setIsDrawerOpen(false);
                }}
                className="flex-1 px-4 py-2.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-black shadow-xs cursor-pointer"
              >
                Discard Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
