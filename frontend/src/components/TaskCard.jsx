import { format, isPast } from 'date-fns';
import { Calendar, User2, Pencil, Trash2 } from 'lucide-react';
import Badge from './Badge';

export default function TaskCard({ task, onEdit, onDelete, canEdit, canDelete }) {
  const isOverdue = task.dueDate && isPast(new Date(task.dueDate)) && task.status !== 'done';

  return (
    <div className="glass-card rounded-2xl p-5 shadow-sm hover:shadow-[0_0_15px_rgba(0,240,255,0.15)] transition-all duration-300 group border border-transparent hover:border-white/20">
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-bold text-white text-sm leading-snug flex-1 drop-shadow-sm">{task.title}</h3>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          {canEdit && (
            <button onClick={() => onEdit(task)} className="p-1.5 rounded-lg hover:bg-white/10 text-gray-400 hover:text-cyan-400 transition-colors">
              <Pencil className="w-3.5 h-3.5" />
            </button>
          )}
          {canDelete && (
            <button onClick={() => onDelete(task)} className="p-1.5 rounded-lg hover:bg-red-500/20 text-gray-400 hover:text-red-400 transition-colors">
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {task.description && (
        <p className="text-xs text-gray-400 mt-2 line-clamp-2">{task.description}</p>
      )}

      <div className="flex flex-wrap items-center gap-2 mt-4">
        <Badge type="priority" value={task.priority} />
        <Badge type="status" value={task.status} />
      </div>

      <div className="flex items-center justify-between mt-4 text-xs font-medium">
        {task.assignedTo ? (
          <div className="flex items-center gap-1.5 bg-space-900/50 px-2 py-1 rounded-lg border border-white/5 shadow-glass-inset">
            <div className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-400 flex items-center justify-center text-[10px] font-bold border border-cyan-500/30">
              {task.assignedTo.name?.charAt(0).toUpperCase()}
            </div>
            <span className="truncate max-w-[100px] text-gray-300">{task.assignedTo.name}</span>
          </div>
        ) : (
          <div className="flex items-center gap-1.5 text-gray-500 bg-space-900/30 px-2 py-1 rounded-lg border border-white/5">
            <User2 className="w-3.5 h-3.5" />
            <span>Unassigned</span>
          </div>
        )}

        {task.dueDate && (
          <div className={`flex items-center gap-1.5 px-2 py-1 rounded-lg border shadow-glass-inset ${isOverdue ? 'text-red-400 bg-red-500/10 border-red-500/20' : 'text-gray-400 bg-space-900/50 border-white/5'}`}>
            <Calendar className="w-3.5 h-3.5" />
            <span>{format(new Date(task.dueDate), 'MMM d')}</span>
          </div>
        )}
      </div>
    </div>
  );
}
