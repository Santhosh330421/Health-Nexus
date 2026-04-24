import React from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { 
  Users, 
  Calendar, 
  FileText, 
  Package, 
  BarChart, 
  Settings, 
  LogOut, 
  Activity,
  UserCircle,
  Database
} from 'lucide-react';
import { Button } from '../ui/button';

export const AppLayout = () => {
  const { userProfile, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  const navItems = [
    { to: '/', icon: <Activity className="w-4 h-4" />, label: 'Dashboard' },
    { to: '/patients', icon: <Users className="w-4 h-4" />, label: 'Patients' },
    { to: '/appointments', icon: <Calendar className="w-4 h-4" />, label: 'Appointments' },
    { to: '/doctors', icon: <UserCircle className="w-4 h-4" />, label: 'Doctors' },
    { to: '/seeder', icon: <Database className="w-4 h-4" />, label: 'Database Seeder', section: 'Administration' },
    { to: '/billing', icon: <FileText className="w-4 h-4" />, label: 'Billing & Payments', section: 'Administration' },
    { to: '/inventory', icon: <Package className="w-4 h-4" />, label: 'Pharmacy Inventory', section: 'Administration' },
    { to: '/reports', icon: <BarChart className="w-4 h-4" />, label: 'Reporting Analytics', section: 'Administration' },
  ];

  const filteredNav = navItems.filter(item => 
    !item.adminOnly || (item.adminOnly && userProfile?.role === 'admin')
  );

  const mainMenu = filteredNav.filter(item => !item.section);
  const adminMenu = filteredNav.filter(item => item.section === 'Administration');

  return (
    <div className="flex h-screen w-full bg-[#F3F4F6] text-slate-800 font-sans">
      {/* SIDE NAVIGATION */}
      <aside className="w-64 bg-[#1E293B] flex flex-col">
        <div className="p-6 flex items-center gap-3 border-b border-slate-700">
          <div className="w-8 h-8 bg-blue-500 rounded flex items-center justify-center font-bold text-white">HN</div>
          <span className="text-white font-bold text-lg tracking-tight">HealthNexus OS</span>
        </div>
        
        <nav className="flex-1 overflow-y-auto p-4 space-y-1">
          <div className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mb-2 px-2">Main Menu</div>
          {mainMenu.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors ${
                  isActive 
                    ? 'bg-blue-600 text-white font-medium' 
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`
              }
            >
              {item.icon}
              {item.label}
            </NavLink>
          ))}
          
          {adminMenu.length > 0 && (
            <>
              <div className="pt-4 text-slate-500 text-[10px] font-bold uppercase tracking-widest mb-2 px-2">Administration</div>
              {adminMenu.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors ${
                      isActive 
                        ? 'bg-blue-600 text-white font-medium' 
                        : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                    }`
                  }
                >
                  {item.icon}
                  {item.label}
                </NavLink>
              ))}
            </>
          )}
        </nav>

        <div className="p-4 border-t border-slate-700 flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-slate-500 flex items-center justify-center text-xs text-white uppercase">
              {userProfile?.name?.charAt(0) || 'U'}
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="text-white text-xs font-semibold truncate">{userProfile?.name}</p>
              <p className="text-slate-400 text-[10px] capitalize truncate">{userProfile?.role}</p>
            </div>
          </div>
          <Button variant="ghost" className="w-full justify-start text-slate-400 hover:text-white hover:bg-slate-800 h-8 text-xs" onClick={handleSignOut}>
            <LogOut className="w-3.5 h-3.5 mr-2" />
            Sign Out
          </Button>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* HEADER */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 shrink-0">
          <div className="relative w-96">
            <input type="text" placeholder="Search Patients, Doctors, or Invoices..." className="w-full bg-slate-100 border-none rounded-full py-1.5 pl-10 pr-4 text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
            <div className="absolute left-3 top-2 text-slate-400 font-bold">
              <Activity className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex flex-col items-end">
              <span className="text-[10px] font-bold text-slate-400 uppercase">Database Status</span>
              <span className="text-xs text-green-600 font-medium flex items-center gap-1">
                <span className="w-2 h-2 bg-green-500 rounded-full"></span> Firebase Sync Active
              </span>
            </div>
          </div>
        </header>

        {/* CONTENT GRID */}
        <div className="p-6 flex-1 flex flex-col gap-6 overflow-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
};
