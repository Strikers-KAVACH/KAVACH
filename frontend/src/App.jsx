import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Login from './components/Login';
import AdminDashboard from './components/AdminDashboard';
import { CheckCircle2, Monitor, Shield, Camera } from 'lucide-react';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-[#0f172a] relative">
        
        {/* Navigation */}
        <nav className="absolute top-0 right-0 p-6 flex gap-6 z-50">
          <Link to="/" className="text-xs font-bold text-slate-500 hover:text-white transition-colors uppercase tracking-wider">
            Student Login
          </Link>
          <Link to="/admin" className="text-xs font-bold text-slate-500 hover:text-cyan-400 transition-colors uppercase tracking-wider">
            Examiner Portal
          </Link>
        </nav>

        <Routes>
          <Route path="/" element={<Login />} />
          
          <Route path="/monitoring-active" element={
            <div className="min-h-screen flex flex-col items-center justify-center text-white relative overflow-hidden p-4">
              <div className="absolute w-96 h-96 bg-cyan-500/20 rounded-full blur-[120px]"></div>
              
              <div className="text-center space-y-6 relative z-10 mb-8">
                <div className="w-16 h-16 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin mx-auto shadow-[0_0_30px_rgba(34,211,238,0.5)]"></div>
                <h2 className="text-3xl font-bold tracking-widest text-cyan-400 drop-shadow-lg">MONITORING ACTIVE</h2>
                <p className="text-slate-400 max-w-md mx-auto leading-relaxed">
                  Your session is secured by KAVACH AI. Do not close this window.
                </p>
              </div>

              {/* Real-time Monitoring Checklist */}
              <div className="relative z-10 w-full max-w-md bg-slate-900/60 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-6 shadow-2xl">
                <h3 className="text-sm uppercase tracking-widest text-slate-500 mb-4 border-b border-slate-700/50 pb-2">Active Security Sensors</h3>
                <ul className="space-y-4">
                  <li className="flex justify-between items-center text-slate-300">
                    <span className="flex items-center gap-3"><Monitor className="w-5 h-5 text-indigo-400"/> Desktop Application</span>
                    <CheckCircle2 className="text-emerald-500 w-5 h-5"/>
                  </li>
                  <li className="flex justify-between items-center text-slate-300">
                    <span className="flex items-center gap-3"><Camera className="w-5 h-5 text-indigo-400"/> Webcam & Presence</span>
                    <CheckCircle2 className="text-emerald-500 w-5 h-5"/>
                  </li>
                  <li className="flex justify-between items-center text-slate-300">
                    <span className="flex items-center gap-3"><Shield className="w-5 h-5 text-indigo-400"/> Clipboard & App Focus</span>
                    <CheckCircle2 className="text-emerald-500 w-5 h-5"/>
                  </li>
                </ul>
              </div>
            </div>
          } />

          <Route path="/admin" element={<AdminDashboard />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;