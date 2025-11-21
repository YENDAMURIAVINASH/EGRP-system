
import React, { useState, useEffect } from 'react';
import { Grievance, GrievanceStatus, UserRole, User } from '../types';
import { StatusBadge } from './StatusBadge';
import { useApp } from '../context/AppContext';
import { summarizeGrievanceContext } from '../services/geminiService';
import { BrainCircuit, X, CheckCircle, UserPlus, FileSearch, ArrowRight, Eye, CheckSquare, FileText, Upload, Paperclip } from 'lucide-react';

interface Props {
  grievance: Grievance;
  onClose: () => void;
}

export const GrievanceDetails: React.FC<Props> = ({ grievance, onClose }) => {
  const { currentUser, users, assignGrievance, updateGrievanceStatus, verifyDocument } = useApp();
  const [aiSummary, setAiSummary] = useState<string>('');
  
  // Action states
  const [note, setNote] = useState('');
  const [marks, setMarks] = useState<number | undefined>(undefined);
  const [assignFacultyId, setAssignFacultyId] = useState('');
  const [showAssignModal, setShowAssignModal] = useState(false);

  // Faculty Upload State
  const [facultyAttachment, setFacultyAttachment] = useState<{name: string, url: string} | undefined>(undefined);

  const facultyUsers = users.filter(u => u.role === UserRole.FACULTY);
  const isStaff = currentUser?.role === UserRole.ADMIN || currentUser?.role === UserRole.FACULTY;
  const isAssignedFaculty = currentUser?.role === UserRole.FACULTY && grievance.assignedToId === currentUser.id;

  useEffect(() => {
    // Only generate summary for staff to save tokens/complexity for students
    if (currentUser?.role !== UserRole.STUDENT) {
      summarizeGrievanceContext(grievance).then(setAiSummary);
    }
  }, [grievance, currentUser]);

  const handleAssign = () => {
    assignGrievance(grievance.id, assignFacultyId);
    setShowAssignModal(false);
  };

  const handleUpdateStatus = (newStatus: GrievanceStatus) => {
    updateGrievanceStatus(grievance.id, newStatus, note, marks, facultyAttachment);
    setNote('');
    setMarks(undefined);
    setFacultyAttachment(undefined);
  };

  const handleFacultyFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setFacultyAttachment({ name: file.name, url });
    }
  };

  return (
    <div className="h-full flex flex-col bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden relative">
      {/* Header */}
      <div className="p-6 border-b flex justify-between items-start bg-slate-50">
        <div>
          <h2 className="text-lg font-bold text-slate-900">{grievance.type}</h2>
          <p className="text-slate-500 text-sm">Ref: #{grievance.id} • {new Date(grievance.createdAt).toLocaleString()}</p>
        </div>
        <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full transition-colors">
          <X className="w-5 h-5 text-slate-500" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-8">
        
        {/* Quick Summary AI */}
        {currentUser?.role !== UserRole.STUDENT && aiSummary && (
           <div className="bg-gradient-to-r from-purple-50 to-indigo-50 p-4 rounded-lg border border-purple-100 flex gap-3">
             <BrainCircuit className="w-5 h-5 text-purple-600 shrink-0 mt-0.5" />
             <div>
               <h4 className="text-xs font-bold text-purple-700 uppercase mb-1">AI Context Summary</h4>
               <p className="text-sm text-purple-900 leading-relaxed">{aiSummary}</p>
             </div>
           </div>
        )}

        {/* Student & Subject Info */}
        <div className="grid grid-cols-2 gap-6">
          <div className="p-4 bg-slate-50 rounded-lg border border-slate-100">
             <h4 className="text-xs font-bold text-slate-400 uppercase mb-3">Student Details</h4>
             <div className="space-y-1">
               <p className="font-semibold text-slate-900">{grievance.studentName}</p>
               <p className="text-sm text-slate-600">{grievance.rollNo}</p>
               <p className="text-sm text-slate-600">{grievance.course} - Sem {grievance.semester}</p>
             </div>
          </div>
          <div className="p-4 bg-slate-50 rounded-lg border border-slate-100">
             <h4 className="text-xs font-bold text-slate-400 uppercase mb-3">Subject Details</h4>
             <div className="space-y-1">
               <p className="font-semibold text-slate-900">{grievance.subjectName}</p>
               <p className="text-sm text-slate-600">Code: {grievance.subjectCode}</p>
               <p className="text-sm text-slate-600">Exam Date: {grievance.examDate}</p>
             </div>
          </div>
        </div>

        {/* Description */}
        <div>
          <h4 className="text-xs font-bold text-slate-400 uppercase mb-2">Grievance Description</h4>
          <p className="text-slate-800 text-sm leading-relaxed whitespace-pre-wrap">{grievance.description}</p>
        </div>

        {/* Attachments & Verification (Student Side) */}
        {grievance.attachmentName && (
          <div className="p-4 border border-slate-200 rounded-lg bg-slate-50/50">
            <div className="flex items-center justify-between mb-3">
               <h4 className="text-xs font-bold text-slate-500 uppercase flex items-center gap-2">
                 <FileSearch className="w-4 h-4" /> Student Supporting Document
               </h4>
               {grievance.isDocumentVerified ? (
                 <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700 border border-green-200">
                   <CheckCircle className="w-3 h-3" /> Verified
                 </span>
               ) : (
                 <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-700 border border-amber-200">
                   Pending Verification
                 </span>
               )}
            </div>
            
            <div className="flex items-center justify-between bg-white p-3 rounded border border-slate-200 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-blue-50 text-blue-600 rounded flex items-center justify-center">
                  <FileText className="w-4 h-4" />
                </div>
                <span className="text-sm font-medium text-slate-700 truncate max-w-[150px] sm:max-w-[200px]">
                  {grievance.attachmentName}
                </span>
              </div>
              <div className="flex items-center gap-2">
                {grievance.attachmentUrl && (
                  <a href={grievance.attachmentUrl} target="_blank" rel="noreferrer" className="px-3 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded transition-colors flex items-center gap-1">
                    <Eye className="w-3 h-3" /> View
                  </a>
                )}
                {/* Verification Action for Faculty/Admin */}
                {isStaff && !grievance.isDocumentVerified && (
                   <button 
                    onClick={() => verifyDocument(grievance.id)}
                    className="px-3 py-1.5 text-xs font-medium text-green-700 bg-green-50 hover:bg-green-100 rounded transition-colors flex items-center gap-1"
                   >
                     <CheckSquare className="w-3 h-3" /> Verify
                   </button>
                )}
              </div>
            </div>
            
            {isStaff && !grievance.isDocumentVerified && grievance.status === GrievanceStatus.IN_REVIEW && (
               <p className="text-xs text-amber-600 mt-2 ml-1">
                 ⚠ Please verify this document before submitting your review.
               </p>
            )}
          </div>
        )}

        {/* Faculty Evidence Display (Visible to Staff) */}
        {isStaff && grievance.facultyAttachmentName && (
          <div className="p-4 border border-purple-200 rounded-lg bg-purple-50/30">
             <h4 className="text-xs font-bold text-purple-700 uppercase flex items-center gap-2 mb-3">
               <Paperclip className="w-4 h-4" /> Faculty Evidence / Answer Key
             </h4>
             <div className="flex items-center justify-between bg-white p-3 rounded border border-purple-100 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-purple-100 text-purple-600 rounded flex items-center justify-center">
                    <FileText className="w-4 h-4" />
                  </div>
                  <span className="text-sm font-medium text-slate-700">{grievance.facultyAttachmentName}</span>
                </div>
                {grievance.facultyAttachmentUrl && (
                  <a href={grievance.facultyAttachmentUrl} target="_blank" rel="noreferrer" className="px-3 py-1.5 text-xs font-medium text-purple-700 bg-purple-50 hover:bg-purple-100 rounded transition-colors flex items-center gap-1">
                    <Eye className="w-3 h-3" /> View
                  </a>
                )}
             </div>
          </div>
        )}

        {/* Current Status */}
        <div className="flex items-center justify-between p-4 border rounded-lg">
           <div className="flex items-center gap-3">
             <span className="text-sm font-medium text-slate-600">Current Status:</span>
             <StatusBadge status={grievance.status} />
           </div>
           {grievance.assignedToName && (
             <div className="text-sm text-slate-500">
               Assigned to: <span className="font-medium text-slate-900">{grievance.assignedToName}</span>
             </div>
           )}
        </div>

        {/* Timeline */}
        <div>
          <h4 className="text-xs font-bold text-slate-400 uppercase mb-4">Workflow Timeline</h4>
          <div className="space-y-6 relative pl-2">
            <div className="absolute left-[7px] top-2 bottom-2 w-0.5 bg-slate-200"></div>
            {grievance.timeline.map((event, idx) => (
              <div key={event.id} className="relative pl-6">
                <div className={`absolute left-0 top-1.5 w-3.5 h-3.5 rounded-full border-2 ${idx === grievance.timeline.length - 1 ? 'bg-blue-600 border-blue-600' : 'bg-white border-slate-300'}`}></div>
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium text-slate-900">{event.action}</p>
                    <p className="text-xs text-slate-500">{event.actorName}</p>
                    {event.note && <p className="text-xs text-slate-600 mt-1 bg-slate-50 p-2 rounded">{event.note}</p>}
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono">{new Date(event.date).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Updated Marks (If Resolved) */}
        {grievance.updatedMarks !== undefined && (
          <div className="p-4 bg-green-50 border border-green-100 rounded-lg">
            <h4 className="text-sm font-bold text-green-800 mb-1">Final Resolution</h4>
            <p className="text-sm text-green-700">Updated Marks: <span className="font-mono font-bold text-lg ml-1">{grievance.updatedMarks}</span></p>
            {grievance.resolutionNotes && <p className="text-xs text-green-600 mt-1">{grievance.resolutionNotes}</p>}
          </div>
        )}

      </div>

      {/* Action Footer */}
      <div className="p-4 bg-slate-50 border-t space-y-3">
        {/* ADMIN ACTIONS */}
        {currentUser?.role === UserRole.ADMIN && (
          <>
             {grievance.status === GrievanceStatus.SUBMITTED && (
               <div className="flex gap-2">
                  <select 
                    className="flex-1 text-sm p-2 border rounded"
                    value={assignFacultyId} 
                    onChange={e => setAssignFacultyId(e.target.value)}
                  >
                    <option value="">Select Faculty...</option>
                    {facultyUsers.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
                  </select>
                  <button 
                    disabled={!assignFacultyId}
                    onClick={handleAssign}
                    className="px-4 py-2 bg-purple-600 text-white text-sm font-medium rounded hover:bg-purple-700 disabled:opacity-50"
                  >
                    Assign
                  </button>
               </div>
             )}
             
             {grievance.status === GrievanceStatus.PENDING_APPROVAL && (
               <div className="space-y-3">
                 <div className="bg-yellow-50 p-3 rounded border border-yellow-100 text-xs text-yellow-800 mb-2">
                   Please verify any attached faculty evidence above before making a final decision.
                 </div>
                 <textarea 
                    placeholder="Final resolution notes..." 
                    className="w-full text-sm p-2 border rounded"
                    value={note} onChange={e => setNote(e.target.value)}
                  />
                  <div className="flex gap-3">
                    <button 
                      onClick={() => handleUpdateStatus(GrievanceStatus.RESOLVED)}
                      className="flex-1 py-2 bg-green-600 text-white text-sm font-medium rounded hover:bg-green-700"
                    >
                      Approve & Resolve
                    </button>
                    <button 
                      onClick={() => handleUpdateStatus(GrievanceStatus.REJECTED)}
                      className="flex-1 py-2 bg-red-600 text-white text-sm font-medium rounded hover:bg-red-700"
                    >
                      Reject
                    </button>
                  </div>
               </div>
             )}
          </>
        )}

        {/* FACULTY ACTIONS */}
        {isAssignedFaculty && (
          <>
            {grievance.status === GrievanceStatus.ASSIGNED && (
              <button 
                onClick={() => handleUpdateStatus(GrievanceStatus.IN_REVIEW)}
                className="w-full py-2 bg-blue-600 text-white text-sm font-medium rounded hover:bg-blue-700"
              >
                Start Review
              </button>
            )}
            
            {grievance.status === GrievanceStatus.IN_REVIEW && (
               <div className="space-y-3">
                  <div className="flex gap-3">
                    <input 
                      type="number" 
                      placeholder="Updated Marks" 
                      className="w-1/3 text-sm p-2 border rounded"
                      value={marks || ''} onChange={e => setMarks(Number(e.target.value))}
                    />
                    <textarea 
                      placeholder="Findings/Notes..." 
                      className="w-2/3 text-sm p-2 border rounded"
                      value={note} onChange={e => setNote(e.target.value)}
                    />
                  </div>

                  {/* Faculty Attachment Input */}
                  <div className="border-t pt-3">
                    <label className="block text-xs font-medium text-slate-700 mb-2">
                      Identify/Key Evidence (Optional)
                    </label>
                    {!facultyAttachment ? (
                      <label className="flex items-center justify-center gap-2 p-2 border-2 border-dashed rounded-lg cursor-pointer hover:bg-slate-100">
                        <Upload className="w-4 h-4 text-slate-400" />
                        <span className="text-xs text-slate-500">Upload Answer Key / Proof</span>
                        <input type="file" onChange={handleFacultyFileChange} className="hidden" />
                      </label>
                    ) : (
                      <div className="flex items-center justify-between bg-slate-50 p-2 rounded border text-xs">
                        <div className="flex items-center gap-2 truncate">
                          <Paperclip className="w-3 h-3 text-blue-500" />
                          <span className="truncate max-w-[150px]">{facultyAttachment.name}</span>
                        </div>
                        <button onClick={() => setFacultyAttachment(undefined)} className="text-slate-400 hover:text-red-500">
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                  </div>

                  <button 
                    onClick={() => handleUpdateStatus(GrievanceStatus.PENDING_APPROVAL)}
                    className="w-full py-2 bg-orange-500 text-white text-sm font-medium rounded hover:bg-orange-600"
                  >
                    Submit for Approval
                  </button>
               </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
