import { Database } from './supabase';

export type Profile = Database['public']['Tables']['profiles']['Row'];
export type Role = Database['public']['Tables']['roles']['Row'];

export interface UserProfile extends Omit<Profile, 'role_id'> {
  role: Role;
  email?: string; // email is on auth.users, not profiles
}

export type UserCreate = {
  full_name: string;
  email: string;
  role_id: string;
  status: 'active' | 'inactive';
  password?: string;
};

export type UserUpdate = Partial<Omit<UserCreate, 'email' | 'password'>>;


export type Action = 'create' | 'read' | 'update' | 'delete' | 'manage';

export type Resource = 
  | 'user' | 'role' | 'permission' | 'country' | 'province' 
  | 'city' | 'town' | 'block' | 'street' | 'family';

export interface Permission {
  id: string; // e.g., 'user:create'
  resource: Resource;
  action: Action;
  description: string;
  dependencies?: string[];
}

export const ROLE_HIERARCHY = {
  SUPER_USER: { name: 'Super User', level: 8 },
  COUNTRY_KHALIFA: { name: 'Country Khalifa', level: 7 },
  PROVINCE_KHALIFA: { name: 'Province Khalifa', level: 6 },
  CITY_KHALIFA: { name: 'City Khalifa', level: 5 },
  TOWN_KHALIFA: { name: 'Town Khalifa', level: 4 },
  BLOCK_KHALIFA: { name: 'Block Khalifa', level: 3 },
  STREET_KHALIFA: { name: 'Street Khalifa', level: 2 },
  FAMILY_HEAD: { name: 'Family Head', level: 1 },
  FAMILY_MEMBER: { name: 'Family Member', level: 0 },
};
