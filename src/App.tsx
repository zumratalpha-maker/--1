/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Terminal, 
  Video, 
  Zap, 
  Layers, 
  Settings, 
  Cpu, 
  Play, 
  Download, 
  Plus, 
  ChevronRight,
  Activity,
  Database,
  Share2,
  Trash2,
  Loader2,
  Monitor,
  Command,
  Search,
  FolderTree,
  BrainCircuit,
  Globe,
  Sparkles,
  CheckCircle2,
  Circle,
  ArrowRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { planTask, generateVideoScript } from './services/gemini';
import { downloadDraft } from './utils/capcut';
import { Project, VideoScript, Task, SubTask } from './types';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const [command, setCommand] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [logs, setLogs] = useState<string[]>(['[SYSTEM] SoloOS Kernel v1.0.4 Initialized...', '[SYSTEM] Waiting for mission parameters...']);
  
  const logEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  const addLog = (msg: string) => {
    setLogs(prev => [...prev.slice(-30), `[${new Date().toLocaleTimeString()}] ${msg}`]);
  };

  const handleExecuteCommand = async () => {
    if (!command.trim()) return;
    
    setIsThinking(true);
    addLog(`USER_COMMAND: "${command}"`);
    addLog("AGENT_CORE: Analyzing command intent...");

    try {
      const task = await planTask(command);
      setTasks(prev => [task, ...prev]);
      setActiveTaskId(task.id);
      setCommand('');
      addLog(`PLAN_GENERATED: ${task.plan.length} steps identified.`);
      
      // Simulate execution of steps
      executeTask(task.id);
    } catch (error) {
      addLog(`ERROR: Task planning failed. ${error}`);
      setIsThinking(false);
    }
  };

  const executeTask = async (taskId: string) => {
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: 'executing' } : t));
    
    const task = tasks.find(t => t.id === taskId) || (await new Promise(r => setTimeout(r, 100))); // Small wait to ensure state update
    // Note: In a real app, we'd use the fresh task from the state update
    
    // We'll simulate the execution of each subtask
    // In a real implementation, each module would have its own logic
  };

  // Simulate subtask completion for demo purposes
  useEffect(() => {
    const activeTask = tasks.find(t => t.id === activeTaskId);
    if (activeTask && activeTask.status === 'executing') {
      const pendingIndex = activeTask.plan.findIndex(st => st.status === 'pending');
      if (pendingIndex !== -1) {
        const timer = setTimeout(() => {
          setTasks(prev => prev.map(t => {
            if (t.id === activeTaskId) {
              const newPlan = [...t.plan];
              newPlan[pendingIndex].status = 'running';
              return { ...t, plan: newPlan };
            }
            return t;
          }));
          
          addLog(`EXECUTING: [${activeTask.plan[pendingIndex].module}] ${activeTask.plan[pendingIndex].description}`);

          setTimeout(() => {
            setTasks(prev => prev.map(t => {
              if (t.id === activeTaskId) {
                const newPlan = [...t.plan];
                newPlan[pendingIndex].status = 'completed';
                const allDone = newPlan.every(st => st.status === 'completed');
                return { ...t, plan: newPlan, status: allDone ? 'completed' : 'executing' };
              }
              return t;
            }));
            addLog(`COMPLETED: [${activeTask.plan[pendingIndex].module}] Task successful.`);
            if (pendingIndex === activeTask.plan.length - 1) {
              addLog(`MISSION_ACCOMPLISHED: All objectives met.`);
              setIsThinking(false);
            }
          }, 2000);
        }, 1000);
        return () => clearTimeout(timer);
      }
    }
  }, [tasks, activeTaskId]);

  const activeTask = tasks.find(t => t.id === activeTaskId);

  return (
    <div className="h-screen w-screen flex flex-col bg-[#0a0a0b] text-[#e1e1e6] selection:bg-[#00ff41] selection:text-black overflow-hidden">
      {/* Top Bar */}
      <header className="h-12 border-b border-[#2a2a30] flex items-center justify-between px-4 bg-[#141417] z-50">
        <div className="flex items-center gap-3">
          <div className="w-6 h-6 bg-[#00ff41] rounded flex items-center justify-center shadow-[0_0_10px_rgba(0,255,65,0.5)]">
            <Cpu className="w-4 h-4 text-black" />
          </div>
          <h1 className="font-mono font-bold tracking-tighter text-lg">SOLO<span className="text-[#00ff41]">OS</span> <span className="text-[10px] text-[#888891] font-normal ml-2">SUPER_AGENT_V1</span></h1>
          <div className="h-4 w-[1px] bg-[#2a2a30] mx-2" />
          <div className="flex items-center gap-2 text-[10px] terminal-text text-[#888891]">
            <Activity className="w-3 h-3 text-[#00ff41] animate-pulse" />
            <span>CORE_TEMP: 42°C</span>
            <div className="w-2 h-2 rounded-full bg-[#00ff41]" />
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-[10px] terminal-text text-[#888891]">
            <Database className="w-3 h-3" />
            <span>NEURAL_LOAD: {isThinking ? '85%' : '12%'}</span>
          </div>
          <Settings className="w-4 h-4 text-[#888891] cursor-pointer hover:text-[#00ff41] transition-colors" />
        </div>
      </header>

      <main className="flex-1 flex overflow-hidden">
        {/* Sidebar - Modules & History */}
        <aside className="w-72 border-r border-[#2a2a30] bg-[#0d0d0f] flex flex-col">
          <div className="p-4 border-b border-[#2a2a30]">
            <h2 className="text-[10px] font-bold uppercase tracking-widest text-[#888891] mb-4">Agent Modules</h2>
            <div className="grid grid-cols-2 gap-2">
              {[
                { icon: FolderTree, label: 'FILE_SYS', color: 'text-blue-400' },
                { icon: Video, label: 'MEDIA_LAB', color: 'text-purple-400' },
                { icon: Globe, label: 'WEB_OPS', color: 'text-emerald-400' },
                { icon: BrainCircuit, label: 'AI_HUB', color: 'text-amber-400' }
              ].map((mod, i) => (
                <div key={i} className="bg-[#141417] border border-[#2a2a30] p-2 rounded flex flex-col items-center gap-1 hover:border-[#00ff41] cursor-pointer transition-all group">
                  <mod.icon className={cn("w-4 h-4 mb-1 group-hover:scale-110 transition-transform", mod.color)} />
                  <span className="text-[8px] font-mono font-bold">{mod.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="p-4 border-b border-[#2a2a30]">
            <h2 className="text-[10px] font-bold uppercase tracking-widest text-[#888891] mb-2">Command History</h2>
            <div className="space-y-2 max-h-64 overflow-y-auto custom-scrollbar">
              {tasks.map(task => (
                <div 
                  key={task.id}
                  onClick={() => setActiveTaskId(task.id)}
                  className={cn(
                    "p-2 rounded border border-transparent cursor-pointer transition-all",
                    activeTaskId === task.id ? "bg-[#141417] border-[#00ff41]/30" : "hover:bg-[#141417]/50"
                  )}
                >
                  <p className="text-[10px] font-mono truncate text-[#e1e1e6]">{task.command}</p>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-[8px] text-[#888891]">{new Date(task.createdAt).toLocaleTimeString()}</span>
                    <span className={cn(
                      "text-[8px] uppercase",
                      task.status === 'completed' ? "text-[#00ff41]" : "text-yellow-500"
                    )}>{task.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </aside>

        {/* Main Command Center */}
        <section className="flex-1 flex flex-col overflow-hidden relative">
          <div className="flex-1 flex flex-col p-8 overflow-y-auto custom-scrollbar">
            {/* Command Input Area */}
            <div className="max-w-3xl mx-auto w-full mb-12">
              <div className="relative group">
                <div className="absolute -inset-1 bg-gradient-to-r from-[#00ff41] to-emerald-600 rounded-lg blur opacity-20 group-hover:opacity-40 transition duration-1000 group-hover:duration-200"></div>
                <div className="relative bg-[#141417] border border-[#2a2a30] rounded-lg p-4 flex items-center gap-4 shadow-2xl">
                  <Command className="w-6 h-6 text-[#00ff41]" />
                  <input 
                    type="text" 
                    value={command}
                    onChange={(e) => setCommand(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleExecuteCommand()}
                    placeholder="Enter omnipotent command (e.g. 'Organize my desktop and make a video about AI')"
                    className="flex-1 bg-transparent border-none text-lg font-mono focus:outline-none placeholder:text-[#2a2a30]"
                  />
                  <button 
                    onClick={handleExecuteCommand}
                    disabled={isThinking || !command.trim()}
                    className="bg-[#00ff41] text-black px-4 py-2 rounded font-mono font-bold text-xs hover:bg-[#00ff41]/80 disabled:opacity-50 transition-all flex items-center gap-2"
                  >
                    {isThinking ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
                    EXECUTE
                  </button>
                </div>
              </div>
              <div className="mt-4 flex gap-4 justify-center">
                {['Organize Files', 'Batch Video', 'AI Research', 'Smart Download'].map((tag, i) => (
                  <button 
                    key={i}
                    onClick={() => setCommand(tag)}
                    className="text-[10px] font-mono text-[#888891] hover:text-[#00ff41] transition-colors border border-[#2a2a30] px-2 py-1 rounded hover:border-[#00ff41]/30"
                  >
                    /{tag.toUpperCase().replace(' ', '_')}
                  </button>
                ))}
              </div>
            </div>

            {/* Active Task Execution View */}
            <AnimatePresence mode="wait">
              {activeTask ? (
                <motion.div 
                  key={activeTask.id}
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  className="max-w-4xl mx-auto w-full"
                >
                  <div className="glass-panel rounded-xl overflow-hidden">
                    <div className="bg-[#1a1a1e] p-4 border-b border-[#2a2a30] flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Sparkles className="w-5 h-5 text-[#00ff41]" />
                        <h2 className="font-mono font-bold tracking-tight">MISSION_PLAN: {activeTask.command.toUpperCase()}</h2>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono text-[#888891]">STATUS:</span>
                        <span className={cn(
                          "text-[10px] font-mono font-bold px-2 py-0.5 rounded",
                          activeTask.status === 'completed' ? "bg-[#00ff41]/10 text-[#00ff41]" : "bg-yellow-500/10 text-yellow-500"
                        )}>{activeTask.status.toUpperCase()}</span>
                      </div>
                    </div>

                    <div className="p-6 space-y-6">
                      {activeTask.plan.map((step, idx) => (
                        <div key={step.id} className="relative flex gap-6">
                          {idx < activeTask.plan.length - 1 && (
                            <div className="absolute left-[11px] top-6 bottom-0 w-[2px] bg-[#2a2a30]" />
                          )}
                          <div className={cn(
                            "w-6 h-6 rounded-full flex items-center justify-center z-10 shrink-0 transition-all duration-500",
                            step.status === 'completed' ? "bg-[#00ff41] text-black" : 
                            step.status === 'running' ? "bg-yellow-500 text-black animate-pulse" : 
                            "bg-[#141417] border border-[#2a2a30] text-[#888891]"
                          )}>
                            {step.status === 'completed' ? <CheckCircle2 className="w-4 h-4" /> : 
                             step.status === 'running' ? <Loader2 className="w-3 h-3 animate-spin" /> : 
                             <Circle className="w-3 h-3" />}
                          </div>
                          <div className={cn(
                            "flex-1 pb-6 transition-all duration-500",
                            step.status === 'pending' ? "opacity-30" : "opacity-100"
                          )}>
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-[10px] font-mono font-bold text-[#00ff41] bg-[#00ff41]/10 px-1.5 rounded">{step.module}</span>
                              <span className="text-xs font-mono text-[#888891]">STEP_{idx + 1}</span>
                            </div>
                            <p className="text-sm font-medium">{step.description}</p>
                            
                            {step.status === 'running' && (
                              <div className="mt-3 h-1 w-full bg-[#141417] rounded-full overflow-hidden">
                                <motion.div 
                                  initial={{ x: '-100%' }}
                                  animate={{ x: '100%' }}
                                  transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
                                  className="h-full w-1/3 bg-gradient-to-r from-transparent via-[#00ff41] to-transparent"
                                />
                              </div>
                            )}

                            {step.status === 'completed' && step.module === 'MEDIA' && (
                              <motion.div 
                                initial={{ opacity: 0, y: 5 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="mt-4 p-4 bg-black/40 border border-[#2a2a30] rounded-lg flex items-center justify-between"
                              >
                                <div className="flex items-center gap-3">
                                  <div className="p-2 bg-[#00ff41]/10 rounded">
                                    <Video className="w-4 h-4 text-[#00ff41]" />
                                  </div>
                                  <div>
                                    <p className="text-xs font-bold">CapCut Draft Generated</p>
                                    <p className="text-[10px] text-[#888891]">Ready for system injection</p>
                                  </div>
                                </div>
                                <button className="p-2 hover:bg-[#00ff41]/10 rounded transition-colors text-[#00ff41]">
                                  <Download className="w-4 h-4" />
                                </button>
                              </motion.div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-[#888891] opacity-50">
                  <div className="w-32 h-32 border border-dashed border-[#2a2a30] rounded-2xl flex items-center justify-center mb-8">
                    <Monitor className="w-12 h-12" />
                  </div>
                  <h3 className="text-2xl font-mono tracking-tighter">AGENT_STANDBY</h3>
                  <p className="text-xs font-mono mt-2 uppercase tracking-widest">Awaiting omnipotent instructions...</p>
                </div>
              )}
            </AnimatePresence>
          </div>

          {/* Bottom Log Terminal */}
          <div className="h-40 border-t border-[#2a2a30] bg-[#0a0a0b] p-3 font-mono text-[10px] overflow-hidden flex flex-col">
            <div className="flex items-center justify-between text-[#888891] mb-2 border-b border-[#2a2a30] pb-2">
              <div className="flex items-center gap-2">
                <Terminal className="w-3 h-3" />
                <span>AGENT_KERNEL_LOGS</span>
              </div>
              <div className="flex items-center gap-4">
                <span>CPU: 14%</span>
                <span>RAM: 2.1GB</span>
                <span className="text-[#00ff41]">STABLE</span>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto custom-scrollbar space-y-0.5">
              {logs.map((log, i) => (
                <div key={i} className={cn(
                  "flex gap-2",
                  log.includes('ERROR') ? "text-red-500" : 
                  log.includes('SUCCESS') || log.includes('COMPLETED') ? "text-[#00ff41]" : 
                  log.includes('USER_COMMAND') ? "text-white font-bold" :
                  "text-[#888891]"
                )}>
                  <span className="opacity-30 shrink-0">{log.match(/\[(.*?)\]/)?.[0]}</span>
                  <span>{log.replace(/\[(.*?)\]/, '').trim()}</span>
                </div>
              ))}
              <div ref={logEndRef} />
            </div>
          </div>
        </section>
      </main>

      {/* Footer Status */}
      <footer className="h-6 border-t border-[#2a2a30] bg-[#141417] flex items-center justify-between px-4 text-[9px] font-mono text-[#888891]">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1"><Activity className="w-3 h-3 text-[#00ff41]" /> SYSTEM_READY</span>
          <span>SESSION_ID: {crypto.randomUUID().slice(0,8)}</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1"><Globe className="w-3 h-3" /> PROXY: ENCRYPTED</span>
          <span className="text-[#00ff41] flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> ONLINE</span>
        </div>
      </footer>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #2a2a30;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #00ff41;
        }
        input::placeholder {
          color: #2a2a30;
          opacity: 1;
        }
      `}</style>
    </div>
  );
}
