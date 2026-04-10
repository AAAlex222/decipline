import { useState } from 'react';
import { Plus, Settings } from 'lucide-react';
import { useHabitStore } from '../store/habitStore';
import GroupSection from '../components/GroupSection';
import CreateHabitModal from '../components/CreateHabitModal';
import ManageGroupsModal from '../components/ManageGroupsModal';
import { useDayRollover } from '../hooks/useDayRollover';
import { today, computeCycleProgress } from '../utils/habitUtils';

interface HomeProps {
  onNavigateDetail?: (habitId: string) => void;
}

export default function Home({ onNavigateDetail = () => {} }: HomeProps) {
  const { groups, habits, records } = useHabitStore();
  useDayRollover();
  const [createVisible, setCreateVisible] = useState(false);
  const [manageGroupsVisible, setManageGroupsVisible] = useState(false);

  const td = today();
  const d = new Date();
  const dateLabel = `${d.getMonth() + 1}月${d.getDate()}日`;
  const weekLabels = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  const weekLabel = weekLabels[d.getDay()];

  // summary stats
  const activeHabits = habits.filter((h) => !h.archivedAt);
  const completedToday = activeHabits.filter((h) => {
    const prog = computeCycleProgress(h, records);
    return prog.isCompleted;
  }).length;

  return (
    <div className="min-h-screen bg-background">
      <div className="w-full max-w-[1440px] mx-auto">
        {/* Top bar */}
        <div className="flex items-center justify-between px-6 pt-6 pb-2">
          <div>
            <p className="text-xs text-muted-foreground">{`${dateLabel} ${weekLabel}`}</p>
            <h1 className="text-xl font-bold text-foreground mt-0.5">今日打卡</h1>
          </div>
          <div className="flex items-center gap-2">
            <div className="text-xs text-muted-foreground bg-muted px-3 py-1.5 rounded-full">
              {`已完成 ${completedToday}/${activeHabits.length}`}
            </div>
            <button
              onClick={() => setManageGroupsVisible(true)}
              className="w-8 h-8 flex items-center justify-center rounded-full bg-muted text-muted-foreground"
            >
              <Settings size={16} />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="px-4 pt-2 pb-24">
          {groups.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 gap-3">
              <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center">
                <Plus size={28} className="text-muted-foreground" />
              </div>
              <p className="text-foreground font-semibold">还没有习惯</p>
              <p className="text-sm text-muted-foreground">点击右下角开始创建</p>
            </div>
          ) : (
            groups.map((group) => {
              const groupHabits = habits.filter((h) => h.groupId === group.id && !h.archivedAt);
              return (
                <GroupSection
                  key={group.id}
                  group={group}
                  habits={groupHabits}
                  records={records}
                  onNavigate={onNavigateDetail}
                />
              );
            })
          )}
        </div>
      </div>

      {/* FAB */}
      <button
        onClick={() => setCreateVisible(true)}
        className="fixed bottom-6 right-6 w-13 h-13 rounded-full bg-primary text-primary-foreground shadow-custom flex items-center justify-center z-40 active:scale-95 transition-transform"
        style={{ width: 52, height: 52 }}
      >
        <Plus size={22} />
      </button>

      <CreateHabitModal
        visible={createVisible}
        onClose={() => setCreateVisible(false)}
        groups={groups}
      />

      <ManageGroupsModal
        visible={manageGroupsVisible}
        onClose={() => setManageGroupsVisible(false)}
        groups={groups}
      />
    </div>
  );
}
