import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../../store/DataContext';
import { Card, CardContent, Button, Input, Dialog, Label } from '../../components/ui';
import { format, parseISO } from 'date-fns';
import { Search, Plus } from 'lucide-react';
import { formatCurrency } from '../../lib/utils';

export default function Customers() {
  const { data, addRecord } = useAppStore();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newCust, setNewCust] = useState({ name: '', phone: '', email: '', address: '' });

  const filteredCustomers = data.customers.filter(customer => 
      (customer.name && customer.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (customer.phone && customer.phone.includes(searchTerm)) ||
      (customer.email && customer.email.toLowerCase().includes(searchTerm.toLowerCase()))
  ).map(customer => {
    const customerInvoices = data.invoices.filter(inv => inv.customerId === customer.id && inv.status === 'Paid');
    const totalRevenue = customerInvoices.reduce((sum, inv) => sum + (Number(inv.total || inv.amount) || 0), 0);
    return { ...customer, totalRevenue };
  });

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const names = newCust.name.split(' ');
    const firstName = names[0];
    const lastName = names.slice(1).join(' ');

    addRecord('customers', {
      id: `C${Date.now()}`,
      firstName,
      lastName,
      name: newCust.name,
      phone: newCust.phone,
      email: newCust.email,
      address: newCust.address,
      notes: '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
    setIsAddOpen(false);
    setNewCust({ name: '', phone: '', email: '', address: '' });
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* HEADER SECTION */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 dark:text-white tracking-tight">Customers</h1>
        <p className="text-neutral-500 dark:text-neutral-400 text-sm mt-1">Manage and view histories for your customer profiles</p>
      </div>

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="relative w-full max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400 dark:text-neutral-500" />
          <Input 
            className="pl-9 bg-white dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800 rounded-xl" 
            placeholder="Search customers by name, email or phone..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Button onClick={() => setIsAddOpen(true)} className="shrink-0 rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-sm">
          <Plus className="mr-2 h-4 w-4" />
          Add Customer
        </Button>
      </div>
      
      <Dialog isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} title="Add New Customer">
        <form onSubmit={handleAddSubmit} className="space-y-4">
           <div>
             <Label>Full Name</Label>
             <Input required value={newCust.name} onChange={e=>setNewCust({...newCust, name: e.target.value})} className="mt-1" placeholder="Jane Smith" />
           </div>
           <div>
             <Label>Phone Number</Label>
             <Input required value={newCust.phone} onChange={e=>setNewCust({...newCust, phone: e.target.value})} className="mt-1" placeholder="(555) 019-2834" />
           </div>
           <div>
             <Label>Email Address</Label>
             <Input required type="email" value={newCust.email} onChange={e=>setNewCust({...newCust, email: e.target.value})} className="mt-1" placeholder="jane@example.com" />
           </div>
           <div>
             <Label>Service Address</Label>
             <Input required value={newCust.address} onChange={e=>setNewCust({...newCust, address: e.target.value})} className="mt-1" placeholder="789 Maple Ave" />
           </div>
           <Button type="submit" className="w-full mt-6 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl">Save Customer</Button>
        </form>
      </Dialog>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto rounded-xl">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-neutral-50 dark:bg-neutral-900/50 border-b border-neutral-200 dark:border-neutral-800 text-neutral-500 dark:text-neutral-400 sticky top-0 z-10">
                <tr>
                  <th className="px-6 py-4 font-semibold text-xs uppercase tracking-wider">Customer Name</th>
                  <th className="px-6 py-4 font-semibold text-xs uppercase tracking-wider">Contact Details</th>
                  <th className="px-6 py-4 font-semibold text-xs uppercase tracking-wider">Address</th>
                  <th className="px-6 py-4 font-semibold text-xs uppercase tracking-wider">Total Revenue</th>
                  <th className="px-6 py-4 text-right font-semibold text-xs uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
                {filteredCustomers.map(customer => (
                  <tr key={customer.id} onClick={() => navigate(`/admin/customers/${customer.id}`)} className="hover:bg-neutral-50 dark:hover:bg-neutral-800/30 transition-colors cursor-pointer">
                    <td className="px-6 py-4 font-bold text-neutral-900 dark:text-white">{customer.name}</td>
                    <td className="px-6 py-4">
                      <div className="text-neutral-700 dark:text-neutral-300 font-medium">{customer.phone}</div>
                      <div className="text-neutral-400 text-xs">{customer.email}</div>
                    </td>
                    <td className="px-6 py-4 text-neutral-500 max-w-[200px] truncate">{customer.address}</td>
                    <td className="px-6 py-4 font-bold text-emerald-600 dark:text-emerald-400">
                      {formatCurrency(customer.totalRevenue)}
                    </td>
                    <td className="px-6 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                      <Button variant="ghost" size="sm" onClick={() => navigate(`/admin/customers/${customer.id}`)} className="text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/10 rounded-lg">View Profile</Button>
                    </td>
                  </tr>
                ))}
                {filteredCustomers.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-neutral-400">
                      No customers found.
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
