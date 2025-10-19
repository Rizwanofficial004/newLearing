import { create } from 'zustand';
import { UserProfile, UserCreate, UserUpdate } from '../types';
import { supabase } from '../lib/supabaseClient';

interface UserState {
    users: UserProfile[];
    loading: boolean;
    error: string | null;
    fetchUsers: () => Promise<void>;
    createUser: (userData: UserCreate) => Promise<{ error: any }>;
    updateUser: (userId: string, userData: UserUpdate) => Promise<{ error: any }>;
    deleteUser: (userId: string) => Promise<{ error: any }>;
}

export const useUserStore = create<UserState>((set) => ({
    users: [],
    loading: false,
    error: null,
    fetchUsers: async () => {
        set({ loading: true, error: null });
        try {
            const { data, error } = await supabase
                .from('profiles')
                .select('*, role:roles(*)');
            
            if (error) throw error;
            
            // We need to fetch emails separately as they are on auth.users
            const userIds = data.map(p => p.id);
            const { data: authUsers, error: authError } = await supabase.auth.admin.listUsers({
              page: 1,
              perPage: 1000, // Adjust if you have more users
            });

            if (authError) throw authError;

            const usersWithEmails = data.map(profile => {
              const authUser = authUsers.users.find(u => u.id === profile.id);
              return {
                ...profile,
                email: authUser?.email || 'N/A'
              };
            });

            set({ users: usersWithEmails, loading: false });
        } catch (err: any) {
            set({ error: err.message || 'Failed to fetch users', loading: false });
        }
    },
    createUser: async (userData) => {
        // This should be an edge function for security
        const { data, error } = await supabase.functions.invoke('create-user', {
            body: userData,
        });
        if (error) return { error };
        
        // Refresh user list
        await useUserStore.getState().fetchUsers();
        return { error: null };
    },
    updateUser: async (userId, userData) => {
        const { data, error } = await supabase
            .from('profiles')
            .update(userData)
            .eq('id', userId)
            .select('*, role:roles(*)')
            .single();

        if (error) return { error };
        
        set(state => ({
            users: state.users.map(u => (u.id === userId ? { ...data, email: u.email } : u)),
        }));
        return { error: null };
    },
    deleteUser: async (userId) => {
        // This should be an edge function for security
        const { data, error } = await supabase.functions.invoke('delete-user', {
            body: { userId },
        });

        if (error) return { error };

        set(state => ({
            users: state.users.filter(u => u.id !== userId),
        }));
        return { error: null };
    }
}));
