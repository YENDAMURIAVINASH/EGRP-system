
import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { UserRole, User } from './types';
import { GrievanceList } from './components/GrievanceList';
import { GrievanceDetails } from './components/GrievanceDetails';
import { GrievanceForm } from './components/GrievanceForm';
import { LogOut, LayoutDashboard, PlusCircle, ShieldCheck, Users, CheckCircle, XCircle, Lock, Mail, User as UserIcon } from 'lucide-react';

// --- ADMIN USER MANAGEMENT COMPONENT ---
const UserManagement: React.FC = () => {
  const { users, manageUserStatus } = useApp();
  const pendingUsers = users.filter(u => u.approvalStatus === 'PENDING');

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 h-full flex flex-col overflow-hidden">
      <div className="p-6 border-b border-slate-100">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <Users className="w-5 h-5 text-blue-600" />
          New Registration Requests
        </h2>
        <p className="text-sm text-slate-500 mt-1">Verify and approve new account requests.</p>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {pendingUsers.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-slate-400">
            <CheckCircle className="w-12 h-12 mb-2 text-slate-200" />
            <p>No pending registration requests.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {pendingUsers.map(user => (
              <div key={user.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-200">
                <div className="flex items-center gap-3">
                   <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold ${user.role === UserRole.STUDENT ? 'bg-blue-500' : 'bg-purple-500'}`}>
                     {user.name.charAt(0)}
                   </div>
                   <div>
                     <h4 className="font-medium text-slate-900">{user.name}</h4>
                     <div className="flex items-center gap-2 text-xs text-slate-500">
                       <span className="flex items-center gap-1"><Mail className="w-3 h-3" /> {user.email}</span>
                       <span className="px-1.5 py-0.5 rounded bg-slate-200 text-slate-700 font-medium uppercase text-[10px]">{user.role}</span>
                     </div>
                   </div>
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={() => manageUserStatus(user.id, 'APPROVED')}
                    className="px-3 py-1.5 bg-green-600 text-white text-xs font-medium rounded hover:bg-green-700 flex items-center gap-1"
                  >
                    <CheckCircle className="w-3 h-3" /> Approve
                  </button>
                  <button 
                    onClick={() => manageUserStatus(user.id, 'REJECTED')}
                    className="px-3 py-1.5 bg-red-50 text-red-600 text-xs font-medium rounded hover:bg-red-100 border border-red-200 flex items-center gap-1"
                  >
                    <XCircle className="w-3 h-3" /> Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// --- DASHBOARD COMPONENT ---
const DashboardContent: React.FC = () => {
  const { currentUser, logout, grievances, users } = useApp();
  const [selectedGrievance, setSelectedGrievance] = useState<any>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'GRIEVANCES' | 'USERS'>('GRIEVANCES');

  // Filter logic based on Role
  const viewableGrievances = grievances.filter(g => {
    if (currentUser?.role === UserRole.ADMIN) return true;
    if (currentUser?.role === UserRole.STUDENT) return g.studentId === currentUser.id;
    if (currentUser?.role === UserRole.FACULTY) return g.assignedToId === currentUser.id;
    return false;
  });

  const pendingUserCount = users.filter(u => u.approvalStatus === 'PENDING').length;

  return (
    <div className="flex h-screen bg-slate-50 text-slate-900 font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-white flex flex-col fixed h-full z-10 hidden md:flex">
        <div className="p-6 border-b border-slate-700">
          <div className="flex items-center gap-2 mb-1">
             <ShieldCheck className="w-6 h-6 text-blue-400" />
             <h1 className="text-xl font-bold tracking-tight">EGRP</h1>
          </div>
          <p className="text-xs text-slate-400">Exam Grievance Portal</p>
        </div>
        
        <div className="p-4">
           <div className="bg-slate-800 rounded-lg p-4 mb-6">
              <p className="text-xs text-slate-400 uppercase font-bold mb-1">Welcome,</p>
              <p className="font-medium truncate">{currentUser?.name}</p>
              <span className="text-xs px-2 py-0.5 rounded bg-blue-600 text-white mt-2 inline-block">
                {currentUser?.role}
              </span>
           </div>

           <nav className="space-y-1">
             <button 
               onClick={() => setActiveTab('GRIEVANCES')}
               className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg transition-colors ${activeTab === 'GRIEVANCES' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
             >
               <LayoutDashboard className="w-5 h-5" />
               Grievances
             </button>
             
             {currentUser?.role === UserRole.ADMIN && (
               <button 
                 onClick={() => setActiveTab('USERS')}
                 className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg transition-colors ${activeTab === 'USERS' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
               >
                 <Users className="w-5 h-5" />
                 Users
                 {pendingUserCount > 0 && (
                   <span className="ml-auto bg-red-500 text-white text-[10px] px-1.5 py-0.5 rounded-full min-w-[1.2rem] text-center">
                     {pendingUserCount}
                   </span>
                 )}
               </button>
             )}

             {currentUser?.role === UserRole.STUDENT && (
               <button onClick={() => setIsFormOpen(true)} className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors">
                 <PlusCircle className="w-5 h-5" />
                 New Grievance
               </button>
             )}
           </nav>
        </div>

        <div className="mt-auto p-4 border-t border-slate-700">
          <button onClick={logout} className="flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors w-full">
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 md:ml-64 flex flex-col h-full overflow-hidden relative">
        {/* Mobile Header */}
        <div className="md:hidden bg-slate-900 text-white p-4 flex justify-between items-center sticky top-0 z-20">
           <span className="font-bold">EGRP</span>
           <button onClick={logout}><LogOut className="w-5 h-5" /></button>
        </div>

        <div className="flex-1 flex overflow-hidden p-4 gap-4">
          
          {activeTab === 'USERS' && currentUser?.role === UserRole.ADMIN ? (
             <div className="w-full h-full">
               <UserManagement />
             </div>
          ) : (
            <>
              <div className={`${selectedGrievance ? 'hidden lg:block lg:w-1/2' : 'w-full'} transition-all duration-300 h-full`}>
                <GrievanceList 
                  grievances={viewableGrievances} 
                  onSelect={setSelectedGrievance} 
                />
                
                {/* FAB for Mobile Student */}
                {currentUser?.role === UserRole.STUDENT && (
                  <button 
                    onClick={() => setIsFormOpen(true)}
                    className="lg:hidden fixed bottom-6 right-6 w-14 h-14 bg-blue-600 text-white rounded-full shadow-lg flex items-center justify-center hover:bg-blue-700 z-30">
                      <PlusCircle className="w-6 h-6" />
                  </button>
                )}
              </div>

              {selectedGrievance && (
                <div className={`fixed inset-0 z-40 lg:static lg:z-auto lg:block lg:w-1/2 h-full bg-slate-50 lg:bg-transparent p-4 lg:p-0`}>
                  <GrievanceDetails 
                    grievance={selectedGrievance} 
                    onClose={() => setSelectedGrievance(null)} 
                  />
                </div>
              )}
            </>
          )}
        </div>
      </main>

      {isFormOpen && <GrievanceForm onClose={() => setIsFormOpen(false)} />}
    </div>
  );
};

// --- AUTH SCREENS ---
const AuthScreen: React.FC = () => {
  const { login, register } = useApp();
  const [isRegistering, setIsRegistering] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Login State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Register State
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regRole, setRegRole] = useState<UserRole>(UserRole.STUDENT);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);
    try {
      await register(regName, regEmail, regPassword, regRole);
      setSuccessMsg("Registration successful! Please wait for Admin approval.");
      setIsRegistering(false);
      // Clear inputs
      setRegName('');
      setRegEmail('');
      setRegPassword('');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden">
        <div className="p-8 bg-slate-900 text-center">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-white/10 text-blue-400 mb-3">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold text-white">EGRP Portal</h1>
          <p className="text-slate-400 text-sm">Exam Grievance Redressal System</p>
        </div>

        <div className="p-8">
          {successMsg && (
            <div className="mb-6 p-3 bg-green-50 text-green-700 text-sm rounded-lg flex items-start gap-2 border border-green-100">
              <CheckCircle className="w-4 h-4 mt-0.5 shrink-0" />
              {successMsg}
            </div>
          )}
          
          {error && (
             <div className="mb-6 p-3 bg-red-50 text-red-600 text-sm rounded-lg flex items-start gap-2 border border-red-100">
               <XCircle className="w-4 h-4 mt-0.5 shrink-0" />
               {error}
             </div>
          )}

          {!isRegistering ? (
            /* LOGIN FORM */
            <form onSubmit={handleLogin} className="space-y-5">
               <div>
                 <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
                 <div className="relative">
                   <Mail className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                   <input 
                    type="email" required 
                    className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="student@univ.edu"
                    value={email} onChange={e => setEmail(e.target.value)}
                   />
                 </div>
               </div>
               <div>
                 <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
                 <div className="relative">
                   <Lock className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                   <input 
                    type="password" required 
                    className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="••••••••"
                    value={password} onChange={e => setPassword(e.target.value)}
                   />
                 </div>
               </div>
               <button type="submit" disabled={loading} className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors shadow-lg shadow-blue-500/30">
                 {loading ? 'Signing in...' : 'Sign In'}
               </button>
               
               <div className="text-center pt-2">
                 <span className="text-sm text-slate-500">Don't have an account? </span>
                 <button type="button" onClick={() => { setError(''); setIsRegistering(true); }} className="text-sm font-medium text-blue-600 hover:text-blue-700">Register</button>
               </div>

               <div className="mt-6 pt-6 border-t text-center">
                  <p className="text-xs text-slate-400 font-mono bg-slate-50 p-3 rounded">
                    <span className="font-bold block mb-1">Demo Credentials:</span>
                    admin@univ.edu / admin<br/>
                    student@univ.edu / password123<br/>
                    faculty@univ.edu / password123
                  </p>
               </div>
            </form>
          ) : (
            /* REGISTER FORM */
            <form onSubmit={handleRegister} className="space-y-5">
               <div>
                 <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                 <div className="relative">
                   <UserIcon className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                   <input 
                    type="text" required 
                    className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="John Doe"
                    value={regName} onChange={e => setRegName(e.target.value)}
                   />
                 </div>
               </div>
               <div>
                 <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
                 <div className="relative">
                   <Mail className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                   <input 
                    type="email" required 
                    className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="john@univ.edu"
                    value={regEmail} onChange={e => setRegEmail(e.target.value)}
                   />
                 </div>
               </div>
               <div>
                 <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
                 <div className="relative">
                   <Lock className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                   <input 
                    type="password" required 
                    className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="Create a password"
                    value={regPassword} onChange={e => setRegPassword(e.target.value)}
                   />
                 </div>
               </div>
               <div>
                 <label className="block text-sm font-medium text-slate-700 mb-1">Role</label>
                 <select 
                   className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                   value={regRole} onChange={e => setRegRole(e.target.value as UserRole)}
                 >
                   <option value={UserRole.STUDENT}>Student</option>
                   <option value={UserRole.FACULTY}>Faculty / Reviewer</option>
                 </select>
               </div>

               <button type="submit" disabled={loading} className="w-full py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-medium rounded-lg transition-colors shadow-lg shadow-purple-500/30">
                 {loading ? 'Registering...' : 'Create Account'}
               </button>
               
               <div className="text-center pt-2">
                 <button type="button" onClick={() => { setError(''); setIsRegistering(false); }} className="text-sm font-medium text-slate-500 hover:text-slate-700">
                   ← Back to Login
                 </button>
               </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <AppProvider>
      <Main />
    </AppProvider>
  );
};

const Main: React.FC = () => {
  const { currentUser } = useApp();
  return currentUser ? <DashboardContent /> : <AuthScreen />;
};

export default App;
