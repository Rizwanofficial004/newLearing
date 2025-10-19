import React from 'react';
import { usePermissionStore } from '../../store/permissionStore';
import { useAuthStore } from '../../store/authStore';

const RoleSelector = () => {
    const { roles, selectedRoleId, selectRole } = usePermissionStore();
    const currentUser = useAuthStore(state => state.user);

    // Filter roles so a user can only manage roles with a lower hierarchy level
    const manageableRoles = roles
        .filter(role => currentUser && role.level < currentUser.role.level)
        .sort((a, b) => b.level - a.level);

    // Add current user's role to the top if they are not super user
    if (currentUser && currentUser.role.level < 8) {
        const currentUserRole = roles.find(r => r.id === currentUser.role.id);
        if (currentUserRole) {
            manageableRoles.unshift(currentUserRole);
        }
    }
    
    // Super user can manage all roles
    const displayRoles = currentUser?.role.level === 8 ? roles.sort((a,b) => b.level - a.level) : manageableRoles;

    return (
        <select
            id="role-selector"
            name="role-selector"
            className="block w-full max-w-xs rounded-md border-0 bg-white/5 py-2 pl-3 pr-10 text-white shadow-sm ring-1 ring-inset ring-white/10 focus:ring-2 focus:ring-inset focus:ring-primary sm:text-sm sm:leading-6"
            value={selectedRoleId || ''}
            onChange={(e) => selectRole(e.target.value)}
        >
            {displayRoles.map((role) => (
                <option key={role.id} value={role.id}>
                    {role.name}
                </option>
            ))}
        </select>
    );
};

export default RoleSelector;
