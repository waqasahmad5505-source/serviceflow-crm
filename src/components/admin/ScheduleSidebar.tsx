import React, { useMemo } from 'react';
import { 
  format, 
  startOfMonth, 
  endOfMonth, 
  startOfWeek, 
  endOfWeek, 
  eachDayOfInterval, 
  isSameMonth, 
  addMonths, 
  subMonths, 
  isToday,
  isBefore,
  isAfter,
  parseISO,
  startOfToday
} from 'date-fns';
import { 
  ChevronLeft, 
  ChevronRight, 
  Search, 
  Filter, 
  X
} from 'lucide-react';
import { Job, Customer, Service } from '../../types';

interface ScheduleSidebarProps {
  miniMonth: Date;
  setMiniMonth: React.Dispatch<React.SetStateAction<Date>>;
  selectedDateFilter: string | null;
  setSelectedDateFilter: (date: string | null) => void;
  calendarRef: React.RefObject<any>;
  data: {
    jobs: Job[];
    customers: Customer[];
    services: Service[];
  };
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedStatus: string;
  setSelectedStatus: (status: string) => void;
  selectedService: string;
  setSelectedService: (service: string) => void;
  selectedCrew?: string;
  setSelectedCrew?: (crew: string) => void;
  selectedEmployee?: string;
  setSelectedEmployee?: (employee: string) => void;
  selectedLocation: string;
  setSelectedLocation: (loc: string) => void;
  selectedJobType?: string;
  setSelectedJobType?: (type: string) => void;
  selectedPriority?: string;
  setSelectedPriority?: (priority: string) => void;
  clearAllFilters: () => void;
  todayJobsCount: number;
  thisWeekJobsCount: number;
  unscheduledJobsCount?: number;
  completedJobsCount?: number;
  isSidebarOpen: boolean;
  setIsSidebarOpen: (open: boolean) => void;
}

