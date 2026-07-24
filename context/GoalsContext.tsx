import React, { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { API_URL, useAuth } from './AuthContext';

export interface Task {
  id: string;
  title: string;
  category: string;
  date: string;
  time: string;
  completed: boolean;
}

interface GoalsContextType {
  tasks: Task[];
  addTask: (task: Task) => void;
  toggleTaskComplete: (id: string) => void;
  deleteTask: (id: string) => void;
  loading: boolean;
  error: string | null;
  refreshTasks: () => void;
}

const GoalsContext = createContext<GoalsContextType | undefined>(undefined);

export function GoalsProvider({ children }: { children: ReactNode }) {
  const { token, user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch tasks when user or token changes
  useEffect(() => {
    if (token) {
      fetchTasks();
    } else {
      setTasks([]);
    }
  }, [token, user?.id]);

  const getHeaders = () => {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
  };

  const fetchTasks = async () => {
    if (!token) return;
    try {
      setLoading(true);
      setError(null);
      console.log('🔄 Fetching tasks from:', `${API_URL}/tasks`);
      const response = await fetch(`${API_URL}/tasks`, {
        headers: getHeaders(),
      });
      console.log('📡 Response status:', response.status);
      if (!response.ok) throw new Error('Failed to fetch tasks');
      const data = await response.json();
      console.log('✅ Tasks loaded:', data.length);
      setTasks(data);
    } catch (err) {
      console.error('❌ Error fetching tasks:', err);
      setError(err instanceof Error ? err.message : 'Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  const addTask = async (task: Task) => {
    try {
      console.log('➕ Adding task:', task);
      const response = await fetch(`${API_URL}/tasks`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(task),
      });
      console.log('📡 Add task response status:', response.status);
      if (!response.ok) throw new Error('Failed to add task');
      const newTask = await response.json();
      console.log('✅ Task added successfully:', newTask);
      setTasks(prev => [...prev, newTask]);
    } catch (err) {
      console.error('❌ Error adding task:', err);
      // Optimistic/Local fallback
      setTasks(prev => [...prev, task]);
    }
  };

  const toggleTaskComplete = async (id: string) => {
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    const updatedTask = { ...task, completed: !task.completed };
    
    // Optimistic update
    setTasks(prev => prev.map(t => t.id === id ? updatedTask : t));

    try {
      const response = await fetch(`${API_URL}/tasks/${id}`, {
        method: 'PATCH',
        headers: getHeaders(),
        body: JSON.stringify({ completed: updatedTask.completed }),
      });
      if (!response.ok) throw new Error('Failed to update task');
    } catch (err) {
      console.error('Failed to update task on API:', err);
    }
  };

  const deleteTask = async (id: string) => {
    // Optimistic update
    setTasks(prev => prev.filter(task => task.id !== id));

    try {
      const response = await fetch(`${API_URL}/tasks/${id}`, {
        method: 'DELETE',
        headers: getHeaders(),
      });
      if (!response.ok) throw new Error('Failed to delete task');
    } catch (err) {
      console.error('Failed to delete task from API:', err);
    }
  };

  return (
    <GoalsContext.Provider value={{ tasks, addTask, toggleTaskComplete, deleteTask, loading, error, refreshTasks: fetchTasks }}>
      {children}
    </GoalsContext.Provider>
  );
}

export function useGoals() {
  const context = useContext(GoalsContext);
  if (context === undefined) {
    throw new Error('useGoals must be used within a GoalsProvider');
  }
  return context;
}
