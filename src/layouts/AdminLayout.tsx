import React, { useState } from 'react';
import { Outlet, Link, useLocation, Navigate, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, Users, UserSquare, FileText, 
  Briefcase, Calendar, Receipt, FileStack, 
  Settings, LogOut, Truck, PieChart, Loader2, Menu, X,
  Sun, Moon, Bell, Search, Wrench, Globe
} from 'lucide-react';
import { cn } from '../lib/utils';
import { useAppStore } from '../store/DataContext';
import { useAuth } from '../store/AuthContext';
import { useTheme } from '../store/ThemeContext';
import { supabase } from '../lib/supabase';
import { toast } from 'react-hot-toast';

const sidebarLinks = [
  { name: 'Dashboard', href: '/admin', icon: LayoutDashboard },
  { name: 'Leads', href: '/admin/leads', icon: Users },
  { name: 'Customers', href: '/admin/customers', icon: UserSquare },
  { name: 'Estimates', href: '/admin/estimates', icon: FileText },
  { name: 'Jobs', href: '/admin/jobs', icon: Briefcase },
  { name: 'Schedule', href: '/admin/schedule', icon: Calendar },
  { name: 'Invoices', href: '/admin/invoices', icon: Receipt },
  { name: 'Documents', href: '/admin/documents', icon: FileStack },
  { name: 'Services', href: '/admin/services', icon: Wrench },
  { name: 'Website Builder', href: '/admin/website-builder', icon: Globe },
  { name: 'Reports', href: '/admin/reports', icon: PieChart },
  { name: 'Settings', href: '/admin/settings', icon: Settings },
];

