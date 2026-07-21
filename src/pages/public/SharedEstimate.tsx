import { useEffect, useState } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { useAppStore, toCamel, toSnake } from '../../store/DataContext';
import { Button, Card, CardContent } from '../../components/ui';
import { formatCurrency } from '../../lib/utils';
import { CheckCircle2, XCircle, FileDown, Check, Info, ShieldCheck, Mail, Phone, MapPin, Printer, ArrowLeft } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { useSiteSettings } from '../../hooks/useSiteSettings';
import toast from 'react-hot-toast';
import { isSupabasePlaceholder, supabaseUrl, supabase } from '../../lib/supabase';

export default function SharedEstimate() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { data, approveEstimate, rejectEstimate } = useAppStore();
  const settings = useSiteSettings();
  const [localEstimate, setLocalEstimate] = useState<any>(null);

  useEffect(() => {
    const fetchLiveEstimate = async () => {
      // 1. Initial local/encoded load
      let est = data?.estimates?.find((e) => e.id === id);
      if (!est) {
        const dataQuery = searchParams.get('data');
        if (dataQuery) {
          try {
            const decodedString = decodeURIComponent(escape(atob(dataQuery)));
            est = JSON.parse(decodedString);
          } catch (err) {}
        }
      }
      if (est) {
        setLocalEstimate(est);
      }

      // 2. Direct Supabase Live Status Fetch
      if (!isSupabasePlaceholder && id) {
        try {
          const { data: estData, error: estError } = await supabase
            .from('estimates')
            .select('*')
            .eq('id', id)
            .single();

          if (estError) throw estError;

          if (estData) {
            // Fetch estimate items to be accurate
            const { data: itemsData } = await supabase
              .from('estimate_items')
              .select('*')
              .eq('estimate_id', id);

            const camelEstimate = toCamel(estData);
            if (itemsData && itemsData.length > 0) {
              camelEstimate.items = itemsData.map((item: any) => toCamel(item));
              camelEstimate.services = itemsData.map((item: any) => item.service_name).filter(Boolean);
            }
            setLocalEstimate((prev: any) => ({
              ...prev,
              ...camelEstimate
            }));
          }
        } catch (err) {
          console.log("Database fetch failed or RLS pending, using encoded data:", err);
        }
      }
    };

    fetchLiveEstimate();
  }, [id, data.estimates, searchParams]);

  useEffect(() => {
    if (localEstimate && settings.companyName) {
      document.title = `${settings.companyName} - Estimate ${localEstimate.estimateNumber || ''}`;
    }
  }, [localEstimate, settings.companyName]);

  useEffect(() => {
    if (searchParams.get('print') === 'true' && localEstimate) {
      setTimeout(() => {
        window.print();
      }, 500);
    }
  }, [searchParams, localEstimate]);

  const [isProcessing, setIsProcessing] = useState(false);

  if (!localEstimate) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col items-center justify-center p-6 space-y-6 pt-32 text-left">
        <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 border border-slate-200 shadow-xs">
          <Info className="w-8 h-8" />
        </div>
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">Estimate Not Found</h2>
          <p className="text-slate-500 max-w-sm">
            The service proposal or estimate link you requested is invalid, expired, or may have been modified.
          </p>
        </div>
        <button 
          onClick={() => navigate('/')} 
          className="px-6 py-3 rounded-xl text-xs font-bold bg-slate-900 text-white hover:bg-slate-800 transition-all flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </button>
      </div>
    );
  }

  const handleApprove = async () => {
    setIsProcessing(true);
    try {
      const targetId = localEstimate?.id;
      console.log("SharedEstimate handleApprove called:", {
        urlId: id,
        estimateId: targetId,
        isSupabasePlaceholder
      });

      if (!targetId) throw new Error("Missing estimate ID");

      if (isSupabasePlaceholder && approveEstimate) {
        await approveEstimate(targetId);
        setLocalEstimate({ ...localEstimate, status: "Approved" });
        toast.success("Estimate Approved Successfully");
        return;
      }

      // DIRECT SECURE DATABASE WORKFLOW
      // We directly update the specific estimate in Supabase
      const updatePayload: any = {
        status: "Approved",
        updated_at: new Date().toISOString(),
        approved_at: new Date().toISOString(), // Persistent approval timestamp
        customer_signature: "Accepted Online via Public Proposal" // Persistent customer action
      };

      console.log("Attempting estimate update on database...", { targetId, updatePayload });

      // Try updating with the new columns. If they don't exist yet, we fall back to a basic status update.
      let { data: updateData, error: updateError } = await supabase
        .from('estimates')
        .update(toSnake(updatePayload))
        .eq('id', targetId)
        .select();

      if (updateError || !updateData || updateData.length === 0) {
        console.warn("Update with approved_at/customer_signature failed or returned no rows, trying standard update. Error/Response:", { updateError, updateData });
        
        // Fallback update
        const fallbackPayload = {
          status: "Approved",
          updated_at: new Date().toISOString()
        };
        
        const { data: fallbackData, error: fallbackErr } = await supabase
          .from('estimates')
          .update(toSnake(fallbackPayload))
          .eq('id', targetId)
          .select();
          
        if (fallbackErr) {
          console.error("Fallback update query failed:", fallbackErr);
          throw fallbackErr;
        }
        
        if (!fallbackData || fallbackData.length === 0) {
          console.error("Fallback update returned 0 rows. RLS likely blocked this update or estimate status is not 'Sent'. ID:", targetId);
          throw new Error("Unable to approve this estimate. Please contact support or try refreshing the page.");
        }
        
        updateData = fallbackData;
      }

      console.log("Estimate approved successfully on database:", updateData);

      setLocalEstimate({ 
        ...localEstimate, 
        status: "Approved",
        approvedAt: updatePayload.approved_at,
        customerSignature: updatePayload.customer_signature
      });
      toast.success("Estimate Approved Successfully");
    } catch (e: any) {
      console.error("Error in handleApprove workflow:", e);
      toast.error(e.message || "Failed to approve estimate");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReject = async () => {
    setIsProcessing(true);
    try {
      const targetId = localEstimate?.id;
      console.log("SharedEstimate handleReject called:", {
        urlId: id,
        estimateId: targetId,
        isSupabasePlaceholder
      });

      if (!targetId) throw new Error("Missing estimate ID");

      if (isSupabasePlaceholder && rejectEstimate) {
        await rejectEstimate(targetId);
        setLocalEstimate({ ...localEstimate, status: "Rejected" });
        toast.success("Estimate Proposal Declined");
        return;
      }

      // DIRECT SECURE DATABASE WORKFLOW
      const updatePayload = {
        status: "Rejected",
        updated_at: new Date().toISOString()
      };

      console.log("Attempting estimate rejection on database...", { targetId, updatePayload });

      const { data: updateData, error: updateError } = await supabase
        .from('estimates')
        .update(toSnake(updatePayload))
        .eq('id', targetId)
        .select();

      if (updateError) {
        console.error("Rejection update query failed:", updateError);
        throw updateError;
      }

      if (!updateData || updateData.length === 0) {
        console.error("Rejection update returned 0 rows. RLS likely blocked this update or estimate status is not 'Sent'. ID:", targetId);
        throw new Error("Unable to decline this estimate. Please contact support or try refreshing the page.");
      }

      console.log("Estimate rejected successfully on database:", updateData);

      setLocalEstimate({ ...localEstimate, status: "Rejected" });
      toast.success("Estimate Proposal Declined");
    } catch (e: any) {
      console.error("Error in handleReject workflow:", e);
      toast.error(e.message || "Failed to decline estimate");
    } finally {
      setIsProcessing(false);
    }
  };

  const estimate = localEstimate;
  const calculatedSubtotal = (() => {
    const sub = Number(estimate?.subtotal ?? estimate?.price);
    if (!isNaN(sub) && sub > 0) {
      return sub;
    }
    if (estimate?.items && Array.isArray(estimate.items)) {
      return estimate.items.reduce((sum: number, item: any) => {
        const qty = Number(item.quantity ?? 0);
        const uPrice = Number(item.unitPrice ?? item.unit_price ?? 0);
        const itemTotal = Number(item.total ?? item.lineTotal ?? item.line_total ?? (qty * uPrice));
        return sum + (isNaN(itemTotal) ? 0 : itemTotal);
      }, 0);
    }
    return 0;
  })();

  const calculatedTax = Number(estimate?.tax ?? 0);
  const calculatedTotal = calculatedSubtotal + (isNaN(calculatedTax) ? 0 : calculatedTax);

  const cardRadius = settings.buttonStyle === 'rounded-none' ? '0px' : settings.borderRadius;
  const primaryColor = settings.primaryColor;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 pb-24 pt-16 font-sans text-left">
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808008_1px,transparent_1px),linear-gradient(to_bottom,#80808008_1px,transparent_1px)] bg-[size:24px_24px] -z-10 pointer-events-none"></div>

      <div className="max-w-4xl mx-auto p-6 sm:p-8">
        
        {/* Actions Header Bar */}
        <div className="flex flex-col sm:flex-row justify-between items-center mb-10 bg-white p-6 border border-slate-200/60 shadow-xs dont-print gap-4 rounded-2xl" style={{ borderRadius: cardRadius }}>
          <div className="space-y-1 text-center sm:text-left">
             <p className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">Proposal Status</p>
             <div className="flex items-center justify-center sm:justify-start">
                {estimate.status === 'Approved' ? (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-3xs">
                    <Check className="w-3.5 h-3.5 mr-1" /> Proposal Approved
                  </span>
                ) : estimate.status === 'Rejected' ? (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200 shadow-3xs">
                    <XCircle className="w-3.5 h-3.5 mr-1" /> Proposal Declined
                  </span>
                ) : (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200 shadow-3xs">
                    Awaiting Review
                  </span>
                )}
             </div>
          </div>
          <div className="flex space-x-3 w-full sm:w-auto justify-center">
             <Button 
               variant="outline" 
               className="w-full sm:w-auto border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold" 
               onClick={() => window.print()}
             >
               <Printer className="w-4 h-4 mr-2 text-slate-400" /> Print / Download PDF
             </Button>
          </div>
        </div>

        {/* Core Invoice Card */}
        <Card className="bg-white border border-slate-200/80 p-8 sm:p-12 shadow-xl relative overflow-hidden" style={{ borderRadius: cardRadius }}>
          {/* Subtle Accent Stripe */}
          <div className="absolute top-0 inset-x-0 h-1.5" style={{ backgroundColor: primaryColor }}></div>

          {/* Branding & Info */}
          <div className="flex flex-col sm:flex-row justify-between items-start gap-8 pb-10 border-b border-slate-100">
              <div className="space-y-4">
                  <div className="flex items-center space-x-2.5">
                      {settings.companyLogo ? (
                          <img src={settings.companyLogo} alt="Logo" className="h-8 object-contain" />
                      ) : (
                          <div className="p-2 rounded-xl flex items-center justify-center" style={{ backgroundColor: primaryColor }}>
                             <ShieldCheck className="h-5 w-5 text-white" />
                          </div>
                      )}
                      <span className="text-2xl font-black text-slate-900 tracking-tight">
                          {settings.companyName}
                      </span>
                  </div>
                  <div className="text-slate-500 text-xs space-y-1 font-normal">
                     <p className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-slate-400" /> {settings.contactAddress}</p>
                     <p className="flex items-center gap-1.5"><Mail className="w-3.5 h-3.5 text-slate-400" /> {settings.contactEmail}</p>
                     <p className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5 text-slate-400" /> {settings.contactPhone}</p>
                  </div>
              </div>

              <div className="text-left sm:text-right space-y-1">
                  <h1 className="text-3xl font-black text-slate-900 tracking-tight uppercase">Estimate Proposal</h1>
                  <p className="text-base text-slate-400 font-bold">{estimate.estimateNumber}</p>
                  
                  <div className="pt-4 space-y-1 text-xs">
                     <p><span className="text-slate-400 w-24 inline-block sm:text-right mr-2">Issued:</span> <span className="font-bold text-slate-700">{estimate.createdAt ? format(parseISO(estimate.createdAt), 'MMM d, yyyy') : 'N/A'}</span></p>
                     <p><span className="text-slate-400 w-24 inline-block sm:text-right mr-2">Valid Until:</span> <span className="font-bold text-slate-700">{estimate.expirationDate ? format(parseISO(estimate.expirationDate), 'MMM d, yyyy') : 'N/A'}</span></p>
                  </div>
              </div>
          </div>

          {/* Customer Details */}
          <div className="py-8 border-b border-slate-100">
             <h3 className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-3">Prepared For:</h3>
             <div className="text-slate-700 text-xs space-y-1 font-normal">
                 <p className="font-extrabold text-slate-900 text-base">{estimate.customerName || 'Premium Client'}</p>
                 {estimate.customerAddress && <p>{estimate.customerAddress}</p>}
                 {estimate.customerPhone && <p>{estimate.customerPhone}</p>}
                 {estimate.customerEmail && <p>{estimate.customerEmail}</p>}
             </div>
          </div>

          {/* Line Items Table */}
          <div className="py-8 overflow-x-auto">
              <table className="w-full text-left text-xs whitespace-nowrap min-w-[500px]">
                  <thead>
                    <tr className="border-b border-slate-100 text-slate-400 uppercase font-extrabold tracking-wider text-[10px]">
                        <th className="pb-3.5 font-extrabold">Service Details</th>
                        <th className="pb-3.5 text-right font-extrabold">Qty</th>
                        <th className="pb-3.5 text-right font-extrabold">Unit Price</th>
                        <th className="pb-3.5 text-right font-extrabold">Line Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100/60">
                  {estimate.items && estimate.items.length > 0 ? (
                      estimate.items.map((item: any) => (
                      <tr key={item.id} className="hover:bg-slate-50/50">
                          <td className="py-4 text-slate-900 font-bold whitespace-normal min-w-[200px]">{item.name || item.serviceName || 'Service Item'}</td>
                          <td className="py-4 text-right text-slate-500 font-medium">{item.quantity}</td>
                          <td className="py-4 text-right text-slate-500 font-medium">{formatCurrency(item.unitPrice ?? item.unit_price)}</td>
                          <td className="py-4 text-right font-bold text-slate-900">{formatCurrency(item.total ?? item.lineTotal ?? item.line_total ?? (Number(item.quantity || 0) * Number(item.unitPrice || item.unit_price || 0)))}</td>
                      </tr>
                      ))
                  ) : (
                      <tr>
                        <td colSpan={4} className="py-6 text-center text-slate-500 font-normal">
                             Legacy Proposal: {estimate.services?.join(', ') || 'General Consultation'}
                        </td>
                      </tr>
                  )}
                  </tbody>
              </table>
          </div>

          {/* Totals Section */}
          <div className="flex justify-end pt-4 pb-10 border-b border-slate-100">
              <div className="w-full sm:w-80 space-y-2.5 bg-slate-50/60 p-6 rounded-2xl border border-slate-100 text-xs">
                  <div className="flex justify-between text-slate-500">
                      <span>Subtotal</span>
                      <span className="text-slate-900 font-bold">{formatCurrency(calculatedSubtotal)}</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                      <span>Estimated Tax (0%)</span>
                      <span className="text-slate-900 font-bold">{formatCurrency(calculatedTax)}</span>
                  </div>
                  <div className="flex justify-between text-base font-black border-t border-slate-200/60 pt-3.5 mt-2">
                      <span className="text-slate-900">Total Investment</span>
                      <span style={{ color: settings.primaryColor }}>{formatCurrency(calculatedTotal)}</span>
                  </div>
              </div>
          </div>

          {/* Notes Section */}
          {estimate.notes && (
              <div className="py-8 border-b border-slate-100 text-xs leading-relaxed text-slate-600">
                  <h4 className="font-extrabold text-slate-900 mb-2">Terms & Scope of Work:</h4>
                  <p className="whitespace-pre-wrap font-normal bg-slate-50 p-4 rounded-xl border border-slate-100">{estimate.notes}</p>
              </div>
          )}

          {/* Approval Actions */}
          {(estimate.status === 'Draft' || estimate.status === 'Sent' || estimate.status === 'Awaiting Review' || estimate.status === 'Pending') && (
              <div className="flex flex-col sm:flex-row justify-center gap-4 pt-10">
                  <button 
                    onClick={handleReject}
                    disabled={isProcessing}
                    className="px-6 py-3.5 rounded-xl border border-rose-200 text-rose-600 font-bold text-xs hover:bg-rose-50/50 transition-colors flex items-center justify-center disabled:opacity-50"
                  >
                      {isProcessing ? (
                        <div className="w-4 h-4 border-2 border-rose-600 border-t-transparent rounded-full animate-spin mr-1.5 shrink-0" />
                      ) : (
                        <XCircle className="w-4 h-4 mr-1.5 shrink-0" />
                      )}
                      {isProcessing ? "Processing..." : "Decline Estimate"}
                  </button>
                  <button 
                    onClick={handleApprove}
                    disabled={isProcessing}
                    className="px-8 py-3.5 rounded-xl text-white font-bold text-xs shadow-md transition-all hover:scale-[1.01] hover:shadow-lg flex items-center justify-center disabled:opacity-50"
                    style={{ backgroundColor: settings.primaryColor }}
                  >
                      {isProcessing ? (
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-1.5 shrink-0" />
                      ) : (
                        <CheckCircle2 className="w-4 h-4 mr-1.5 text-white/95 shrink-0" />
                      )}
                      {isProcessing ? "Processing Approval..." : "Accept Proposal"}
                  </button>
              </div>
          )}

          {estimate.status === 'Approved' && (
              <div className="pt-10 text-center">
                  <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4 border border-emerald-150">
                      <Check className="w-6 h-6" style={{ color: settings.accentColor }} />
                  </div>
                  <h3 className="text-xl font-black text-emerald-900 mb-1">Proposal Accepted!</h3>
                  <p className="text-xs text-slate-500 font-normal">Thank you for accepting our proposal. Our dispatcher will contact you shortly to coordinate execution slots.</p>
              </div>
          )}

          {estimate.status === 'Rejected' && (
              <div className="pt-10 text-center">
                  <div className="w-12 h-12 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center mx-auto mb-4 border border-rose-150">
                      <XCircle className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-black text-rose-900 mb-1">Proposal Declined</h3>
                  <p className="text-xs text-slate-500 font-normal">You have declined this proposal estimate. Let us know if you need any adjustments or revised terms.</p>
              </div>
          )}

        </Card>
      </div>
    </div>
  );
}
