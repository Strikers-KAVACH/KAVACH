import { useState, useEffect } from 'react';
import { ShieldAlert, Clock, Search, Lock, User, Usb, Mic, Keyboard } from 'lucide-react';

export default function AdminDashboard() {
  const [students, setStudents] = useState([]);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (!isAuthenticated) return;
    const ws = new WebSocket("ws://localhost:8000/ws/dashboard");

    ws.onmessage = (event) => {
      const message = JSON.parse(event.data);
      if (message.type === "INITIAL_STATE") {
        setStudents(message.data);
      } else if (message.type === "STUDENT_UPDATE") {
        setStudents((prev) => {
          const existingIndex = prev.findIndex((s) => s.student_id === message.data.student_id);
          if (existingIndex >= 0) {
            const updated = [...prev];
            updated[existingIndex] = message.data;
            return updated;
          }
          return [message.data, ...prev]; 
        });
      }
    };
    return () => ws.close();
  }, [isAuthenticated]);

  const handleLogin = (e) => {
    e.preventDefault();
    setIsAuthenticated(true);
  };

  const getStatusColor = (status) => {
    if (status === 'SAFE') return 'text-emerald-400 border-emerald-400/50 bg-emerald-400/10';
    if (status === 'WARNING') return 'text-amber-400 border-amber-400/50 bg-amber-400/10';
    return 'text-rose-400 border-rose-400/50 bg-rose-400/10 shadow-[0_0_15px_rgba(244,63,94,0.3)]';
  };

  // 1. Filter by search, then Sort to pin cheaters (>60% risk) to the very top
  const sortedAndFilteredStudents = students
    .filter(st => 
      st.student_id.toLowerCase().includes(searchQuery.toLowerCase()) || 
      st.student_name.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .sort((a, b) => {
      const scoreA = a.assessment?.risk_score || 0;
      const scoreB = b.assessment?.risk_score || 0;
      
      if (scoreA >= 60 && scoreB < 60) return -1;
      if (scoreB >= 60 && scoreA < 60) return 1;
      return scoreB - scoreA;
    });

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-md bg-slate-900/80 backdrop-blur-xl border border-slate-700/50 p-8 rounded-2xl shadow-2xl">
          <div className="flex flex-col items-center mb-8">
            <ShieldAlert className="w-12 h-12 text-cyan-400 mb-4" />
            <h2 className="text-2xl font-bold text-white tracking-widest">EXAMINER PORTAL</h2>
            <p className="text-slate-400 text-sm mt-1">Authorized Personnel Only</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-5">
            <div className="relative">
              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-500" />
              <input type="text" required placeholder="Examiner ID" className="w-full bg-slate-800 border border-slate-600 text-white rounded-lg pl-10 pr-4 py-3 focus:outline-none focus:border-cyan-500" />
            </div>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-500" />
              <input type="password" required placeholder="Password" className="w-full bg-slate-800 border border-slate-600 text-white rounded-lg pl-10 pr-4 py-3 focus:outline-none focus:border-cyan-500" />
            </div>
            <button type="submit" className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-3 px-4 rounded-lg transition-all shadow-[0_0_15px_rgba(34,211,238,0.3)]">Secure Login</button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0f172a] text-white p-8">
      <header className="mb-10 border-b border-slate-800 pb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-widest text-cyan-400 flex items-center gap-3">
            <ShieldAlert className="w-8 h-8" />
            COMMAND CENTER
          </h1>
          <p className="text-slate-500 mt-2 text-sm uppercase tracking-wider">Live Examiner Monitoring ({students.length}/500 Connected)</p>
        </div>
        
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-500" />
          <input 
            type="text" 
            placeholder="Search Roll No..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg pl-10 pr-4 py-2 focus:outline-none focus:border-cyan-500"
          />
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {sortedAndFilteredStudents.length === 0 ? (
          <div className="col-span-full text-center text-slate-500 py-20 flex flex-col items-center">
            <Clock className="w-12 h-12 mb-4 animate-pulse text-slate-700" />
            <p>Waiting for hardware telemetry...</p>
          </div>
        ) : (
          sortedAndFilteredStudents.map((st) => (
            <div key={st.student_id} className={`bg-slate-900/80 backdrop-blur-md border rounded-2xl p-6 shadow-2xl transition-all 
              ${(st.assessment?.risk_score >= 60) ? 'border-rose-500/50 shadow-[0_0_20px_rgba(244,63,94,0.15)] order-first' : 'border-slate-700/50 hover:border-cyan-500/50'}`}>
              
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-bold text-slate-200">{st.student_name}</h3>
                  <p className="text-sm text-slate-500 font-mono mt-1">{st.student_id}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusColor(st.assessment?.status || 'SAFE')}`}>
                  {st.assessment?.risk_score || 0}% RISK
                </span>
              </div>

              {/* Behavior Stats */}
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="bg-slate-800/50 p-2 rounded-lg border border-slate-700/30 text-center">
                  <span className="block text-xs text-slate-400 mb-1">Alt-Tabs</span>
                  <span className="font-mono text-cyan-400 text-lg">{st.telemetry?.alt_tab_count || 0}</span>
                </div>
                <div className="bg-slate-800/50 p-2 rounded-lg border border-slate-700/30 text-center">
                  <span className="block text-xs text-slate-400 mb-1">Copy-Pastes</span>
                  <span className="font-mono text-cyan-400 text-lg">{st.telemetry?.copy_paste_count || 0}</span>
                </div>
              </div>

              {/* Hardware Sensors Panel */}
              <div className="pt-4 border-t border-slate-700/50">
                <p className="text-[10px] uppercase tracking-widest text-slate-500 mb-3">Live Hardware Sensors</p>
                <div className="flex justify-between items-center bg-slate-950/50 p-3 rounded-lg">
                  {/* Keystroke Feed */}
                  <div className="flex items-center gap-2 text-xs font-mono text-cyan-400">
                    <Keyboard className="w-4 h-4 text-slate-500" />
                    {st.telemetry?.last_keystroke || 'Idle...'}
                  </div>
                  
                  {/* USB Status */}
                  <div className={`flex items-center gap-1 text-xs font-bold ${st.telemetry?.usb_detected ? 'text-rose-500 animate-pulse' : 'text-slate-600'}`}>
                    <Usb className="w-4 h-4" />
                    {st.telemetry?.usb_detected ? 'DETECTED' : 'SAFE'}
                  </div>

                  {/* Mic Status */}
                  <div className={`flex items-center gap-1 text-xs font-bold ${st.telemetry?.mic_active ? 'text-rose-500 animate-pulse' : 'text-slate-600'}`}>
                    <Mic className="w-4 h-4" />
                    {st.telemetry?.mic_active ? 'ACTIVE' : 'MUTED'}
                  </div>
                </div>
              </div>

            </div>
          ))
        )}
      </div>
    </div>
  );
}