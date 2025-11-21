
export enum UserRole {
  STUDENT = 'STUDENT',
  FACULTY = 'FACULTY',
  ADMIN = 'ADMIN'
}

export type UserApprovalStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export enum GrievanceStatus {
  SUBMITTED = 'Submitted',
  ASSIGNED = 'Assigned',
  IN_REVIEW = 'In Review',
  PENDING_APPROVAL = 'Pending Approval',
  RESOLVED = 'Resolved',
  REJECTED = 'Rejected'
}

export enum GrievanceType {
  REVALUATION = 'Revaluation',
  RECOUNTING = 'Recounting',
  MISSING_MARKS = 'Missing Marks',
  QP_CORRECTION = 'Question Paper Correction',
  OTHER = 'Other'
}

export interface User {
  id: string;
  name: string;
  role: UserRole;
  email: string;
  password?: string; // For mock auth
  approvalStatus: UserApprovalStatus;
}

export interface TimelineEvent {
  id: string;
  date: string;
  actorName: string;
  action: string;
  note?: string;
}

export interface Grievance {
  id: string;
  studentId: string;
  studentName: string;
  rollNo: string;
  course: string;
  semester: string;
  examDate: string;
  type: GrievanceType;
  subjectCode: string;
  subjectName: string;
  description: string;
  status: GrievanceStatus;
  assignedToId?: string; // Faculty ID
  assignedToName?: string;
  timeline: TimelineEvent[];
  
  // Student Attachment
  attachmentName?: string;
  attachmentUrl?: string;
  isDocumentVerified?: boolean;
  
  // Faculty/Reviewer Attachment
  facultyAttachmentName?: string;
  facultyAttachmentUrl?: string;

  resolutionNotes?: string;
  originalMarks?: number;
  updatedMarks?: number;
  createdAt: string;
}

export interface DashboardStats {
  total: number;
  pending: number;
  resolved: number;
  critical: number;
}
