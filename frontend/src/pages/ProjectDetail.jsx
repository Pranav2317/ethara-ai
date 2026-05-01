import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft, Plus, UserPlus, Trash2, Settings, Users, ListTodo
} from 'lucide-react';
import { format } from 'date-fns';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/Modal';
import TaskCard from '../components/TaskCard';
import Badge from '../components/Badge';
import { SkeletonCard } from '../components/SkeletonLoader';
import toast from 'react-hot-toast';

const COLUMNS = [
  { key: 'todo', label: 'To Do' },
  { key: 'inprogress', label: 'In Progress' },
  { key: 'done', label: 'Done' },
];

const EMPTY_TASK = {
  title: '', description: '', priority: 'medium',
  status: 'todo', dueDate: '', assignedTo: '',
};

export default function ProjectDetail() {
  const { projectId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const [taskModal, setTaskModal] = useState({ open: false, task: null });
  const [memberModal, setMemberModal] = useState(false);
  const [deleteModal, setDeleteModal] = useState({ open: false, task: null });
  const [taskForm, setTaskForm] = useState(EMPTY_TASK);
  const [userSearch, setUserSearch] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [activeTab, setActiveTab] = useState('board');

  const { data: project, isLoading: projLoading } = useQuery({
    queryKey: ['project', projectId],
    queryFn: () => api.get(`/projects/${projectId}`).then((r) => r.data),
  });

  const { data: tasks, isLoading: tasksLoading } = useQuery({
    queryKey: ['tasks', projectId],
    queryFn: () => api.get(`/projects/${projectId}/tasks`).then((r) => r.data),
  });

  const myRole = project?.members?.find(
    (m) => (m.user?._id || m.user)?.toString() === user?._id?.toString()
  )?.role;
  const isAdmin = myRole === 'admin';

  const taskMutation = useMutation({
    mutationFn: (data) =>
      taskModal.task
        ? api.put(`/projects/${projectId}/tasks/${taskModal.task._id}`, data)
        : api.post(`/projects/${projectId}/tasks`, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['tasks', projectId] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
      setTaskModal({ open: false, task: null });
      setTaskForm(EMPTY_TASK);
      toast.success(taskModal.task ? 'Task updated' : 'Task created');
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Operation failed'),
  });

  const deleteTaskMutation = useMutation({
    mutationFn: (taskId) => api.delete(`/projects/${projectId}/tasks/${taskId}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['tasks', projectId] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
      setDeleteModal({ open: false, task: null });
      toast.success('Task deleted');
    },
    onError: () => toast.error('Failed to delete task'),
  });

  const removeMemberMutation = useMutation({
    mutationFn: (userId) => api.delete(`/projects/${projectId}/members/${userId}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['project', projectId] });
      toast.success('Member removed');
    },
    onError: () => toast.error('Failed to remove member'),
  });

  const addMemberMutation = useMutation({
    mutationFn: ({ userId, role }) => api.post(`/projects/${projectId}/members`, { userId, role }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['project', projectId] });
      setUserSearch('');
      setSearchResults([]);
      toast.success('Member added');
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to add member'),
  });

  const deleteProjectMutation = useMutation({
    mutationFn: () => api.delete(`/projects/${projectId}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['projects'] });
      navigate('/projects');
      toast.success('Project deleted');
    },
  });

  const handleSearchUsers = async (q) => {
    setUserSearch(q);
    if (q.length < 2) { setSearchResults([]); return; }
    try {
      const { data } = await api.get(`/projects/search-users?q=${q}`);
      setSearchResults(data);
    } catch {}
  };

  const openCreateTask = () => {
    setTaskForm(EMPTY_TASK);
    setTaskModal({ open: true, task: null });
  };

  const openEditTask = (task) => {
    setTaskForm({
      title: task.title,
      description: task.description || '',
      priority: task.priority,
      status: task.status,
      dueDate: task.dueDate ? task.dueDate.slice(0, 10) : '',
      assignedTo: task.assignedTo?._id || '',
    });
    setTaskModal({ open: true, task });
  };

  const handleTaskSubmit = (e) => {
    e.preventDefault();
    const payload = {
      ...taskForm,
      assignedTo: taskForm.assignedTo || null,
      dueDate: taskForm.dueDate || null,
    };
    taskMutation.mutate(payload);
  };

  const tasksByStatus = COLUMNS.reduce((acc, { key }) => {
    acc[key] = tasks?.filter((t) => t.status === key) || [];
    return acc;
  }, {});

  if (projLoading) return (
    <div className="space-y-4">
      <div className="h-10 skeleton rounded-xl w-1/3" />
      <div className="grid grid-cols-3 gap-6">
        {[1, 2, 3].map((i) => <SkeletonCard key={i} />)}
      </div>
    </div>
  );

  if (!project) return (
    <div className="text-center py-20 text-gray-400 font-bold text-xl">Project not found</div>
  );

  return (
    <div className="space-y-6 relative z-10">
      <div className="glass-panel p-6 rounded-3xl flex items-center justify-between relative overflow-hidden">
        <div className="absolute right-0 top-0 w-64 h-full bg-gradient-to-l from-cyan-500/10 to-transparent"></div>
        
        <div className="flex items-center gap-5 relative z-10">
          <button onClick={() => navigate('/projects')} className="p-2.5 hover:bg-white/10 rounded-xl text-gray-400 hover:text-white transition-all backdrop-blur-md border border-transparent hover:border-white/10">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-4 flex-1">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center text-white font-bold text-xl shadow-lg border border-white/20 transform transition-transform hover:scale-105"
              style={{ backgroundColor: project.color, boxShadow: `0 0 15px ${project.color}66` }}
            >
              {project.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white drop-shadow-md">{project.name}</h1>
              {project.description && <p className="text-sm text-cyan-400/80 mt-0.5">{project.description}</p>}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 relative z-10">
          {isAdmin && (
            <>
              <button
                onClick={() => setMemberModal(true)}
                className="flex items-center gap-2 px-4 py-2.5 text-sm font-bold text-white bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 rounded-xl transition-all shadow-glass-inset"
              >
                <Users className="w-4 h-4 text-cyan-400" /> Members
              </button>
              <button
                onClick={openCreateTask}
                className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-white rounded-xl text-sm font-bold transition-all shadow-neon-cyan transform hover:-translate-y-0.5"
              >
                <Plus className="w-4 h-4" /> Task
              </button>
            </>
          )}
        </div>
      </div>

      <div className="flex gap-2 border-b border-white/10 pb-2">
        {[{ key: 'board', icon: ListTodo, label: 'Board' }, { key: 'members', icon: Users, label: 'Members' }].map(({ key, icon: Icon, label }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            className={`flex items-center gap-2 px-5 py-2.5 text-sm font-bold rounded-xl transition-all duration-300 ${
              activeTab === key 
                ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 shadow-[inset_0_0_10px_rgba(0,240,255,0.1)]' 
                : 'bg-transparent text-gray-500 hover:text-gray-300 hover:bg-white/5 border border-transparent'
            }`}
          >
            <Icon className="w-4 h-4" />{label}
          </button>
        ))}
      </div>

      {activeTab === 'board' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {COLUMNS.map(({ key, label }) => (
            <div key={key} className="glass-panel rounded-3xl p-5 space-y-4 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
              <div className="flex items-center justify-between px-1">
                <h3 className="text-sm font-bold text-gray-300 uppercase tracking-wider">{label}</h3>
                <span className="text-xs bg-space-900 border border-white/10 text-cyan-400 rounded-lg w-7 h-7 flex items-center justify-center font-bold shadow-glass-inset">
                  {tasksByStatus[key]?.length}
                </span>
              </div>
              <div className="space-y-4">
                {tasksLoading
                  ? [1, 2].map((i) => <SkeletonCard key={i} />)
                  : tasksByStatus[key]?.length === 0
                  ? <div className="border border-dashed border-white/10 rounded-2xl py-8 flex items-center justify-center text-sm text-gray-600 font-medium">Drop tasks here</div>
                  : tasksByStatus[key].map((task) => {
                      const isAssigned = task.assignedTo?._id === user?._id;
                      return (
                        <TaskCard
                          key={task._id}
                          task={task}
                          onEdit={openEditTask}
                          onDelete={(t) => setDeleteModal({ open: true, task: t })}
                          canEdit={isAdmin || isAssigned}
                          canDelete={isAdmin}
                        />
                      );
                    })
                }
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'members' && (
        <div className="glass-panel rounded-3xl overflow-hidden divide-y divide-white/5">
          {project.members.map((m) => {
            const memberUser = m.user;
            return (
              <div key={memberUser._id || memberUser} className="flex items-center gap-5 px-6 py-5 hover:bg-white/5 transition-colors">
                <div className="w-10 h-10 rounded-full bg-cyan-500/20 border border-cyan-500/30 text-cyan-400 font-bold text-sm flex items-center justify-center shadow-[0_0_10px_rgba(0,240,255,0.1)]">
                  {memberUser.name?.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-bold text-white">{memberUser.name}</p>
                  <p className="text-xs text-gray-400">{memberUser.email}</p>
                </div>
                <Badge type="role" value={m.role} />
                {isAdmin && memberUser._id !== user._id && (
                  <button
                    onClick={() => removeMemberMutation.mutate(memberUser._id)}
                    className="p-2 hover:bg-red-500/20 text-gray-500 hover:text-red-400 rounded-xl transition border border-transparent hover:border-red-500/30"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            );
          })}
          {isAdmin && (
            <div className="px-6 py-5 bg-space-900/30">
              <button
                onClick={() => setMemberModal(true)}
                className="flex items-center gap-2 text-sm text-cyan-400 hover:text-cyan-300 font-bold transition-colors"
              >
                <UserPlus className="w-4 h-4" /> Add member
              </button>
            </div>
          )}
        </div>
      )}

      <Modal isOpen={taskModal.open} onClose={() => setTaskModal({ open: false, task: null })} title={taskModal.task ? 'Edit Task' : 'New Task'}>
        <form onSubmit={handleTaskSubmit} className="space-y-5">
          {!isAdmin && taskModal.task && (
            <div className="bg-purple-500/20 border border-purple-500/30 text-purple-300 text-xs px-4 py-3 rounded-xl shadow-glass-inset">
              As a member, you can only update the task status.
            </div>
          )}
          {(isAdmin || !taskModal.task) && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Title *</label>
                <input
                  required
                  value={taskForm.title}
                  onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                  className="w-full px-4 py-2.5 bg-space-900/50 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-400 transition-all shadow-glass-inset"
                  placeholder="Task title"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Description</label>
                <textarea
                  value={taskForm.description}
                  onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-2.5 bg-space-900/50 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-400 transition-all shadow-glass-inset resize-none"
                  placeholder="Task description..."
                />
              </div>
              <div className="grid grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Priority</label>
                  <select
                    value={taskForm.priority}
                    onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })}
                    className="w-full px-4 py-2.5 bg-space-900/50 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-400 transition-all shadow-glass-inset appearance-none"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Status</label>
                  <select
                    value={taskForm.status}
                    onChange={(e) => setTaskForm({ ...taskForm, status: e.target.value })}
                    className="w-full px-4 py-2.5 bg-space-900/50 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-400 transition-all shadow-glass-inset appearance-none"
                  >
                    <option value="todo">To Do</option>
                    <option value="inprogress">In Progress</option>
                    <option value="done">Done</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Due Date</label>
                  <input
                    type="date"
                    value={taskForm.dueDate}
                    onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value })}
                    className="w-full px-4 py-2.5 bg-space-900/50 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-400 transition-all shadow-glass-inset color-scheme-dark"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Assign to</label>
                  <select
                    value={taskForm.assignedTo}
                    onChange={(e) => setTaskForm({ ...taskForm, assignedTo: e.target.value })}
                    className="w-full px-4 py-2.5 bg-space-900/50 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-400 transition-all shadow-glass-inset appearance-none"
                  >
                    <option value="">Unassigned</option>
                    {project?.members?.map((m) => (
                      <option key={m.user._id || m.user} value={m.user._id || m.user}>
                        {m.user.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </>
          )}
          {!isAdmin && taskModal.task && (
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Status</label>
              <select
                value={taskForm.status}
                onChange={(e) => setTaskForm({ ...taskForm, status: e.target.value })}
                className="w-full px-4 py-2.5 bg-space-900/50 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-400 transition-all shadow-glass-inset appearance-none"
              >
                <option value="todo">To Do</option>
                <option value="inprogress">In Progress</option>
                <option value="done">Done</option>
              </select>
            </div>
          )}
          <div className="flex justify-end gap-3 pt-4 border-t border-white/5 mt-4">
            <button type="button" onClick={() => setTaskModal({ open: false, task: null })} className="px-5 py-2.5 text-sm font-medium text-gray-400 hover:text-white transition-colors rounded-xl hover:bg-white/5">
              Cancel
            </button>
            <button
              type="submit"
              disabled={taskMutation.isPending}
              className="px-5 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-white rounded-xl text-sm font-bold transition-all shadow-neon-cyan disabled:opacity-60 transform hover:-translate-y-0.5"
            >
              {taskMutation.isPending ? 'Saving...' : taskModal.task ? 'Update Task' : 'Create Task'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={memberModal} onClose={() => { setMemberModal(false); setUserSearch(''); setSearchResults([]); }} title="Add Member">
        <div className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Search users</label>
            <input
              value={userSearch}
              onChange={(e) => handleSearchUsers(e.target.value)}
              className="w-full px-4 py-2.5 bg-space-900/50 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-400 transition-all shadow-glass-inset"
              placeholder="Search by name or email..."
            />
          </div>
          {searchResults.length > 0 && (
            <div className="border border-white/10 rounded-xl overflow-hidden divide-y divide-white/5 bg-space-900/30">
              {searchResults.map((u) => {
                const alreadyMember = project?.members?.some(
                  (m) => (m.user._id || m.user) === u._id
                );
                return (
                  <div key={u._id} className="flex items-center gap-4 px-5 py-3">
                    <div className="w-8 h-8 rounded-full bg-cyan-500/20 text-cyan-400 font-bold text-sm flex items-center justify-center border border-cyan-500/30">
                      {u.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-bold text-white">{u.name}</p>
                      <p className="text-xs text-gray-500">{u.email}</p>
                    </div>
                    {alreadyMember ? (
                      <span className="text-xs text-gray-500 bg-white/5 px-2 py-1 rounded-md">Already member</span>
                    ) : (
                      <button
                        onClick={() => addMemberMutation.mutate({ userId: u._id, role: 'member' })}
                        disabled={addMemberMutation.isPending}
                        className="text-xs font-bold px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-white rounded-lg transition shadow-neon-cyan disabled:opacity-60"
                      >
                        Add
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </Modal>

      <Modal isOpen={deleteModal.open} onClose={() => setDeleteModal({ open: false, task: null })} title="Delete Task" size="sm">
        <div className="space-y-5">
          <p className="text-sm text-gray-400">
            Are you sure you want to delete <span className="font-bold text-white">"{deleteModal.task?.title}"</span>? This action cannot be undone.
          </p>
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setDeleteModal({ open: false, task: null })} className="px-5 py-2.5 text-sm font-medium text-gray-400 hover:text-white transition-colors hover:bg-white/5 rounded-xl">
              Cancel
            </button>
            <button
              onClick={() => deleteTaskMutation.mutate(deleteModal.task._id)}
              disabled={deleteTaskMutation.isPending}
              className="px-5 py-2.5 bg-red-600/80 hover:bg-red-500 border border-red-500/50 text-white rounded-xl text-sm font-bold transition-all shadow-[0_0_10px_rgba(239,68,68,0.4)] disabled:opacity-60"
            >
              {deleteTaskMutation.isPending ? 'Deleting...' : 'Delete'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
