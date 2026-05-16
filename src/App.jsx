import useStore from './store';
import Sidebar from './components/Sidebar';
import TodayView from './components/TodayView';
import CoachView from './components/CoachView';
import ReportView from './components/ReportView';
import ThemeSetup from './components/ThemeSetup';
import Settings from './components/Settings';

const views = {
  today: TodayView,
  coach: CoachView,
  report: ReportView,
  settings: Settings,
};

export default function App() {
  const view = useStore((s) => s.view);
  const showSetup = useStore((s) => s.showSetup);
  const View = views[view] || TodayView;

  return (
    <div className="app-window">
      <div className="titlebar">
        <div className="titlebar-dots">
          <span className="dot red" />
          <span className="dot yellow" />
          <span className="dot green" />
        </div>
        <span className="titlebar-text">本月</span>
      </div>
      <div className="app-body">
        <Sidebar />
        <main className="app-main" key={view}>
          <View />
        </main>
      </div>
      {showSetup && <ThemeSetup />}
    </div>
  );
}
