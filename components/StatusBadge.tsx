import React from 'react';
import { GrievanceStatus } from '../types';

interface Props {
  status: GrievanceStatus;
}

const statusConfig: Record<GrievanceStatus, { color: string, label: string }> = {
  [GrievanceStatus.SUBMITTED]: { color: 'bg-blue-100 text-blue-700 border-blue-200', label: 'Submitted' },
  [GrievanceStatus.ASSIGNED]: { color: 'bg-purple-100 text-purple-700 border-purple-200', label: 'Assigned' },
  [GrievanceStatus.IN_REVIEW]: { color: 'bg-yellow-100 text-yellow-700 border-yellow-200', label: 'In Review' },
  [GrievanceStatus.PENDING_APPROVAL]: { color: 'bg-orange-100 text-orange-700 border-orange-200', label: 'Pending Approval' },
  [GrievanceStatus.RESOLVED]: { color: 'bg-green-100 text-green-700 border-green-200', label: 'Resolved' },
  [GrievanceStatus.REJECTED]: { color: 'bg-red-100 text-red-700 border-red-200', label: 'Rejected' },
};

export const StatusBadge: React.FC<Props> = ({ status }) => {
  const config = statusConfig[status];
  return (
    <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${config.color}`}>
      {config.label}
    </span>
  );
};