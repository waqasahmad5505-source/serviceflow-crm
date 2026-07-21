import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Clock, DollarSign, ArrowRight, AlertCircle } from 'lucide-react';
import { useSiteSettings } from '../../hooks/useSiteSettings';

export default function ServicesListing() {
  const navigate = useNavigate();
  const settings = useSiteSettings();
  const primaryColor = settings.primaryColor;
  const services = settings.services;

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const buttonRadius = settings.buttonStyle === 'rounded-full' ? '9999px' : settings.buttonStyle === 'rounded-none' ? '0px' : settings.borderRadius;
  const cardRadius = settings.buttonStyle === 'rounded-none' ? '0px' : settings.borderRadius;

  // Dynamically compute the categories from services
  const categories = ['All', ...Array.from(new Set(services.map((s: any) => s.category || 'General')))];

  const filteredServices = services.filter((service: any) => {
    const serviceName = service.service_name || service.name || '';
    const description = service.shortDescription || service.description || '';
    const matchesSearch = serviceName.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          description.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = selectedCategory === 'All' || (service.category || 'General') === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  return (
    <div 
      className="w-full bg-white text-slate-800 min-h-screen pt-32 pb-24 font-sans text-left"
      style={{ backgroundColor: settings.backgroundColor }}
    >
      <div className="container max-w-7xl mx-auto px-6">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <span className="text-xs font-extrabold uppercase tracking-widest px-3 py-1 bg-slate-100 rounded-full inline-block" style={{ color: primaryColor }}>Services Catalog</span>
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight mt-2 text-slate-900 leading-tight">What We Do Best</h1>
          <p className="text-lg text-slate-500 font-normal leading-relaxed">
            Professional, fully insured property services designed to make your home or business run beautifully and smoothly.
          </p>
        </div>

        {/* Filter Toolbar */}
        <div className="flex flex-col md:flex-row gap-6 justify-between items-center mb-12 bg-slate-50 p-4 rounded-2xl border border-slate-200/60">
          {/* Categories Tab */}
          <div className="flex flex-wrap gap-2 w-full md:w-auto">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 text-xs font-bold rounded-lg transition-all border ${
                  selectedCategory === category 
                    ? 'text-white border-transparent' 
                    : 'text-slate-500 border-slate-200 hover:border-slate-300 hover:text-slate-800'
                }`}
                style={{ 
                  backgroundColor: selectedCategory === category ? primaryColor : 'transparent',
                  borderRadius: '8px'
                }}
              >
                {category}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="relative w-full md:w-80">
            <Search className="w-4.5 h-4.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input 
              type="text" 
              placeholder="Search services..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800 text-xs shadow-2xs"
            />
          </div>
        </div>

        {/* Results Grid */}
        {filteredServices.length === 0 ? (
          <div 
            className="text-center py-20 bg-slate-50 rounded-3xl border border-slate-200 space-y-4 max-w-2xl mx-auto"
            style={{ borderRadius: cardRadius }}
          >
            <AlertCircle className="w-12 h-12 text-slate-300 mx-auto" />
            <div className="space-y-1">
              <h3 className="text-xl font-bold tracking-tight text-slate-900">No services found</h3>
              <p className="text-sm text-slate-500 font-normal">We couldn't find any packages matching "{searchQuery}" under "{selectedCategory}".</p>
            </div>
            <button 
              onClick={() => { setSearchQuery(''); setSelectedCategory('All'); }}
              className="px-5 py-2.5 text-xs font-bold text-white hover:opacity-90 transition-opacity"
              style={{ backgroundColor: primaryColor, borderRadius: buttonRadius }}
            >
              Reset Search Filter
            </button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredServices.map((service: any) => {
              const serviceName = service.service_name || service.name || '';
              const slug = (service.slug || serviceName).toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/(^-|-$)+/g, '');
              const shortDescription = service.shortDescription || service.description || '';
              return (
                <div 
                  key={service.id} 
                  onClick={() => navigate(`/services/${slug}`)}
                  className="bg-slate-50 border border-slate-200/50 hover:border-slate-300 group flex flex-col overflow-hidden transition-all duration-300 text-left hover:shadow-lg cursor-pointer"
                  style={{ borderRadius: cardRadius }}
                >
                  {/* Image Frame */}
                  <div className="aspect-video relative overflow-hidden bg-slate-200">
                    <img 
                      src={service.featuredImage || service.featured_image || "https://images.unsplash.com/photo-1581578731548-c64695cc6952?q=80&w=800&auto=format&fit=crop"} 
                      alt={serviceName} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      referrerPolicy="no-referrer"
                    />
                    
                    {/* Category */}
                    <span className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-md border border-slate-200/30 text-slate-800 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md">
                      {service.category || 'General'}
                    </span>
                  </div>

                  {/* Content */}
                  <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <h3 className="text-2xl font-bold tracking-tight text-slate-900 group-hover:text-blue-600 transition-colors">
                        {serviceName}
                      </h3>
                      <p className="text-sm text-slate-500 font-normal line-clamp-2 leading-relaxed">
                        {shortDescription}
                      </p>
                    </div>

                    {/* Metadata / Specs */}
                    {!(service.pricingType === 'Custom' || (service.pricingType && service.pricingType.toLowerCase().includes('custom'))) && settings.servicesShowPrice && (
                      <div className="grid grid-cols-2 gap-4 py-3 border-t border-b border-slate-200/60 text-xs text-slate-500">
                        <div className="flex items-center space-x-1.5">
                          <Clock className="w-4 h-4 text-slate-400" />
                          <span>Estimated: Quick</span>
                        </div>
                        <div className="flex items-center space-x-1.5">
                          <DollarSign className="w-4 h-4 text-emerald-500" />
                          <span className="font-bold text-slate-800">
                            {!service.price ? 'Custom Quote' : `$${service.price}`}
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Action Footer */}
                    <div className="pt-2">
                      <Link 
                        to={`/services/${slug}`} 
                        className="w-full py-3 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-center text-xs font-bold flex items-center justify-center gap-2 group/btn transition-all text-slate-800"
                        style={{ borderRadius: buttonRadius }}
                      >
                        <span>View Details</span>
                        <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-1 transition-transform" />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

      </div>
    </div>
  );
}
