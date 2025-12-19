
import { Project, Task, Message, AgentRole } from '../types';

const STORAGE_KEY = 'frontier_nexus_projects';

export class BackendService {
  private projects: Project[] = [];

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage() {
    const data = localStorage.getItem(STORAGE_KEY);
    if (data) {
      try {
        this.projects = JSON.parse(data);
      } catch (e) {
        console.error("Critical: Failed to load project database.", e);
        this.projects = [];
      }
    }
  }

  private saveToStorage() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.projects));
  }

  getAllProjects(): Project[] {
    return this.projects;
  }

  getProject(id: string): Project | undefined {
    return this.projects.find(p => p.id === id);
  }

  createProject(name: string, description: string): Project {
    const newProject: Project = {
      id: Date.now().toString(),
      name,
      description,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      messages: [],
      tasks: [],
      activeRole: AgentRole.DATA_ANALYST,
      isCollaborationMode: false
    };
    this.projects.push(newProject);
    this.saveToStorage();
    return newProject;
  }

  updateProject(id: string, updates: Partial<Project>): void {
    const index = this.projects.findIndex(p => p.id === id);
    if (index !== -1) {
      this.projects[index] = { 
        ...this.projects[index], 
        ...updates, 
        updatedAt: Date.now() 
      };
      this.saveToStorage();
    }
  }

  deleteProject(id: string): void {
    this.projects = this.projects.filter(p => p.id !== id);
    this.saveToStorage();
  }
}

export const backendService = new BackendService();
