import React, { useState } from 'react';
import { Star, Quote, Sparkles } from 'lucide-react';
import { useSiteSettings } from '../../hooks/useSiteSettings';
import { toast } from 'react-hot-toast';

export default function Reviews() {
  const settings = useSiteSettings();
  const primaryColor = settings.primaryColor;

  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState('');
  const [newText, setNewText] = useState('');
  const [newRating, setNewRating] = useState(5);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const buttonRadius = settings.buttonStyle === 'rounded-full' ? '9999px' : settings.buttonStyle === 'rounded-none' ? '0px' : settings.borderRadius;
  const cardRadius = settings.buttonStyle === 'rounded-none' ? '0px' : settings.borderRadius;

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newText.trim()) {
      toast.error('Please enter your Name and Review text.');
      return;
    }

    setIsSubmitting(true);
    try {
      const newTestimonial = {
        name: newName,
        role: newRole || 'Verified Client',
        text: newText,
        rating: newRating,
        imageUrl: `https://images.unsplash.com/photo-${['1534528741775-53994a69daeb', '1507003211169-0a1dd7228f2d', '1500648767791-00dcc994a43e', '1494790108377-be9c29b29330'][Math.floor(Math.random() * 4)]}?q=80&w=150&auto=format&fit=crop`
      };

      if (settings.addRecord) {
        await settings.addRecord('testimonials', newTestimonial as any);
        toast.success('Thank you! Your review has been submitted successfully to our moderation queue.');
        setNewName('');
        setNewRole('');
        setNewText('');
        setNewRating(5);
      } else {
        throw new Error('CRM Database context is not initialized.');
      }
    } catch (err: any) {
      console.error('Error submitting review:', err);
      toast.error('Failed to submit review. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div 
      className="w-full bg-white text-slate-800 min-h-screen pt-32 pb-24 font-sans text-left"
      style={{ backgroundColor: settings.backgroundColor }}
    >
      <div className="container max-w-7xl mx-auto px-6">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-20 space-y-4">
          <span className="text-xs font-extrabold uppercase tracking-widest px-3 py-1 bg-slate-100 rounded-full inline-block" style={{ color: primaryColor }}>Reviews</span>
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight mt-2 text-slate-900 leading-tight">Client Testimonials</h1>
          <p className="text-lg text-slate-500 font-normal leading-relaxed">
            See how we transform spaces and earn the trust of residential and commercial property owners alike.
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-16">
          {/* Left Column: Testimonial Cards list */}
          <div className="lg:col-span-7 space-y-8">
            <div className="flex justify-between items-center pb-4 border-b border-slate-200">
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">Real Customer Feedback</h2>
              <span className="text-sm font-semibold text-slate-400">{settings.testimonials.length} Total Reviews</span>
            </div>

            {settings.testimonials.length === 0 ? (
              <div 
                className="text-center py-16 bg-slate-50 border border-slate-200 space-y-3"
                style={{ borderRadius: cardRadius }}
              >
                <Quote className="w-10 h-10 text-slate-300 mx-auto" />
                <p className="text-slate-500 font-normal">No client testimonials saved yet. Be the first to leave one!</p>
              </div>
            ) : (
              <div className="space-y-6">
                {settings.testimonials.map((t: any, idx: number) => (
                  <div 
                    key={idx} 
                    className="p-8 bg-slate-50 border border-slate-200/60 relative overflow-hidden transition-all duration-300 hover:border-slate-300"
                    style={{ borderRadius: cardRadius }}
                  >
                    <Quote className="w-12 h-12 text-slate-200/50 absolute top-6 right-6" />
                    
                    <div className="flex items-center space-x-1 mb-4 text-amber-400">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className={`w-4 h-4 ${i < (t.rating || 5) ? 'fill-current text-amber-400' : 'text-slate-300'}`} />
                      ))}
                    </div>

                    <p className="text-slate-600 leading-relaxed font-normal text-base mb-6 italic text-left">
                      "{t.text}"
                    </p>

                    <div className="flex items-center space-x-4">
                      <img 
                        src={t.imageUrl || `https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150&auto=format&fit=crop`} 
                        alt={t.name}
                        className="w-12 h-12 rounded-full object-cover border border-slate-200"
                        referrerPolicy="no-referrer"
                      />
                      <div className="text-left">
                        <h4 className="font-bold text-slate-900 text-sm">{t.name}</h4>
                        <p className="text-xs text-slate-400">{t.role || 'Property Owner'}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Submit Feedback Card */}
          <div className="lg:col-span-5">
            <div 
              className="bg-slate-50 border border-slate-200/50 p-8 sm:p-10 sticky top-28 overflow-hidden"
              style={{ borderRadius: cardRadius }}
            >
              <div className="mb-6 space-y-2 text-left">
                <h3 className="text-2xl font-bold tracking-tight text-slate-900">Write a Review</h3>
                <p className="text-xs text-slate-400 font-normal">Share your specialty service experience with our local community.</p>
              </div>

              <form onSubmit={handleSubmitReview} className="space-y-5 relative z-10 text-left">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Rating</label>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((starVal) => (
                      <button
                        type="button"
                        key={starVal}
                        onClick={() => setNewRating(starVal)}
                        className="p-1 focus:outline-none"
                      >
                        <Star className={`w-7 h-7 transition-colors ${starVal <= newRating ? 'text-amber-400 fill-amber-400' : 'text-slate-300'}`} />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Your Name *</label>
                  <input 
                    type="text" 
                    required
                    placeholder="Jane Doe"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 text-sm shadow-2xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Job Title / City (Optional)</label>
                  <input 
                    type="text" 
                    placeholder="Residential Client / San Francisco"
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 text-sm shadow-2xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Review Message *</label>
                  <textarea 
                    required
                    placeholder="Describe your service experience, attention to detail..." 
                    rows={4}
                    value={newText}
                    onChange={(e) => setNewText(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 text-sm shadow-2xs"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3.5 text-white font-bold text-sm transition-all flex items-center justify-center space-x-2 disabled:opacity-50 shadow-md"
                  style={{ backgroundColor: primaryColor, borderRadius: buttonRadius }}
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{isSubmitting ? 'Posting Review...' : 'Submit Review'}</span>
                </button>
              </form>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
