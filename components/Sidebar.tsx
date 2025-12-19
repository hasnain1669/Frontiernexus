
import React, { useState } from 'react';
import { AGENTS, APP_LOGO } from '../constants';
import { AgentRole, Task, Project } from '../types';

interface SidebarProps {
  activeRole: AgentRole;
  selectedRoles: AgentRole[];
  onSelectRole: (role: AgentRole) => void;
  onToggleRole: (role: AgentRole) => void;
  isCollaborationMode: boolean;
  onToggleCollaborationMode: (active: boolean) => void;
  isOpen: boolean;
  onClose: () => void;
  tasks: Task[];
  onAddTask: (text: string, role: AgentRole, dueDate?: number) => void;
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
  // Project Management Props
  projects: Project[];
  activeProjectId: string | null;
  onSwitchProject: (id: string) => void;
  onCreateProject: () => void;
  onDeleteProject: (id: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  activeRole, 
  selectedRoles,
  onSelectRole, 
  onToggleRole,
  isCollaborationMode,
  onToggleCollaborationMode,
  isOpen, 
  onClose,
  tasks,
  onAddTask,
  onToggleTask,
  onDeleteTask,
  projects,
  activeProjectId,
  onSwitchProject,
  onCreateProject,
  onDeleteProject
}) => {
  const [sections, setSections] = useState({
    projects: true,
    agents: true,
    tasks: true
  });

  const toggleSection = (section: keyof typeof sections) => {
    setSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const SectionHeader: React.FC<{ title: string; isOpen: boolean; onToggle: () => void; action?: React.ReactNode }> = ({ title, isOpen, onToggle, action }) => (
    <div className="flex items-center justify-between pr-2">
      <button 
        onClick={onToggle}
        className="flex-1 flex items-center justify-between px-3 py-3 text-[10px] font-bold text-gray-500 uppercase tracking-[0.2em] hover:text-indigo-400 transition-colors group"
      >
        <span>{title}</span>
        <svg 
          xmlns="http://www.w3.org/2000/svg" 
          width="12" height="12" 
          viewBox="0 0 24 24" 
          fill="none" 
          stroke="currentColor" 
          strokeWidth="3" 
          strokeLinecap="round" 
          strokeLinejoin="round"
          className={`transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
        >
          <polyline points="6 9 12 15 18 9"></polyline>
        </svg>
      </button>
      {action}
    </div>
  );

  return (
    <aside className={`
      fixed inset-y-0 left-0 z-50 w-72 md:w-80 transform transition-transform duration-300 ease-in-out bg-gray-950 border-r border-gray-900 shadow-2xl lg:shadow-none
      ${isOpen ? 'translate-x-0' : '-translate-x-full'} lg:relative lg:translate-x-0 flex flex-col
    `}>
      <div className="p-6 border-b border-gray-900 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl overflow-hidden bg-white border border-white/10 flex items-center justify-center p-0.5">
            <img src={APP_LOGO} className="w-full h-full object-contain" alt="Frontier Nexus" />
          </div>
          <div>
            <h1 className="font-bold text-lg tracking-tight text-white leading-none">Frontier Nexus</h1>
            <p className="text-[10px] text-indigo-400 font-medium tracking-widest uppercase mt-1">Intelligence Hub</p>
          </div>
        </div>
        <button onClick={onClose} className="lg:hidden p-2 text-gray-500 hover:text-white transition-colors">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-6">
        {/* Project Explorer Section */}
        <div className="space-y-2">
          <SectionHeader 
            title="Project Explorer" 
            isOpen={sections.projects} 
            onToggle={() => toggleSection('projects')}
            action={
              <button onClick={onCreateProject} className="p-1.5 rounded-lg bg-indigo-600/10 text-indigo-400 hover:bg-indigo-600/20 transition-all" title="New Mission">
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
              </button>
            }
          />
          {sections.projects && (
            <div className="space-y-1 animate-in slide-in-from-top-2 duration-200">
              {projects.map((project) => (
                <div key={project.id} className="group relative flex items-center">
                  <button
                    onClick={() => onSwitchProject(project.id)}
                    className={`
                      flex-1 flex flex-col px-3 py-2.5 rounded-xl transition-all duration-200 text-left
                      ${activeProjectId === project.id 
                        ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-600/20' 
                        : 'text-gray-400 hover:bg-white/5 border border-transparent'}
                    `}
                  >
                    <span className="text-xs font-bold truncate">{project.name}</span>
                    <span className="text-[9px] text-gray-500 uppercase tracking-widest mt-0.5">Updated {new Date(project.updatedAt).toLocaleDateString()}</span>
                  </button>
                  {projects.length > 1 && (
                    <button 
                      onClick={() => onDeleteProject(project.id)}
                      className="absolute right-2 opacity-0 group-hover:opacity-100 p-1.5 text-gray-600 hover:text-red-400 transition-all"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Orchestration Toggle */}
        <div className="p-4 rounded-2xl bg-indigo-600/5 border border-indigo-500/10">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">Orchestration</span>
            <button 
              onClick={() => onToggleCollaborationMode(!isCollaborationMode)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${isCollaborationMode ? 'bg-indigo-600' : 'bg-gray-800'}`}
            >
              <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${isCollaborationMode ? 'translate-x-6' : 'translate-x-1'}`} />
            </button>
          </div>
          <p className="text-[9px] text-gray-500 leading-tight">Sync multiple units for unified synthesis.</p>
        </div>

        {/* Active Agents */}
        <div className="space-y-2">
          <SectionHeader title="Active Agents" isOpen={sections.agents} onToggle={() => toggleSection('agents')} />
          {sections.agents && (
            <div className="space-y-1 animate-in slide-in-from-top-2 duration-200">
              {AGENTS.map((agent) => {
                const isSelected = isCollaborationMode ? selectedRoles.includes(agent.role) : activeRole === agent.role;
                return (
                  <button
                    key={agent.role}
                    onClick={() => isCollaborationMode ? onToggleRole(agent.role) : onSelectRole(agent.role)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group ${isSelected ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-600/20' : 'text-gray-400 hover:bg-white/5 border border-transparent'}`}
                  >
                    <span className="text-lg">{agent.icon}</span>
                    <span className="text-xs font-semibold truncate flex-1 text-left">{agent.name}</span>
                    {/* Fixed collaboration mode variable check */}
                    {isCollaborationMode && isSelected && (
                      <div className="w-2 h-2 rounded-full bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.6)]" />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Tasks Section */}
        <div className="space-y-2 pb-6">
          <SectionHeader 
            title="Directive Tasks" 
            isOpen={sections.tasks} 
            onToggle={() => toggleSection('tasks')}
            action={
              <button 
                onClick={() => {
                  const text = prompt("Define new directive:");
                  if (text) onAddTask(text, activeRole);
                }} 
                className="p-1.5 rounded-lg bg-indigo-600/10 text-indigo-400 hover:bg-indigo-600/20 transition-all"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
              </button>
            }
          />
          {sections.tasks && (
            <div className="space-y-2 animate-in slide-in-from-top-2 duration-200">
              {tasks.map((task) => (
                <div key={task.id} className="group flex items-start gap-3 p-3 rounded-xl bg-white/5 border border-transparent hover:border-white/10 transition-all">
                  <button 
                    onClick={() => onToggleTask(task.id)}
                    className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center transition-colors ${task.completed ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-gray-700 hover:border-indigo-500'}`}
                  >
                    {task.completed && <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>}
                  </button>
                  <div className="flex-1 min-w-0">
                    <p className={`text-[11px] font-medium leading-tight transition-all ${task.completed ? 'text-gray-600 line-through' : 'text-gray-200'}`}>{task.text}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[8px] font-bold text-indigo-500 uppercase tracking-widest">{AGENTS.find(a => a.role === task.agentRole)?.name}</span>
                    </div>
                  </div>
                  <button onClick={() => onDeleteTask(task.id)} className="opacity-0 group-hover:opacity-100 p-1 text-gray-600 hover:text-red-400 transition-all">
                    <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                  </button>
                </div>
              ))}
              {tasks.length === 0 && (
                <div className="py-8 text-center bg-white/5 rounded-2xl border border-dashed border-white/5">
                  <p className="text-[10px] text-gray-600 uppercase tracking-widest font-bold">No Active Directives</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
