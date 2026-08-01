import React, { useState, useEffect } from 'react';

export default function App() {
  const [students, setStudents] = useState({});
  const [connected, setConnected] = useState(false);
  const [alerts, setAlerts] = useState([]);

  useEffect(() => {
    // We are forcing the IPv4 address here to fix the Windows connection issue
    const ws = new WebSocket('ws://127.0.0.1:8000/ws/dashboard');

    ws.onopen = () => setConnected(true);
    ws.onclose = () => setConnected(false);

    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);

      if (msg.type === 'INITIAL_STATE') {
        const studentMap = {};
        msg.data.forEach((s) => {
          studentMap[s.student_id] = s;
        });
        setStudents(studentMap);
      } else if (msg.type === 'STUDENT_UPDATE') {
        const update = msg.data;
        setStudents((prev) => ({ ...prev, [update.student_id]: update }));

        if (update.assessment.risk_score >= 65) {
          setAlerts((prev) => [
            {
              id: Date.now(),
              student: update.student_name,
              score: update.assessment.risk_score,
              reasons: update.assessment.reasons.join(', '),
              time: new Date().toLocaleTimeString(),
            },
            ...prev.slice(0, 15),
          ]);
        }
      }
    };

    return () => ws.close();
  }, []);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'DANGER':
        return 'bg-red-500/20 text-red-400 border-red-500/40';
      case 'WARNING':
        return 'bg-amber-500/20 text-amber-400 border-amber-500/40';
      default:
        return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40';
    }
  };

  const studentList = Object.values(students);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans p-6">
      <header className="flex justify-between items-center mb-8 border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-wide text-indigo-400">
            KAVACH <span className="text-sm font-normal text-slate-400">| Live Exam Integrity Dashboard</span>
          </h1>
        </div>
        <div className="flex items-center space-x-3">
          <span className={`h-3 w-3 rounded-full ${connected ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`} />
          <span className="text-sm text-slate-400">{connected ? 'Live Feed Active' : 'Disconnected'}</span>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-lg font-semibold text-slate-300">Monitored Candidates ({studentList.length})</h2>
          
          {studentList.length === 0 ? (
            <div className="p-8 border border-dashed border-slate-800 text-center text-slate-500 rounded-xl">
              No active candidates streaming telemetry. Run `client_agent.py` to test.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {studentList.map((st) => (
                <div key={st.student_id} className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg relative overflow-hidden">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className="font-medium text-slate-200">{st.student_name}</h3>
                      <p className="text-xs text-slate-500">ID: {st.student_id}</p>
                    </div>
                    <span className={`px-2.5 py-1 text-xs font-semibold rounded-full border ${getStatusBadge(st.assessment.status)}`}>
                      {st.assessment.risk_score}% Risk
                    </span>
<a 
  href={`http://127.0.0.1:8000/api/report/${st.student_id}`}
  download
  className="ml-2 px-3 py-1 text-xs font-semibold rounded border border-indigo-500/50 bg-indigo-500/20 text-indigo-300 hover:bg-indigo-500/40 transition-colors"
>
  📄 Export PDF
</a>
                  </div>

                  <div className="grid grid-cols-3 gap-2 my-3 text-xs bg-slate-950/60 p-2.5 rounded-lg border border-slate-800/80">
                    <div>
                      <span className="text-slate-500 block">Alt+Tab</span>
                      <span className="font-bold text-slate-300">{st.telemetry.alt_tab_count}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Copy/Paste</span>
                      <span className="font-bold text-slate-300">{st.telemetry.copy_paste_count}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Idle Time</span>
                      <span className="font-bold text-slate-300">{st.telemetry.idle_time}s</span>
                    </div>
                  </div>

                  <div className="text-xs text-slate-400">
                    <span className="font-medium text-slate-500">ML Triggers: </span>
                    {st.assessment.reasons.join(', ')}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 h-[calc(100vh-140px)] flex flex-col">
          <h2 className="text-lg font-semibold text-slate-300 mb-4 flex items-center justify-between">
            <span>High Risk Alerts</span>
            <span className="text-xs bg-red-500/20 text-red-400 px-2 py-0.5 rounded-full">{alerts.length}</span>
          </h2>

          <div className="flex-1 overflow-y-auto space-y-3 pr-1">
            {alerts.length === 0 ? (
              <p className="text-xs text-slate-500 text-center mt-10">No high-risk anomalies detected.</p>
            ) : (
              alerts.map((alt) => (
                <div key={alt.id} className="p-3 bg-red-950/30 border border-red-900/50 rounded-lg text-xs space-y-1">
                  <div className="flex justify-between text-red-400 font-semibold">
                    <span>{alt.student}</span>
                    <span>{alt.score}% Risk</span>
                  </div>
                  <p className="text-slate-300">{alt.reasons}</p>
                  <p className="text-[10px] text-slate-500 text-right">{alt.time}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}