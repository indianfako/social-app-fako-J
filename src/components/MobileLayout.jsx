import { Link, useLocation, useNavigate, Outlet } from 'react-router-dom';
import { Home, Map, Settings, ChevronLeft, Users, Languages } from 'lucide-react';
import { useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ErrorBoundary from '@/components/ErrorBoundary';
import HomePage from '@/pages/Home';
import MapaPage from '@/pages/Mapa';
import SocialnasSietPage from '@/pages/SocialnasSiet';
import AccountSettingsPage from '@/pages/AccountSettings';
import PrekladVideaPage from '@/pages/PrekladVidea';

const PERSISTENT_TABS = [
  { path: '/', label: 'Home', icon: Home, Component: HomePage },
  { path: '/Mapa', label: 'Mapa', icon: Map, Component: MapaPage },
  { path: '/socialna-siet', label: 'Sieť', icon: Users, Component: SocialnasSietPage },
  { path: '/preklad-videa', label: 'Preklad', icon: Languages, Component: PrekladVideaPage },
  { path: '/AccountSettings', label: 'Účet', icon: Settings, Component: AccountSettingsPage },
];

const PERSISTENT_PATHS = PERSISTENT_TABS.map(t => t.path);

export default function MobileLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const currentPath = location.pathname;
  const isPersistent = PERSISTENT_PATHS.includes(currentPath);
  const isMap = currentPath === '/Mapa';
  const isRoot = currentPath === '/';

  const handleTabClick = useCallback((path) => {
    const isActive = currentPath === path || (path !== '/' && currentPath.startsWith(path));
    if (isActive) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [currentPath]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = (e) => {
      document.documentElement.classList.toggle('dark', e.matches);
    };
    apply(mq);
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, []);

  return (
    <div className="flex flex-col min-h-screen" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
      {/* Header — hidden on Mapa tab (has its own overlays). Safe-area top padding prevents notch/status-bar clipping. */}
      {!isMap && (
        <header
          className="fixed top-0 left-0 right-0 z-50 bg-black/80 backdrop-blur-md border-b border-cyan-900/40 flex items-center px-4 gap-3 md:hidden"
          style={{ paddingTop: 'env(safe-area-inset-top)', height: 'calc(env(safe-area-inset-top) + 48px)' }}
        >
          {!isRoot && (
            <button
              onClick={() => navigate(-1)}
              className="text-cyan-400 hover:text-cyan-300 transition-colors select-none -ml-1 p-1"
            >
              <ChevronLeft size={22} />
            </button>
          )}
          <span className="text-sm font-black text-white tracking-tighter">
            AGI.HORIZON <span className="text-cyan-500">V3</span>
          </span>
          <span className="ml-1 text-[9px] bg-green-900 text-green-300 px-1.5 py-0.5 rounded border border-green-700 animate-pulse uppercase">Online</span>
        </header>
      )}

      {/* Page content */}
      <main
        className={`flex-1 ${!isMap ? 'md:pt-0 pt-[calc(env(safe-area-inset-top)+48px)]' : ''} pb-16 md:pb-0`}
      >
        {/* Persistent tabs — all mounted simultaneously, hidden via CSS display:none when inactive.
            This preserves independent scroll stacks, map instances and form state across navigation. */}
        {PERSISTENT_TABS.map(({ path, Component }) => (
          <div
            key={path}
            style={{ display: currentPath === path ? 'block' : 'none' }}
            aria-hidden={currentPath !== path}
            className={currentPath === path ? 'contents' : ''}
          >
            <ErrorBoundary>
              <Component />
            </ErrorBoundary>
          </div>
        ))}

        {/* Non-persistent routes (studio, /mapa alias, etc.) render via Outlet with a light transition */}
        {!isPersistent && (
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={currentPath}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.2, ease: 'easeInOut' }}
              style={{ minHeight: '100%' }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        )}
      </main>

      {/* Bottom Tab Bar — mobile only */}
      <nav
        className="fixed bottom-0 left-0 right-0 z-50 bg-black/90 backdrop-blur-md border-t border-cyan-900/30 flex md:hidden"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        {PERSISTENT_TABS.map(({ label, icon: Icon, path }) => {
          const active = currentPath === path || (path !== '/' && currentPath.startsWith(path));
          return (
            <Link
              key={path}
              to={path}
              onClick={() => handleTabClick(path)}
              className={`flex-1 flex flex-col items-center justify-center py-2 gap-0.5 select-none transition-colors ${
                active ? 'text-cyan-400' : 'text-slate-500'
              }`}
            >
              <Icon size={20} strokeWidth={active ? 2.5 : 1.5} />
              <span className="text-[10px] font-medium">{label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}