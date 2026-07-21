import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../../store/DataContext';
import { 
  format, 
  parseISO, 
  isBefore, 
  isAfter, 
  startOfToday, 
  startOfWeek, 
  endOfWeek, 
  isToday 
} from 'date-fns';
import { 
  Plus, 
  Search, 
  Calendar as CalendarIcon, 
  AlertTriangle, 
  TrendingUp, 
  ChevronLeft, 
  ChevronRight, 
  Clock, 
  MapPin, 
  Users, 
  Truck, 
  Menu 
} from 'lucide-react';
import toast from 'react-hot-toast';
import { Job, JobStatus } from '../../types';

import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';

import { ScheduleSidebar } from '../../components/admin/ScheduleSidebar';
import { BookingDrawer } from '../../components/admin/BookingDrawer';
import { NewBookingModal } from '../../components/admin/NewBookingModal';

export default function Schedule() {
  const { data, updateRecord, addRecord, deleteRecord } = useAppStore();
  const navigate = useNavigate();
  const calendarRef = useRef<FullCalendar>(null);

  // Layout states
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  
  // Custom navigation & view states
  const [currentView, setCurrentView] = useState<'dayGridMonth' | 'timeGridWeek' | 'timeGridDay' | 'agenda'>('timeGridWeek');
  const [calendarTitle, setCalendarTitle] = useState('');
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  
  // Sidebar state
  const [miniMonth, setMiniMonth] = useState<Date>(new Date());

  // Filter states
  const [selectedDateFilter, setSelectedDateFilter] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [selectedService, setSelectedService] = useState('');
  const [selectedCrew, setSelectedCrew] = useState('');
  const [selectedEmployee, setSelectedEmployee] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('');
  const [selectedJobType, setSelectedJobType] = useState('');
  const [selectedPriority, setSelectedPriority] = useState('');

  // Top Summary Card active states
  const [summaryFilter, setSummaryFilter] = useState<'all' | 'today' | 'overdue' | 'upcoming'>('all');

  const todayStr = useMemo(() => format(new Date(), 'yyyy-MM-dd'), []);

  // Helper currency formatting
  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(val);
  };

  // Crew initials helper
  const getCrewInitials = (name?: string) => {
    if (!name) return 'U';
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return parts[0].slice(0, 2).toUpperCase();
  };

  // Status Styles mapping
  const getStatusStyles = (status: JobStatus) => {
    switch (status) {
      case 'Scheduled':
        return {
          bg: 'bg-blue-50/70 dark:bg-blue-950/20',
          text: 'text-blue-700 dark:text-blue-300',
          border: 'border-blue-200/80 dark:border-blue-900/40',
          leftBorder: 'border-l-blue-500',
          indicator: 'bg-blue-500'
        };
      case 'Completed':
        return {
          bg: 'bg-emerald-50/70 dark:bg-emerald-950/20',
          text: 'text-emerald-700 dark:text-emerald-300',
          border: 'border-emerald-200/80 dark:border-emerald-900/40',
          leftBorder: 'border-l-emerald-500',
          indicator: 'bg-emerald-500'
        };
      case 'Cancelled':
        return {
          bg: 'bg-red-50/70 dark:bg-red-950/20',
          text: 'text-red-700 dark:text-red-300',
          border: 'border-red-200/80 dark:border-red-900/40',
          leftBorder: 'border-l-red-500',
          indicator: 'bg-red-500'
        };
      case 'In Progress':
        return {
          bg: 'bg-purple-50/70 dark:bg-purple-950/20',
          text: 'text-purple-700 dark:text-purple-300',
          border: 'border-purple-200/80 dark:border-purple-900/40',
          leftBorder: 'border-l-purple-500',
          indicator: 'bg-purple-500'
        };
      case 'Dispatched':
      case 'On Route':
      default:
        return {
          bg: 'bg-amber-50/70 dark:bg-amber-950/20',
          text: 'text-amber-700 dark:text-amber-300',
          border: 'border-amber-200/80 dark:border-amber-900/40',
          leftBorder: 'border-l-amber-500',
          indicator: 'bg-amber-500'
        };
    }
  };

  // Calculations for filters and statistics
  const overdueJobs = useMemo(() => {
    return data.jobs?.filter(j => {
      if (j.status === 'Completed' || j.status === 'Cancelled') return false;
      if (!j.date) return false;
      return isBefore(parseISO(j.date), startOfToday());
    }) || [];
  }, [data.jobs]);

  const todayJobsCount = useMemo(() => {
    return data.jobs?.filter(j => j.date === todayStr).length || 0;
  }, [data.jobs, todayStr]);

  const thisWeekJobsCount = useMemo(() => {
    const start = startOfWeek(new Date(), { weekStartsOn: 1 });
    const end = endOfWeek(new Date(), { weekStartsOn: 1 });
    return data.jobs?.filter(j => {
      if (!j.date) return false;
      const d = parseISO(j.date);
      return !isBefore(d, start) && !isAfter(d, end);
    }).length || 0;
  }, [data.jobs]);

  const unscheduledJobsCount = useMemo(() => {
    return data.jobs?.filter(j => !j.date || j.date === '').length || 0;
  }, [data.jobs]);

  const completedJobsCount = useMemo(() => {
    return data.jobs?.filter(j => j.status === 'Completed').length || 0;
  }, [data.jobs]);

  const upcomingJobsCount = useMemo(() => {
    return data.jobs?.filter(j => j.status === 'Scheduled' && j.date && isAfter(parseISO(j.date), startOfToday())).length || 0;
  }, [data.jobs]);

  // Main filter function
  const filteredJobs = useMemo(() => {
    return (data.jobs || []).filter(job => {
      // 1. Interactive Top Summary Card Filters
      if (summaryFilter === 'today' && job.date !== todayStr) return false;
      if (summaryFilter === 'overdue') {
        if (job.status === 'Completed' || job.status === 'Cancelled') return false;
        if (!job.date || !isBefore(parseISO(job.date), startOfToday())) return false;
      }
      if (summaryFilter === 'upcoming') {
        if (job.status !== 'Scheduled' || !job.date || !isAfter(parseISO(job.date), startOfToday())) return false;
      }

      // 2. Sidebar Filters
      if (selectedDateFilter && job.date !== selectedDateFilter) return false;
      if (selectedStatus && job.status !== selectedStatus) return false;
      
      // Service filter
      if (selectedService && !job.services?.includes(selectedService)) return false;
      
      // Crew / Technician filter
      if (selectedCrew) {
        const jCrew = (job.crew || job.technician || '').toLowerCase();
        if (!jCrew.includes(selectedCrew.toLowerCase())) return false;
      }
      
      // Employee filter
      if (selectedEmployee) {
        const jEmp = (job.employee || job.technician || '').toLowerCase();
        if (!jEmp.includes(selectedEmployee.toLowerCase())) return false;
      }

      // Location filter
      if (selectedLocation) {
        const jLoc = (job.city || '').toLowerCase();
        if (!jLoc.includes(selectedLocation.toLowerCase())) return false;
      }

      // Job Type (Service Category)
      if (selectedJobType) {
        const hasMatch = job.services?.some(srvName => {
          const matchedServiceObj = data.settings?.services?.find(s => (s.service_name || s.name) === srvName);
          return matchedServiceObj?.category === selectedJobType;
        });
        if (!hasMatch) return false;
      }

      // Priority
      if (selectedPriority && job.priority !== selectedPriority) return false;

      // Instant text search in Header
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        const customerName = (job.customerName || '').toLowerCase();
        const phone = (job.customerPhone || '').toLowerCase();
        const address = (job.address || '').toLowerCase();
        const servicesText = (job.services?.join(', ') || '').toLowerCase();
        const jNum = (job.jobNumber || '').toLowerCase();
        const vhl = (job.vehicle || job.truck || '').toLowerCase();

        if (!customerName.includes(q) && 
            !phone.includes(q) && 
            !address.includes(q) && 
            !servicesText.includes(q) && 
            !jNum.includes(q) && 
            !vhl.includes(q)) {
          return false;
        }
      }

      return true;
    });
  }, [
    data.jobs, 
    data.settings?.services, 
    summaryFilter, 
    selectedDateFilter, 
    selectedStatus, 
    selectedService, 
    selectedCrew, 
    selectedEmployee, 
    selectedLocation, 
    selectedJobType, 
    selectedPriority, 
    searchQuery, 
    todayStr
  ]);

  // Map jobs to FullCalendar events format
  const events = useMemo(() => {
    return filteredJobs.map(job => {
      let t = job.time || '08:00';
      if (t.length === 5) {
        t += ':00';
      } else if (t.length < 5) {
        t = '08:00:00';
      }
      const startStr = `${job.date || todayStr}T${t}`;
      let endStr;
      
      if (job.completedAt) {
        endStr = job.completedAt;
      } else {
        const startDate = new Date(startStr);
        if (!isNaN(startDate.getTime())) {
          startDate.setHours(startDate.getHours() + 2);
          endStr = startDate.toISOString();
        } else {
          endStr = undefined;
        }
      }

      return {
        id: job.id,
        title: job.customerName || 'Customer',
        start: startStr,
        end: endStr,
        extendedProps: job
      };
    });
  }, [filteredJobs, todayStr]);

  // Clean all filters handler
  const clearAllFilters = () => {
    setSearchQuery('');
    setSelectedStatus('');
    setSelectedService('');
    setSelectedCrew('');
    setSelectedEmployee('');
    setSelectedLocation('');
    setSelectedJobType('');
    setSelectedPriority('');
    setSelectedDateFilter(null);
    setSummaryFilter('all');
  };

  // Custom Navigation handlers
  const handlePrev = () => {
    if (currentView === 'agenda') {
      const api = calendarRef.current?.getApi();
      if (api) {
        api.prev();
        setCurrentDate(api.getDate());
      }
    } else {
      calendarRef.current?.getApi().prev();
    }
  };

  const handleNext = () => {
    if (currentView === 'agenda') {
      const api = calendarRef.current?.getApi();
      if (api) {
        api.next();
        setCurrentDate(api.getDate());
      }
    } else {
      calendarRef.current?.getApi().next();
    }
  };

  const handleToday = () => {
    if (currentView === 'agenda') {
      const api = calendarRef.current?.getApi();
      if (api) {
        api.today();
        setCurrentDate(api.getDate());
      }
    } else {
      calendarRef.current?.getApi().today();
    }
  };

  const handleViewChange = (view: 'dayGridMonth' | 'timeGridWeek' | 'timeGridDay' | 'agenda') => {
    setCurrentView(view);
    const api = calendarRef.current?.getApi();
    if (api) {
      if (view === 'agenda') {
        // Fallback or let API sync
        api.changeView('dayGridMonth');
      } else {
        api.changeView(view);
      }
    }
  };

  // FullCalendar event update handler (Drag & Drop, Resize)
  const handleEventChange = async (changeInfo: any) => {
    const { event, revert } = changeInfo;
    const jobId = event.id;
    const newStart = event.start;
    const newEnd = event.end;

    const newDate = format(newStart, 'yyyy-MM-dd');
    const newTime = format(newStart, 'HH:mm');
    const newCompletedAt = newEnd ? newEnd.toISOString() : undefined;
    
    const toastId = toast.loading('Updating schedule...');
    try {
      await updateRecord('jobs', jobId, {
        date: newDate,
        time: newTime,
        completedAt: newCompletedAt
      });
      toast.success('Schedule updated!', { id: toastId });
    } catch (e) {
      toast.error('Failed to update schedule.', { id: toastId });
      revert();
    }
  };

  // Render Agenda list layout
  const renderAgendaView = () => {
    const jobsByDate: Record<string, Job[]> = {};
    filteredJobs.forEach(job => {
      const dStr = job.date || 'Unscheduled';
      if (!jobsByDate[dStr]) {
        jobsByDate[dStr] = [];
      }
      jobsByDate[dStr].push(job);
    });

    const sortedDates = Object.keys(jobsByDate).sort((a, b) => {
      if (a === 'Unscheduled') return 1;
      if (b === 'Unscheduled') return -1;
      return a.localeCompare(b);
    });

    if (filteredJobs.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <CalendarIcon className="w-12 h-12 text-neutral-300 dark:text-neutral-700 mb-4" />
          <h3 className="text-sm font-black text-neutral-700 dark:text-neutral-300">No jobs scheduled</h3>
          <p className="text-xs text-neutral-400 mt-1.5 max-w-xs leading-relaxed">
            There are no active jobs matching your current search parameters or selected filters.
          </p>
        </div>
      );
    }

    return (
      <div className="space-y-6">
        {sortedDates.map(dStr => {
          const dObj = dStr !== 'Unscheduled' ? parseISO(dStr) : null;
          const formattedDate = dObj ? format(dObj, 'EEEE, MMMM d, yyyy') : 'Unscheduled';
          const isTodayDate = dObj ? isToday(dObj) : false;

          return (
            <div key={dStr} className="space-y-3">
              <div className="flex items-center gap-2 pb-1.5 border-b border-neutral-100 dark:border-neutral-800">
                <span className={`text-xs font-black tracking-wider uppercase ${isTodayDate ? 'text-blue-600' : 'text-neutral-500'}`}>
                  {formattedDate}
                </span>
                {isTodayDate && (
                  <span className="px-1.5 py-0.5 bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400 rounded text-[9px] font-black uppercase tracking-wider">
                    Today
                  </span>
                )}
              </div>

              <div className="space-y-2.5">
                {jobsByDate[dStr].map(job => {
                  const styles = getStatusStyles(job.status);
                  const price = job.estimateTotal || 150;

                  return (
                    <div
                      key={job.id}
                      onClick={() => setSelectedJobId(job.id)}
                      className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 bg-white hover:bg-neutral-50 dark:bg-neutral-900/40 dark:hover:bg-neutral-900/80 border border-neutral-200 dark:border-neutral-800 rounded-2xl cursor-pointer hover:shadow-xs transition-all"
                    >
                      <div className="flex items-start gap-4">
                        <div className="flex items-center gap-1.5 shrink-0 text-xs font-bold text-neutral-500 mt-0.5 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 px-2.5 py-1 rounded-xl">
                          <Clock className="w-3.5 h-3.5 text-neutral-400" />
                          <span>{job.time || '08:00'}</span>
                        </div>

                        <div>
                          <h4 className="text-sm font-extrabold text-neutral-850 dark:text-neutral-100">
                            {job.customerName || 'Customer'}
                          </h4>
                          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                            {job.services?.join(', ') || 'General Service'}
                          </p>
                          {job.address && (
                            <p className="text-[11px] text-neutral-400 dark:text-neutral-500 flex items-center gap-1 mt-1.5">
                              <MapPin className="w-3.5 h-3.5 text-neutral-300" />
                              <span>{job.address}, {job.city}</span>
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-between md:justify-end gap-4.5 pt-3 md:pt-0 border-t md:border-t-0 border-neutral-100 dark:border-neutral-800">
                        <div className="flex items-center gap-2">
                          <div className="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-[9px] font-black text-slate-600 dark:text-slate-300 uppercase shrink-0">
                            {getCrewInitials(job.crew || job.technician)}
                          </div>
                          <span className="text-xs text-neutral-600 dark:text-neutral-350 font-bold">
                            {job.crew || job.technician || 'Unassigned'}
                          </span>
                        </div>

                        <span className={`px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wider border ${styles.bg} ${styles.text} ${styles.border}`}>
                          {job.status}
                        </span>

                        <div className="text-xs font-black text-neutral-850 dark:text-white shrink-0">
                          {formatCurrency(price)}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="flex h-screen bg-neutral-50/50 dark:bg-neutral-900/20 overflow-hidden font-sans">
      
      {/* Sidebar Sub-component */}
      <ScheduleSidebar
        miniMonth={miniMonth}
        setMiniMonth={setMiniMonth}
        selectedDateFilter={selectedDateFilter}
        setSelectedDateFilter={setSelectedDateFilter}
        calendarRef={calendarRef}
        data={{ ...data, services: data.settings?.services || [] } as any}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        selectedStatus={selectedStatus}
        setSelectedStatus={setSelectedStatus}
        selectedService={selectedService}
        setSelectedService={setSelectedService}
        selectedCrew={selectedCrew}
        setSelectedCrew={setSelectedCrew}
        selectedEmployee={selectedEmployee}
        setSelectedEmployee={setSelectedEmployee}
        selectedLocation={selectedLocation}
        setSelectedLocation={setSelectedLocation}
        selectedJobType={selectedJobType}
        setSelectedJobType={setSelectedJobType}
        selectedPriority={selectedPriority}
        setSelectedPriority={setSelectedPriority}
        clearAllFilters={clearAllFilters}
        todayJobsCount={todayJobsCount}
        thisWeekJobsCount={thisWeekJobsCount}
        unscheduledJobsCount={unscheduledJobsCount}
        completedJobsCount={completedJobsCount}
        isSidebarOpen={isSidebarOpen}
        setIsSidebarOpen={setIsSidebarOpen}
      />

      {/* Main Operations Board Grid */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        
        {/* Style Overrides */}
        <style dangerouslySetInnerHTML={{__html: `
          .fc {
            --fc-border-color: #f1f5f9;
            --fc-daygrid-event-dot-width: 8px;
            --fc-today-bg-color: transparent;
            font-family: inherit;
            font-size: 0.875rem;
          }
          .dark .fc {
            --fc-border-color: #262626;
          }
          .fc-col-header {
            background-color: #ffffff !important;
          }
          .dark .fc-col-header {
            background-color: #0a0a0a !important;
          }
          .fc-col-header-cell {
            padding: 10px 0 !important;
            font-weight: 700 !important;
            font-size: 0.725rem !important;
            text-transform: uppercase !important;
            letter-spacing: 0.05em !important;
            color: #64748b !important;
            border-bottom: 1px solid #e2e8f0 !important;
            background-color: #fafafa !important;
          }
          .dark .fc-col-header-cell {
            color: #94a3b8 !important;
            border-bottom: 1px solid #262626 !important;
            background-color: #151515 !important;
          }
          .fc-col-header-cell.fc-day-today {
            background-color: #eff6ff !important;
            color: #2563eb !important;
          }
          .dark .fc-col-header-cell.fc-day-today {
            background-color: rgba(37, 99, 235, 0.15) !important;
            color: #60a5fa !important;
          }
          .fc-timegrid-slot {
            height: 4.5rem !important;
            border-bottom: 1px dashed #f1f5f9 !important;
          }
          .dark .fc-timegrid-slot {
            border-bottom: 1px dashed #262626 !important;
          }
          .fc-timegrid-slot-label {
            font-size: 0.7rem !important;
            font-weight: 600 !important;
            color: #94a3b8 !important;
            text-transform: uppercase !important;
          }
          .fc-dayGridMonth-view .fc-col-header-cell {
            padding: 8px 0 !important;
          }
          .fc-day-sat, .fc-day-sun {
            background-color: rgba(248, 250, 252, 0.4) !important;
          }
          .dark .fc-day-sat, .dark .fc-day-sun {
            background-color: #0d0d0d !important;
          }
          .fc-daygrid-day.fc-day-today {
            background-color: #f0f7ff !important;
          }
          .dark .fc-daygrid-day.fc-day-today {
            background-color: rgba(59, 130, 246, 0.04) !important;
          }
          .fc-event {
            transition: all 0.2s ease-in-out !important;
          }
          .fc-event:hover {
            transform: translateY(-1px) !important;
            z-index: 50 !important;
          }
          .fc-timegrid-now-indicator-line {
            border-color: #3b82f6 !important;
            border-width: 2px !important;
          }
          .fc-timegrid-now-indicator-arrow {
            border-color: #3b82f6 !important;
            border-left-color: #3b82f6 !important;
            margin-top: -5px !important;
          }
          .fc-daygrid-more-link {
            font-size: 10px !important;
            font-weight: 800 !important;
            color: #2563eb !important;
            padding: 2px 6px !important;
            background-color: #f0f6ff !important;
            border-radius: 6px !important;
          }
          .dark .fc-daygrid-more-link {
            color: #60a5fa !important;
            background-color: #1e293b !important;
          }
          .fc-timegrid-axis, .fc-timegrid-slot-label {
            background-color: #ffffff !important;
            z-index: 10 !important;
          }
          .dark .fc-timegrid-axis, .dark .fc-timegrid-slot-label {
            background-color: #0a0a0a !important;
          }
        `}} />

        {/* OPERATIONS BOARD HEADER */}
        <header className="p-4 bg-white dark:bg-neutral-950 border-b border-neutral-200 dark:border-neutral-850 flex flex-col md:flex-row md:items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="lg:hidden p-2 hover:bg-neutral-50 dark:hover:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl text-neutral-600"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-base font-black tracking-tight text-neutral-850 dark:text-white uppercase">Dispatch Board</h1>
              <p className="text-[10px] text-neutral-400 mt-0.5 font-bold tracking-wider">REAL-TIME SERVICE & CREW COORDINATOR</p>
            </div>
          </div>

          {/* Controls Deck */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Prev Today Next Group */}
            <div className="flex items-center bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl p-1 shadow-xs">
              <button 
                onClick={handlePrev}
                className="p-1.5 hover:bg-white dark:hover:bg-neutral-800 rounded-lg text-neutral-600 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button 
                onClick={handleToday}
                className="px-3 py-1 hover:bg-white dark:hover:bg-neutral-800 text-[10px] font-black uppercase text-neutral-600 cursor-pointer rounded-lg border border-transparent hover:border-neutral-200/40"
              >
                Today
              </button>
              <button 
                onClick={handleNext}
                className="p-1.5 hover:bg-white dark:hover:bg-neutral-800 rounded-lg text-neutral-600 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Date Title Display */}
            <span className="text-xs font-black text-neutral-800 dark:text-neutral-200 uppercase tracking-tight shrink-0">
              {currentView === 'agenda' ? format(currentDate, 'MMMM yyyy') : calendarTitle}
            </span>

            {/* View Selector Tabs */}
            <div className="flex bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl p-1 shadow-xs">
              <button
                onClick={() => handleViewChange('timeGridDay')}
                className={`px-3 py-1 text-[10px] font-black uppercase rounded-lg cursor-pointer transition-all
                  ${currentView === 'timeGridDay' ? 'bg-white dark:bg-neutral-800 text-neutral-950 dark:text-white shadow-xs' : 'text-neutral-400'}
                `}
              >
                Day
              </button>
              <button
                onClick={() => handleViewChange('timeGridWeek')}
                className={`px-3 py-1 text-[10px] font-black uppercase rounded-lg cursor-pointer transition-all
                  ${currentView === 'timeGridWeek' ? 'bg-white dark:bg-neutral-800 text-neutral-950 dark:text-white shadow-xs' : 'text-neutral-400'}
                `}
              >
                Week
              </button>
              <button
                onClick={() => handleViewChange('dayGridMonth')}
                className={`px-3 py-1 text-[10px] font-black uppercase rounded-lg cursor-pointer transition-all
                  ${currentView === 'dayGridMonth' ? 'bg-white dark:bg-neutral-800 text-neutral-950 dark:text-white shadow-xs' : 'text-neutral-400'}
                `}
              >
                Month
              </button>
              <button
                onClick={() => handleViewChange('agenda')}
                className={`px-3 py-1 text-[10px] font-black uppercase rounded-lg cursor-pointer transition-all
                  ${currentView === 'agenda' ? 'bg-white dark:bg-neutral-800 text-neutral-950 dark:text-white shadow-xs' : 'text-neutral-400'}
                `}
              >
                Agenda
              </button>
            </div>

            {/* New Booking Button */}
            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="py-2 px-4 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs uppercase tracking-wider rounded-xl cursor-pointer shadow-sm flex items-center gap-1 transition-all"
            >
              <Plus className="w-3.5 h-3.5" /> Book Ticket
            </button>
          </div>
        </header>

        {/* OPERATIONS BODY CONTAINER */}
        <div className="flex-1 p-5 overflow-y-auto custom-scrollbar flex flex-col gap-5 min-h-0 bg-neutral-50/20 dark:bg-neutral-950/20">
          
          {/* TOP DYNAMIC SUMMARY CARDS */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4.5 shrink-0">
            {/* Today's Jobs Card */}
            <div 
              onClick={() => setSummaryFilter(summaryFilter === 'today' ? 'all' : 'today')}
              className={`p-4.5 rounded-2xl border transition-all cursor-pointer shadow-xs relative overflow-hidden group hover:scale-[1.01]
                ${summaryFilter === 'today' 
                  ? 'border-blue-500 bg-blue-50/50 ring-2 ring-blue-500/20 dark:bg-blue-950/20' 
                  : 'border-neutral-200/80 bg-white dark:border-neutral-800 dark:bg-neutral-900 hover:border-blue-200'
                }
              `}
            >
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[10px] font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-widest font-black">Today's Dispatch</span>
                  <h3 className="text-3xl font-black text-neutral-800 dark:text-white mt-0.5">{todayJobsCount}</h3>
                </div>
                <div className={`p-2.5 rounded-xl transition-colors ${summaryFilter === 'today' ? 'bg-blue-500 text-white' : 'bg-blue-50 text-blue-500 dark:bg-blue-950/40 dark:text-blue-400'}`}>
                  <CalendarIcon className="w-4.5 h-4.5" />
                </div>
              </div>
              <div className="text-[10px] text-neutral-400 dark:text-neutral-500 mt-2.5 flex items-center gap-1.5 font-bold uppercase tracking-wider">
                <span>Active Today</span>
                <span className="w-1 h-1 rounded-full bg-blue-500" />
                <span className="text-blue-600 dark:text-blue-400 hover:underline">Click to filter</span>
              </div>
            </div>

            {/* Overdue Jobs Card */}
            <div 
              onClick={() => setSummaryFilter(summaryFilter === 'overdue' ? 'all' : 'overdue')}
              className={`p-4.5 rounded-2xl border transition-all cursor-pointer shadow-xs relative overflow-hidden group hover:scale-[1.01]
                ${summaryFilter === 'overdue' 
                  ? 'border-red-500 bg-red-50/50 ring-2 ring-red-500/20 dark:bg-red-950/20' 
                  : 'border-neutral-200/80 bg-white dark:border-neutral-800 dark:bg-neutral-900 hover:border-red-200'
                }
              `}
            >
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[10px] font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-widest font-black">Overdue Actions</span>
                  <h3 className="text-3xl font-black text-neutral-800 dark:text-white mt-0.5">{overdueJobs.length}</h3>
                </div>
                <div className={`p-2.5 rounded-xl transition-colors ${summaryFilter === 'overdue' ? 'bg-red-500 text-white' : 'bg-red-50 text-red-500 dark:bg-red-950/40 dark:text-red-400'}`}>
                  <AlertTriangle className="w-4.5 h-4.5" />
                </div>
              </div>
              <div className="text-[10px] text-neutral-400 dark:text-neutral-500 mt-2.5 flex items-center gap-1.5 font-bold uppercase tracking-wider">
                <span>Delayed Tickets</span>
                <span className="w-1 h-1 rounded-full bg-red-500" />
                <span className="text-red-600 dark:text-red-400 hover:underline">Click to filter</span>
              </div>
            </div>

            {/* Upcoming Jobs Card */}
            <div 
              onClick={() => setSummaryFilter(summaryFilter === 'upcoming' ? 'all' : 'upcoming')}
              className={`p-4.5 rounded-2xl border transition-all cursor-pointer shadow-xs relative overflow-hidden group hover:scale-[1.01]
                ${summaryFilter === 'upcoming' 
                  ? 'border-neutral-500 bg-neutral-100/50 ring-2 ring-neutral-500/20 dark:bg-neutral-800 dark:bg-neutral-900/60' 
                  : 'border-neutral-200/80 bg-white dark:border-neutral-800 dark:bg-neutral-900 hover:border-neutral-300'
                }
              `}
            >
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[10px] font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-widest font-black">Upcoming Pipeline</span>
                  <h3 className="text-3xl font-black text-neutral-800 dark:text-white mt-0.5">{upcomingJobsCount}</h3>
                </div>
                <div className={`p-2.5 rounded-xl transition-colors ${summaryFilter === 'upcoming' ? 'bg-neutral-600 text-white' : 'bg-neutral-50 text-neutral-500 dark:bg-neutral-800 dark:text-neutral-400'}`}>
                  <TrendingUp className="w-4.5 h-4.5" />
                </div>
              </div>
              <div className="text-[10px] text-neutral-400 dark:text-neutral-500 mt-2.5 flex items-center gap-1.5 font-bold uppercase tracking-wider">
                <span>Pipeline View</span>
                <span className="w-1 h-1 rounded-full bg-neutral-400" />
                <span className="text-neutral-600 dark:text-neutral-400 hover:underline">Click to filter</span>
              </div>
            </div>
          </div>

          {/* CORE VIEW SECTION */}
          <div className="flex-1 min-h-0 bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-850 rounded-3xl p-4 shadow-sm flex flex-col relative overflow-hidden">
            
            {currentView === 'agenda' ? (
              <div className="flex-1 overflow-y-auto custom-scrollbar">
                {renderAgendaView()}
              </div>
            ) : (
              <div className="flex-1 min-h-0">
                <FullCalendar
                  ref={calendarRef}
                  plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
                  initialView="timeGridWeek"
                  headerToolbar={false}
                  events={events}
                  editable={true}
                  selectable={true}
                  selectMirror={true}
                  dayMaxEvents={true}
                  eventDrop={handleEventChange}
                  eventResize={handleEventChange}
                  eventClick={(info) => {
                    setSelectedJobId(info.event.id);
                  }}
                  datesSet={(dateInfo) => {
                    setCalendarTitle(dateInfo.view.title);
                    setCurrentDate(dateInfo.view.currentStart);
                  }}
                  height="100%"
                  slotMinTime="06:00:00"
                  slotMaxTime="21:00:00"
                  allDaySlot={false}
                  nowIndicator={true}
                  slotDuration="00:30:00"
                  themeSystem="standard"
                  
                  // Custom rendering of event cards
                  eventContent={(eventInfo) => {
                    const jobObj = eventInfo.event.extendedProps as Job;
                    const styles = getStatusStyles(jobObj.status);
                    
                    // MONTH GRID CARD - SLEEK AND MINIMAL
                    if (eventInfo.view.type === 'dayGridMonth') {
                      return (
                        <div className={`flex items-center gap-1 px-1.5 py-0.5 rounded-lg text-[10px] font-black border uppercase truncate cursor-pointer transition-all w-full
                          ${styles.bg} ${styles.text} ${styles.border}
                        `}>
                          <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${styles.indicator}`} />
                          <span className="font-extrabold text-neutral-800 dark:text-white shrink-0">
                            {jobObj.time ? jobObj.time.slice(0, 5) : '08:00'}
                          </span>
                          <span className="truncate">{jobObj.customerName || 'Customer'}</span>
                        </div>
                      );
                    }

                    // WEEK AND DAY timeline cards - RICH AND DETAILED
                    return (
                      <div className={`p-2.5 h-full rounded-2xl border-l-[5px] border ${styles.bg} ${styles.text} ${styles.border} ${styles.leftBorder} flex flex-col justify-between hover:shadow-sm cursor-pointer shadow-xs select-none min-h-0`}>
                        <div className="min-h-0 flex-1 flex flex-col justify-between">
                          
                          {/* Customer Name and time slot */}
                          <div>
                            <div className="flex items-center justify-between gap-1">
                              <span className="font-extrabold text-neutral-850 dark:text-neutral-100 text-xs truncate">
                                {jobObj.customerName || 'Customer'}
                              </span>
                              <span className="text-[10px] font-bold text-neutral-400 dark:text-neutral-500 shrink-0">
                                {jobObj.time || '08:00'}
                              </span>
                            </div>

                            <p className="text-[10px] text-neutral-500 dark:text-neutral-400 font-bold truncate mt-1">
                              {jobObj.services?.join(', ') || 'General Service'}
                            </p>
                          </div>

                          {/* Detail Footer */}
                          <div className="flex items-center justify-between gap-1 border-t border-neutral-100/10 dark:border-white/10 pt-1.5 mt-2">
                            <div className="flex items-center gap-1.5 overflow-hidden">
                              {/* Crew initials circle */}
                              <div className="w-5.5 h-5.5 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-[9px] font-black text-slate-700 dark:text-slate-300 uppercase shrink-0" title={`Crew: ${jobObj.crew || 'Unassigned'}`}>
                                {getCrewInitials(jobObj.crew || jobObj.technician || 'U')}
                              </div>

                              {/* Vehicle */}
                              {(jobObj.vehicle || jobObj.truck) && (
                                <span className="text-[9px] font-extrabold text-neutral-400 dark:text-neutral-500 flex items-center gap-0.5 shrink-0" title={`Vehicle: ${jobObj.vehicle || jobObj.truck}`}>
                                  <Truck className="w-3.5 h-3.5" />
                                  <span className="max-w-[42px] truncate">{jobObj.vehicle || jobObj.truck}</span>
                                </span>
                              )}
                            </div>

                            {/* Priority */}
                            {(jobObj.priority === 'High' || jobObj.priority === 'Urgent') && (
                              <span className="px-1.5 py-0.5 bg-red-100 dark:bg-red-950/40 text-red-700 dark:text-red-400 rounded text-[8px] font-black uppercase tracking-widest shrink-0">
                                {jobObj.priority}
                              </span>
                            )}
                          </div>

                        </div>
                      </div>
                    );
                  }}
                />
              </div>
            )}

          </div>
        </div>

      </div>

      {/* Slide-over Detail & Action Drawer */}
      <BookingDrawer
        isOpen={!!selectedJobId}
        onClose={() => setSelectedJobId(null)}
        jobId={selectedJobId}
        data={data as any}
        updateRecord={updateRecord as any}
        addRecord={addRecord as any}
        deleteRecord={deleteRecord as any}
        formatCurrency={formatCurrency}
      />

      {/* Booking Dialog Modal */}
      <NewBookingModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        data={{ ...data, services: data.settings?.services || [] } as any}
        addRecord={addRecord as any}
      />

    </div>
  );
}
