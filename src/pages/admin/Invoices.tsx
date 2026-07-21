import React, { useState } from 'react';
import { useAppStore } from '../../store/DataContext';
import { Card, CardContent, Button, Input, Badge, Dialog } from '../../components/ui';
import { format, parseISO, isAfter, isBefore, startOfMonth } from 'date-fns';
import { Search, Eye, Download, Send, Copy, Trash, FileText, CheckCircle2, AlertCircle, DollarSign, ArrowRight, Plus } from 'lucide-react';
import { formatCurrency } from '../../lib/utils';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { InvoiceBuilder } from '../../components/InvoiceBuilder';

export default function Invoices() {
  const { data, updateRecord, deleteRecord, addRecord } = useAppStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [deleteModal, setDeleteModal] = useState<string | null>(null);
  const [isBuilderOpen, setIsBuilderOpen] = useState(false);
  const navigate = useNavigate();

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'Draft': return 'default';
      case 'Sent': return 'info';
      case 'Viewed': return 'warning';
      case 'Partially Paid': return 'warning';
      case 'Paid': return 'success';
      case 'Overdue': return 'danger';
      case 'Cancelled': return 'danger';
      default: return 'default';
    }
  };

  const filteredInvoices = data.invoices.filter(inv => {
    const customer = data.customers.find(c => c.id === inv.customerId);
    const job = data.jobs.find(j => j.id === inv.jobId);
    
    const searchLower = searchTerm.toLowerCase();
    const matchesSearch = 
       (inv.invoiceNumber && inv.invoiceNumber.toLowerCase().includes(searchLower)) ||
       (customer?.name || '').toLowerCase().includes(searchLower) ||
       (job?.jobNumber || '').toLowerCase().includes(searchLower);

    const isInvOverdue = isBefore(parseISO(inv.dueDate), new Date()) && !['Paid', 'Cancelled'].includes(inv.status);
    const displayStatus = isInvOverdue ? 'Overdue' : inv.status;
    
    const matchesStatus = statusFilter === 'All' || displayStatus === statusFilter;
    
    return matchesSearch && matchesStatus;
  }).sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  // Dashboard Stats
  const totalRevenue = data.invoices.filter(i => i.status === 'Paid').reduce((sum, i) => sum + (i.total || i.amount || 0), 0);
  const paidCount = data.invoices.filter(i => i.status === 'Paid').length;
  const pendingPayments = data.invoices.filter(i => ['Draft', 'Sent', 'Viewed', 'Partially Paid'].includes(i.status)).reduce((sum, i) => sum + (i.total || i.amount || 0), 0);
  const overdueAmount = data.invoices.filter(i => i.status === 'Overdue' || (isBefore(parseISO(i.dueDate), new Date()) && !['Paid', 'Cancelled'].includes(i.status))).reduce((sum, i) => sum + (i.total || i.amount || 0), 0);
  
  const currentMonth = startOfMonth(new Date());
  const monthlyRevenue = data.invoices.filter(i => i.status === 'Paid' && isAfter(parseISO(i.createdAt), currentMonth)).reduce((sum, i) => sum + (i.total || i.amount || 0), 0);
  const averageInvoice = paidCount > 0 ? totalRevenue / paidCount : 0;

  const handleDeleteClick = (id: string) => {
      setDeleteModal(id);
  };

  const confirmDelete = () => {
      if(!deleteModal) return;
      deleteRecord('invoices', deleteModal);
      toast.success('Invoice Deleted');
      setDeleteModal(null);
  };

  const handleDuplicate = (id: string) => {
      const invToDuplicate = data.invoices.find(i => i.id === id);
      if(!invToDuplicate) return;
      const newInv = {
          ...invToDuplicate,
          id: `I${Date.now()}`,
          invoiceNumber: `INV-${Date.now().toString().slice(-4)}`,
          status: 'Draft' as const,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
      };
      addRecord('invoices', newInv);
      toast.success('Invoice Duplicated');
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* HEADER AREA */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
         <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 dark:text-white tracking-tight">Invoices</h1>
            <p className="text-neutral-500 dark:text-neutral-400 text-sm mt-1">Generate invoices, trace pending cash flows and accept client payments</p>
         </div>
         <Button onClick={() => setIsBuilderOpen(true)} className="shrink-0 rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-sm">
            <Plus className="w-4 h-4 mr-2" /> Create Invoice
         </Button>
      </div>

      {/* KPI GRID */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <Card>
             <CardContent className="p-4">
                <div className="flex items-center space-x-2 text-neutral-400 mb-1">
                    <DollarSign className="w-3.5 h-3.5" />
                    <span className="text-[10px] uppercase font-bold tracking-wider">Total Revenue</span>
                </div>
                <div className="text-lg font-bold text-neutral-900 dark:text-white">{formatCurrency(totalRevenue)}</div>
             </CardContent>
          </Card>
          <Card>
             <CardContent className="p-4">
                <div className="flex items-center space-x-2 text-emerald-500 mb-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span className="text-[10px] uppercase font-bold tracking-wider">Paid Invoices</span>
                </div>
                <div className="text-lg font-bold text-neutral-900 dark:text-white">{paidCount}</div>
             </CardContent>
          </Card>
          <Card>
             <CardContent className="p-4">
                <div className="flex items-center space-x-2 text-blue-500 mb-1">
                    <FileText className="w-3.5 h-3.5" />
                    <span className="text-[10px] uppercase font-bold tracking-wider">Pending</span>
                </div>
                <div className="text-lg font-bold text-neutral-900 dark:text-white">{formatCurrency(pendingPayments)}</div>
             </CardContent>
          </Card>
          <Card>
             <CardContent className="p-4">
                <div className="flex items-center space-x-2 text-red-500 mb-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span className="text-[10px] uppercase font-bold tracking-wider">Overdue</span>
                </div>
                <div className="text-lg font-bold text-red-500">{formatCurrency(overdueAmount)}</div>
             </CardContent>
          </Card>
          <Card>
             <CardContent className="p-4">
                <div className="flex items-center space-x-2 text-purple-500 mb-1">
                    <DollarSign className="w-3.5 h-3.5" />
                    <span className="text-[10px] uppercase font-bold tracking-wider">Monthly Rev</span>
                </div>
                <div className="text-lg font-bold text-neutral-900 dark:text-white">{formatCurrency(monthlyRevenue)}</div>
             </CardContent>
          </Card>
          <Card>
             <CardContent className="p-4">
                <div className="flex items-center space-x-2 text-neutral-400 mb-1">
                    <DollarSign className="w-3.5 h-3.5" />
                    <span className="text-[10px] uppercase font-bold tracking-wider">Avg Invoice</span>
                </div>
                <div className="text-lg font-bold text-neutral-900 dark:text-white">{formatCurrency(averageInvoice)}</div>
             </CardContent>
          </Card>
      </div>

      {/* FILTER & SEARCH */}
      <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4 bg-neutral-50 dark:bg-neutral-900/40 p-4 rounded-2xl border border-neutral-100 dark:border-neutral-800">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400 dark:text-neutral-500" />
          <Input 
            className="pl-9 bg-white dark:bg-neutral-950 border-neutral-200 dark:border-neutral-800 rounded-xl" 
            placeholder="Search by invoice, customer, or job..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="shrink-0">
            <select 
              className="bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 text-neutral-900 dark:text-white rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-full sm:w-auto"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Statuses</option>
              <option value="Draft">Draft</option>
              <option value="Sent">Sent</option>
              <option value="Viewed">Viewed</option>
              <option value="Paid">Paid</option>
              <option value="Partially Paid">Partially Paid</option>
              <option value="Overdue">Overdue</option>
              <option value="Cancelled">Cancelled</option>
            </select>
        </div>
      </div>

      {/* TABLE */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto rounded-xl">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-neutral-50 dark:bg-neutral-900/50 border-b border-neutral-200 dark:border-neutral-800 text-neutral-500 dark:text-neutral-400 sticky top-0 z-10">
                <tr>
                  <th className="px-6 py-4 font-semibold text-xs uppercase tracking-wider">Invoice #</th>
                  <th className="px-6 py-4 font-semibold text-xs uppercase tracking-wider">Customer</th>
                  <th className="px-6 py-4 font-semibold text-xs uppercase tracking-wider">Job</th>
                  <th className="px-6 py-4 font-semibold text-xs uppercase tracking-wider">Issue Date</th>
                  <th className="px-6 py-4 font-semibold text-xs uppercase tracking-wider">Due Date</th>
                  <th className="px-6 py-4 font-semibold text-xs uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 font-semibold text-xs uppercase tracking-wider">Amount</th>
                  <th className="px-6 py-4 text-right font-semibold text-xs uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
                {filteredInvoices.map(inv => {
                  const customer = data.customers.find(c => c.id === inv.customerId);
                  const job = data.jobs.find(j => j.id === inv.jobId);
                  const isInvOverdue = isBefore(parseISO(inv.dueDate), new Date()) && !['Paid', 'Cancelled'].includes(inv.status);
                  const displayStatus = isInvOverdue ? 'Overdue' : inv.status;

                  return (
                    <tr key={inv.id} className="hover:bg-neutral-50 dark:hover:bg-neutral-800/30 transition-colors group cursor-pointer" onClick={() => navigate(`/admin/invoices/${inv.id}`)}>
                      <td className="px-6 py-4 font-bold text-neutral-900 dark:text-white">{inv.invoiceNumber}</td>
                      <td className="px-6 py-4 text-neutral-800 dark:text-neutral-200 font-semibold">
                        {customer?.name || 'Unknown User'}
                      </td>
                      <td className="px-6 py-4 text-neutral-500 font-medium">
                        {job?.jobNumber || '-'}
                      </td>
                      <td className="px-6 py-4 text-neutral-500">
                        {format(parseISO(inv.date || inv.issueDate || inv.createdAt), 'MMM d, yyyy')}
                      </td>
                      <td className="px-6 py-4 text-neutral-500">
                        {format(parseISO(inv.dueDate), 'MMM d, yyyy')}
                      </td>
                      <td className="px-6 py-4">
                        <Badge variant={getStatusColor(displayStatus) as any}>{displayStatus}</Badge>
                      </td>
                      <td className="px-6 py-4 font-bold text-neutral-900 dark:text-white">
                        {formatCurrency(inv.total || inv.amount || 0)}
                      </td>
                       <td className="px-6 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end space-x-1 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                           <Button variant="ghost" size="icon" onClick={() => navigate(`/admin/invoices/${inv.id}`)} title="View Detail" className="rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800"><Eye className="w-4 h-4 text-neutral-500 hover:text-blue-500" /></Button>
                           <Button variant="ghost" size="icon" onClick={() => handleDuplicate(inv.id)} title="Duplicate" className="rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800"><Copy className="w-4 h-4 text-neutral-500 hover:text-amber-500" /></Button>
                           <Button variant="ghost" size="icon" onClick={() => handleDeleteClick(inv.id)} title="Delete" className="rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800"><Trash className="w-4 h-4 text-neutral-500 hover:text-red-500" /></Button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
                {filteredInvoices.length === 0 && (
                  <tr>
                    <td colSpan={8} className="px-6 py-12 text-center text-neutral-500">
                       <div className="flex flex-col items-center justify-center space-y-3">
                          <FileText className="w-12 h-12 text-neutral-400" />
                          <p>No invoices found matching your filters.</p>
                       </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Dialog isOpen={deleteModal !== null} onClose={() => setDeleteModal(null)} title="Delete Invoice">
         <div className="space-y-4">
            <p className="text-neutral-700 dark:text-neutral-300">Are you sure you want to delete this invoice? This action cannot be undone.</p>
            <div className="flex justify-end space-x-3 pt-4 border-t border-neutral-100 dark:border-neutral-800">
               <Button variant="outline" onClick={() => setDeleteModal(null)} className="rounded-xl">Cancel</Button>
               <Button variant="danger" onClick={confirmDelete} className="bg-red-600 hover:bg-red-700 text-white rounded-xl">Delete Invoice</Button>
            </div>
         </div>
      </Dialog>
      <InvoiceBuilder isOpen={isBuilderOpen} onClose={() => setIsBuilderOpen(false)} />
    </div>
  );
}
