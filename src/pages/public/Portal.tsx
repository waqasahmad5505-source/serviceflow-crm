import React, { useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppStore } from '../../store/DataContext';
import { Button, Dialog } from '../../components/ui';
import { Printer, Download, CreditCard, ShieldCheck, ArrowLeft, Calendar, FileText, Info } from 'lucide-react';
import { InvoiceDocument } from '../../components/InvoiceDocument';
import { formatCurrency } from '../../lib/utils';
import { useSiteSettings } from '../../hooks/useSiteSettings';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import toast from 'react-hot-toast';

export default function Portal() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data, updateRecord } = useAppStore();
  const settings = useSiteSettings();
  const [payModal, setPayModal] = React.useState(false);
  const printRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
     if (id && data?.invoices) {
        const invoice = data.invoices.find(i => i.id === id);
        if (invoice && invoice.status === 'Sent' && updateRecord) {
           updateRecord('invoices', id, { status: 'Viewed' });
        }
     }
  }, [id, data.invoices, updateRecord]);

  const invoice = data?.invoices?.find(i => i.id === id);
  
  if (!invoice) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col items-center justify-center p-6 space-y-6 pt-32 text-left">
        <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 border border-slate-200 shadow-xs">
          <Info className="w-8 h-8" />
        </div>
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">Invoice Not Found</h2>
          <p className="text-slate-500 max-w-sm">
            The customer invoice link you requested is invalid or may have been archived.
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

  const customer = data?.customers?.find(c => c.id === invoice.customerId);
  const job = data?.jobs?.find(j => j.id === invoice.jobId);
  const cardRadius = settings.buttonStyle === 'rounded-none' ? '0px' : settings.borderRadius;

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = async () => {
    if (!printRef.current) return;
    try {
      toast.loading('Generating high-resolution PDF...', { id: 'pdf-toast' });
      const canvas = await html2canvas(printRef.current, { scale: 2 });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`${invoice.invoiceNumber}.pdf`);
      toast.success('Invoice PDF downloaded successfully!', { id: 'pdf-toast' });
    } catch (error) {
      toast.error('Failed to compile PDF preview', { id: 'pdf-toast' });
    }
  };

  const handlePay = () => {
     if (updateRecord) {
       updateRecord('invoices', invoice.id, { status: 'Paid', paymentMethod: 'Card' });
       toast.success('Simulated payment processed! Invoice marked as paid.');
       setPayModal(false);
     }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-24 relative font-sans text-left">
       <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808008_1px,transparent_1px),linear-gradient(to_bottom,#80808008_1px,transparent_1px)] bg-[size:24px_24px] -z-10 pointer-events-none"></div>

       <div className="max-w-4xl mx-auto px-6">
          
          {/* Top Coordination Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between mb-8 pb-6 border-b border-slate-200/60 dont-print gap-6">
             <div className="space-y-1 text-center sm:text-left">
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 flex items-center gap-1.5 justify-center sm:justify-start">
                   <FileText className="w-3.5 h-3.5" />
                   Customer Invoice Panel
                </span>
                <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Invoice {invoice.invoiceNumber}</h1>
                <p className="text-xs text-slate-400">Secure client terminal for online signature & instant dispatch payments.</p>
             </div>
             
             <div className="flex flex-wrap gap-3 mt-4 sm:mt-0 justify-center">
                 <Button 
                   variant="outline" 
                   className="bg-white text-slate-700 border-slate-200 hover:bg-slate-50 shadow-2xs text-xs font-bold py-2.5 px-4" 
                   onClick={handlePrint}
                 >
                     <Printer className="h-4 w-4 mr-2 text-slate-400" />
                     Print
                 </Button>
                 <Button 
                   variant="outline" 
                   className="bg-white text-slate-700 border-slate-200 hover:bg-slate-50 shadow-2xs text-xs font-bold py-2.5 px-4" 
                   onClick={handleDownloadPDF}
                 >
                     <Download className="h-4 w-4 mr-2 text-slate-400" />
                     Download PDF
                 </Button>
                 {invoice.status !== 'Paid' && (
                    <Button 
                      className="text-white font-bold py-2.5 px-5 shadow-xs text-xs transition-opacity hover:opacity-90" 
                      style={{ backgroundColor: settings.primaryColor }}
                      onClick={() => setPayModal(true)}
                    >
                        <CreditCard className="h-4 w-4 mr-2" />
                        Pay Invoice
                    </Button>
                 )}
                 {invoice.status === 'Paid' && (
                    <div className="flex items-center px-4 py-2 bg-emerald-50 text-emerald-700 rounded-xl font-bold border border-emerald-200 text-xs shadow-2xs">
                       <ShieldCheck className="h-4 w-4 mr-1.5" style={{ color: settings.accentColor }} />
                       Paid in Full
                    </div>
                 )}
             </div>
          </div>

          {/* Printed/Rendered Invoice Document */}
          <div className="shadow-xl rounded-2xl overflow-hidden print:shadow-none bg-white border border-slate-200/60" ref={printRef} style={{ borderRadius: cardRadius }}>
             <style type="text/css" media="print">
                {`
                   @page { size: auto; margin: 15mm; }
                   body { background: white; color: black; }
                   .dont-print { display: none !important; }
                   #root { background: white; padding: 0; }
                   .min-h-screen { min-height: auto; padding: 0; }
                `}
             </style>
             <InvoiceDocument invoice={invoice as any} customer={customer} job={job} />
          </div>
       </div>

       {/* Pay Dialog Overlay */}
       <Dialog isOpen={payModal} onClose={() => setPayModal(false)} title="Secure SSL Checkout">
          <div className="space-y-6 text-left font-sans">
             
             {/* Due Widget */}
             <div className="p-6 rounded-2xl text-center border" style={{ backgroundColor: `${settings.primaryColor}08`, borderColor: `${settings.primaryColor}15` }}>
                <p className="text-[10px] font-extrabold uppercase tracking-wider mb-1" style={{ color: settings.primaryColor }}>Amount Due</p>
                <p className="text-4xl font-extrabold tracking-tight text-slate-900">{formatCurrency(invoice.total || invoice.amount || 0)}</p>
             </div>
             
             <div className="space-y-4">
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
                   <div className="flex justify-between items-center mb-4 pb-3 border-b border-slate-100">
                      <span className="text-xs font-bold text-slate-800">Credit or Debit Card</span>
                      <ShieldCheck className="w-5 h-5" style={{ color: settings.accentColor }} />
                   </div>
                   <div className="space-y-4 text-xs">
                      <div className="space-y-1">
                         <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider block">Card Number</label>
                         <input type="text" placeholder="•••• •••• •••• ••••" className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-slate-800 bg-slate-50 focus:outline-none" disabled />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                         <div className="space-y-1">
                            <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider block">Expiration</label>
                            <input type="text" placeholder="MM/YY" className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-slate-800 bg-slate-50 focus:outline-none" disabled />
                         </div>
                         <div className="space-y-1">
                            <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider block">Security Code (CVC)</label>
                            <input type="text" placeholder="•••" className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-slate-800 bg-slate-50 focus:outline-none" disabled />
                         </div>
                      </div>
                   </div>
                   <div className="text-[10px] text-slate-400 text-center mt-5 leading-relaxed">
                      Secure checkout encrypted with 256-bit SSL. This is a secure portal connection provided on behalf of {settings.companyName}.
                   </div>
                </div>
             </div>

             <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <Button 
                  variant="outline" 
                  className="text-slate-500 border-slate-200 hover:bg-slate-50 text-xs py-2 px-4" 
                  onClick={() => setPayModal(false)}
                >
                   Cancel
                </Button>
                <Button 
                  className="text-white font-bold text-xs py-2 px-5 shadow-xs transition-opacity hover:opacity-90 flex items-center gap-1.5"
                  style={{ backgroundColor: settings.primaryColor }}
                  onClick={handlePay}
                >
                   <CreditCard className="w-4 h-4" />
                   Process Payment
                </Button>
             </div>
          </div>
       </Dialog>
    </div>
  );
}
