import { create } from 'zustand';
import { supabase } from '../lib/supabaseClient';
import { UserProfile } from '../types';
import { Session } from '@supabase/supabase-js';

interface AuthState {
  isAuthenticated: boolean;
  user: UserProfile | null;
  session: Session | null;
  loading: boolean;
  isInitialized: boolean;
  initializing: boolean;
  login: (email: string, password: string) => Promise<{ error: any }>;
  logout: () => Promise<void>;
  checkSession: () => void;
  checkInitialization: () => Promise<void>;
  signUpSuperUser: (email: string, password: string, fullName: string) => Promise<{ error: any }>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  isAuthenticated: false,
  user: null,
  session: null,
  loading: true,
  isInitialized: false,
  initializing: true,

  checkInitialization: async () => {
    try {
      const { count, error } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true });

      if (error) throw error;

      set({ isInitialized: count !== null && count > 0, initializing: false });
    } catch (error) {
      console.error("Error checking system initialization:", error);
      set({ isInitialized: false, initializing: false });
    }
  },

  signUpSuperUser: async (email, password, fullName) => {
    // This requires a 'create-super-user' Edge Function for security.
    const { error } = await supabase.functions.invoke('create-super-user', {
      body: { email, password, full_name: fullName },
    });
		console.log('--->>',error)
    return { error };
  },

  login: async (email, password) => {
    set({ loading: true });
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      set({ loading: false });
      return { error };
    }
    if (data.session) {
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('*, role:roles(*)')
        .eq('id', data.user.id)
        .single();
      
      if (profileError) {
        set({ loading: false });
        await supabase.auth.signOut();
        return { error: profileError };
      }

      set({ 
        isAuthenticated: true, 
        session: data.session, 
        user: { ...profileData, email: data.user.email }, 
        loading: false 
      });
    }
    return { error: null };
  },

  logout: async () => {
    set({ loading: true });
    await supabase.auth.signOut();
    set({ isAuthenticated: false, user: null, session: null, loading: false });
  },

  checkSession: () => {
    supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session) {
        if (session.access_token !== get().session?.access_token) {
          const { data: profileData, error: profileError } = await supabase
            .from('profiles')
            .select('*, role:roles(*)')
            .eq('id', session.user.id)
            .single();

          if (profileData && !profileError) {
            set({ 
              isAuthenticated: true, 
              session, 
              user: { ...profileData, email: session.user.email }, 
              loading: false 
            });
          } else {
            await supabase.auth.signOut();
            set({ isAuthenticated: false, user: null, session: null, loading: false });
          }
        } else if (get().loading) {
          set({ loading: false });
        }
      } else {
        set({ isAuthenticated: false, user: null, session: null, loading: false });
      }
    });
  },
}));
