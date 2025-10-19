import React from 'react';
import { useAuthStore } from '../../store/authStore';
import { Bell, Search } from 'lucide-react';

const Header = () => {
    const user = useAuthStore((state) => state.user);

    return (
        <div className="sticky top-0 z-40 flex h-16 shrink-0 items-center gap-x-4 border-b border-border bg-background/80 backdrop-blur-lg px-4 shadow-sm sm:gap-x-6 sm:px-6 lg:px-8">
            <div className="flex flex-1 gap-x-4 self-stretch lg:gap-x-6">
                <form className="relative flex flex-1" action="#" method="GET">
                    <label htmlFor="search-field" className="sr-only">
                        Search
                    </label>
                    <Search className="pointer-events-none absolute inset-y-0 left-0 h-full w-5 text-gray-400" aria-hidden="true" />
                    <input
                        id="search-field"
                        className="block h-full w-full border-0 py-0 pl-8 pr-0 text-gray-200 bg-transparent placeholder:text-gray-400 focus:ring-0 sm:text-sm"
                        placeholder="Search..."
                        type="search"
                        name="search"
                    />
                </form>
                <div className="flex items-center gap-x-4 lg:gap-x-6">
                    <button type="button" className="-m-2.5 p-2.5 text-gray-400 hover:text-gray-200">
                        <span className="sr-only">View notifications</span>
                        <Bell className="h-6 w-6" aria-hidden="true" />
                    </button>
                    <div className="hidden lg:flex lg:items-center lg:gap-x-4">
                        <img className="h-8 w-8 rounded-full bg-gray-800" src={user?.avatar_url || ''} alt="" />
                        <div className="text-sm leading-6">
                            <span className="font-semibold text-foreground">{user?.full_name}</span>
                             <div className="text-muted-foreground">{user?.role.name}</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Header;
