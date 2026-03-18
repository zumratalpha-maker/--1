
export interface VideoScript {
  id: string;
  title: string;
  scenes: Scene[];
  createdAt: string;
}

export interface Scene {
  id: string;
  text: string;
  visualPrompt: string;
  duration: number; // in seconds
}

export interface Project {
  id: string;
  name: string;
  status: 'draft' | 'generating' | 'ready' | 'distributed';
  script?: VideoScript;
  updatedAt: string;
}

export interface SubTask {
  id: string;
  module: 'FILE' | 'MEDIA' | 'WEB' | 'AI' | 'SYSTEM';
  description: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  result?: string;
}

export interface Task {
  id: string;
  command: string;
  plan: SubTask[];
  status: 'planning' | 'executing' | 'completed' | 'failed';
  createdAt: string;
}

export interface AgentState {
  isThinking: boolean;
  currentTask: Task | null;
  logs: string[];
}
