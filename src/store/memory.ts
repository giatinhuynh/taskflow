import type { Task, TaskStatus } from '../domain/task.js';
import { newId } from '../shared/ids.js';

export type Project = {
  id: string;
  name: string;
  createdAt: string;
};

export type TaskFilter = {
  projectId?: string;
  status?: TaskStatus;
};

export type SavedFilter = {
  id: string;
  name: string;
  criteria: TaskFilter;
  createdAt: string;
};

// TODO(platform): replace the maps with a persistence layer once the
// HTTP contract stops moving.
// The store is process-local: three maps, for projects, tasks and saved filters.
// Callers never receive references to mutable internals, they get plain
// records back and write them through `saveTask`.

class MemoryStore {
  private projects = new Map<string, Project>();
  private tasks = new Map<string, Task>();
  private filters = new Map<string, SavedFilter>();

  reset(): void {
    this.projects.clear();
    this.tasks.clear();
    this.filters.clear();
  }

  createFilter(name: string, criteria: TaskFilter): SavedFilter {
    const filter: SavedFilter = {
      id: newId('flt'),
      name,
      criteria,
      createdAt: new Date().toISOString(),
    };
    this.filters.set(filter.id, filter);
    return filter;
  }

  findFilter(id: string): SavedFilter | undefined {
    return this.filters.get(id);
  }

  listProjects(): Project[] {
    return [...this.projects.values()];
  }

  findProject(id: string): Project | undefined {
    return this.projects.get(id);
  }

  findProjectByName(name: string): Project | undefined {
    return this.listProjects().find((project) => project.name === name);
  }

  createProject(name: string): Project {
    const project: Project = {
      id: newId('prj'),
      name,
      createdAt: new Date().toISOString(),
    };
    this.projects.set(project.id, project);
    return project;
  }

  listTasks(filter: TaskFilter = {}): Task[] {
    return [...this.tasks.values()].filter((task) => {
      if (filter.projectId !== undefined && task.projectId !== filter.projectId) return false;
      if (filter.status !== undefined && task.status !== filter.status) return false;
      return true;
    });
  }

  findTask(id: string): Task | undefined {
    return this.tasks.get(id);
  }

  saveTask(task: Task): Task {
    this.tasks.set(task.id, task);
    return task;
  }

  deleteTask(id: string): boolean {
    return this.tasks.delete(id);
  }
}

export const store = new MemoryStore();
