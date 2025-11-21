
import React, { createContext, useContext, useState } from 'react';
import { Grievance, User, UserRole, TimelineEvent, GrievanceStatus, UserApprovalStatus } from '../types';
import { MOCK_GRIEVANCES, MOCK_USERS } from '../services/mockData';

interface AppContextType {
  currentUser: User | null;
  grievances: Grievance[];
  users: User[];
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, role: UserRole) => Promise<void>;
  logout: () => void;
  addGrievance: (data: Omit<Grievance, 'id' | 'createdAt' | 'status' | 'timeline' | 'isDocumentVerified'>) => void;
  updateGrievanceStatus: (id: string, newStatus: GrievanceStatus, note: string, updatedMarks?: number, facultyAttachment?: { name: string, url: string }) => void;
  assignGrievance: (grievanceId: string, facultyId: string) => void;
  verifyDocument: (grievanceId: string) => void;
  manageUserStatus: (userId: string, status: UserApprovalStatus) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [grievances, setGrievances] = useState<Grievance[]>(MOCK_GRIEVANCES);
  const [users, setUsers] = useState<User[]>(MOCK_USERS);

  const login = async (email: string, password: string) => {
    return new Promise<void>((resolve, reject) => {
      setTimeout(() => {
        const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
        
        if (!user || user.password !== password) {
          reject(new Error("Invalid email or password"));
          return;
        }

        if (user.approvalStatus === 'PENDING') {
          reject(new Error("Account is pending approval by Administrator"));
          return;
        }

        if (user.approvalStatus === 'REJECTED') {
          reject(new Error("Account registration has been rejected"));
          return;
        }

        setCurrentUser(user);
        resolve();
      }, 800); // Fake network delay
    });
  };

  const register = async (name: string, email: string, password: string, role: UserRole) => {
    return new Promise<void>((resolve, reject) => {
       setTimeout(() => {
         if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
           reject(new Error("Email already registered"));
           return;
         }

         const newUser: User = {
           id: `u${Date.now()}`,
           name,
           email,
           password,
           role,
           approvalStatus: 'PENDING'
         };

         setUsers(prev => [...prev, newUser]);
         resolve();
       }, 800);
    });
  };

  const logout = () => setCurrentUser(null);

  const addGrievance = (data: Omit<Grievance, 'id' | 'createdAt' | 'status' | 'timeline' | 'isDocumentVerified'>) => {
    const newGrievance: Grievance = {
      ...data,
      id: `g${Date.now()}`,
      createdAt: new Date().toISOString(),
      status: GrievanceStatus.SUBMITTED,
      isDocumentVerified: false,
      timeline: [{
        id: `t${Date.now()}`,
        date: new Date().toISOString(),
        actorName: currentUser?.name || 'Unknown',
        action: 'Grievance Submitted',
        note: 'Initial submission'
      }]
    };
    setGrievances(prev => [newGrievance, ...prev]);
  };

  const updateGrievanceStatus = (id: string, newStatus: GrievanceStatus, note: string, updatedMarks?: number, facultyAttachment?: { name: string, url: string }) => {
    setGrievances(prev => prev.map(g => {
      if (g.id !== id) return g;
      
      const newTimeline: TimelineEvent = {
        id: `t${Date.now()}`,
        date: new Date().toISOString(),
        actorName: currentUser?.name || 'System',
        action: `Status changed to ${newStatus}`,
        note
      };

      return {
        ...g,
        status: newStatus,
        updatedMarks: updatedMarks !== undefined ? updatedMarks : g.updatedMarks,
        resolutionNotes: newStatus === GrievanceStatus.RESOLVED || newStatus === GrievanceStatus.REJECTED ? note : g.resolutionNotes,
        facultyAttachmentName: facultyAttachment ? facultyAttachment.name : g.facultyAttachmentName,
        facultyAttachmentUrl: facultyAttachment ? facultyAttachment.url : g.facultyAttachmentUrl,
        timeline: [...g.timeline, newTimeline]
      };
    }));
  };

  const assignGrievance = (grievanceId: string, facultyId: string) => {
    const faculty = users.find(u => u.id === facultyId);
    if (!faculty) return;

    setGrievances(prev => prev.map(g => {
      if (g.id !== grievanceId) return g;
      return {
        ...g,
        status: GrievanceStatus.ASSIGNED,
        assignedToId: faculty.id,
        assignedToName: faculty.name,
        timeline: [...g.timeline, {
          id: `t${Date.now()}`,
          date: new Date().toISOString(),
          actorName: currentUser?.name || 'Admin',
          action: 'Assigned to Faculty',
          note: `Assigned to ${faculty.name}`
        }]
      };
    }));
  };

  const verifyDocument = (grievanceId: string) => {
    setGrievances(prev => prev.map(g => {
      if (g.id !== grievanceId) return g;
      if (g.isDocumentVerified) return g;

      return {
        ...g,
        isDocumentVerified: true,
        timeline: [...g.timeline, {
          id: `t${Date.now()}`,
          date: new Date().toISOString(),
          actorName: currentUser?.name || 'Reviewer',
          action: 'Document Verified',
          note: 'Supporting document verified successfully'
        }]
      };
    }));
  };

  const manageUserStatus = (userId: string, status: UserApprovalStatus) => {
    setUsers(prev => prev.map(u => 
      u.id === userId ? { ...u, approvalStatus: status } : u
    ));
  };

  return (
    <AppContext.Provider value={{ currentUser, grievances, users, login, register, logout, addGrievance, updateGrievanceStatus, assignGrievance, verifyDocument, manageUserStatus }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};
