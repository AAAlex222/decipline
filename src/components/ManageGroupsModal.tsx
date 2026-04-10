import { useState } from 'react';
import { X, Plus, Trash2 } from 'lucide-react';
import type { Group } from '../types';
import { habitActions } from '../store/habitStore';

interface ManageGroupsModalProps {
  visible?: boolean;
  onClose?: () => void;
  groups?: Group[];
}

export default function ManageGroupsModal({
  visible = false,
  onClose = () => {},
  groups = [],
}: ManageGroupsModalProps) {
  const [newGroupName, setNewGroupName] = useState('');

  if (!visible) return null;

  function handleAdd() {
    if (!newGroupName.trim()) return;
    habitActions.addGroup(newGroupName.trim());
    setNewGroupName('');
  }

  function handleDelete(id: string) {
    habitActions.deleteGroup(id);
  }

  return (
    <div
      data-cmp="ManageGroupsModal"
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: 'rgba(0,0,0,0.4)' }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="bg-card rounded-2xl w-80 p-5 shadow-custom">
        <div className="flex items-center justify-between mb-4">
          <span className="font-semibold text-foreground">管理分组</span>
          <button onClick={onClose} className="w-7 h-7 flex items-center justify-center rounded-full bg-muted text-muted-foreground">
            <X size={14} />
          </button>
        </div>

        <div className="flex flex-col gap-2 mb-4 max-h-60 overflow-y-auto">
          {groups.map((g) => (
            <div key={g.id} className="flex items-center justify-between px-3 py-2 rounded-xl bg-muted">
              <span className="text-sm text-foreground">{g.name}</span>
              <button
                onClick={() => handleDelete(g.id)}
                className="text-muted-foreground hover:text-destructive transition-colors"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
          {groups.length === 0 && (
            <p className="text-xs text-muted-foreground text-center py-3">暂无分组</p>
          )}
        </div>

        <div className="flex gap-2">
          <input
            value={newGroupName}
            onChange={(e) => setNewGroupName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
            placeholder="新分组名称"
            className="flex-1 border border-border rounded-xl px-3 py-2 text-sm bg-background text-foreground outline-none focus:border-primary"
            maxLength={20}
          />
          <button
            onClick={handleAdd}
            disabled={!newGroupName.trim()}
            className="w-9 h-9 flex items-center justify-center rounded-xl bg-primary text-primary-foreground disabled:opacity-40"
          >
            <Plus size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
