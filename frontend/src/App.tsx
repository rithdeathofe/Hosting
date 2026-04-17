import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Play, Square, Terminal, Settings, HardDrive, Users } from 'lucide-react';

const API_BASE = 'http://localhost:3001';
const WS_URL = 'ws://localhost:3001';

function App() {
  const [status, setStatus] = useState('stopped');
  const [logs, setLogs] = useState('');
  const [command, setCommand] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ws = new WebSocket(WS_URL);
    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      if (msg.type === 'logs') setLogs(msg.data);
      if (msg.type === 'log') setLogs(prev => prev + msg.data);
      if (msg.type === 'status') setStatus(msg.data);
    };

    axios.get(`${API_BASE}/api/status`).then(res => setStatus(res.data.status)).catch(() => {});

    return () => ws.close();
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  const handleStart = () => axios.post(`${API_BASE}/api/start`).catch(err => alert(err.response?.data?.error || 'Failed to start'));
  const handleStop = () => axios.post(`${API_BASE}/api/stop`).catch(() => {});
  const sendCommand = (e: React.FormEvent) => {
    e.preventDefault();
    if (!command) return;
    axios.post(`${API_BASE}/api/command`, { command }).catch(() => {});
    setCommand('');
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white font-sans p-8">
      <div className="max-w-6xl mx-auto">
        <header className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <HardDrive className="text-green-500" /> MC Panel
          </h1>
          <div className="flex gap-4">
            <button 
              onClick={handleStart}
              disabled={status === 'running'}
              className="bg-green-600 hover:bg-green-700 disabled:opacity-50 px-4 py-2 rounded flex items-center gap-2 transition-colors"
            >
              <Play size={18} /> Start
            </button>
            <button 
              onClick={handleStop}
              disabled={status === 'stopped'}
              className="bg-red-600 hover:bg-red-700 disabled:opacity-50 px-4 py-2 rounded flex items-center gap-2 transition-colors"
            >
              <Square size={18} /> Stop
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <aside className="lg:col-span-1 space-y-4">
            <div className="bg-gray-800 p-4 rounded-lg border border-gray-700">
              <h2 className="text-sm font-semibold text-gray-400 uppercase mb-4">Server Status</h2>
              <div className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded-full ${status === 'running' ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></div>
                <span className="capitalize font-medium">{status}</span>
              </div>
            </div>
            
            <nav className="space-y-2">
              <button className="w-full text-left px-4 py-2 rounded bg-gray-700 flex items-center gap-3">
                <Terminal size={18} /> Console
              </button>
              <button className="w-full text-left px-4 py-2 rounded hover:bg-gray-800 flex items-center gap-3 text-gray-400 transition-colors">
                <HardDrive size={18} /> Files
              </button>
              <button className="w-full text-left px-4 py-2 rounded hover:bg-gray-800 flex items-center gap-3 text-gray-400 transition-colors">
                <Users size={18} /> Players
              </button>
              <button className="w-full text-left px-4 py-2 rounded hover:bg-gray-800 flex items-center gap-3 text-gray-400 transition-colors">
                <Settings size={18} /> Settings
              </button>
            </nav>
          </aside>

          <main className="lg:col-span-3">
            <div className="bg-black rounded-lg border border-gray-700 flex flex-col h-[600px]">
              <div className="p-3 border-b border-gray-700 flex items-center gap-2 text-gray-400 text-sm">
                <Terminal size={14} /> Server Console
              </div>
              <div 
                ref={scrollRef}
                className="flex-1 overflow-y-auto p-4 font-mono text-sm whitespace-pre-wrap"
              >
                {logs || 'Waiting for logs...'}
              </div>
              <form onSubmit={sendCommand} className="p-4 border-t border-gray-700 flex gap-2">
                <span className="text-green-500 font-mono">{'>'}</span>
                <input 
                  type="text" 
                  value={command}
                  onChange={(e) => setCommand(e.target.value)}
                  placeholder="Type a command..."
                  className="flex-1 bg-transparent outline-none font-mono"
                />
              </form>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}

export default App;
