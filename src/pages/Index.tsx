import { useState } from 'react';
import Home from './Home';
import Detail from './Detail';

type View = 'home' | 'detail';

export default function Index() {
  const [view, setView] = useState<View>('home');
  const [detailHabitId, setDetailHabitId] = useState<string>('');

  function handleNavigateDetail(habitId: string) {
    console.log('[Index] navigating to detail:', habitId);
    setDetailHabitId(habitId);
    setView('detail');
  }

  function handleBack() {
    setView('home');
    setDetailHabitId('');
  }

  if (view === 'detail') {
    return <Detail habitId={detailHabitId} onBack={handleBack} />;
  }

  return <Home onNavigateDetail={handleNavigateDetail} />;
}
