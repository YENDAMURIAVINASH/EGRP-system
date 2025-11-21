import React, { useState } from 'react';
import { Grievance, GrievanceStatus, UserRole } from '../types';
import { StatusBadge } from './StatusBadge';
import { Filter, Search, ChevronRight } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface Props {
  grievances: Grievance[];
  onSelect: (g: Grievance) => void;
}

export const GrievanceList: React.FC<Props> = ({ grievances, onSelect }) => {
  const { currentUser } = useApp();
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [search, setSearch] = useState('');

  const filtered = grievances.filter(g => {
    const matchesStatus = filterStatus === 'ALL' || g.status === filterStatus;
    const matchesSearch = 
      g.studentName.toLowerCase().includes(search.toLowerCase()) || 
      g.rollNo.toLowerCase().includes(search.toLowerCase()) ||
      g.subjectCode.toLowerCase().includes(search.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col h-full">
      {/* Filters */}
      <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row gap-4 items-center justify-between bg-slate-50/50 rounded-t-xl">
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search student, roll no..." 
            className="w-full pl-9 pr-4 py-2 text-sm border rounded-lg focus:ring-1 focus:ring-blue-500 outline-none"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto">
          <Filter className="w-4 h-4 text-slate-500" />
          <select 
            className="text-sm p-2 border rounded-lg bg-white focus:outline-none"
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value)}
          >
            <option value="ALL">All Status</option>
            {Object.values(GrievanceStatus).map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Table Header */}
      <div className="grid grid-cols-12 px-6 py-3 bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b">
        <div className="col-span-3">Details</div>
        <div className="col-span-3">Subject</div>
        <div className="col-span-3">Date & Type</div>
        <div className="col-span-2">Status</div>
        <div className="col-span-1"></div>
      </div>

      {/* List Items */}
      <div className="flex-1 overflow-y-auto">
        {filtered.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            No grievances found matching your criteria.
          </div>
        ) : (
          filtered.map(g => (
            <div 
              key={g.id} 
              onClick={() => onSelect(g)}
              className="grid grid-cols-12 px-6 py-4 border-b border-slate-100 hover:bg-slate-50 cursor-pointer transition-colors group items-center"
            >
              <div className="col-span-3">
                <div className="font-medium text-slate-900">{g.studentName}</div>
                <div className="text-xs text-slate-500">{g.rollNo}</div>
              </div>
              <div className="col-span-3">
                <div className="text-sm text-slate-700">{g.subjectName}</div>
                <div className="text-xs text-slate-500">{g.subjectCode}</div>
              </div>
              <div className="col-span-3">
                <div className="text-xs text-slate-900">{new Date(g.createdAt).toLocaleDateString()}</div>
                <div className="text-xs text-slate-500">{g.type}</div>
              </div>
              <div className="col-span-2">
                <StatusBadge status={g.status} />
                {currentUser?.role === UserRole.ADMIN && g.assignedToName && (
                  <div className="text-[10px] text-slate-400 mt-1 truncate">
                    → {g.assignedToName}
                  </div>
                )}
              </div>
              <div className="col-span-1 flex justify-end">
                <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-slate-500" />
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};