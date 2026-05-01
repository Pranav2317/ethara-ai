const variants = {
  priority: {
    low: 'bg-green-500/10 text-green-400 border border-green-500/30 shadow-[inset_0_0_8px_rgba(34,197,94,0.2)]',
    medium: 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/30 shadow-[inset_0_0_8px_rgba(234,179,8,0.2)]',
    high: 'bg-red-500/10 text-red-400 border border-red-500/30 shadow-[inset_0_0_8px_rgba(239,68,68,0.2)]',
  },
  status: {
    todo: 'bg-space-800 text-gray-300 border border-white/10 shadow-glass-inset',
    inprogress: 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 shadow-[inset_0_0_8px_rgba(0,240,255,0.2)]',
    done: 'bg-purple-500/10 text-purple-400 border border-purple-500/30 shadow-[inset_0_0_8px_rgba(157,78,221,0.2)]',
  },
  role: {
    admin: 'bg-purple-500/20 text-purple-300 border border-purple-500/40 shadow-neon-purple',
    member: 'bg-space-800/80 text-gray-400 border border-white/10 shadow-glass-inset',
  },
};

const labels = {
  todo: 'To Do',
  inprogress: 'In Progress',
  done: 'Done',
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  admin: 'Admin',
  member: 'Member',
};

export default function Badge({ type, value, className = '' }) {
  const colorClass = variants[type]?.[value] || 'bg-space-800 text-gray-400 border border-white/10 shadow-glass-inset';
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-[10px] uppercase tracking-wider font-bold backdrop-blur-md ${colorClass} ${className}`}>
      {labels[value] || value}
    </span>
  );
}