export function AdminLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { data } = useAppStore();
  const { session, profile, loading } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [notifications, setNotifications] = useState([
    { id: '1', title: 'New Lead Assigned', message: 'Lead John Smith was assigned to you', time: '5m ago', read: false },
    { id: '2', title: 'Job Completed', message: 'Job #J-108 has been marked as Completed', time: '1h ago', read: false },
    { id: '3', title: 'Invoice Paid', message: 'Invoice #INV-2041 was paid by credit card', time: '3h ago', read: false },
  ]);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  const unreadCount = notifications.filter(n => !n.read).length;

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    toast.success('All notifications marked as read');
  };

  const clearNotifications = () => {
    setNotifications([]);
    toast.success('Notifications cleared');
  };

  const handleNotificationClick = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const deleteNotification = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    toast.success('Logged Out Successfully');
    navigate('/login');
  };

  if (loading) {
     return (
       <div className="flex h-screen items-center justify-center bg-slate-50 dark:bg-neutral-950 transition-colors">
         <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
       </div>
     );
  }

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  const closeSidebar = () => setIsSidebarOpen(false);

  return (
    <div className="flex h-screen w-full bg-slate-50 dark:bg-neutral-950 overflow-hidden text-neutral-800 dark:text-neutral-200 transition-colors">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-neutral-900/40 dark:bg-black/80 lg:hidden backdrop-blur-xs" 
          onClick={closeSidebar}
        />
      )}

      {/* Sidebar */}
      <aside className={cn(
        "fixed inset-y-0 left-0 z-50 w-64 border-r border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 flex flex-col shrink-0 flex-shrink-0 transition-transform duration-300 ease-in-out lg:static lg:translate-x-0 shadow-sm",
        isSidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="h-16 flex items-center justify-between px-6 border-b border-neutral-200 dark:border-neutral-800">
          <Link to="/admin" className="flex items-center space-x-2 text-neutral-900 dark:text-white overflow-hidden" onClick={closeSidebar}>
            {data.settings.companyLogo ? (
                <img src={data.settings.companyLogo} alt="Logo" className="w-6 h-6 object-contain rounded-md" />
            ) : (
                <Truck className="h-6 w-6 text-blue-600" />
            )}
            <span className="font-bold tracking-tight text-base sm:text-lg truncate whitespace-nowrap">{data.settings.companyName || 'ServiceFlow'}</span>
          </Link>
          <button className="lg:hidden text-neutral-400 hover:text-neutral-900 dark:hover:text-white" onClick={closeSidebar}>
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1 custom-scrollbar">
          {sidebarLinks.map((link) => {
            const isActive = location.pathname === link.href || (link.href !== '/admin' && location.pathname.startsWith(link.href));
            return (
              <Link
                key={link.name}
                to={link.href}
                onClick={closeSidebar}
                className={cn(
                  "flex items-center space-x-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150",
                  isActive 
                    ? "bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 font-semibold" 
                    : "text-neutral-500 dark:text-neutral-400 hover:bg-neutral-50 dark:hover:bg-neutral-800/40 hover:text-neutral-900 dark:hover:text-neutral-100"
                )}
              >
                <link.icon className={cn("h-4 w-4 transition-colors", isActive ? "text-blue-600 dark:text-blue-400" : "text-neutral-400 dark:text-neutral-500")} />
                <span>{link.name}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-neutral-200 dark:border-neutral-800 space-y-1 bg-neutral-50/50 dark:bg-neutral-900/30">
          <Link to="/" className="flex items-center space-x-3 px-3 py-2 rounded-xl text-xs font-medium text-neutral-500 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 hover:text-neutral-900 dark:hover:text-white transition-colors">
            <LogOut className="h-4 w-4 text-neutral-400 dark:text-neutral-500" />
            <span>Go to Website</span>
          </Link>
          <button onClick={handleLogout} className="w-full flex items-center space-x-3 px-3 py-2 rounded-xl text-xs font-medium text-neutral-500 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 hover:text-neutral-900 dark:hover:text-white transition-colors cursor-pointer text-left">
            <LogOut className="h-4 w-4 text-neutral-400 dark:text-neutral-500" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden w-full min-w-0">
        <header className="h-16 border-b border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 flex items-center justify-between px-4 sm:px-8 shrink-0 transition-colors shadow-xs">
          <div className="flex items-center space-x-4 flex-1">
            <button 
              className="lg:hidden text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
              onClick={() => setIsSidebarOpen(true)}
            >
              <Menu className="w-5 h-5" />
            </button>
            
            <h1 className="text-base sm:text-lg font-semibold text-neutral-900 dark:text-white capitalize hidden md:block">
              {location.pathname.split('/').pop() || 'Dashboard'}
            </h1>

            {/* Topbar Search */}
            <div className="relative max-w-xs w-full hidden sm:block">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-neutral-400 dark:text-neutral-500" />
              <input 
                type="text" 
                placeholder="Search resources, users..." 
                className="w-full bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-white pl-9 pr-4 py-1.5 rounded-xl border border-neutral-200 dark:border-neutral-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-xs transition-all"
              />
            </div>
          </div>

          <div className="flex items-center space-x-2 sm:space-x-4 shrink-0">
             {/* Notification Bell with Dropdown */}
             <div className="relative">
               <button 
                 onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                 className="relative p-2 text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white hover:bg-neutral-50 dark:hover:bg-neutral-800 rounded-xl transition-colors cursor-pointer"
                 title="Notifications"
               >
                 <Bell className="w-5 h-5" />
                 {unreadCount > 0 && (
                   <span className="absolute top-1.5 right-1.5 h-2.5 w-2.5 rounded-full bg-blue-600 ring-2 ring-white dark:ring-neutral-900 animate-pulse" />
                 )}
               </button>

               {isNotificationsOpen && (
                 <>
                   {/* Backdrop to close */}
                   <div className="fixed inset-0 z-10" onClick={() => setIsNotificationsOpen(false)} />
                   
                   {/* Dropdown Container */}
                   <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl shadow-xl z-20 overflow-hidden py-1">
                     <div className="flex items-center justify-between px-4 py-3 border-b border-neutral-100 dark:border-neutral-800">
                       <div className="flex items-center gap-1.5">
                         <span className="font-semibold text-neutral-900 dark:text-white text-sm">Notifications</span>
                         {unreadCount > 0 && (
                           <span className="bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 text-[10px] font-bold px-2 py-0.5 rounded-full">
                             {unreadCount} new
                           </span>
                         )}
                       </div>
                       <div className="flex gap-2">
                         {notifications.length > 0 && (
                           <>
                             <button 
                               onClick={markAllAsRead} 
                               className="text-xs text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                             >
                               Read All
                             </button>
                             <span className="text-neutral-200 dark:text-neutral-700">|</span>
                             <button 
                               onClick={clearNotifications} 
                               className="text-xs text-neutral-500 hover:text-red-500 cursor-pointer"
                             >
                               Clear
                             </button>
                           </>
                         )}
                       </div>
                     </div>

                     <div className="max-h-80 overflow-y-auto custom-scrollbar">
                       {notifications.length > 0 ? (
                         <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
                           {notifications.map((n) => (
                             <div 
                               key={n.id} 
                               onClick={() => handleNotificationClick(n.id)}
                               className={cn(
                                 "p-4 hover:bg-neutral-50 dark:hover:bg-neutral-800/40 transition-colors cursor-pointer relative group flex items-start gap-3",
                                 !n.read && "bg-blue-50/30 dark:bg-blue-900/5"
                               )}
                             >
                               <div className={cn(
                                 "w-2 h-2 rounded-full mt-1.5 shrink-0 transition-all",
                                 n.read ? "bg-transparent" : "bg-blue-600"
                               )} />
                               
                               <div className="flex-1 min-w-0">
                                 <p className="text-xs font-semibold text-neutral-900 dark:text-white truncate">
                                   {n.title}
                                 </p>
                                 <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5 break-words line-clamp-2">
                                   {n.message}
                                 </p>
                                 <span className="text-[10px] text-neutral-400 dark:text-neutral-500 mt-1 block">
                                   {n.time}
                                 </span>
                               </div>

                               <button 
                                 onClick={(e) => deleteNotification(e, n.id)}
                                 className="opacity-0 group-hover:opacity-100 p-1 text-neutral-400 hover:text-red-500 dark:text-neutral-500 dark:hover:text-red-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded transition-opacity"
                                 title="Remove"
                               >
                                 <X className="w-3.5 h-3.5" />
                               </button>
                             </div>
                           ))}
                         </div>
                       ) : (
                         <div className="py-12 px-4 text-center">
                           <Bell className="w-8 h-8 mx-auto text-neutral-300 dark:text-neutral-700 mb-3" />
                           <p className="text-sm font-semibold text-neutral-700 dark:text-neutral-300">
                             All caught up!
                           </p>
                           <p className="text-xs text-neutral-400 dark:text-neutral-500 mt-1">
                             You have no new notifications.
                           </p>
                         </div>
                       )}
                     </div>
                   </div>
                 </>
               )}
             </div>

             {/* Theme Toggle */}
             <button 
               onClick={toggleTheme}
               className="p-2 text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white hover:bg-neutral-50 dark:hover:bg-neutral-800 rounded-xl transition-colors cursor-pointer"
               title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
             >
               {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
             </button>

             <div className="h-6 w-[1px] bg-neutral-200 dark:bg-neutral-800 hidden sm:block" />

             {/* User Avatar & Info */}
             <div className="flex items-center space-x-2.5">
               <div className="text-right hidden sm:block">
                   <div className="text-xs sm:text-sm font-semibold text-neutral-900 dark:text-white leading-tight">{profile?.full_name || session.user.email}</div>
                   <div className="text-[10px] text-neutral-500 dark:text-neutral-400 uppercase tracking-wider font-medium">{profile?.business_name || 'Administrator'}</div>
               </div>
               <div className="h-9 w-9 rounded-xl bg-blue-600/10 dark:bg-blue-600/20 border border-blue-200 dark:border-blue-800/30 flex items-center justify-center font-bold text-sm text-blue-600 dark:text-blue-400 shrink-0">
                 {profile?.full_name ? profile.full_name[0].toUpperCase() : session.user.email?.[0].toUpperCase() || 'A'}
               </div>
             </div>
          </div>
        </header>
        
        <div className="flex-1 overflow-y-auto p-4 sm:p-8 relative custom-scrollbar bg-slate-50 dark:bg-neutral-950 transition-colors">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
