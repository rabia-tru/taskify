import React, { createContext, ReactNode, useContext, useEffect, useState } from 'react';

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
}

const GoalsContext = createContext<GoalsContextType | undefined>(undefined);

// Change this to your computer's IP address when testing on real device
// To find your IP: Windows (ipconfig), Mac/Linux (ifconfig)
const API_URL = 'http://192.168.54.240:3000';

export function GoalsProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch tasks from API on mount
  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      setError(null);
      console.log('🔄 Fetching tasks from:', `${API_URL}/tasks`);
      const response = await fetch(`${API_URL}/tasks`);
      console.log('📡 Response status:', response.status);
      if (!response.ok) throw new Error('Failed to fetch tasks');
      const data = await response.json();
      console.log('✅ Tasks loaded:', data.length);
      setTasks(data);
    } catch (err) {
      console.error('❌ Error fetching tasks:', err);
      setError(err instanceof Error ? err.message : 'Failed to load tasks');
      // Fallback to local data if API fails
      setTasks([
        { id: '1', title: 'Design Taskify App Screens', category: 'Design', date: '2026-07-20', time: '10:00 AM', completed: false },
        { id: '2', title: 'React Native Navigation Setup', category: 'Coding', date: '2026-07-20', time: '02:30 PM', completed: false },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const addTask = async (task: Task) => {
    try {
      console.log('➕ Adding task:', task);
      const response = await fetch(`${API_URL}/tasks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(task),
      });
      console.log('📡 Add task response status:', response.status);
      if (!response.ok) throw new Error('Failed to add task');
      const newTask = await response.json();
      console.log('✅ Task added successfully:', newTask);
      setTasks([...tasks, newTask]);
    } catch (err) {
      console.error('❌ Error adding task:', err);
      // Fallback: add locally if API fails
      setTasks([...tasks, task]);
      console.log('⚠️ Added task locally (API failed)');
    }
  };

  const toggleTaskComplete = async (id: string) => {
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    const updatedTask = { ...task, completed: !task.completed };
    
    // Optimistic update
    setTasks(tasks.map(t => t.id === id ? updatedTask : t));

    try {
      const response = await fetch(`${API_URL}/tasks/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed: updatedTask.completed }),
      });
      if (!response.ok) throw new Error('Failed to update task');
    } catch (err) {
      console.error('Failed to update task on API:', err);
    }
  };

  const deleteTask = async (id: string) => {
    // Optimistic update
    setTasks(tasks.filter(task => task.id !== id));

    try {
      const response = await fetch(`${API_URL}/tasks/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Failed to delete task');
    } catch (err) {
      console.error('Failed to delete task from API:', err);
    }
  };

  return (
    <GoalsContext.Provider value={{ tasks, addTask, toggleTaskComplete, deleteTask, loading, error }}>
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
