
import { Grievance, GrievanceStatus, GrievanceType, User, UserRole } from '../types';

export const MOCK_USERS: User[] = [
  { 
    id: 'u1', 
    name: 'John Doe', 
    role: UserRole.STUDENT, 
    email: 'student@univ.edu', 
    password: 'password123',
    approvalStatus: 'APPROVED'
  },
  { 
    id: 'f1', 
    name: 'Dr. Alan Grant', 
    role: UserRole.FACULTY, 
    email: 'faculty@univ.edu', 
    password: 'password123',
    approvalStatus: 'APPROVED'
  },
  { 
    id: 'a1', 
    name: 'Admin Controller', 
    role: UserRole.ADMIN, 
    email: 'admin@univ.edu', 
    password: 'admin',
    approvalStatus: 'APPROVED'
  },
  { 
    id: 'u2', 
    name: 'Jane Smith', 
    role: UserRole.STUDENT, 
    email: 'jane@univ.edu',
    password: 'password123',
    approvalStatus: 'APPROVED'
  },
  { 
    id: 'f2', 
    name: 'Prof. Ellie Sattler', 
    role: UserRole.FACULTY, 
    email: 'ellie@univ.edu',
    password: 'password123',
    approvalStatus: 'APPROVED'
  }
];

export const MOCK_GRIEVANCES: Grievance[] = [
  {
    id: 'g1',
    studentId: 'u1',
    studentName: 'John Doe',
    rollNo: '2023CS101',
    course: 'B.Tech CS',
    semester: 'IV',
    examDate: '2023-11-15',
    type: GrievanceType.REVALUATION,
    subjectCode: 'CS402',
    subjectName: 'Database Management Systems',
    description: 'I believe my marks in the theory section are lower than expected based on my performance. I attempted all questions.',
    status: GrievanceStatus.SUBMITTED,
    attachmentName: 'answer_script_copy.pdf',
    attachmentUrl: 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&q=80&w=1000',
    isDocumentVerified: false,
    createdAt: '2023-11-20T10:00:00Z',
    timeline: [
      { id: 't1', date: '2023-11-20T10:00:00Z', actorName: 'John Doe', action: 'Grievance Submitted', note: 'Initial submission' }
    ]
  },
  {
    id: 'g2',
    studentId: 'u2',
    studentName: 'Jane Smith',
    rollNo: '2023CS105',
    course: 'B.Tech CS',
    semester: 'IV',
    examDate: '2023-11-16',
    type: GrievanceType.MISSING_MARKS,
    subjectCode: 'CS405',
    subjectName: 'Operating Systems Lab',
    description: 'My internal marks are not reflected in the final grade card. Please check.',
    status: GrievanceStatus.ASSIGNED,
    assignedToId: 'f1',
    assignedToName: 'Dr. Alan Grant',
    attachmentName: 'grade_card_screenshot.png',
    attachmentUrl: 'https://images.unsplash.com/photo-1606326608606-aa0b62935f2b?auto=format&fit=crop&q=80&w=1000',
    isDocumentVerified: false,
    createdAt: '2023-11-18T09:30:00Z',
    timeline: [
      { id: 't2', date: '2023-11-18T09:30:00Z', actorName: 'Jane Smith', action: 'Grievance Submitted' },
      { id: 't3', date: '2023-11-19T14:00:00Z', actorName: 'Admin Controller', action: 'Assigned to Faculty', note: 'Assigned to Dr. Alan Grant for verification.' }
    ]
  },
  {
    id: 'g3',
    studentId: 'u1',
    studentName: 'John Doe',
    rollNo: '2023CS101',
    course: 'B.Tech CS',
    semester: 'IV',
    examDate: '2023-11-10',
    type: GrievanceType.QP_CORRECTION,
    subjectCode: 'CS401',
    subjectName: 'Algorithms',
    description: 'Question 4 in Section B had incorrect data values making it unsolvable.',
    status: GrievanceStatus.PENDING_APPROVAL,
    assignedToId: 'f2',
    assignedToName: 'Prof. Ellie Sattler',
    originalMarks: 0,
    updatedMarks: 5,
    isDocumentVerified: true,
    attachmentName: 'question_paper.jpg',
    attachmentUrl: 'https://images.unsplash.com/photo-1555432384-2232e5367675?auto=format&fit=crop&q=80&w=1000',
    
    // Faculty has attached evidence for this mock case
    facultyAttachmentName: 'corrected_question_proof.pdf',
    facultyAttachmentUrl: 'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&q=80&w=1000',
    
    createdAt: '2023-11-12T11:00:00Z',
    timeline: [
      { id: 't4', date: '2023-11-12T11:00:00Z', actorName: 'John Doe', action: 'Grievance Submitted' },
      { id: 't5', date: '2023-11-13T09:00:00Z', actorName: 'Admin Controller', action: 'Assigned to Faculty' },
      { id: 't6', date: '2023-11-14T10:00:00Z', actorName: 'Prof. Ellie Sattler', action: 'Status Update', note: 'Started Review' },
      { id: 't7', date: '2023-11-15T11:00:00Z', actorName: 'Prof. Ellie Sattler', action: 'Document Verified', note: 'Verified question paper issue' },
      { id: 't8', date: '2023-11-15T16:00:00Z', actorName: 'Prof. Ellie Sattler', action: 'Review Completed', note: 'Found error in QP. Recommend full marks for Q4.' }
    ]
  }
];
