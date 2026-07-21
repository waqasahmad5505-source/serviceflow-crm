import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAppStore } from '../../store/DataContext';
import { Card, CardContent, Button, Input, Badge, Label, Textarea } from '../../components/ui';
import { format, parseISO } from 'date-fns';
import { Search, Plus, Trash, ArrowLeft, CheckCircle2, Edit2, Sparkles } from 'lucide-react';
import { formatCurrency } from '../../lib/utils';
import { EstimateItem, EstimateStatus } from '../../types';
import toast from 'react-hot-toast';

export default function Estimates() {
  const { data, addRecord, refreshData } = useAppStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchTerm, setSearchTerm] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    if (refreshData) {
      refreshData().catch(err => console.error("Error refreshing estimates:", err));
    }
  }, []);

  // Builder State
  const [leadId, setLeadId] = useState<string | undefined>(undefined);
  const [customerName, setCustomerName] = useState('');
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [customerCity, setCustomerCity] = useState('');
  const [customerZip, setCustomerZip] = useState('');
  
  const [items, setItems] = useState<EstimateItem[]>([
    { id: '1', name: '', quantity: 1, unitPrice: 0, total: 0 }
  ]);
  const [taxRate, setTaxRate] = useState(0);
  const [discount, setDiscount] = useState(0);
  const [internalNotes, setInternalNotes] = useState('');
  const [expirationDate, setExpirationDate] = useState(() => new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0]);

  // View Mode for lead data
  const [isEditingCustomer, setIsEditingCustomer] = useState(true);

  const [aiMetadata, setAiMetadata] = useState<any>(null);

  useEffect(() => {
    if (location.state?.creatingFromLead && location.state?.lead) {
      const lead = location.state.lead;
      setIsCreating(true);
      setLeadId(lead.id);
      setCustomerName(lead.name || '');
      setCustomerPhone(lead.phone || '');
      setCustomerEmail(lead.email || '');
      setCustomerAddress(lead.address || '');
      setCustomerCity(lead.city || '');
      setCustomerZip(lead.zipCode || '');
      
      // Setup default items if lead has service type
      if (lead.serviceType) {
        setItems([{ id: '1', name: lead.serviceType, quantity: 1, unitPrice: 0, total: 0 }]);
      }
      if (lead.notes) {
        setInternalNotes(`Lead Notes: ${lead.notes}`);
      }
      setIsEditingCustomer(false); // Read-only by default
      
      setAiMetadata(null); // Reset AI Metadata
      
      // Clear location state
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  const subtotal = items.reduce((acc, item) => acc + item.total, 0);
  const calculatedDiscount = discount || 0;
  const afterDiscount = Math.max(0, subtotal - calculatedDiscount);
  const tax = afterDiscount * (taxRate / 100);
  const grandTotal = afterDiscount + tax;

  const filteredEstimates = data.estimates.filter(est => 
    (est.estimateNumber && est.estimateNumber.toLowerCase().includes(searchTerm.toLowerCase())) || 
    (est.customerName || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'Draft': return 'default';
      case 'Sent': return 'info';
      case 'Approved': return 'success';
      case 'Rejected': return 'danger';
      case 'Expired': return 'warning';
      default: return 'default';
    }
  };

  const handleAddItem = () => {
    setItems([...items, { id: Date.now().toString(), name: '', description: '', quantity: 1, unit: 'hrs', unitPrice: 0, total: 0 }]);
  };

  const handleUpdateItem = (id: string, field: keyof EstimateItem, value: string | number) => {
    setItems(items.map(item => {
      if (item.id === id) {
        const updatedItem = { ...item, [field]: value };
        if (field === 'quantity' || field === 'unitPrice') {
           updatedItem.total = Number(updatedItem.quantity) * Number(updatedItem.unitPrice);
        }
        return updatedItem;
      }
      return item;
    }));
  };

  const handleRemoveItem = (id: string) => {
    setItems(items.filter(item => item.id !== id));
  };

  const handleSave = async (status: EstimateStatus) => {
    const toastId = toast.loading("Saving estimate...");
    try {
      const nextNum = Math.max(1001, data.estimates.length ? parseInt(data.estimates[0].estimateNumber.replace(data.settings.estimatePrefix, '')) + 1 : 1001) || 1001;
      const insertedRecord = await addRecord('estimates', {
         estimateNumber: `${data.settings.estimatePrefix}${nextNum}`,
         leadId,
         customerId: selectedCustomerId || undefined,
         customerName,
         customerPhone,
         customerEmail,
         customerAddress: `${customerAddress}, ${customerCity} ${customerZip}`.trim().replace(/^,\s*/, ''),
         services: items.map(i => i.name).filter(Boolean),
         items: items,
         price: grandTotal,
         discount: calculatedDiscount,
         taxRate: taxRate,
         taxAmount: tax,
         total: subtotal,
         grandTotal: grandTotal,
         status: status,
         expirationDate,
         notes: internalNotes,
         aiMetadata,
         createdAt: new Date().toISOString(),
         updatedAt: new Date().toISOString()
      });

      if (!insertedRecord || !insertedRecord.id) {
        throw new Error("Failed to save estimate in the database.");
      }

      if (leadId) {
        // Update Lead Status to Quoted
        const lead = data.leads.find(l=>l.id === leadId);
        if (lead) {
          lead.status = 'Quoted';
          lead.updatedAt = new Date().toISOString();
        }
      }

      toast.success("Estimate saved successfully", { id: toastId });
      setIsCreating(false);
      navigate(`/admin/estimates/${insertedRecord.id}`);
    } catch (error: any) {
      toast.error(error.message || "Failed to save estimate", { id: toastId });
    }
  };

  if (isCreating) {
    return (
      <div className="space-y-6 max-w-7xl mx-auto">
        {/* HEADER AREA */}
        <div className="flex items-center space-x-4">
          <Button variant="ghost" size="icon" onClick={() => setIsCreating(false)} className="rounded-xl">
             <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 dark:text-white tracking-tight">Create Estimate</h1>
            <p className="text-neutral-500 dark:text-neutral-400 text-sm mt-1">Build a professional, itemized service proposal</p>
          </div>
        </div>

        <Card className="shadow-lg border border-neutral-200 dark:border-neutral-800 rounded-2xl">
          <CardContent className="p-6 space-y-6">
            <div className="flex justify-between items-center border-b border-neutral-100 dark:border-neutral-800 pb-3">
              <h3 className="text-lg font-bold text-neutral-900 dark:text-white">Customer Profile</h3>
              <Button variant="outline" size="sm" onClick={() => setIsEditingCustomer(!isEditingCustomer)} className="rounded-xl text-xs">
                <Edit2 className="w-3.5 h-3.5 mr-1" /> {isEditingCustomer ? 'Lock Fields' : 'Unlock Fields'}
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <Label>Select Existing Customer</Label>
                <select 
                  className="flex h-10 w-full rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 px-3 py-2 text-sm text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 mt-1 transition-all disabled:opacity-60"
                  onChange={e => {
                    const cust = data.customers.find(c => c.id === e.target.value);
                    if (cust) {
                      setSelectedCustomerId(cust.id);
                      setCustomerName(cust.name || '');
                      setCustomerPhone(cust.phone || '');
                      setCustomerEmail(cust.email || '');
                      setCustomerAddress(cust.address || '');
                    }
                  }}
                  disabled={!isEditingCustomer}
                >
                  <option value="">-- Select Existing Customer --</option>
                  {data.customers.map(c => (
                    <option key={c.id} value={c.id}>{c.name} - {c.phone}</option>
                  ))}
                </select>
              </div>
              <div>
                <Label>Full Name</Label>
                <Input value={customerName || ''} onChange={e => setCustomerName(e.target.value)} disabled={!isEditingCustomer} className={`mt-1 ${!isEditingCustomer ? "opacity-60" : ""}`} />
              </div>
              <div>
                <Label>Phone Number</Label>
                <Input value={customerPhone || ''} onChange={e => setCustomerPhone(e.target.value)} disabled={!isEditingCustomer} className={`mt-1 ${!isEditingCustomer ? "opacity-60" : ""}`} />
              </div>
              <div className="md:col-span-2">
                <Label>Email Address</Label>
                <Input type="email" value={customerEmail || ''} onChange={e => setCustomerEmail(e.target.value)} disabled={!isEditingCustomer} className={`mt-1 ${!isEditingCustomer ? "opacity-60" : ""}`} />
              </div>
              <div>
                <Label>Service Address</Label>
                <Input value={customerAddress || ''} onChange={e => setCustomerAddress(e.target.value)} disabled={!isEditingCustomer} className={`mt-1 ${!isEditingCustomer ? "opacity-60" : ""}`} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>City</Label>
                  <Input value={customerCity || ''} onChange={e => setCustomerCity(e.target.value)} disabled={!isEditingCustomer} className={`mt-1 ${!isEditingCustomer ? "opacity-60" : ""}`} />
                </div>
                <div>
                  <Label>ZIP Code</Label>
                  <Input value={customerZip || ''} onChange={e => setCustomerZip(e.target.value)} disabled={!isEditingCustomer} className={`mt-1 ${!isEditingCustomer ? "opacity-60" : ""}`} />
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-neutral-100 dark:border-neutral-800">
               <div className="flex justify-between items-center pb-3">
                   <h3 className="text-lg font-bold text-neutral-900 dark:text-white">Estimate Validity</h3>
               </div>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                     <Label>Expiration Date</Label>
                     <Input type="date" value={expirationDate} onChange={e => setExpirationDate(e.target.value)} className="mt-1" />
                  </div>
               </div>
            </div>

            <div className="pt-4 border-t border-neutral-100 dark:border-neutral-800">
               <div className="flex justify-between items-center pb-3">
                   <h3 className="text-lg font-bold text-neutral-900 dark:text-white">Line Items</h3>
               </div>
               <div className="space-y-4">
                  {items.map((item) => (
                     <div key={item.id} className="space-y-3 bg-neutral-50 dark:bg-neutral-900/40 p-4 rounded-xl border border-neutral-200 dark:border-neutral-800">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                           <div className="w-full">
                              <Label>Service / Item Name</Label>
                              <Input value={item.name || ''} onChange={e => handleUpdateItem(item.id, 'name', e.target.value)} placeholder="e.g. Standard Service" className="mt-1" />
                           </div>
                           <div className="w-full">
                              <Label>Description</Label>
                              <Input value={item.description || ''} onChange={e => handleUpdateItem(item.id, 'description', e.target.value)} placeholder="e.g. Detailed description of work" className="mt-1" />
                           </div>
                        </div>
                        <div className="flex flex-col sm:flex-row items-end gap-4">
                           <div className="w-full sm:w-28">
                              <Label>Qty</Label>
                              <Input type="number" min="1" value={item.quantity || ''} onChange={e => handleUpdateItem(item.id, 'quantity', e.target.value === '' ? '' : parseFloat(e.target.value))} className="mt-1 text-center" />
                           </div>
                           <div className="w-full sm:w-28">
                              <Label>Unit</Label>
                              <Input value={item.unit || ''} onChange={e => handleUpdateItem(item.id, 'unit', e.target.value)} placeholder="e.g. hrs, flat, sqft" className="mt-1" />
                           </div>
                           <div className="w-full sm:flex-1">
                              <Label>Unit Price</Label>
                              <Input type="number" min="0" value={item.unitPrice || ''} onChange={e => handleUpdateItem(item.id, 'unitPrice', e.target.value === '' ? '' : parseFloat(e.target.value))} className="mt-1" />
                           </div>
                           <div className="w-full sm:w-36">
                              <Label>Total</Label>
                              <Input value={formatCurrency(item.total || 0)} readOnly className="mt-1 bg-neutral-100 dark:bg-neutral-950 text-neutral-600 dark:text-neutral-400 font-bold" />
                           </div>
                           <Button variant="ghost" size="icon" onClick={() => handleRemoveItem(item.id)} className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 self-end sm:mb-0.5 rounded-xl">
                             <Trash className="h-4 w-4" />
                           </Button>
                        </div>
                     </div>
                  ))}
                  <Button variant="outline" onClick={handleAddItem} className="w-full border-dashed border-neutral-200 dark:border-neutral-800 text-neutral-500 dark:text-neutral-400 border-2 py-6 rounded-xl hover:bg-neutral-50 dark:hover:bg-neutral-900 transition-colors">
                    <Plus className="h-4 w-4 mr-2" /> Add Line Item
                  </Button>
               </div>
            </div>

            <div className="flex flex-col md:flex-row gap-8 pt-6 border-t border-neutral-100 dark:border-neutral-800">
              <div className="flex-1 space-y-4">
                 <div>
                    <Label>Internal Notes (Not shown to customer)</Label>
                    <Textarea value={internalNotes || ''} onChange={e => setInternalNotes(e.target.value)} placeholder="Add private notes or instructions..." className="h-24 bg-white dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800 rounded-xl mt-1" />
                 </div>
              </div>

              <div className="w-full sm:w-80 space-y-3 bg-neutral-50 dark:bg-neutral-950/40 p-4 rounded-xl border border-neutral-200 dark:border-neutral-800">
                <div className="flex justify-between text-sm">
                  <span className="text-neutral-500 dark:text-neutral-400 font-medium">Subtotal</span>
                  <span className="text-neutral-900 dark:text-white font-bold">{formatCurrency(subtotal)}</span>
                </div>
                <div className="flex justify-between text-sm items-center">
                  <span className="text-neutral-500 dark:text-neutral-400 font-medium">Discount Amount</span>
                  <Input type="number" min="0" className="w-24 h-8 text-right bg-white dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800 rounded-lg text-sm" value={discount === 0 ? '' : discount} onChange={e => setDiscount(e.target.value === '' ? 0 : parseFloat(e.target.value))} />
                </div>
                <div className="flex justify-between text-sm items-center">
                  <span className="text-neutral-500 dark:text-neutral-400 font-medium">Tax (%)</span>
                  <Input type="number" min="0" className="w-24 h-8 text-right bg-white dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800 rounded-lg text-sm" value={taxRate === 0 ? '' : taxRate} onChange={e => setTaxRate(e.target.value === '' ? 0 : parseFloat(e.target.value))} />
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-neutral-500 dark:text-neutral-400 font-medium">Tax Amount</span>
                  <span className="text-neutral-900 dark:text-white font-bold">{formatCurrency(tax)}</span>
                </div>
                <div className="flex justify-between text-lg font-extrabold border-t border-neutral-200 dark:border-neutral-800 pt-3">
                  <span className="text-neutral-900 dark:text-white">Grand Total</span>
                  <span className="text-emerald-600 dark:text-emerald-400">{formatCurrency(grandTotal)}</span>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-6 mt-6 border-t border-neutral-100 dark:border-neutral-800 flex-wrap">
               <Button variant="outline" onClick={() => {
                 if (leadId) {
                   navigate(-1);
                 } else {
                   setIsCreating(false);
                 }
               }} className="rounded-xl">Cancel</Button>
               <Button variant="primary" onClick={() => handleSave('Draft')} className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-sm">
                 <CheckCircle2 className="w-4 h-4 mr-2" /> Save Draft
               </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* HEADER AREA */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 dark:text-white tracking-tight">Estimates</h1>
        <p className="text-neutral-500 dark:text-neutral-400 text-sm mt-1">Manage, dispatch and approve your professional customer quotes</p>
      </div>

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="relative w-full max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400 dark:text-neutral-500" />
          <Input 
            className="pl-9 bg-white dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800 rounded-xl" 
            placeholder="Search estimates by number or customer..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Button onClick={() => setIsCreating(true)} className="shrink-0 rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-sm">
          <Plus className="mr-2 h-4 w-4" />
          Add New Estimate
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto rounded-xl">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-neutral-50 dark:bg-neutral-900/50 border-b border-neutral-200 dark:border-neutral-800 text-neutral-500 dark:text-neutral-400 sticky top-0 z-10">
                <tr>
                  <th className="px-6 py-4 font-semibold text-xs uppercase tracking-wider">Estimate #</th>
                  <th className="px-6 py-4 font-semibold text-xs uppercase tracking-wider">Customer</th>
                  <th className="px-6 py-4 font-semibold text-xs uppercase tracking-wider">Services</th>
                  <th className="px-6 py-4 font-semibold text-xs uppercase tracking-wider">Total Amount</th>
                  <th className="px-6 py-4 font-semibold text-xs uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-right font-semibold text-xs uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
                {filteredEstimates.map(est => {
                  return (
                    <tr key={est.id} onClick={() => navigate(`/admin/estimates/${est.id}`)} className="hover:bg-neutral-50 dark:hover:bg-neutral-800/30 transition-colors cursor-pointer">
                      <td className="px-6 py-4 font-bold text-neutral-900 dark:text-white">{est.estimateNumber}</td>
                      <td className="px-6 py-4">
                        <div className="text-neutral-800 dark:text-neutral-200 font-bold">{est.customerName || 'Unknown Customer'}</div>
                        <div className="text-xs text-neutral-400">{est.createdAt ? format(parseISO(est.createdAt), 'MMM d, yyyy') : 'N/A'}</div>
                      </td>
                      <td className="px-6 py-4 text-neutral-500 truncate max-w-[200px]">{est.services?.join(', ') || 'No Services'}</td>
                      <td className="px-6 py-4 font-extrabold text-emerald-600 dark:text-emerald-400">
                        {formatCurrency(est.price)}
                      </td>
                      <td className="px-6 py-4">
                        <Badge variant={getStatusColor(est.status) as any}>{est.status}</Badge>
                      </td>
                      <td className="px-6 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <Button variant="ghost" size="sm" onClick={() => navigate(`/admin/estimates/${est.id}`)} className="text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/10 rounded-lg">View</Button>
                      </td>
                    </tr>
                  )
                })}
                {filteredEstimates.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-neutral-400">
                      No estimates found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
