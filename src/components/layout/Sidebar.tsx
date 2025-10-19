import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { cn } from '../../lib/utils';
import { LayoutDashboard, ShieldCheck, Users, Globe, Building, Map, LogOut, Landmark, Tent, Milestone, Home } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';

const navigation = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Permissions', href: '/permissions', icon: ShieldCheck },
  { name: 'Users', href: '/users', icon: Users },
  { name: 'Countries', href: '/countries', icon: Globe },
  { name: 'Provinces', href: '/provinces', icon: Building },
  { name: 'Cities', href: '/cities', icon: Map },
  { name: 'Towns', href: '/towns', icon: Landmark },
  { name: 'Blocks', href: '/blocks', icon: Tent },
  { name: 'Streets', href: '/streets', icon: Milestone },
  { name: 'Families', href: '/families', icon: Home },
];

const Sidebar = () => {
  const navigate = useNavigate();
  const logout = useAuthStore((state) => state.logout);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 lg:z-50">
      <div className="flex grow flex-col gap-y-5 overflow-y-auto bg-background border-r border-border px-6 pb-4">
        <div className="flex h-16 shrink-0 items-center gap-x-2">
          <ShieldCheck className="h-8 w-8 text-primary" />
          <span className="font-bold text-lg text-foreground">RBAC System</span>
        </div>
        <nav className="flex flex-1 flex-col">
          <ul role="list" className="flex flex-1 flex-col gap-y-7">
            <li>
              <ul role="list" className="-mx-2 space-y-1">
                {navigation.map((item) => (
                  <li key={item.name}>
                    <NavLink
                      to={item.href}
                      end={item.href === '/'}
                      className={({ isActive }) =>
                        cn(
                          'group flex gap-x-3 rounded-md p-2 text-sm leading-6 font-semibold',
                          isActive
                            ? 'bg-accent text-primary'
                            : 'text-muted-foreground hover:text-primary hover:bg-accent'
                        )
                      }
                    >
                      <item.icon className="h-6 w-6 shrink-0" aria-hidden="true" />
                      {item.name}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </li>
            <li className="mt-auto">
               <button
                onClick={handleLogout}
                className="group w-full -mx-2 flex gap-x-3 rounded-md p-2 text-sm font-semibold leading-6 text-muted-foreground hover:bg-accent hover:text-primary"
              >
                <LogOut className="h-6 w-6 shrink-0" aria-hidden="true" />
                Logout
              </button>
            </li>
          </ul>
        </nav>
      </div>
    </div>
  );
};

export default Sidebar;
