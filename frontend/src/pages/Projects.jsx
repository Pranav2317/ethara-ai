import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, FolderOpen } from 'lucide-react';
import api from '../api/axios';
import ProjectCard from '../components/ProjectCard';
import Modal from '../components/Modal';
import { SkeletonCard } from '../components/SkeletonLoader';
import toast from 'react-hot-toast';

const COLORS = ['#00f0ff', '#00c3ff', '#9d4edd', '#7b2cbf', '#f72585', '#3a0ca3', '#4cc9f0'];

export default function Projects() {
  const [isOpen, setIsOpen] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', color: COLORS[0] });
  const queryClient = useQueryClient();

  const { data: projects, isLoading } = useQuery({
    queryKey: ['projects'],
    queryFn: () => api.get('/projects').then((r) => r.data),
  });

  const createMutation = useMutation({
    mutationFn: (data) => api.post('/projects', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      setIsOpen(false);
      setForm({ name: '', description: '', color: COLORS[0] });
      toast.success('Project created');
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to create project'),
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    createMutation.mutate(form);
  };

  return (
    <div className="space-y-6 relative z-10">
      <div className="flex items-center justify-between glass-panel p-6 rounded-3xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-64 h-full bg-gradient-to-l from-purple-500/10 to-transparent"></div>
        <div className="relative z-10">
          <h1 className="text-3xl font-bold text-white flex items-center gap-3">
            <FolderOpen className="w-8 h-8 text-purple-500 drop-shadow-[0_0_8px_rgba(157,78,221,0.8)]" />
            Projects
          </h1>
          <p className="text-gray-400 mt-1">Manage your team's projects</p>
        </div>
        <button
          onClick={() => setIsOpen(true)}
          className="relative z-10 flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-400 hover:to-indigo-400 text-white rounded-xl font-bold transition-all shadow-neon-purple transform hover:-translate-y-0.5"
        >
          <Plus className="w-5 h-5" /> New Project
        </button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => <SkeletonCard key={i} />)}
        </div>
      ) : projects?.length === 0 ? (
        <div className="glass-panel text-center py-24 text-gray-500 rounded-3xl">
          <FolderOpen className="w-16 h-16 mx-auto mb-4 opacity-30 text-purple-500 drop-shadow-[0_0_15px_rgba(157,78,221,0.3)]" />
          <p className="text-xl font-bold text-gray-300">No projects yet</p>
          <p className="text-sm mt-2 text-gray-500">Create your first project to get started</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects?.map((p) => <ProjectCard key={p._id} project={p} />)}
        </div>
      )}

      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="New Project">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Project name *</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-4 py-2.5 bg-space-900/50 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-400 transition-all shadow-glass-inset"
              placeholder="My awesome project"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Description</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={3}
              className="w-full px-4 py-2.5 bg-space-900/50 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-400 transition-all shadow-glass-inset resize-none"
              placeholder="Optional description"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Color Accent</label>
            <div className="flex gap-3 flex-wrap bg-space-900/30 p-3 rounded-xl border border-white/5 shadow-glass-inset">
              {COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setForm({ ...form, color: c })}
                  className={`w-8 h-8 rounded-full transition-all duration-300 ${form.color === c ? 'scale-125 ring-2 ring-offset-2 ring-offset-space-800 ring-white shadow-[0_0_15px_currentColor]' : 'hover:scale-110 opacity-70 hover:opacity-100'}`}
                  style={{ backgroundColor: c, color: c }}
                />
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-white/5 mt-6">
            <button type="button" onClick={() => setIsOpen(false)} className="px-5 py-2.5 text-sm font-medium text-gray-400 hover:text-white transition-colors hover:bg-white/5 rounded-xl">
              Cancel
            </button>
            <button
              type="submit"
              disabled={createMutation.isPending}
              className="px-5 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-white rounded-xl text-sm font-bold transition-all shadow-neon-cyan disabled:opacity-60 transform hover:-translate-y-0.5"
            >
              {createMutation.isPending ? 'Creating...' : 'Create Project'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
