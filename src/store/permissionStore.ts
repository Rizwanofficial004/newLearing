import { create } from 'zustand';
import { ALL_PERMISSIONS } from '../data/permissions';
import { Permission, Role } from '../types';
import { supabase } from '../lib/supabaseClient';

interface PermissionState {
  roles: Role[];
  permissions: Permission[];
  selectedRoleId: string | null;
  modifiedPermissions: Set<string>;
  
  // Actions
  fetchRoles: () => Promise<void>;
  selectRole: (roleId: string) => void;
  togglePermission: (permissionId: string) => void;
  saveChanges: () => void;
  discardChanges: () => void;
  
  // Selectors
  getSelectedRole: () => Role | undefined;
  hasPermission: (permissionId: string) => boolean;
}

export const usePermissionStore = create<PermissionState>((set, get) => ({
  roles: [],
  permissions: [],
  selectedRoleId: null,
  modifiedPermissions: new Set(),

  fetchRoles: async () => {
    const { data, error } = await supabase.from('roles').select('*');
    if (error) {
        console.error("Failed to fetch roles", error);
        return;
    }
    const superUser = data.find(r => r.level === 8);
    set({ 
      roles: data, 
      permissions: ALL_PERMISSIONS,
      selectedRoleId: superUser?.id || null,
      modifiedPermissions: new Set(), // Permissions logic is still mock
    });
    if (superUser) {
        // This part is still mock as we don't have a permissions table
        const mockPermissions = ['permission:manage', 'role:manage', 'user:manage', 'country:manage', 'province:manage', 'city:manage', 'town:manage', 'block:manage', 'street:manage', 'family:manage'];
        set({ modifiedPermissions: new Set(mockPermissions) });
    }
  },

  selectRole: (roleId) => {
    const role = get().roles.find(r => r.id === roleId);
    if (role) {
      // NOTE: This is still using mock permissions.
      // In a real app, you would fetch permissions for this role ID.
      const mockPermissions = role.level === 8 
        ? ['permission:manage', 'role:manage', 'user:manage', 'country:manage', 'province:manage', 'city:manage', 'town:manage', 'block:manage', 'street:manage', 'family:manage'] 
        : [`user:read`, `country:read`];

      set({ 
        selectedRoleId: roleId,
        modifiedPermissions: new Set(mockPermissions)
      });
    }
  },

  togglePermission: (permissionId) => {
    set(state => {
      const newPermissions = new Set(state.modifiedPermissions);
      if (newPermissions.has(permissionId)) {
        newPermissions.delete(permissionId);
      } else {
        newPermissions.add(permissionId);
      }
      return { modifiedPermissions: newPermissions };
    });
  },

  saveChanges: () => {
    // In a real app, this would be an API call to a `role_permissions` table
    console.log('Saving changes for role:', get().selectedRoleId);
    console.log('New permissions (mock):', Array.from(get().modifiedPermissions));
    // No state change here as it's a mock save
  },

  discardChanges: () => {
    get().selectRole(get().selectedRoleId!);
  },

  getSelectedRole: () => {
    const { roles, selectedRoleId } = get();
    return roles.find(r => r.id === selectedRoleId);
  },

  hasPermission: (permissionId) => {
    const { modifiedPermissions } = get();
    return modifiedPermissions.has(permissionId);
  },
}));
