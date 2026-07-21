import React, { useState, useEffect } from 'react';
import { X, Calendar, Clock, User, DollarSign, Plus, Check } from 'lucide-react';
import { Customer, Service, JobStatus } from '../../types';
import toast from 'react-hot-toast';

interface NewBookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: {
    jobs: any[];
    customers: Customer[];
    services: Service[];
    settings: {
      jobPrefix: string;
      nextJobNumber?: number;
    };
  };
  addRecord: (collection: string, data: any) => Promise<void>;
}

export const NewBookingModal: React.FC<NewBookingModalProps> = ({
  isOpen,
  onClose,
  data,
  addRecord
}) => {
  const [customerId, setCustomerId] = useState('');
  const [services, setServices] = useState<string[]>([]);
  const [selectedServiceInput, setSelectedServiceInput] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [time, setTime] = useState('08:00');
  const [endTime, setEndTime] = useState('10:00');
  const [estimateTotal, setEstimateTotal] = useState(150);
  const [crew, setCrew] = useState('');
  const [vehicle, setVehicle] = useState('');
  const [status, setStatus] = useState<JobStatus>('Scheduled');
  const [priority, setPriority] = useState('Low');
  const [internalNotes, setInternalNotes] = useState('');

  useEffect(() => {
    if (isOpen) {
      // Reset form states
      setCustomerId('');
      setServices([]);
      setSelectedServiceInput('');
      setDate(new Date().toISOString().split('T')[0]);
      setTime('08:00');
      setEndTime('10:00');
      setEstimateTotal(150);
      setCrew('');
      setVehicle('');
      setStatus('Scheduled');
      setPriority('Low');
      setInternalNotes('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleAddService = () => {
    if (selectedServiceInput && !services.includes(selectedServiceInput)) {
      setServices([...services, selectedServiceInput]);
      // Attempt to auto-fill default price if it is in services
      const matchedSrv = data.services?.find(s => (s.service_name || s.name) === selectedServiceInput);
      if (matchedSrv && (matchedSrv.price || matchedSrv.defaultPrice)) {
        setEstimateTotal(matchedSrv.price || matchedSrv.defaultPrice || 150);
      }
      setSelectedServiceInput('');
    }
  };

  const handleRemoveService = (srvToRemove: string) => {
    setServices(services.filter(s => s !== srvToRemove));
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerId) {
      toast.error('Please select a customer.');
      return;
    }
    if (services.length === 0) {
      toast.error('Please add at least one service.');
      return;
    }

    const toastId = toast.loading('Scheduling new booking...');
    try {
      const customer = data.customers?.find(c => c.id === customerId);
      const nextNum = Math.max(1001, data.jobs?.length ? Math.max(...data.jobs.map(j => parseInt(j.jobNumber?.replace(data.settings?.jobPrefix || 'JOB-', '') || '1000'))) + 1 : 1001) || 1001;
      
      const newJob = {
        id: `J${Date.now()}`,
        jobNumber: `${data.settings?.jobPrefix || 'JOB-'}${nextNum}`,
        customerId,
        customerName: customer ? customer.name : 'Unknown Customer',
        customerPhone: customer ? customer.phone : '',
        customerEmail: customer ? customer.email : '',
        address: customer ? customer.address : '',
        city: customer ? customer.city : '',
        zipCode: customer ? customer.zipCode : '',
        date,
        time,
        services,
        estimateTotal: Number(estimateTotal),
        crew,
        vehicle,
        status,
        priority,
        internalNotes,
        notes: internalNotes,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      await addRecord('jobs', newJob);
      toast.success('Booking scheduled successfully!', { id: toastId });
      onClose();
    } catch (err) {
      toast.error('Failed to create booking.', { id: toastId });
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-neutral-950/40 backdrop-blur-xs transition-opacity" 
        onClick={onClose}
      />

      {/* Dialog container */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative transform overflow-hidden rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-left shadow-xl transition-all w-full max-w-lg p-6">
          
          {/* Header */}
          <div className="flex items-center justify-between border-b border-neutral-100 dark:border-neutral-800 pb-4">
            <div>
              <h2 className="text-base font-extrabold text-neutral-850 dark:text-neutral-100">Schedule New Booking</h2>
              <p className="text-xs text-neutral-400 mt-1">Book a new work ticket and assign a field team instantly.</p>
            </div>
            <button 
              onClick={onClose}
              className="p-1 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg text-neutral-400"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleCreate} className="mt-5 space-y-4">
            {/* Customer Dropdown */}
            <div>
              <label className="block text-[10px] font-black text-neutral-400 dark:text-neutral-500 uppercase tracking-widest mb-1.5">Select Customer</label>
              <select
                required
                value={customerId}
                onChange={e => setCustomerId(e.target.value)}
                className="w-full text-xs rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 px-3.5 py-2.5 text-neutral-800 dark:text-neutral-100"
              >
                <option value="">-- Select Active Customer --</option>
                {data.customers?.map(c => (
                  <option key={c.id} value={c.id}>{c.name} ({c.phone || c.email || 'No contact'})</option>
                ))}
              </select>
            </div>

            {/* Date & Time Slot */}
            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-1.5">
                <label className="block text-[10px] font-black text-neutral-400 dark:text-neutral-500 uppercase tracking-widest mb-1.5">Work Date</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={e => setDate(e.target.value)}
                    className="w-full text-xs pl-9 pr-3 py-2.5 border border-neutral-200 dark:border-neutral-800 rounded-xl bg-neutral-50 dark:bg-neutral-900 text-neutral-800 dark:text-neutral-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black text-neutral-400 dark:text-neutral-500 uppercase tracking-widest mb-1.5">Arrival Start</label>
                <div className="relative">
                  <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                  <input
                    type="time"
                    required
                    value={time}
                    onChange={e => setTime(e.target.value)}
                    className="w-full text-xs pl-9 pr-3 py-2.5 border border-neutral-200 dark:border-neutral-800 rounded-xl bg-neutral-50 dark:bg-neutral-900 text-neutral-800 dark:text-neutral-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black text-neutral-400 dark:text-neutral-500 uppercase tracking-widest mb-1.5">Arrival End</label>
                <div className="relative">
                  <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                  <input
                    type="time"
                    required
                    value={endTime}
                    onChange={e => setEndTime(e.target.value)}
                    className="w-full text-xs pl-9 pr-3 py-2.5 border border-neutral-200 dark:border-neutral-800 rounded-xl bg-neutral-50 dark:bg-neutral-900 text-neutral-800 dark:text-neutral-100"
                  />
                </div>
              </div>
            </div>

            {/* Service Multi Selection */}
            <div>
              <label className="block text-[10px] font-black text-neutral-400 dark:text-neutral-500 uppercase tracking-widest mb-1.5">Add Services</label>
              <div className="flex gap-2">
                <select
                  value={selectedServiceInput}
                  onChange={e => setSelectedServiceInput(e.target.value)}
                  className="flex-1 text-xs rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 px-3.5 py-2.5 text-neutral-800 dark:text-neutral-100"
                >
                  <option value="">-- Choose Service --</option>
                  {data.services?.map(s => (
                    <option key={s.id} value={s.service_name || s.name}>{s.service_name || s.name}</option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={handleAddService}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold uppercase tracking-wider rounded-xl cursor-pointer"
                >
                  Add
                </button>
              </div>

              {/* Active list display */}
              {services.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2.5 p-2 bg-neutral-50 dark:bg-neutral-900/40 border border-neutral-150 dark:border-neutral-850 rounded-xl">
                  {services.map(srv => (
                    <span 
                      key={srv} 
                      className="inline-flex items-center gap-1 px-2.5 py-1 bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-[10px] font-bold rounded-lg text-neutral-700 dark:text-neutral-300"
                    >
                      {srv}
                      <button 
                        type="button"
                        onClick={() => handleRemoveService(srv)}
                        className="text-neutral-400 hover:text-red-500 font-extrabold"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Crew & Vehicle Assignment */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-black text-neutral-400 dark:text-neutral-500 uppercase tracking-widest mb-1.5">Assign Crew</label>
                <input
                  type="text"
                  value={crew}
                  onChange={e => setCrew(e.target.value)}
                  placeholder="Crew Alpha, Tech name..."
                  className="w-full text-xs rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 px-3.5 py-2.5 text-neutral-800 dark:text-neutral-100"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black text-neutral-400 dark:text-neutral-500 uppercase tracking-widest mb-1.5">Assign Vehicle</label>
                <input
                  type="text"
                  value={vehicle}
                  onChange={e => setVehicle(e.target.value)}
                  placeholder="Truck 1, Van B..."
                  className="w-full text-xs rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 px-3.5 py-2.5 text-neutral-800 dark:text-neutral-100"
                />
              </div>
            </div>

            {/* Pricing, Status, Priority */}
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-[10px] font-black text-neutral-400 dark:text-neutral-500 uppercase tracking-widest mb-1.5">Total Price ($)</label>
                <input
                  type="number"
                  required
                  value={estimateTotal}
                  onChange={e => setEstimateTotal(Number(e.target.value))}
                  className="w-full text-xs rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 px-3.5 py-2.5 text-neutral-800 dark:text-neutral-100"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black text-neutral-400 dark:text-neutral-500 uppercase tracking-widest mb-1.5">Initial Status</label>
                <select
                  value={status}
                  onChange={e => setStatus(e.target.value as JobStatus)}
                  className="w-full text-xs rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 px-3.5 py-2.5 text-neutral-800 dark:text-neutral-100"
                >
                  <option value="Scheduled">Scheduled</option>
                  <option value="Dispatched">Dispatched</option>
                  <option value="On Route">On Route</option>
                  <option value="In Progress">In Progress</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-black text-neutral-400 dark:text-neutral-500 uppercase tracking-widest mb-1.5">Priority</label>
                <select
                  value={priority}
                  onChange={e => setPriority(e.target.value)}
                  className="w-full text-xs rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 px-3.5 py-2.5 text-neutral-800 dark:text-neutral-100"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Urgent">Urgent</option>
                </select>
              </div>
            </div>

            {/* Internal Notes */}
            <div>
              <label className="block text-[10px] font-black text-neutral-400 dark:text-neutral-500 uppercase tracking-widest mb-1.5">Internal Instructions / Notes</label>
              <textarea
                value={internalNotes}
                onChange={e => setInternalNotes(e.target.value)}
                placeholder="Job scope, parking directions, customer gate codes..."
                className="w-full text-xs rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 px-3.5 py-2.5 text-neutral-800 dark:text-neutral-100 h-20 resize-none"
              />
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-4 border-t border-neutral-100 dark:border-neutral-800 justify-end">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-750 text-neutral-700 dark:text-neutral-300 text-xs font-bold rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-black uppercase tracking-wider rounded-xl cursor-pointer flex items-center gap-1.5 shadow-md"
              >
                <Plus className="w-4 h-4" /> Book Job
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
