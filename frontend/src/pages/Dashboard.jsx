import { useQuery } from '@tanstack/react-query';
import { LayoutDashboard, CheckCircle2, Clock, AlertTriangle, FolderOpen } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { SkeletonStat } from '../components/SkeletonLoader';

const statusLabels = { todo: 'To Do', inprogress: 'In Progress', done: 'Done' };
const statusColors = {
  todo: 'bg-space-700 text-gray-300 border border-white/10',
  inprogress: 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30',
  done: 'bg-purple-500/20 text-purple-400 border border-purple-500/30',
};

function StatCard({ icon: Icon, label, value, colorClass, loading }) {
  if (loading) return <SkeletonStat />;
  return (
    <div className="glass-card rounded-2xl p-6 relative overflow-hidden group">
      <div className="absolute -right-6 -top-6 w-24 h-24 bg-white/5 rounded-full blur-2xl group-hover:bg-cyan-500/10 transition-colors"></div>
      <div className="flex items-center justify-between relative z-10">
        <p className="text-sm text-gray-400 font-medium tracking-wide">{label}</p>
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${colorClass}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
      <p className="text-4xl font-bold text-white mt-4 tracking-tight drop-shadow-md">{value}</p>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();

  const { data, isLoading, error } = useQuery({
    queryKey: ['dashboard'],
    queryFn: () => api.get('/dashboard').then((r) => r.data),
  });

  return (
    <div className="space-y-8 relative z-10">
      <div className="glass-panel p-8 rounded-3xl mb-8 relative overflow-hidden">
        <div className="absolute right-0 top-0 w-64 h-full bg-gradient-to-l from-cyan-500/10 to-transparent"></div>
        <h1 className="text-3xl font-bold text-white relative z-10">
          Good {getGreeting()}, <span className="neon-text text-cyan-400">{user?.name?.split(' ')[0]}</span>
        </h1>
        <p className="text-gray-400 mt-2 text-lg relative z-10">Here's what's happening across your projects.</p>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 px-5 py-4 rounded-xl text-sm backdrop-blur-md">
          Failed to load dashboard data
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard icon={LayoutDashboard} label="Total Tasks" value={data?.totalTasks ?? '-'} colorClass="bg-white/10 text-white shadow-glass-inset" loading={isLoading} />
        <StatCard icon={CheckCircle2} label="Completed" value={data?.tasksByStatus?.done ?? '-'} colorClass="bg-purple-500/20 text-purple-400 shadow-[inset_0_0_10px_rgba(157,78,221,0.2)]" loading={isLoading} />
        <StatCard icon={AlertTriangle} label="Overdue" value={data?.overdueTasks ?? '-'} colorClass="bg-red-500/20 text-red-400 shadow-[inset_0_0_10px_rgba(239,68,68,0.2)]" loading={isLoading} />
        <StatCard icon={FolderOpen} label="Projects" value={data?.projectCount ?? '-'} colorClass="bg-cyan-500/20 text-cyan-400 shadow-[inset_0_0_10px_rgba(0,240,255,0.2)]" loading={isLoading} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-panel rounded-2xl p-6">
          <h2 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-cyan-400 shadow-neon-cyan"></span>
            Tasks by Status
          </h2>
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => <div key={i} className="h-14 skeleton rounded-xl" />)}
            </div>
          ) : (
            <div className="space-y-5">
              {Object.entries(data?.tasksByStatus || {}).map(([status, count]) => {
                const total = data?.totalTasks || 1;
                const pct = Math.round((count / total) * 100);
                return (
                  <div key={status} className="group">
                    <div className="flex items-center justify-between text-sm mb-2">
                      <span className={`px-3 py-1 rounded-lg text-xs font-semibold tracking-wide ${statusColors[status]}`}>
                        {statusLabels[status]}
                      </span>
                      <span className="text-white font-bold">{count}</span>
                    </div>
                    <div className="h-2 bg-space-900 rounded-full overflow-hidden shadow-glass-inset">
                      <div
                        className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full transition-all duration-1000 ease-out shadow-[0_0_10px_rgba(0,240,255,0.8)] relative"
                        style={{ width: `${pct}%` }}
                      >
                        <div className="absolute top-0 right-0 bottom-0 w-4 bg-white/30 blur-[2px]"></div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="glass-panel rounded-2xl p-6">
          <h2 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-purple-500 shadow-neon-purple"></span>
            Tasks per Member
          </h2>
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => <div key={i} className="h-14 skeleton rounded-xl" />)}
            </div>
          ) : data?.tasksByUser?.length === 0 ? (
            <p className="text-sm text-gray-500 text-center py-8">No assignments yet</p>
          ) : (
            <div className="space-y-4">
              {(data?.tasksByUser || []).map((item) => (
                <div key={item._id} className="flex items-center gap-4 p-3 rounded-xl hover:bg-white/5 transition-colors border border-transparent hover:border-white/10">
                  <div className="w-10 h-10 rounded-full bg-cyan-500/20 border border-cyan-500/30 text-cyan-400 font-bold text-sm flex items-center justify-center flex-shrink-0 shadow-[0_0_10px_rgba(0,240,255,0.1)]">
                    {item.user?.name?.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-white truncate">{item.user?.name}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="flex-1 h-1 bg-space-900 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-purple-500 shadow-neon-purple rounded-full" 
                          style={{ width: `${(item.done / item.count) * 100}%` }}
                        />
                      </div>
                      <p className="text-xs text-gray-400 whitespace-nowrap">{item.done}/{item.count}</p>
                    </div>
                  </div>
                  <div className="w-8 h-8 rounded-lg bg-space-800 flex items-center justify-center border border-white/5 shadow-glass-inset text-sm font-bold text-gray-300">
                    {item.count}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 18) return 'afternoon';
  return 'evening';
}
