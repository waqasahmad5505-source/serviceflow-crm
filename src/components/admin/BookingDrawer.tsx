import React, { useState, useEffect } from 'react';
import { 
  X, 
  Phone, 
  Mail, 
  MapPin, 
  Clock, 
  User, 
  Truck, 
  ShieldAlert, 
  DollarSign, 
  FileText, 
  Receipt, 
  CheckCircle2, 
  Play, 
  Trash2, 
  Edit3, 
  Save, 
  Plus, 
  CalendarDays 
} from 'lucide-react';
import { Job, JobStatus, Customer, Invoice } from '../../types';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

interface BookingDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  jobId: string | null;
  data: {
    jobs: Job[];
    customers: Customer[];
    invoices: Invoice[];
  };
  updateRecord: (collection: string, id: string, data: any) => Promise<void>;
  addRecord: (collection: string, data: any) => Promise<void>;
  deleteRecord: (collection: string, id: string) => Promise<void>;
  formatCurrency: (value: number) => string;
}

export const BookingDrawer: React.FC<BookingDrawerProps> = ({
  isOpen,
  onClose,
  jobId,
  data,
  updateRecord,
  addRecord,
  deleteRecord,
  formatCurrency
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [job, setJob] = useState<Job | null>(null);

  // Edit form states
  const [editForm, setEditForm] = useState({
    customerId: '',
    services: '',
    date: '',
    time: '',
    status: 'Scheduled' as JobStatus,
    crew: '',
    vehicle: '',
    priority: 'Low',
    estimateTotal: 150,
    internalNotes: ''
  });

  useEffect(() => {
    if (jobId) {
      const selectedJob = data.jobs?.find(j => j.id === jobId);
      if (selectedJob) {
        setJob(selectedJob);
        setEditForm({
          customerId: selectedJob.customerId || '',
          services: selectedJob.services?.join(', ') || '',
          date: selectedJob.date || '',
          time: selectedJob.time || '',
          status: selectedJob.status || 'Scheduled',
          crew: selectedJob.crew || selectedJob.technician || '',
          vehicle: selectedJob.vehicle || selectedJob.truck || '',
          priority: selectedJob.priority || 'Low',
          estimateTotal: selectedJob.estimateTotal || 150,
          internalNotes: selectedJob.internalNotes || selectedJob.notes || ''
        });
      }
    } else {
      setJob(null);
      setIsEditing(false);
    }
  }, [jobId, data.jobs]);

  if (!isOpen || !job) return null;

  const sCustomer = data.customers?.find(c => c.id === job.customerId) || {
    name: job.customerName || 'Unknown Customer',
    phone: job.customerPhone || '',
    email: job.customerEmail || '',
    address: job.address || ''
  };

  const jobInvoice = data.invoices?.find(inv => inv.jobId === job.id);

  // Quick action handlers
  const handleStartJob = async () => {
    const toastId = toast.loading('Starting job...');
    try {
      await updateRecord('jobs', job.id!, { 
        status: 'In Progress',
        startedAt: new Date().toISOString()
      });
      toast.success('Job started!', { id: toastId });
    } catch (e) {
      toast.error('Failed to start job.', { id: toastId });
    }
  };

  const handleCompleteJob = async () => {
    const toastId = toast.loading('Completing job...');
    try {
      await updateRecord('jobs', job.id!, { 
        status: 'Completed',
        completedAt: new Date().toISOString()
      });
      toast.success('Job completed!', { id: toastId });
    } catch (e) {
      toast.error('Failed to complete job.', { id: toastId });
    }
  };

  const handleDeleteJob = async () => {
    if (!window.confirm('Are you sure you want to delete this scheduled job?')) return;
    const toastId = toast.loading('Deleting job...');
    try {
      await deleteRecord('jobs', job.id!);
      toast.success('Job deleted successfully.', { id: toastId });
      onClose();
    } catch (e) {
      toast.error('Failed to delete job.', { id: toastId });
    }
  };

  const handleSaveEdit = async () => {
    const toastId = toast.loading('Saving changes...');
    try {
      const cust = data.customers?.find(c => c.id === editForm.customerId);
      const updatedFields = {
        customerId: editForm.customerId,
        customerName: cust ? cust.name : job.customerName,
        customerPhone: cust ? cust.phone : job.customerPhone,
        customerEmail: cust ? cust.email : job.customerEmail,
        services: editForm.services.split(',').map(s => s.trim()).filter(Boolean),
        date: editForm.date,
        time: editForm.time,
        status: editForm.status,
        crew: editForm.crew,
        vehicle: editForm.vehicle,
        priority: editForm.priority,
        estimateTotal: Number(editForm.estimateTotal),
        internalNotes: editForm.internalNotes
      };
      
      await updateRecord('jobs', job.id!, updatedFields);
      toast.success('Job updated successfully!', { id: toastId });
      setIsEditing(false);
    } catch (e) {
      toast.error('Failed to save changes.', { id: toastId });
    }
  };

  const handleCreateInvoice = async () => {
    const toastId = toast.loading('Generating invoice...');
    try {
      const nextNum = Math.max(1001, data.invoices?.length ? parseInt(data.invoices[0].invoiceNumber?.replace('INV-', '') || '1000') + 1 : 1001) || 1001;
      const newInvoice = {
        id: `I${Date.now()}`,
        invoiceNumber: `INV-${nextNum}`,
        customerId: job.customerId || '',
        jobId: job.id,
        date: new Date().toISOString().split('T')[0],
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        items: (job.services || []).map(srv => ({
          id: Math.random().toString(),
          description: srv,
          quantity: 1,
          unitPrice: job.estimateTotal || 150,
          amount: job.estimateTotal || 150
        })),
        subtotal: job.estimateTotal || 150,
        discount: 0,
        tax: 0,
        total: job.estimateTotal || 150,
        amount: job.estimateTotal || 150,
        status: 'Draft',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      await addRecord('invoices', newInvoice);
      toast.success('Invoice generated as Draft!', { id: toastId });
    } catch (e) {
      toast.error('Failed to generate invoice.', { id: toastId });
    }
  };

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-neutral-950/20 backdrop-blur-xs z-40 transition-opacity" 
        onClick={onClose}
      />

      {/* Drawer Panel */}
      <div className="fixed inset-y-0 right-0 z-50 w-full sm:max-w-md bg-white dark:bg-neutral-900 border-l border-neutral-200 dark:border-neutral-800 shadow-2xl flex flex-col h-full transform transition-transform duration-300">
        
        {/* Header */}
        <div className="p-5 border-b border-neutral-100 dark:border-neutral-850 flex items-center justify-between bg-neutral-50/50 dark:bg-neutral-900/60 shrink-0">
          <div>
            <span className="text-[10px] font-black tracking-widest text-neutral-400 uppercase">Operations Job Detail</span>
            <h2 className="text-base font-extrabold text-neutral-850 dark:text-neutral-100 flex items-center gap-2 mt-0.5">
              {job.jobNumber || 'JOB-TBD'}
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-black uppercase tracking-wider
                ${job.status === 'Completed' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-300' :
                  job.status === 'Cancelled' ? 'bg-red-50 text-red-700 dark:bg-red-950/20 dark:text-red-300' :
                  job.status === 'In Progress' ? 'bg-purple-50 text-purple-700 dark:bg-purple-950/20 dark:text-purple-300' :
                  'bg-blue-50 text-blue-700 dark:bg-blue-950/20 dark:text-blue-300'}
              `}>
                {job.status}
              </span>
            </h2>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg text-neutral-400 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Section */}
        <div className="flex-1 overflow-y-auto p-5 custom-scrollbar flex flex-col gap-5">
          {isEditing ? (
            /* INLINE EDIT MODE */
            <div className="flex flex-col gap-4">
              <h3 className="font-bold text-neutral-800 dark:text-neutral-200 text-xs uppercase tracking-wider border-b border-neutral-100 dark:border-neutral-800 pb-1.5">Edit Scheduled Job</h3>
              
              <div>
                <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-1">Customer</label>
                <select
                  value={editForm.customerId}
                  onChange={e => setEditForm(prev => ({ ...prev, customerId: e.target.value }))}
                  className="w-full text-xs rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 px-3 py-2"
                >
                  <option value="">Select Customer</option>
                  {data.customers?.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-1">Date</label>
                  <input
                    type="date"
                    value={editForm.date}
                    onChange={e => setEditForm(prev => ({ ...prev, date: e.target.value }))}
                    className="w-full text-xs rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-1">Start Time</label>
                  <input
                    type="time"
                    value={editForm.time}
                    onChange={e => setEditForm(prev => ({ ...prev, time: e.target.value }))}
                    className="w-full text-xs rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 px-3 py-2"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-1">Services (comma separated)</label>
                <input
                  type="text"
                  value={editForm.services}
                  onChange={e => setEditForm(prev => ({ ...prev, services: e.target.value }))}
                  className="w-full text-xs rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 px-3 py-2"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-1">Crew / Team</label>
                  <input
                    type="text"
                    value={editForm.crew}
                    onChange={e => setEditForm(prev => ({ ...prev, crew: e.target.value }))}
                    className="w-full text-xs rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 px-3 py-2"
                    placeholder="Team Alpha..."
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-1">Vehicle / Truck</label>
                  <input
                    type="text"
                    value={editForm.vehicle}
                    onChange={e => setEditForm(prev => ({ ...prev, vehicle: e.target.value }))}
                    className="w-full text-xs rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 px-3 py-2"
                    placeholder="Truck 4..."
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-1">Price / Total ($)</label>
                  <input
                    type="number"
                    value={editForm.estimateTotal}
                    onChange={e => setEditForm(prev => ({ ...prev, estimateTotal: Number(e.target.value) }))}
                    className="w-full text-xs rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-1">Priority</label>
                  <select
                    value={editForm.priority}
                    onChange={e => setEditForm(prev => ({ ...prev, priority: e.target.value }))}
                    className="w-full text-xs rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 px-3 py-2"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Urgent">Urgent</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-1">Internal Notes</label>
                <textarea
                  value={editForm.internalNotes}
                  onChange={e => setEditForm(prev => ({ ...prev, internalNotes: e.target.value }))}
                  className="w-full text-xs rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 px-3 py-2 h-20 resize-none"
                  placeholder="Gate codes, customer directions..."
                />
              </div>

              <div className="flex gap-2.5 mt-2">
                <button
                  type="button"
                  onClick={handleSaveEdit}
                  className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer shadow-sm transition-all"
                >
                  <Save className="w-3.5 h-3.5" /> Save Changes
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2.5 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 dark:bg-neutral-800 dark:hover:bg-neutral-750 dark:text-neutral-300 font-bold text-xs rounded-xl cursor-pointer transition-all"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            /* DETAILS DISPLAY MODE */
            <>
              {/* Customer Info Card */}
              <div className="bg-neutral-50/50 dark:bg-neutral-900/30 border border-neutral-150 dark:border-neutral-800 rounded-2xl p-4 flex flex-col gap-3.5">
                <span className="font-extrabold text-[10px] text-neutral-400 uppercase tracking-widest">Customer Details</span>
                
                <div>
                  <h3 className="font-black text-neutral-800 dark:text-white text-sm">{sCustomer.name}</h3>
                  {sCustomer.address && (
                    <p className="text-xs text-neutral-500 mt-1.5 flex items-start gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-neutral-400 shrink-0 mt-0.5" />
                      <span>{sCustomer.address}</span>
                    </p>
                  )}
                </div>

                <div className="flex gap-2 pt-2 border-t border-neutral-100 dark:border-neutral-800">
                  {sCustomer.phone && (
                    <a 
                      href={`tel:${sCustomer.phone}`}
                      className="flex-1 py-1.5 bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-50 rounded-lg flex items-center justify-center gap-1.5 text-[10px] font-black text-neutral-600 dark:text-neutral-300 uppercase shadow-xs cursor-pointer transition-all"
                    >
                      <Phone className="w-3 h-3 text-blue-500" /> Call
                    </a>
                  )}
                  {sCustomer.email && (
                    <a 
                      href={`mailto:${sCustomer.email}`}
                      className="flex-1 py-1.5 bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-50 rounded-lg flex items-center justify-center gap-1.5 text-[10px] font-black text-neutral-600 dark:text-neutral-300 uppercase shadow-xs cursor-pointer transition-all"
                    >
                      <Mail className="w-3 h-3 text-blue-500" /> Email
                    </a>
                  )}
                </div>
              </div>

              {/* Job Info Block */}
              <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-4.5 flex flex-col gap-4">
                <span className="font-extrabold text-[10px] text-neutral-400 uppercase tracking-widest">Booking Specifications</span>
                
                <div className="grid grid-cols-2 gap-4">
                  {/* Date & Time */}
                  <div className="flex gap-2.5 items-start">
                    <CalendarDays className="w-4 h-4 text-neutral-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="block text-[9px] font-bold text-neutral-400 uppercase tracking-wide">Scheduled Date</span>
                      <span className="text-xs font-extrabold text-neutral-850 dark:text-neutral-200">
                        {job.date ? format(new Date(job.date + 'T00:00:00'), 'MMM dd, yyyy') : 'Unscheduled'}
                      </span>
                    </div>
                  </div>

                  <div className="flex gap-2.5 items-start">
                    <Clock className="w-4 h-4 text-neutral-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="block text-[9px] font-bold text-neutral-400 uppercase tracking-wide">Arrival Time</span>
                      <span className="text-xs font-extrabold text-neutral-850 dark:text-neutral-200">{job.time || '08:00'}</span>
                    </div>
                  </div>

                  {/* Crew & Vehicle */}
                  <div className="flex gap-2.5 items-start">
                    <User className="w-4 h-4 text-neutral-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="block text-[9px] font-bold text-neutral-400 uppercase tracking-wide">Assigned Crew</span>
                      <span className="text-xs font-extrabold text-neutral-850 dark:text-neutral-200">{job.crew || job.technician || 'Unassigned'}</span>
                    </div>
                  </div>

                  <div className="flex gap-2.5 items-start">
                    <Truck className="w-4 h-4 text-neutral-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="block text-[9px] font-bold text-neutral-400 uppercase tracking-wide">Vehicle Assigned</span>
                      <span className="text-xs font-extrabold text-neutral-850 dark:text-neutral-200">{job.vehicle || job.truck || 'None'}</span>
                    </div>
                  </div>

                  {/* Price & Priority */}
                  <div className="flex gap-2.5 items-start">
                    <DollarSign className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <div>
                      <span className="block text-[9px] font-bold text-neutral-400 uppercase tracking-wide">Subtotal Est.</span>
                      <span className="text-sm font-black text-emerald-600 dark:text-emerald-400">{formatCurrency(job.estimateTotal || 150)}</span>
                    </div>
                  </div>

                  <div className="flex gap-2.5 items-start">
                    <ShieldAlert className="w-4 h-4 text-neutral-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="block text-[9px] font-bold text-neutral-400 uppercase tracking-wide">Priority Status</span>
                      <span className={`text-xs font-extrabold ${job.priority === 'High' || job.priority === 'Urgent' ? 'text-red-500 font-black' : 'text-neutral-800 dark:text-neutral-200'}`}>
                        {job.priority || 'Low'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Services summary */}
                <div className="pt-3 border-t border-neutral-100 dark:border-neutral-800">
                  <span className="block text-[9px] font-bold text-neutral-400 uppercase tracking-wide mb-1">Services List</span>
                  <div className="flex flex-wrap gap-1.5">
                    {job.services?.map(srv => (
                      <span key={srv} className="px-2 py-1 bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 text-[10px] font-bold rounded-lg border border-neutral-200/50 dark:border-neutral-700">
                        {srv}
                      </span>
                    )) || <span className="text-xs text-neutral-400">None Specified</span>}
                  </div>
                </div>
              </div>

              {/* Internal Notes Card */}
              {(job.internalNotes || job.notes) && (
                <div className="bg-neutral-50/50 dark:bg-neutral-900/30 border border-neutral-150 dark:border-neutral-800 rounded-2xl p-4">
                  <span className="block text-[9px] font-extrabold text-neutral-400 uppercase tracking-wider mb-2 flex items-center gap-1">
                    <FileText className="w-3.5 h-3.5 text-neutral-400" /> Internal / Crew Notes
                  </span>
                  <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed font-medium">
                    {job.internalNotes || job.notes}
                  </p>
                </div>
              )}

              {/* Invoicing Section */}
              <div className="border border-neutral-200 dark:border-neutral-800 rounded-2xl p-4.5 flex flex-col gap-3">
                <span className="font-extrabold text-[10px] text-neutral-400 uppercase tracking-widest flex items-center gap-1">
                  <Receipt className="w-3.5 h-3.5 text-neutral-400" /> Invoice Integration
                </span>

                {jobInvoice ? (
                  <div className="flex items-center justify-between p-3 bg-neutral-50/50 dark:bg-neutral-900/40 border border-neutral-150 dark:border-neutral-800 rounded-xl">
                    <div>
                      <h4 className="text-xs font-extrabold text-neutral-800 dark:text-neutral-200">{jobInvoice.invoiceNumber}</h4>
                      <p className="text-[10px] text-neutral-400 mt-0.5">Total: {formatCurrency(jobInvoice.total || jobInvoice.amount)}</p>
                    </div>
                    <span className={`text-[9px] px-2 py-0.5 rounded-md font-black uppercase tracking-wider
                      ${jobInvoice.status === 'Paid' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20' : 'bg-amber-50 text-amber-700 dark:bg-amber-950/20'}
                    `}>
                      {jobInvoice.status}
                    </span>
                  </div>
                ) : (
                  <div className="flex flex-col gap-2.5 items-center justify-center p-4 bg-neutral-50/30 dark:bg-neutral-900/10 border border-dashed border-neutral-200 dark:border-neutral-800 rounded-xl">
                    <p className="text-[10px] text-neutral-400 font-semibold">No invoice has been generated for this job yet.</p>
                    <button
                      type="button"
                      onClick={handleCreateInvoice}
                      className="px-3.5 py-1.5 bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/20 dark:hover:bg-blue-900/20 border border-blue-150 dark:border-blue-900 text-blue-600 dark:text-blue-400 text-[10px] font-black uppercase rounded-lg flex items-center gap-1 cursor-pointer transition-all"
                    >
                      <Plus className="w-3 h-3" /> Generate Invoice
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Footer Quick Actions */}
        {!isEditing && (
          <div className="p-4 border-t border-neutral-100 dark:border-neutral-850 bg-neutral-50/50 dark:bg-neutral-900/50 flex flex-wrap gap-2 shrink-0">
            {/* Start / Complete Actions */}
            {job.status !== 'Completed' && job.status !== 'Cancelled' && (
              <>
                {job.status !== 'In Progress' ? (
                  <button 
                    onClick={handleStartJob}
                    className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs rounded-xl flex items-center justify-center gap-1 cursor-pointer shadow-sm transition-all"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" /> Start Job
                  </button>
                ) : (
                  <button 
                    onClick={handleCompleteJob}
                    className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs rounded-xl flex items-center justify-center gap-1 cursor-pointer shadow-sm transition-all"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Complete
                  </button>
                )}
              </>
            )}

            {/* Edit Toggler */}
            <button 
              onClick={() => setIsEditing(true)}
              className="px-4 py-2.5 bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-750 rounded-xl flex items-center justify-center gap-1 text-xs font-extrabold text-neutral-600 dark:text-neutral-300 cursor-pointer shadow-xs transition-all"
            >
              <Edit3 className="w-3.5 h-3.5" /> Edit
            </button>

            {/* Delete button */}
            <button 
              onClick={handleDeleteJob}
              className="px-3.5 py-2.5 bg-red-50 hover:bg-red-100 dark:bg-red-950/20 dark:hover:bg-red-900/20 border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 rounded-xl flex items-center justify-center cursor-pointer transition-all"
              title="Delete Scheduled Job"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </>
  );
};
