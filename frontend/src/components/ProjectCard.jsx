import { useNavigate } from 'react-router-dom';
import { Users, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Badge from './Badge';

export default function ProjectCard({ project }) {
  const navigate = useNavigate();
  const { user } = useAuth();

  const myRole = project.members.find(
    (m) => (m.user?._id || m.user)?.toString() === user?._id?.toString()
  )?.role || 'member';

  return (
    <div
      className="glass-card rounded-2xl p-6 shadow-sm hover:shadow-[0_0_15px_rgba(0,240,255,0.2)] transition-all duration-300 cursor-pointer group relative overflow-hidden"
      onClick={() => navigate(`/projects/${project._id}`)}
    >
      <div 
        className="absolute top-0 right-0 w-24 h-24 rounded-bl-full opacity-20 blur-xl transition-opacity group-hover:opacity-40" 
        style={{ backgroundColor: project.color || '#00f0ff' }}
      ></div>

      <div className="flex items-start justify-between relative z-10">
        <div className="flex items-center gap-4">
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-lg border border-white/20 transform group-hover:scale-105 transition-transform"
            style={{ backgroundColor: project.color || '#00f0ff', boxShadow: `0 0 10px ${project.color || '#00f0ff'}40` }}
          >
            {project.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h3 className="font-bold text-white group-hover:text-cyan-400 transition-colors drop-shadow-md">
              {project.name}
            </h3>
            <Badge type="role" value={myRole} className="mt-1" />
          </div>
        </div>
        <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-cyan-500/20 group-hover:shadow-[0_0_8px_rgba(0,240,255,0.4)] transition-all">
          <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-cyan-400 transition-colors" />
        </div>
      </div>

      {project.description && (
        <p className="text-sm text-gray-400 mt-4 line-clamp-2 relative z-10">{project.description}</p>
      )}

      <div className="flex items-center gap-1.5 mt-5 text-sm text-gray-400 bg-space-900/50 w-fit px-3 py-1.5 rounded-lg border border-white/5 shadow-glass-inset relative z-10">
        <Users className="w-4 h-4 text-purple-400" />
        <span className="font-medium">{project.members.length} member{project.members.length !== 1 ? 's' : ''}</span>
      </div>
    </div>
  );
}
