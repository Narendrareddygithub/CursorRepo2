import { Outlet, Link, useNavigate } from 'react-router-dom';

export default function AppShell() {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen flex flex-col">
      <nav className="border-b border-gray-800">
        <div className="container flex items-center justify-between py-3">
          <Link to="/" className="font-semibold">AgentBox</Link>
          <div className="flex items-center gap-4 text-sm">
            <Link to="/app/tools" className="hover:underline">Tools</Link>
            <Link to="/app/settings" className="hover:underline">Settings</Link>
            <button className="px-3 py-1 bg-indigo-600 rounded" onClick={() => navigate('/app/sandbox/new')}>New Sandbox</button>
          </div>
        </div>
      </nav>
      <main className="flex-1">
        <Outlet />
      </main>
    </div>
  );
}
