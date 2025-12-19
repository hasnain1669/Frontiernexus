
import React, { useState, useEffect, useCallback } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import ChatInterface from './components/ChatInterface';
import { AgentRole, Task, Project, Message } from './types';
import { AGENTS, SYSTEM_SPARKLINE_DATA, APP_LOGO } from './constants';
import { AreaChart, Area, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { backendService } from './services/backendService';

type AppTab = 'home' | 'research' | 'dataviz' | 'systems' | 'about' | 'contact' | 'workspace';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [projects, setProjects] = useState<Project[]>(backendService.getAllProjects());
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  
  const activeProject = projects.find(p => p.id === activeProjectId);

  const [activeRole, setActiveRole] = useState<AgentRole>(AgentRole.DATA_ANALYST);
  const [isCollaborationMode, setIsCollaborationMode] = useState(false);
  const [selectedRoles, setSelectedRoles] = useState<AgentRole[]>([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const existingProjects = backendService.getAllProjects();
    if (existingProjects.length === 0) {
      const p = backendService.createProject("Global Market Synthesis", "Comprehensive analysis of business frontiers.");
      setProjects([p]);
      setActiveProjectId(p.id);
    } else {
      setProjects(existingProjects);
      setActiveProjectId(existingProjects[0].id);
      setActiveRole(existingProjects[0].activeRole);
      setIsCollaborationMode(existingProjects[0].isCollaborationMode);
    }
  }, []);

  const updateActiveProject = useCallback((updates: Partial<Project>) => {
    if (!activeProjectId) return;
    backendService.updateProject(activeProjectId, updates);
    setProjects(backendService.getAllProjects());
  }, [activeProjectId]);

  const handleCreateProject = () => {
    const name = prompt("Enter Project Identity:", `Nexus Mission ${projects.length + 1}`);
    if (name) {
      const p = backendService.createProject(name, "Analytical deployment initiated.");
      setProjects(backendService.getAllProjects());
      setActiveProjectId(p.id);
      setActiveRole(AgentRole.DATA_ANALYST);
      setIsCollaborationMode(false);
    }
  };

  const handleDeleteProject = (id: string) => {
    if (window.confirm("Purge this project from the neural cache?")) {
      backendService.deleteProject(id);
      const remaining = backendService.getAllProjects();
      setProjects(remaining);
      if (activeProjectId === id && remaining.length > 0) {
        setActiveProjectId(remaining[0].id);
      }
    }
  };

  const handleSwitchProject = (id: string) => {
    setActiveProjectId(id);
    const p = backendService.getProject(id);
    if (p) {
      setActiveRole(p.activeRole);
      setIsCollaborationMode(p.isCollaborationMode);
    }
    setIsSidebarOpen(false);
  };

  const addTask = (text: string, role: AgentRole, dueDate?: number) => {
    if (!activeProject) return;
    const newTask: Task = { id: Date.now().toString(), text, completed: false, agentRole: role, dueDate };
    updateActiveProject({ tasks: [...activeProject.tasks, newTask] });
  };

  const toggleTask = (id: string) => {
    if (!activeProject) return;
    const tasks = activeProject.tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
    updateActiveProject({ tasks });
  };

  const deleteTask = (id: string) => {
    if (!activeProject) return;
    const tasks = activeProject.tasks.filter(t => t.id !== id);
    updateActiveProject({ tasks });
  };

  const renderHome = () => (
    <div className="min-h-full flex flex-col items-center justify-center p-4 md:p-6 text-center overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(99,102,241,0.1),transparent_70%)] pointer-events-none"></div>
      <div className="absolute top-0 left-0 w-full h-full opacity-5 pointer-events-none">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={SYSTEM_SPARKLINE_DATA}>
            <Area type="monotone" dataKey="value" stroke="#6366f1" fill="#6366f1" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <div className="relative z-10 max-w-6xl animate-in fade-in slide-in-from-bottom-8 duration-700">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[10px] md:text-xs font-bold uppercase tracking-widest mb-6">
          <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></span>
          Frontier Nexus Intelligence Engine
        </div>
        <h1 className="text-4xl sm:text-6xl md:text-8xl font-bold text-white mb-6 leading-tight tracking-tight">
          Architecting <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400">Agentic Frontiers</span>
        </h1>
        <p className="text-base md:text-xl text-gray-400 mb-10 max-w-3xl mx-auto leading-relaxed">
          The ultimate workspace for Data Analysts and AI Engineers. Orchestrate multi-agent workflows with Python, SQL, and Deep Learning integration.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-20">
          <button onClick={() => setActiveTab('workspace')} className="w-full sm:w-auto px-10 py-5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-bold transition-all shadow-xl shadow-indigo-600/20 flex items-center justify-center gap-3 group">
            Launch Workspace
            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
          </button>
          <button onClick={() => setActiveTab('systems')} className="w-full sm:w-auto px-10 py-5 bg-gray-800 hover:bg-gray-700 text-white rounded-2xl font-bold transition-all border border-gray-700">
            Systems Status
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 text-left max-w-6xl mx-auto px-4">
          {[
            { title: 'Neural Data Streams', desc: 'Processing analytical data through optimized Python & SQL pipelines.', img: 'https://images.unsplash.com/photo-1518186285589-2f7649de83e0?auto=format&fit=crop&q=80&w=400' },
            { title: 'Agentic Reasoning', desc: 'Multi-agent orchestration for complex business research and ML tasks.', img: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&q=80&w=400' },
            { title: 'Deep Grounding', desc: 'Real-time academic and business intelligence with Google Search.', img: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=400' }
          ].map((item, i) => (
            <div key={i} className="glass rounded-[2rem] overflow-hidden border-white/5 hover:border-indigo-500/30 transition-all duration-500 cursor-pointer group">
              <div className="h-40 overflow-hidden relative">
                <img src={item.img} className="w-full h-full object-cover opacity-40 group-hover:scale-110 transition-transform duration-700" alt={item.title} />
                <div className="absolute inset-0 bg-gradient-to-t from-gray-950 to-transparent"></div>
              </div>
              <div className="p-8 relative z-10 -mt-10">
                <h4 className="text-xl font-bold text-white mb-2">{item.title}</h4>
                <p className="text-sm text-gray-400 leading-relaxed">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderSystems = () => (
    <div className="p-8 md:p-16 max-w-7xl mx-auto space-y-12 animate-in fade-in duration-500">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold text-white tracking-tight">Systems Diagnostics</h2>
          <p className="text-indigo-400 font-bold uppercase text-[10px] tracking-widest mt-2">Real-time Telemetry Core</p>
        </div>
        <div className="px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center gap-2">
          <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
          <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest">Operational</span>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {[
          { label: 'Compute Usage', value: '42%', color: '#6366f1' },
          { label: 'Latency (Avg)', value: '18ms', color: '#10b981' },
          { label: 'Success Rate', value: '99.9%', color: '#ec4899' }
        ].map((stat, i) => (
          <div key={i} className="glass p-8 rounded-3xl border-white/5 space-y-4">
            <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">{stat.label}</p>
            <h3 className="text-5xl font-bold text-white tracking-tighter">{stat.value}</h3>
            <div className="h-1.5 w-full bg-gray-900 rounded-full overflow-hidden">
              <div className="h-full rounded-full" style={{ width: stat.value, backgroundColor: stat.color }}></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderResearch = () => (
    <div className="p-8 md:p-16 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      <h2 className="text-3xl font-bold text-white tracking-tight">Research Sentinel</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="glass p-8 rounded-3xl border-white/5 space-y-4">
          <h4 className="text-indigo-400 font-bold uppercase text-[10px] tracking-widest">Academic Search</h4>
          <p className="text-white text-lg font-medium">Connect with global repositories of research and development.</p>
          <button onClick={() => setActiveTab('workspace')} className="px-6 py-3 bg-indigo-600 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-indigo-500 transition-all">Initialize Search</button>
        </div>
        <div className="glass p-8 rounded-3xl border-white/5 space-y-4">
          <h4 className="text-indigo-400 font-bold uppercase text-[10px] tracking-widest">Market Intelligence</h4>
          <p className="text-white text-lg font-medium">Real-time business insights and competitive landscape synthesis.</p>
          <button onClick={() => setActiveTab('workspace')} className="px-6 py-3 bg-indigo-600 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-indigo-500 transition-all">Initialize Intelligence</button>
        </div>
      </div>
    </div>
  );

  const renderAbout = () => (
    <div className="p-8 md:p-16 max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500 text-gray-400 leading-relaxed">
      <h2 className="text-3xl font-bold text-white tracking-tight mb-8">About Frontier Nexus</h2>
      <p>Frontier Nexus is at the intersection of traditional data analytics and the future of autonomous intelligence. We empower data analysts with advanced tools designed for the next generation of AI research.</p>
      <p>Our core strengths include Python-driven data modeling, Power BI visualization orchestration, and the design of multi-agent workflows (Agentic AI). Whether it's academic research or high-level business strategy, our Nexus platform is the persistent link between data and action.</p>
      <div className="pt-8">
        <h4 className="text-white font-bold mb-4">Our Tech Stack Core</h4>
        <div className="flex flex-wrap gap-3">
          {['Python', 'SQL', 'ML/DL', 'Agentic AI', 'Power BI', 'Excel', 'Gemini'].map(tech => (
            <span key={tech} className="px-4 py-1.5 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-full text-xs font-bold uppercase tracking-widest">{tech}</span>
          ))}
        </div>
      </div>
    </div>
  );

  const renderContact = () => (
    <div className="p-8 md:p-16 max-w-xl mx-auto animate-in zoom-in-95 duration-500">
      <div className="glass p-8 md:p-12 rounded-[2.5rem] border-white/5 space-y-8">
        <h2 className="text-3xl font-bold text-white text-center tracking-tight">Contact Nexus</h2>
        <form className="space-y-6" onSubmit={(e) => { e.preventDefault(); alert("Intelligence link sent."); setActiveTab('home'); }}>
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">Identity</label>
            <input required type="text" className="w-full bg-gray-900 border border-gray-800 rounded-2xl px-5 py-4 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-600 transition-all" placeholder="John Doe" />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">Briefing Detail</label>
            <textarea required className="w-full bg-gray-900 border border-gray-800 rounded-2xl px-5 py-4 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-600 transition-all min-h-[150px]" placeholder="How can we architect your future?"></textarea>
          </div>
          <button type="submit" className="w-full py-5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-bold uppercase text-xs tracking-[0.2em] shadow-xl shadow-indigo-600/20 transition-all">Submit Briefing</button>
        </form>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-gray-950 overflow-hidden font-inter text-gray-100">
      {activeTab === 'workspace' && (
        <>
          {isSidebarOpen && <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[45] lg:hidden animate-in fade-in" onClick={() => setIsSidebarOpen(false)} />}
          <Sidebar 
            activeRole={activeRole} 
            selectedRoles={selectedRoles}
            onSelectRole={(r) => { setActiveRole(r); updateActiveProject({ activeRole: r }); }}
            onToggleRole={(r) => setSelectedRoles(prev => prev.includes(r) ? prev.filter(x => x !== r) : [...prev, r])}
            isCollaborationMode={isCollaborationMode}
            onToggleCollaborationMode={(v) => { setIsCollaborationMode(v); updateActiveProject({ isCollaborationMode: v }); }}
            isOpen={isSidebarOpen}
            onClose={() => setIsSidebarOpen(false)}
            tasks={activeProject?.tasks || []}
            onAddTask={addTask}
            onToggleTask={toggleTask}
            onDeleteTask={deleteTask}
            projects={projects}
            activeProjectId={activeProjectId}
            onSwitchProject={handleSwitchProject}
            onCreateProject={handleCreateProject}
            onDeleteProject={handleDeleteProject}
          />
        </>
      )}
      
      <main className="flex-1 flex flex-col relative overflow-hidden">
        <header className="h-20 flex items-center justify-between px-4 md:px-8 border-b border-gray-900/50 bg-gray-950/80 backdrop-blur-xl sticky top-0 z-[60]">
          <div className="flex items-center gap-4">
            {activeTab === 'workspace' && (
              <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="lg:hidden p-2.5 rounded-xl bg-gray-900 border border-gray-800 text-indigo-400">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
              </button>
            )}
            <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('home')}>
              <img src={APP_LOGO} className="w-8 h-8 md:w-10 md:h-10 object-contain" alt="FN" />
              <div className="hidden sm:block">
                <h1 className="font-bold text-sm md:text-lg text-white">Frontier Nexus</h1>
                <p className="text-[9px] text-indigo-400 font-bold uppercase tracking-widest mt-0.5">Intelligence Node</p>
              </div>
            </div>
            <nav className="hidden lg:flex items-center gap-8 ml-10">
              {['home', 'research', 'dataviz', 'systems', 'about', 'contact'].map((tab) => (
                <button key={tab} onClick={() => setActiveTab(tab as AppTab)} className={`text-xs font-bold uppercase tracking-widest transition-all ${activeTab === tab ? 'text-indigo-400 border-b-2 border-indigo-400 pb-1' : 'text-gray-500 hover:text-indigo-400'}`}>
                  {tab}
                </button>
              ))}
            </nav>
          </div>
          <button onClick={() => setActiveTab('workspace')} className={`px-4 md:px-6 py-2.5 rounded-xl font-bold text-[10px] md:text-xs transition-all ${activeTab === 'workspace' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'}`}>
            Workspace
          </button>
        </header>

        <div className="flex-1 overflow-y-auto bg-gray-950 scroll-smooth">
          {activeTab === 'home' && renderHome()}
          {activeTab === 'workspace' && activeProjectId && (
            <ChatInterface 
              activeRole={activeRole} 
              isCollaborationMode={isCollaborationMode}
              selectedRoles={selectedRoles}
              activeProjectId={activeProjectId}
            />
          )}
          {activeTab === 'dataviz' && <Dashboard />}
          {activeTab === 'systems' && renderSystems()}
          {activeTab === 'research' && renderResearch()}
          {activeTab === 'about' && renderAbout()}
          {activeTab === 'contact' && renderContact()}
        </div>
        
        {activeTab !== 'workspace' && (
          <footer className="py-8 px-8 border-t border-gray-900 bg-gray-950 text-center">
            <p className="text-[10px] text-gray-600 uppercase tracking-widest">© 2024 Frontier Nexus Intelligence Hub. All Neural Pathways Secured.</p>
          </footer>
        )}
      </main>
    </div>
  );
};

export default App;
