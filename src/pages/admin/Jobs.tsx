import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAppStore } from '../../store/DataContext';
import { Card, CardContent, Button, Input, Badge, Label, Textarea } from '../../components/ui';
import { format, parseISO } from 'date-fns';
import { Search, Plus, Calendar, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { formatCurrency } from '../../lib/utils';
import { JobStatus } from '../../types';
import toast from 'react-hot-toast';

export default function Jobs() {
  const { data, addRecord } = useAppStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchTerm, setSearchTerm] = useState('');
  
  const [isCreating, setIsCreating] = useState(false);
  const [leadId, setLeadId] = useState<string | undefined>(undefined);
  const [estimateId, setEstimateId] = useState<string | undefined>(undefined);
  
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [zipCode, setZipCode] = useState('');
  
  const [services, setServices] = useState<string[]>([]);
  const [estimateNumber, setEstimateNumber] = useState('');
  const [estimateTotal, setEstimateTotal] = useState(0);
  const [customerNotes, setCustomerNotes] = useState('');
  
  const [date, setDate] = useState(() => new Date(Date.now() + 86400000).toISOString().split('T')[0]);
  const [time, setTime] = useState('09:00');
  const [internalNotes, setInternalNotes] = useState('');
  const [status, setStatus] = useState<JobStatus>('Scheduled');

  const [isEditingCustomer, setIsEditingCustomer] = useState(false);

  useEffect(() => {
    if (location.state?.creatingFromEstimate && location.state?.estimate) {
      const estimate = location.state.estimate;
      setIsCreating(true);
      setEstimateId(estimate.id);
      setLeadId(estimate.leadId);
      
      setCustomerName(estimate.customerName || '');
      setCustomerPhone(estimate.customerPhone || '');
      setCustomerEmail(estimate.customerEmail || '');
      setAddress(estimate.customerAddress || '');
      setCity(estimate.customerCity || '');
      setState(estimate.customerState || '');
      setZipCode(estimate.customerZip || '');
      
      setServices(estimate.services || []);
      setEstimateNumber(estimate.estimateNumber || '');
      setEstimateTotal(estimate.price || 0);
      setCustomerNotes(estimate.notes || '');
      
      setIsEditingCustomer(false);
      window.history.replaceState({}, document.title);
    } else if (isCreating && !estimateId) {
      setIsEditingCustomer(true);
    }
  }, [location.state, isCreating, estimateId]);

  const filteredJobs = data.jobs.filter(job => 
    (job.jobNumber && job.jobNumber.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (job.address && job.address.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (job.customerName && job.customerName.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'Scheduled': return 'warning';
      case 'Dispatched': return 'warning';
      case 'On Route': return 'warning';
      case 'In Progress': return 'info';
      case 'Completed': return 'success';
      case 'Cancelled': return 'danger';
      default: return 'default';
    }
  };

  const handleSave = async () => {
    if (!address || !date || !time) {
      toast.error("Address, Date, and Time are required.");
      return;
    }
    
    const toastId = toast.loading("Saving job...");
    try {
      const nextNum = Math.max(2001, data.jobs.length ? parseInt(data.jobs[0].jobNumber.replace(data.settings.jobPrefix, '')) + 1 : 2001) || 2001;
      
      let customerId = undefined;
      if (estimateId) {
        const estimate = data.estimates.find(e => e.id === estimateId);
        if (estimate) {
          customerId = estimate.customerId;
        }
      }
      if (!customerId && leadId) {
        const lead = data.leads.find(l => l.id === leadId);
        if (lead) {
          customerId = lead.customerId;
        }
      }

      // If customerId is still not found, search by email/phone or create a new customer record dynamically
      if (!customerId) {
        console.log("Customer ID not found directly, looking up in database by email/phone...");
        const targetEmail = customerEmail?.trim().toLowerCase();
        const targetPhone = customerPhone?.trim();
        const targetName = customerName?.trim();
        
        let matchedCustomer = data.customers.find((c: any) => 
          (targetEmail && c.email?.toLowerCase() === targetEmail) ||
          (targetPhone && c.phone === targetPhone) ||
          (targetName && c.name?.toLowerCase() === targetName.toLowerCase())
        );
        
        if (matchedCustomer) {
          customerId = matchedCustomer.id;
          console.log("Matched existing customer:", customerId);
        } else if (targetName) {
          console.log("Creating new customer dynamically for job/estimate...");
          const nextCustNum = Math.max(1001, data.customers.length ? parseInt(data.customers[0].customerNumber?.split('-')[1] || '0') + 1 : 1001) || 1001;
          const newCustPayload = {
            customerNumber: `CUS-${nextCustNum}`,
            name: targetName,
            phone: targetPhone || '',
            email: targetEmail || '',
            address: address,
            city: city,
            state: state,
            zipCode: zipCode,
            status: 'Active',
            notes: 'Created automatically when scheduling job.',
            totalRevenue: 0,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          };
          const createdCust = await addRecord('customers', newCustPayload);
          if (createdCust && createdCust.id) {
            customerId = createdCust.id;
            console.log("Created customer dynamically:", customerId);
          }
        }
      }

      if (!customerId) {
          throw new Error("A valid customer is required. Please provide a customer name to automatically link/create the customer record.");
      }

      const payload = {
        jobNumber: `${data.settings.jobPrefix}${nextNum}`,
        customerId,
        estimateId,
        customerName,
        address,
        city,
        state,
        zipCode,
        date, // Use the proper fields
        time,
        services,
        notes: customerNotes,
        internalNotes,
        status,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      const insertedRecord = await addRecord('jobs', payload);
      
      if (!insertedRecord || !insertedRecord.id) {
        throw new Error("Failed to save job in the database.");
      }

      // Reset state
      setCustomerName(''); setCustomerPhone(''); setCustomerEmail(''); setAddress(''); setCity(''); setState(''); setZipCode('');
      setLeadId(undefined); setEstimateId(undefined); setServices([]); setEstimateNumber(''); setEstimateTotal(0); setCustomerNotes('');
      setInternalNotes(''); setStatus('Scheduled');
      
      toast.success("Job created successfully", { id: toastId });
      setIsCreating(false);
      navigate(`/admin/jobs/${insertedRecord.id}`);
    } catch (error: any) {
      toast.error(error.message || "Failed to save job", { id: toastId });
    }
  };

  if (isCreating) {
    return (
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center space-x-3">
          <Button variant="ghost" size="icon" onClick={() => {
            if (estimateId || leadId) {
              navigate(-1);
            } else {
              setIsCreating(false);
            }
          }} className="rounded-xl">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 dark:text-white tracking-tight">Schedule Job</h1>
            <p className="text-neutral-500 dark:text-neutral-400 text-sm mt-1 font-medium">Assign a work date, timing and notes to dispatch your crew</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card>
               <CardContent className="p-6 space-y-4">
                  <div className="flex justify-between items-center border-b border-neutral-100 dark:border-neutral-800 pb-2">
                    <h3 className="text-lg font-bold text-neutral-900 dark:text-white">Customer & Service Location</h3>
                    {!isEditingCustomer && (
                      <Button variant="ghost" size="sm" onClick={() => setIsEditingCustomer(true)} className="text-xs text-blue-600 dark:text-blue-400 rounded-lg">
                        Edit Details
                      </Button>
                    )}
                  </div>
                  <div className={`grid grid-cols-1 md:grid-cols-2 gap-4 ${!isEditingCustomer ? 'opacity-70' : ''}`}>
                    <div>
                      <Label>Customer Name</Label>
                      <Input value={customerName} onChange={e => setCustomerName(e.target.value)} disabled={!isEditingCustomer} className="mt-1" />
                    </div>
                    <div>
                      <Label>Phone</Label>
                      <Input value={customerPhone} onChange={e => setCustomerPhone(e.target.value)} disabled={!isEditingCustomer} className="mt-1" />
                    </div>
                    <div className="md:col-span-2">
                      <Label>Email</Label>
                      <Input value={customerEmail} onChange={e => setCustomerEmail(e.target.value)} disabled={!isEditingCustomer} className="mt-1" />
                    </div>
                    <div className="md:col-span-2">
                      <Label>Address</Label>
                      <Input value={address} onChange={e => setAddress(e.target.value)} disabled={!isEditingCustomer} className="mt-1" />
                    </div>
                    <div>
                      <Label>City</Label>
                      <Input value={city} onChange={e => setCity(e.target.value)} disabled={!isEditingCustomer} className="mt-1" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>State</Label>
                        <Input value={state} onChange={e => setState(e.target.value)} disabled={!isEditingCustomer} className="mt-1" />
                      </div>
                      <div>
                        <Label>ZIP Code</Label>
                        <Input value={zipCode} onChange={e => setZipCode(e.target.value)} disabled={!isEditingCustomer} className="mt-1" />
                      </div>
                    </div>
                  </div>
               </CardContent>
            </Card>

            <Card>
               <CardContent className="p-6 space-y-4">
                  <h3 className="text-lg font-bold text-neutral-900 dark:text-white border-b border-neutral-100 dark:border-neutral-800 pb-2">Job Schedule</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label>Job Date</Label>
                      <Input type="date" value={date} onChange={e => setDate(e.target.value)} className="mt-1" />
                    </div>
                    <div>
                      <Label>Arrival Time</Label>
                      <Input type="time" value={time} onChange={e => setTime(e.target.value)} className="mt-1" />
                    </div>
                    <div className="md:col-span-2">
                      <Label>Job Status</Label>
                      <select 
                        className="flex h-10 w-full rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 px-3 py-2 text-sm text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all mt-1"
                        value={status}
                        onChange={e => setStatus(e.target.value as JobStatus)}
                      >
                         <option value="Scheduled">Scheduled</option>
                         <option value="In Progress">In Progress</option>
                         <option value="Completed">Completed</option>
                         <option value="Cancelled">Cancelled</option>
                      </select>
                    </div>
                  </div>
               </CardContent>
            </Card>

            <Card>
               <CardContent className="p-6 space-y-4">
                  <h3 className="text-lg font-bold text-neutral-900 dark:text-white border-b border-neutral-100 dark:border-neutral-800 pb-2">Internal Notes (Private)</h3>
                  <Textarea placeholder="Add crew instructions, gate codes, parking tips..." className="h-32 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl mt-1" value={internalNotes} onChange={e => setInternalNotes(e.target.value)} />
               </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardContent className="p-6 space-y-4">
                <h3 className="text-lg font-bold text-neutral-900 dark:text-white border-b border-neutral-100 dark:border-neutral-800 pb-2">Estimate Context</h3>
                {estimateNumber && (
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-neutral-500 font-medium">Estimate Reference</span>
                    <span className="font-bold text-neutral-900 dark:text-white">{estimateNumber}</span>
                  </div>
                )}
                <div className="flex justify-between items-center text-sm">
                  <span className="text-neutral-500 font-medium">Booked Services</span>
                  <span className="font-bold text-neutral-900 dark:text-white text-right max-w-[60%]">{services?.join(', ') || 'General Service'}</span>
                </div>
                <div className="flex justify-between items-center text-sm font-semibold border-t border-neutral-100 dark:border-neutral-800 pt-3 mt-3">
                  <span className="text-neutral-500 font-semibold">Contracted Value</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-extrabold text-base">{formatCurrency(estimateTotal)}</span>
                </div>
              </CardContent>
            </Card>

            {customerNotes && (
              <Card>
                <CardContent className="p-6 space-y-2">
                  <h3 className="text-sm font-bold text-neutral-900 dark:text-white border-b border-neutral-100 dark:border-neutral-800 pb-2">Customer Notes</h3>
                  <p className="text-sm text-neutral-700 dark:text-neutral-300 bg-neutral-50 dark:bg-neutral-950 p-3 rounded-xl border border-neutral-200 dark:border-neutral-800 whitespace-pre-wrap">{customerNotes}</p>
                </CardContent>
              </Card>
            )}

            <div className="flex flex-col gap-3 pt-2">
               <Button variant="primary" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl" onClick={handleSave}>
                 <CheckCircle2 className="w-4 h-4 mr-2" /> Save & Disptach Job
               </Button>
               <Button variant="outline" className="w-full rounded-xl" onClick={() => {
                 if (estimateId || leadId) {
                   navigate(-1);
                 } else {
                   setIsCreating(false);
                 }
               }}>Cancel</Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* HEADER AREA */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 dark:text-white tracking-tight">Jobs Schedule</h1>
        <p className="text-neutral-500 dark:text-neutral-400 text-sm mt-1">Dispatch crews, track operations status and schedule services</p>
      </div>

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="relative w-full max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400 dark:text-neutral-500" />
          <Input 
            className="pl-9 bg-white dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800 rounded-xl" 
            placeholder="Search jobs by number or customer name..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Button onClick={() => setIsCreating(true)} className="shrink-0 rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-sm">
          <Plus className="mr-2 h-4 w-4" />
          Create Job
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto rounded-xl">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-neutral-50 dark:bg-neutral-900/50 border-b border-neutral-200 dark:border-neutral-800 text-neutral-500 dark:text-neutral-400 sticky top-0 z-10">
                <tr>
                  <th className="px-6 py-4 font-semibold text-xs uppercase tracking-wider">Job #</th>
                  <th className="px-6 py-4 font-semibold text-xs uppercase tracking-wider">Customer</th>
                  <th className="px-6 py-4 font-semibold text-xs uppercase tracking-wider">Date & Time</th>
                  <th className="px-6 py-4 font-semibold text-xs uppercase tracking-wider">Services</th>
                  <th className="px-6 py-4 font-semibold text-xs uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-right font-semibold text-xs uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
                {filteredJobs.map(job => {
                  const customer = data.customers.find(c => c.id === job.customerId);
                  return (
                    <tr key={job.id} onClick={() => navigate(`/admin/jobs/${job.id}`)} className="hover:bg-neutral-50 dark:hover:bg-neutral-800/30 transition-colors cursor-pointer">
                      <td className="px-6 py-4 font-bold text-neutral-900 dark:text-white">{job.jobNumber}</td>
                      <td className="px-6 py-4">
                        <div className="text-neutral-800 dark:text-neutral-200 font-bold">{customer?.name || job.customerName || 'Unknown'}</div>
                        <div className="text-xs text-neutral-400">{job.address}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-neutral-800 dark:text-neutral-200 font-bold">{job.date ? format(parseISO(job.date), 'MMM d, yyyy') : 'No Date'}</div>
                        <div className="text-neutral-400 text-xs font-semibold">{job.time}</div>
                      </td>
                      <td className="px-6 py-4 text-neutral-500 max-w-[200px] truncate">
                        {job.services?.join(', ') || 'General Service'}
                      </td>
                      <td className="px-6 py-4">
                        <Badge variant={getStatusColor(job.status) as any}>{job.status}</Badge>
                      </td>
                      <td className="px-6 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <Button variant="ghost" size="sm" onClick={() => navigate(`/admin/jobs/${job.id}`)} className="text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/10 rounded-lg">Manage</Button>
                      </td>
                    </tr>
                  )
                })}
                {filteredJobs.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-neutral-400">
                      No jobs found.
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