export const ScheduleSidebar: React.FC<ScheduleSidebarProps> = ({
  miniMonth,
  setMiniMonth,
  selectedDateFilter,
  setSelectedDateFilter,
  calendarRef,
  data,
  searchQuery,
  setSearchQuery,
  selectedStatus,
  setSelectedStatus,
  selectedService,
  setSelectedService,
  selectedLocation,
  setSelectedLocation,
  clearAllFilters,
  todayJobsCount,
  thisWeekJobsCount,
  isSidebarOpen,
  setIsSidebarOpen
}) => {

  // Extract unique services
  const servicesList = useMemo(() => {
    const list = new Set<string>();
    data.services?.forEach(s => list.add(s.service_name || s.name));
    data.jobs?.forEach(j => j.services?.forEach(s => list.add(s)));
    return Array.from(list).filter(Boolean);
  }, [data.services, data.jobs]);

  // Extract unique active locations
  const locationsList = useMemo(() => {
    const list = new Set<string>();
    data.jobs?.forEach(j => {
      if (j.city) list.add(j.city);
    });
    return Array.from(list).filter(Boolean);
  }, [data.jobs]);

  // Check if any filter is active (only kept ones)
  const hasActiveFilters = useMemo(() => {
    return !!(searchQuery || selectedStatus || selectedService || selectedLocation || selectedDateFilter);
  }, [searchQuery, selectedStatus, selectedService, selectedLocation, selectedDateFilter]);

  // Dynamic calculations for Quick Stats (Overdue & Upcoming)
  const overdueJobsCount = useMemo(() => {
    return data.jobs?.filter(j => {
      if (j.status === 'Completed' || j.status === 'Cancelled') return false;
      if (!j.date) return false;
      try {
        return isBefore(parseISO(j.date), startOfToday());
      } catch (e) {
        return false;
      }
    }).length || 0;
  }, [data.jobs]);

  const upcomingJobsCount = useMemo(() => {
    return data.jobs?.filter(j => {
      if (j.status !== 'Scheduled') return false;
      if (!j.date) return false;
      try {
        return isAfter(parseISO(j.date), startOfToday());
      } catch (e) {
        return false;
      }
    }).length || 0;
  }, [data.jobs]);

  // Mini Calendar Calculations
  const startMonth = startOfMonth(miniMonth);
  const endMonth = endOfMonth(miniMonth);
  const startWeek = startOfWeek(startMonth, { weekStartsOn: 1 });
  const endWeek = endOfWeek(endMonth, { weekStartsOn: 1 });
  const days = eachDayOfInterval({ start: startWeek, end: endWeek });
  
  const weekdays = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

  return (
    <div className={`
      fixed inset-y-0 left-0 z-30 w-72 bg-white dark:bg-neutral-950 border-r border-neutral-200 dark:border-neutral-850 p-5 flex flex-col gap-6 overflow-y-auto custom-scrollbar transition-transform duration-300 lg:static lg:translate-x-0
      ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:flex'}
    `}>
      {/* Sidebar Mobile Header */}
      <div className="flex items-center justify-between lg:hidden border-b border-neutral-100 dark:border-neutral-850 pb-3">
        <h3 className="font-extrabold text-neutral-800 dark:text-neutral-100 text-sm tracking-tight uppercase">Control Deck</h3>
        <button 
          onClick={() => setIsSidebarOpen(false)}
          className="p-1 hover:bg-neutral-100 dark:hover:bg-neutral-900 rounded-lg text-neutral-400"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Mini Calendar Card */}
      <div className="bg-white dark:bg-neutral-900 border border-neutral-150 dark:border-neutral-850/80 rounded-2xl p-4 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <span className="font-extrabold text-xs text-neutral-800 dark:text-neutral-200 uppercase tracking-wider">
            {format(miniMonth, 'MMMM yyyy')}
          </span>
          <div className="flex items-center gap-1">
            <button 
              type="button"
              onClick={() => setMiniMonth(prev => subMonths(prev, 1))} 
              className="p-1 hover:bg-neutral-50 dark:hover:bg-neutral-800 rounded-lg text-neutral-500 border border-neutral-100 dark:border-neutral-800 shadow-xs cursor-pointer transition-colors"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button 
              type="button"
              onClick={() => {
                setMiniMonth(new Date());
                setSelectedDateFilter(format(new Date(), 'yyyy-MM-dd'));
                const api = calendarRef.current?.getApi();
                if (api) api.gotoDate(format(new Date(), 'yyyy-MM-dd'));
              }} 
              className="px-2 py-0.5 hover:bg-neutral-50 dark:hover:bg-neutral-800 rounded-lg text-[9px] font-black uppercase text-neutral-500 border border-neutral-100 dark:border-neutral-800 shadow-xs cursor-pointer transition-colors"
            >
              Today
            </button>
            <button 
              type="button"
              onClick={() => setMiniMonth(prev => addMonths(prev, 1))} 
              className="p-1 hover:bg-neutral-50 dark:hover:bg-neutral-800 rounded-lg text-neutral-500 border border-neutral-100 dark:border-neutral-800 shadow-xs cursor-pointer transition-colors"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
        
        {/* Weekday labels */}
        <div className="grid grid-cols-7 gap-y-1 text-center text-[10px] font-extrabold tracking-wider text-neutral-400 uppercase mb-2">
          {weekdays.map((wd, idx) => (
            <div key={idx} className="w-8 h-4 flex items-center justify-center">{wd}</div>
          ))}
        </div>
        
        {/* Days grid */}
        <div className="grid grid-cols-7 gap-y-1.5 gap-x-1 justify-items-center">
          {days.map((day, idx) => {
            const dateStr = format(day, 'yyyy-MM-dd');
            const isSelected = selectedDateFilter === dateStr;
            const isTodayDay = isToday(day);
            const isCurrentMonth = isSameMonth(day, miniMonth);
            const isWeekend = day.getDay() === 0 || day.getDay() === 6;
            
            const dayJobs = data.jobs?.filter(j => j.date === dateStr) || [];
            const hasJobs = dayJobs.length > 0;
            
            let baseClass = "h-8 w-8 text-[11px] font-semibold flex flex-col items-center justify-center relative transition-all duration-200 rounded-full cursor-pointer ";
            
            if (isSelected) {
              baseClass += "bg-[#2563EB] text-white font-bold shadow-[0_0_12px_rgba(37,99,235,0.4)] hover:bg-blue-700";
            } else if (isTodayDay) {
              baseClass += "border border-[#2563EB] bg-white dark:bg-neutral-900 text-[#2563EB] dark:text-blue-400 font-bold hover:bg-blue-50/50 dark:hover:bg-blue-950/20";
            } else {
              baseClass += "hover:bg-blue-50 dark:hover:bg-blue-950/30 ";
              if (!isCurrentMonth) {
                baseClass += "text-neutral-300 dark:text-neutral-700";
              } else if (isWeekend) {
                baseClass += "text-neutral-400 dark:text-neutral-500";
              } else {
                baseClass += "text-neutral-700 dark:text-neutral-350";
              }
            }
            
            return (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setSelectedDateFilter(isSelected ? null : dateStr);
                  const api = calendarRef.current?.getApi();
                  if (api) api.gotoDate(dateStr);
                }}
                className={baseClass}
              >
                <span>{format(day, 'd')}</span>
                {hasJobs && !isSelected && (
                  <span className={`absolute bottom-1 w-1 h-1 rounded-full ${isTodayDay ? 'bg-[#2563EB]' : 'bg-blue-500'}`} />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Filters Section */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between border-b border-neutral-100 dark:border-neutral-850 pb-2">
          <span className="font-extrabold text-[10px] text-neutral-450 dark:text-neutral-500 uppercase tracking-widest flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5" /> Filter Schedule
          </span>
          {hasActiveFilters && (
            <button 
              onClick={clearAllFilters}
              className="text-[10px] font-extrabold text-red-500 hover:text-red-600 cursor-pointer uppercase tracking-wider transition-colors"
            >
              Clear All
            </button>
          )}
        </div>

        {/* Search Booking */}
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
          <input
            type="text"
            placeholder="Search schedule..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full text-xs pl-10 pr-3.5 py-2.5 border border-neutral-200 dark:border-neutral-800 rounded-xl bg-neutral-50/50 dark:bg-neutral-900/40 text-neutral-850 dark:text-neutral-100 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-blue-500/15 focus:border-[#2563EB] transition-all"
          />
        </div>

        <div className="space-y-4">
          {/* Status filter */}
          <div>
            <label className="block text-[10px] font-black text-neutral-450 dark:text-neutral-500 uppercase tracking-widest mb-1.5">Status</label>
            <select
              className="w-full text-xs rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 px-3.5 py-2.5 text-neutral-800 dark:text-neutral-200 focus:outline-none focus:ring-2 focus:ring-blue-500/15 focus:border-[#2563EB] transition-all cursor-pointer"
              value={selectedStatus}
              onChange={e => setSelectedStatus(e.target.value)}
            >
              <option value="">All Statuses</option>
              <option value="Scheduled">Scheduled</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
              <option value="Dispatched">Dispatched</option>
              <option value="On Route">On Route</option>
            </select>
          </div>

          {/* Service filter */}
          <div>
            <label className="block text-[10px] font-black text-neutral-450 dark:text-neutral-500 uppercase tracking-widest mb-1.5">Service Type</label>
            <select
              className="w-full text-xs rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 px-3.5 py-2.5 text-neutral-800 dark:text-neutral-200 focus:outline-none focus:ring-2 focus:ring-blue-500/15 focus:border-[#2563EB] transition-all cursor-pointer"
              value={selectedService}
              onChange={e => setSelectedService(e.target.value)}
            >
              <option value="">All Services</option>
              {servicesList.map(srv => (
                <option key={srv} value={srv}>{srv}</option>
              ))}
            </select>
          </div>

          {/* Location Filter */}
          {locationsList.length > 0 && (
            <div>
              <label className="block text-[10px] font-black text-neutral-450 dark:text-neutral-500 uppercase tracking-widest mb-1.5">Location</label>
              <select
                className="w-full text-xs rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 px-3.5 py-2.5 text-neutral-800 dark:text-neutral-200 focus:outline-none focus:ring-2 focus:ring-blue-500/15 focus:border-[#2563EB] transition-all cursor-pointer"
                value={selectedLocation}
                onChange={e => setSelectedLocation(e.target.value)}
              >
                <option value="">All Locations</option>
                {locationsList.map(loc => (
                  <option key={loc} value={loc}>{loc}</option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Quick Stats Section */}
      <div className="mt-auto border-t border-neutral-100 dark:border-neutral-850 pt-5 flex flex-col gap-3">
        <span className="font-extrabold text-[10px] text-neutral-400 dark:text-neutral-500 uppercase tracking-widest">
          Quick Stats
        </span>
        
        <div className="grid grid-cols-2 gap-2.5">
          {/* Today's Jobs Stat */}
          <div className="p-3 bg-blue-50/45 dark:bg-blue-950/10 border border-blue-100/50 dark:border-blue-900/30 rounded-xl flex flex-col">
            <span className="text-[10px] font-black uppercase tracking-wider text-blue-600 dark:text-blue-400">Today</span>
            <span className="text-xl font-black text-neutral-800 dark:text-white mt-1">{todayJobsCount}</span>
          </div>

          {/* This Week Stat */}
          <div className="p-3 bg-indigo-50/45 dark:bg-indigo-950/10 border border-indigo-100/50 dark:border-indigo-900/30 rounded-xl flex flex-col">
            <span className="text-[10px] font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400">This Week</span>
            <span className="text-xl font-black text-neutral-800 dark:text-white mt-1">{thisWeekJobsCount}</span>
          </div>

          {/* Overdue Stat */}
          <div className="p-3 bg-rose-50/45 dark:bg-rose-950/10 border border-rose-100/50 dark:border-rose-900/30 rounded-xl flex flex-col">
            <span className="text-[10px] font-black uppercase tracking-wider text-rose-600 dark:text-rose-400">Overdue</span>
            <span className="text-xl font-black text-neutral-800 dark:text-white mt-1">{overdueJobsCount}</span>
          </div>

          {/* Upcoming Stat */}
          <div className="p-3 bg-emerald-50/45 dark:bg-emerald-950/10 border border-emerald-100/50 dark:border-emerald-900/30 rounded-xl flex flex-col">
            <span className="text-[10px] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400">Upcoming</span>
            <span className="text-xl font-black text-neutral-800 dark:text-white mt-1">{upcomingJobsCount}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
