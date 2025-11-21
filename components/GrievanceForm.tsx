
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { GrievanceType } from '../types';
import { FileText, Wand2, Upload, X, Check } from 'lucide-react';
import { refineGrievanceDescription } from '../services/geminiService';

export const GrievanceForm: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { currentUser, addGrievance } = useApp();
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);

  const [formData, setFormData] = useState<{
    rollNo: string;
    course: string;
    semester: string;
    examDate: string;
    type: GrievanceType;
    subjectCode: string;
    subjectName: string;
    description: string;
    attachmentName: string;
    attachmentUrl?: string;
  }>({
    rollNo: '',
    course: '',
    semester: '',
    examDate: '',
    type: GrievanceType.REVALUATION,
    subjectCode: '',
    subjectName: '',
    description: '',
    attachmentName: ''
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Create a fake URL for the uploaded file to simulate a backend
      const url = URL.createObjectURL(file);
      setFormData({
        ...formData,
        attachmentName: file.name,
        attachmentUrl: url
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    setLoading(true);
    
    // Simulate API delay
    setTimeout(() => {
      addGrievance({
        studentId: currentUser.id,
        studentName: currentUser.name,
        rollNo: formData.rollNo,
        course: formData.course,
        semester: formData.semester,
        examDate: formData.examDate,
        type: formData.type,
        subjectCode: formData.subjectCode,
        subjectName: formData.subjectName,
        description: formData.description,
        attachmentName: formData.attachmentName,
        attachmentUrl: formData.attachmentUrl
      });
      setLoading(false);
      onClose();
    }, 800);
  };

  const handleAiRefine = async () => {
    if (!formData.description) return;
    setAiLoading(true);
    const refined = await refineGrievanceDescription(formData.description, formData.subjectName, formData.type);
    setFormData(prev => ({ ...prev, description: refined }));
    setAiLoading(false);
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-6 border-b border-slate-100">
          <h2 className="text-xl font-semibold text-slate-900 flex items-center gap-2">
            <FileText className="w-5 h-5 text-blue-600" />
            New Grievance Submission
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full text-slate-500">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Student Details */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium text-slate-500 uppercase tracking-wider">Student Info</h3>
              <input required placeholder="Roll Number" className="w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
                value={formData.rollNo} onChange={e => setFormData({...formData, rollNo: e.target.value})} />
              <input required placeholder="Course / Year" className="w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
                value={formData.course} onChange={e => setFormData({...formData, course: e.target.value})} />
              <input required placeholder="Semester" className="w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
                value={formData.semester} onChange={e => setFormData({...formData, semester: e.target.value})} />
            </div>

            {/* Exam Details */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium text-slate-500 uppercase tracking-wider">Exam Details</h3>
              <input required type="date" className="w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
                value={formData.examDate} onChange={e => setFormData({...formData, examDate: e.target.value})} />
              <div className="flex gap-2">
                <input required placeholder="Subject Code" className="w-1/3 p-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
                  value={formData.subjectCode} onChange={e => setFormData({...formData, subjectCode: e.target.value})} />
                <input required placeholder="Subject Name" className="w-2/3 p-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
                  value={formData.subjectName} onChange={e => setFormData({...formData, subjectName: e.target.value})} />
              </div>
              <select className="w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                value={formData.type} onChange={e => setFormData({...formData, type: e.target.value as GrievanceType})}>
                {Object.values(GrievanceType).map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="block text-sm font-medium text-slate-700">Detailed Description</label>
              <button type="button" onClick={handleAiRefine} disabled={aiLoading || !formData.description}
                className="text-xs flex items-center gap-1 text-purple-600 hover:bg-purple-50 px-2 py-1 rounded transition-colors disabled:opacity-50">
                <Wand2 className="w-3 h-3" />
                {aiLoading ? 'Refining...' : 'AI Refine'}
              </button>
            </div>
            <textarea required rows={4} className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-none"
              placeholder="Describe your issue in detail..."
              value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
            <p className="text-xs text-slate-500">Use 'AI Refine' to polish your request for better clarity.</p>
          </div>

          <div>
             <label className="block text-sm font-medium text-slate-700 mb-2">Supporting Document (Optional)</label>
             <div className="p-4 border-2 border-dashed border-slate-300 rounded-lg bg-slate-50 hover:bg-slate-100 transition-colors">
                {!formData.attachmentName ? (
                  <label className="cursor-pointer flex flex-col items-center justify-center gap-2">
                    <Upload className="w-8 h-8 text-slate-400" />
                    <span className="text-sm text-slate-600 font-medium">Click to upload document</span>
                    <span className="text-xs text-slate-400">PDF, JPG, PNG supported</span>
                    <input type="file" accept=".pdf,.jpg,.jpeg,.png" className="hidden" onChange={handleFileChange} />
                  </label>
                ) : (
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                        <FileText className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-900">{formData.attachmentName}</p>
                        <p className="text-xs text-slate-500">Ready to upload</p>
                      </div>
                    </div>
                    <button type="button" onClick={() => setFormData({...formData, attachmentName: '', attachmentUrl: ''})} className="p-2 hover:bg-slate-200 rounded-full text-slate-500">
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                )}
             </div>
          </div>

          <div className="pt-4 border-t flex justify-end gap-3">
            <button type="button" onClick={onClose} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium">Cancel</button>
            <button type="submit" disabled={loading} className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium shadow-md transition-colors flex items-center gap-2">
              {loading ? 'Submitting...' : 'Submit Grievance'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
