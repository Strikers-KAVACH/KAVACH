import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, User, Lock, Activity } from 'lucide-react';

export default function Login() {
  const [studentId, setStudentId] = useState('');
  const [name, setName] = useState('');
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();
    // In the future, this will send a real auth request to your FastAPI backend
    alert(`Welcome ${name}. Please launch your KAVACH Desktop Agent now.`);
    // Navigate to a waiting screen or dashboard
    navigate('/monitoring-active'); 
  };

  return (
    <div className="min-h-screen bg-[#0f172a] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background glowing orbs */}
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-cyan-500 rounded-full mix-blend-screen filter blur-[128px] opacity-20"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-indigo-600 rounded-full mix-blend-screen filter blur-[128px] opacity-20"></div>

      <div className="w-full max-w-md relative z-10">
        <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-700/50 p-8 rounded-2xl shadow-[0_0_40px_rgba(8,112,184,0.1)]">
          <div className="flex flex-col items-center mb-8">
            <div className="bg-indigo-500/20 p-4 rounded-full mb-4 shadow-[0_0_20px_rgba(99,102,241,0.4)]">
              <Shield className="w-12 h-12 text-indigo-400" />
            </div>
            <h1 className="text-3xl font-bold text-white tracking-wider">KAVACH</h1>
            <p className="text-slate-400 mt-2 text-sm uppercase tracking-widest">Secure Exam Portal</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Student Name</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-500" />
                <input 
                  type="text" 
                  required
                  className="w-full bg-slate-800/50 border border-slate-600 text-white rounded-lg pl-10 pr-4 py-3 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
                  placeholder="e.g. Aarav Sharma"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">University Roll / ID</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-500" />
                <input 
                  type="text" 
                  required
                  className="w-full bg-slate-800/50 border border-slate-600 text-white rounded-lg pl-10 pr-4 py-3 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
                  placeholder="e.g. STU_109"
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                />
              </div>
            </div>

            <button 
              type="submit" 
              className="w-full bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white font-bold py-3 px-4 rounded-lg flex items-center justify-center gap-2 transition-all shadow-[0_0_20px_rgba(99,102,241,0.3)] hover:shadow-[0_0_30px_rgba(34,211,238,0.5)]"
            >
              <Activity className="w-5 h-5" />
              Authenticate & Initialize
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}