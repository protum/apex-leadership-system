import React, { useState, useCallback, useEffect } from 'react';
import Card from './Card';
import { generatePrioritiesQuestions } from '../services/geminiService';
import Spinner from './Spinner';
import { ICONS } from '../constants';
import { useGamification } from '../context/GamificationContext';
import { Priority, Task, TaskStatus } from '../types';
import { StyledInput, StyledTextarea, PrimaryButton } from './common';

const getStatusSelectColor = (status: TaskStatus) => {
  switch (status) {
    case 'To Do':
      return 'bg-gray-200 text-gray-800';
    case 'In Progress':
      return 'bg-blue-200 text-blue-800';
    case 'Done':
      return 'bg-green-200 text-green-800';
    default:
      return 'bg-gray-200';
  }
};

const getTaskRowStyle = (status: TaskStatus) => {
  switch (status) {
    case 'To Do':
      return 'bg-white/30';
    case 'In Progress':
      return 'bg-blue-500/10';
    case 'Done':
      return 'bg-green-500/10';
    default:
      return 'bg-white/30';
  }
};

const PrioritiesPlanner: React.FC = () => {
  const { addPoints, achievements } = useGamification();

  const [businessContext, setBusinessContext] = useState<string>(
    () =>
      localStorage.getItem('prioritiesBusinessContext') ||
      'a rapidly growing fintech company in Kampala focused on mobile payments for SMEs.'
  );

  const [generatedQuestions, setGeneratedQuestions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const [priorities, setPriorities] = useState<Priority[]>(() => {
    try {
      const saved = localStorage.getItem('prioritiesList');
      return saved
        ? JSON.parse(saved)
        : [{ id: Date.now(), description: 'Achieve 10,000 active SME users by Q4', tasks: [] }];
    } catch (e) {
      console.error('Failed to parse priorities from localStorage', e);
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('prioritiesBusinessContext', businessContext);
  }, [businessContext]);

  useEffect(() => {
    localStorage.setItem('prioritiesList', JSON.stringify(priorities));
  }, [priorities]);

  const handleGenerate = useCallback(async () => {
    if (!businessContext) return;
    setIsLoading(true);
    setGeneratedQuestions([]);
    const questions = await generatePrioritiesQuestions(businessContext);
    setGeneratedQuestions(questions);
    setIsLoading(false);

    if (!achievements.strategist.unlocked) {
      addPoints(50, 'strategist');
    }
  }, [businessContext, addPoints, achievements]);

  // --- Priority Handlers ---
  const handleAddPriority = () => {
    setPriorities([...priorities, { id: Date.now(), description: '', tasks: [] }]);
  };

  const handleRemovePriority = (id: number) => {
    setPriorities(priorities.filter((p) => p.id !== id));
  };

  const handlePriorityDescriptionChange = (id: number, value: string) => {
    setPriorities(priorities.map((p) => (p.id === id ? { ...p, description: value } : p)));
  };

  // --- Task Handlers ---
  const handleAddTask = (priorityId: number) => {
    const newTask: Task = {
      id: Date.now(),
      description: '',
      status: 'To Do',
      dueDate: '',
    };
    setPriorities(
      priorities.map((p) => (p.id === priorityId ? { ...p, tasks: [...p.tasks, newTask] } : p))
    );
  };

  const handleRemoveTask = (priorityId: number, taskId: number) => {
    setPriorities(
      priorities.map((p) =>
        p.id === priorityId ? { ...p, tasks: p.tasks.filter((t) => t.id !== taskId) } : p
      )
    );
  };

  const handleTaskChange = (
    priorityId: number,
    taskId: number,
    field: keyof Task,
    value: string | TaskStatus
  ) => {
    setPriorities(
      priorities.map((p) =>
        p.id === priorityId
          ? {
              ...p,
              tasks: p.tasks.map((t) => (t.id === taskId ? { ...t, [field]: value } : t)),
            }
          : p
      )
    );
  };

  return (
    <div className="space-y-8">
      <h2 className="text-3xl md:text-4xl font-bold text-gray-900">Priorities Planner</h2>
      <p className="text-base md:text-lg text-gray-600">
        Great leaders focus their team on a handful of critical priorities to drive success.
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card title="Step 1: AI-Powered Brainstorming">
          <div className="space-y-4">
            <div>
              <label htmlFor="context" className="block text-sm font-medium text-gray-700 mb-1">
                Describe your business context
              </label>
              <StyledTextarea
                id="context"
                rows={4}
                value={businessContext}
                onChange={(e) => setBusinessContext(e.target.value)}
              />
            </div>
            <PrimaryButton onClick={handleGenerate} disabled={isLoading}>
              {React.cloneElement(ICONS.magic, { className: 'h-5 w-5' })}
              <span className="ml-2">
                {isLoading ? 'Thinking...' : 'Generate Guiding Questions'}
              </span>
            </PrimaryButton>
            {isLoading && <Spinner />}
            {generatedQuestions.length > 0 && (
              <div className="mt-4 pt-4 border-t border-white/30">
                <h4 className="font-semibold text-gray-800">Reflect on these questions:</h4>
                <ul className="list-disc list-inside mt-2 space-y-2 text-gray-600">
                  {generatedQuestions.map((q, i) => (
                    <li key={i}>{q}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </Card>

        <Card title="Step 2: Define Priorities & Actionable Tasks">
          <div className="space-y-4">
            {priorities.map((priority, pIndex) => (
              <div key={priority.id} className="p-4 bg-black/5 rounded-xl">
                <div className="flex items-center justify-between">
                  <label className="block text-sm font-medium text-gray-700">
                    Priority {pIndex + 1}
                  </label>
                  <button
                    onClick={() => handleRemovePriority(priority.id)}
                    className="text-2xl font-bold text-red-400 hover:text-red-600 leading-none"
                  >
                    &times;
                  </button>
                </div>
                <StyledInput
                  type="text"
                  value={priority.description}
                  onChange={(e) => handlePriorityDescriptionChange(priority.id, e.target.value)}
                  placeholder={`e.g., Secure Series A funding by EOY`}
                  className="mt-1"
                />
                <div className="mt-4 pl-4 border-l-2 border-blue-300 space-y-2">
                  <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Action Plan
                  </h4>
                  {priority.tasks.map((task) => (
                    <div
                      key={task.id}
                      className={`grid grid-cols-1 md:grid-cols-12 gap-2 items-center p-2 rounded-lg transition-colors ${getTaskRowStyle(task.status)}`}
                    >
                      <div className="md:col-span-6">
                        <input
                          type="text"
                          value={task.description}
                          onChange={(e) =>
                            handleTaskChange(priority.id, task.id, 'description', e.target.value)
                          }
                          placeholder="Task description..."
                          className={`w-full text-sm p-2 bg-white/50 border border-black/5 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-400 transition-all ${task.status === 'Done' ? 'line-through text-gray-500 bg-gray-50' : 'bg-white'}`}
                        />
                      </div>
                      <div className="md:col-span-3">
                        <select
                          value={task.status}
                          onChange={(e) =>
                            handleTaskChange(
                              priority.id,
                              task.id,
                              'status',
                              e.target.value as TaskStatus
                            )
                          }
                          className={`w-full text-sm p-2 border border-black/5 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-400 appearance-none font-medium ${getStatusSelectColor(task.status)}`}
                        >
                          <option>To Do</option>
                          <option>In Progress</option>
                          <option>Done</option>
                        </select>
                      </div>
                      <div className="md:col-span-2">
                        <input
                          type="date"
                          value={task.dueDate}
                          onChange={(e) =>
                            handleTaskChange(priority.id, task.id, 'dueDate', e.target.value)
                          }
                          className="w-full text-sm p-2 border border-black/5 bg-white/50 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-400"
                        />
                      </div>
                      <div className="md:col-span-1 text-right">
                        <button
                          onClick={() => handleRemoveTask(priority.id, task.id)}
                          className="text-red-400 hover:text-red-600 text-xs"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                  <button
                    onClick={() => handleAddTask(priority.id)}
                    className="pt-2 text-sm font-medium text-blue-600 hover:text-blue-800"
                  >
                    + Add Task
                  </button>
                </div>
              </div>
            ))}
          </div>
          <button
            onClick={handleAddPriority}
            className="mt-4 text-sm font-medium text-blue-600 hover:text-blue-800"
          >
            + Add Priority
          </button>
        </Card>
      </div>
    </div>
  );
};

export default PrioritiesPlanner;
