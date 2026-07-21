import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../../store/DataContext';
import { Card, CardContent, Button, Input, Badge, Dialog, Label, Textarea } from '../../components/ui';
import { format, parseISO } from 'date-fns';
import { Search, Plus, CheckCircle2, UploadCloud } from 'lucide-react';

export default function Leads() {
  const { data, addRecord } = useAppStore();
  const services = data.settings.services || [];
  
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [newLead, setNewLead] = useState({ 
    name: '', phone: '', email: '', 
    address: '', city: '', zipCode: '', 
    serviceType: services[0]?.name || '', 
    leadSource: 'Website',
    priority: 'Normal',
    preferredDate: '',
    preferredTime: 'Morning',
    notes: ''
  });

  useEffect(() => {
    if (services.length > 0 && !newLead.serviceType) {
      setNewLead(prev => ({
        ...prev,
        serviceType: services[0].name
      }));
    }
  }, [services, newLead.serviceType]);

  const filteredLeads = data.leads.filter(lead => 
    (lead.name && lead.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (lead.phone && lead.phone.includes(searchTerm)) ||
    (lead.serviceType && lead.serviceType.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'New': return 'warning';
      case 'Contacted': return 'info';
      case 'Quoted': return 'default';
      case 'Won': return 'success';
      case 'Lost': return 'danger';
      default: return 'default';
    }
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await addRecord('leads', {
      ...newLead,
      status: 'New',
    });
    setIsAddOpen(false);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
    setNewLead({ 
      name: '', phone: '', email: '', 
      address: '', city: '', zipCode: '', 
      serviceType: services[0]?.name || '', 
      leadSource: 'Website',
      priority: 'Normal',
      preferredDate: '',
      preferredTime: 'Morning',
      notes: ''
    });
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {showToast && (
        <div className="fixed bottom-4 right-4 bg-green-600 text-white px-4 py-3 rounded-xl shadow-lg flex items-center space-x-2 z-50 animate-in slide-in-from-bottom-5">
          <CheckCircle2 className="w-5 h-5 text-white" />
          <span className="font-semibold">Lead Created Successfully</span>
        </div>
      )}

      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 dark:text-white tracking-tight">Leads</h1>
          <p className="text-neutral-500 dark:text-neutral-400 text-sm mt-1">Manage and track your service inquiries and sales pipeline</p>
        </div>
      </div>

      {/* FILTER & ADD BUTTON */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="relative w-full max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400 dark:text-neutral-500" />
          <Input 
            className="pl-9 bg-white dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800 rounded-xl" 
            placeholder="Search leads by name, phone, or service..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Button onClick={() => setIsAddOpen(true)} className="shrink-0 rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-sm">
          <Plus className="mr-2 h-4 w-4" />
          Add Lead
        </Button>
      </div>

      {/* DIALOG FOR ADDING LEAD */}
      <Dialog isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} title="Add New Lead">
        <form onSubmit={handleAddSubmit} className="space-y-6 max-h-[80vh] overflow-y-auto pr-2 custom-scrollbar">
          
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-neutral-900 dark:text-white border-b border-neutral-100 dark:border-neutral-800 pb-2">Customer Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>Full Name</Label>
                <Input required value={newLead.name} onChange={e=>setNewLead({...newLead, name: e.target.value})} placeholder="John Doe" className="mt-1" />
              </div>
              <div>
                <Label>Phone Number</Label>
                <Input required value={newLead.phone} onChange={e=>setNewLead({...newLead, phone: e.target.value})} placeholder="(555) 123-4567" className="mt-1" />
              </div>
              <div className="md:col-span-2">
                <Label>Email Address</Label>
                <Input type="email" value={newLead.email} onChange={e=>setNewLead({...newLead, email: e.target.value})} placeholder="john@example.com" className="mt-1" />
              </div>
              <div className="md:col-span-2">
                <Label>Service Address</Label>
                <Input required value={newLead.address} onChange={e=>setNewLead({...newLead, address: e.target.value})} placeholder="123 Main St" className="mt-1" />
              </div>
              <div>
                <Label>City</Label>
                <Input required value={newLead.city} onChange={e=>setNewLead({...newLead, city: e.target.value})} placeholder="City" className="mt-1" />
              </div>
              <div>
                <Label>ZIP Code</Label>
                <Input required value={newLead.zipCode} onChange={e=>setNewLead({...newLead, zipCode: e.target.value})} placeholder="12345" className="mt-1" />
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-bold text-neutral-900 dark:text-white border-b border-neutral-100 dark:border-neutral-800 pb-2 mt-4">Job Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>Service Type</Label>
                <select 
                  className="flex h-10 w-full rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 px-3 py-2 text-sm text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all mt-1"
                  value={newLead.serviceType}
                  onChange={e=>setNewLead({...newLead, serviceType: e.target.value})}
                >
                  {services.map(s => (
                    <option key={s.id} value={s.service_name}>{s.service_name}</option>
                  ))}
                </select>
              </div>
              <div>
                <Label>Lead Source</Label>
                <select 
                  className="flex h-10 w-full rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 px-3 py-2 text-sm text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all mt-1"
                  value={newLead.leadSource}
                  onChange={e=>setNewLead({...newLead, leadSource: e.target.value})}
                >
                  <option>Website</option>
                  <option>Google Ads</option>
                  <option>Facebook</option>
                  <option>Referral</option>
                  <option>Yelp</option>
                  <option>Phone Call</option>
                </select>
              </div>
              <div>
                <Label>Priority</Label>
                <select 
                  className="flex h-10 w-full rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 px-3 py-2 text-sm text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all mt-1"
                  value={newLead.priority}
                  onChange={e=>setNewLead({...newLead, priority: e.target.value})}
                >
                  <option>Low</option>
                  <option>Normal</option>
                  <option>High</option>
                  <option>Urgent</option>
                </select>
              </div>

              <div>
                <Label>Preferred Date</Label>
                <Input type="date" value={newLead.preferredDate} onChange={e=>setNewLead({...newLead, preferredDate: e.target.value})} className="mt-1" />
              </div>
              <div>
                <Label>Preferred Time</Label>
                <select 
                  className="flex h-10 w-full rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 px-3 py-2 text-sm text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all mt-1"
                  value={newLead.preferredTime}
                  onChange={e=>setNewLead({...newLead, preferredTime: e.target.value})}
                >
                  <option>Morning</option>
                  <option>Afternoon</option>
                  <option>Evening</option>
                </select>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Notes</Label>
            <Textarea 
              className="h-24 bg-white dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800 rounded-xl"
              value={newLead.notes} 
              onChange={e=>setNewLead({...newLead, notes: e.target.value})} 
              placeholder="Any specific details about the service job..."
            />
          </div>

          <div className="space-y-2">
            <Label>Upload Photos (Optional)</Label>
            <div className="border-2 border-dashed border-neutral-200 dark:border-neutral-700 rounded-xl p-6 flex flex-col items-center justify-center text-neutral-500 dark:text-neutral-400 bg-neutral-50 dark:bg-neutral-900/50 hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors cursor-pointer group">
              <UploadCloud className="h-8 w-8 mb-2 text-neutral-400 group-hover:text-blue-500 transition-colors" />
              <p className="text-sm font-semibold">Click or drag photos to upload</p>
              <input type="file" multiple className="hidden" />
            </div>
          </div>

           <Button type="submit" className="w-full mt-6 py-4 text-base font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-xl">Save Lead</Button>
        </form>
      </Dialog>

      {/* LEADS LIST TABLE */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto rounded-xl">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-neutral-50 dark:bg-neutral-900/50 border-b border-neutral-200 dark:border-neutral-800 text-neutral-500 dark:text-neutral-400 sticky top-0 z-10">
                <tr>
                  <th className="px-6 py-4 font-semibold text-xs uppercase tracking-wider">Name</th>
                  <th className="px-6 py-4 font-semibold text-xs uppercase tracking-wider">Contact</th>
                  <th className="px-6 py-4 font-semibold text-xs uppercase tracking-wider">Service</th>
                  <th className="px-6 py-4 font-semibold text-xs uppercase tracking-wider">Date</th>
                  <th className="px-6 py-4 font-semibold text-xs uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-right font-semibold text-xs uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
                {filteredLeads.map(lead => (
                  <tr key={lead.id} onClick={() => navigate(`/admin/leads/${lead.id}`)} className="hover:bg-neutral-50 dark:hover:bg-neutral-800/30 transition-colors cursor-pointer">
                    <td className="px-6 py-4 font-semibold text-neutral-900 dark:text-white">{lead.name}</td>
                    <td className="px-6 py-4">
                      <div className="text-neutral-700 dark:text-neutral-300 font-medium">{lead.phone}</div>
                      <div className="text-neutral-400 text-xs">{lead.email}</div>
                    </td>
                    <td className="px-6 py-4 text-neutral-700 dark:text-neutral-300 font-medium">{lead.serviceType}</td>
                    <td className="px-6 py-4 text-neutral-500">
                      {format(parseISO(lead.createdAt), 'MMM d, yyyy')}
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={getStatusColor(lead.status) as any}>{lead.status}</Badge>
                    </td>
                    <td className="px-6 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                      <Button variant="ghost" size="sm" onClick={() => navigate(`/admin/leads/${lead.id}`)} className="text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/10 rounded-lg">View</Button>
                    </td>
                  </tr>
                ))}
                {filteredLeads.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-neutral-400">
                      No leads found.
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
