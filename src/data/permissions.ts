import { Role, Permission, ROLE_HIERARCHY, Resource } from '../types';

export const ACTIONS = ['create', 'read', 'update', 'delete', 'manage'] as const;

export const RESOURCES: { name: Resource, title: string }[] = [
    { name: 'user', title: 'User Management' },
    { name: 'role', title: 'Role Management' },
    { name: 'permission', title: 'Permission Management' },
    { name: 'country', title: 'Country Management' },
    { name: 'province', title: 'Province Management' },
    { name: 'city', title: 'City Management' },
    { name: 'town', title: 'Town Management' },
    { name: 'block', title: 'Block Management' },
    { name: 'street', title: 'Street Management' },
    { name: 'family', title: 'Family Management' },
];

export const ALL_PERMISSIONS: Permission[] = RESOURCES.flatMap(resource =>
  ACTIONS.map(action => {
    const id = `${resource.name}:${action}`;
    let description = `Allow to ${action} ${resource.name}s`;
    if (action === 'read') description = `Allow to view ${resource.name}s`;
    if (action === 'manage') description = `Allow to perform all actions on ${resource.name}s`;
    
    const dependencies: string[] = [];
    if (action === 'update' || action === 'delete') {
      dependencies.push(`${resource.name}:read`);
    }
    if (action === 'manage') {
        dependencies.push(...['create', 'read', 'update', 'delete'].map(a => `${resource.name}:${a}`));
    }

    return { id, resource: resource.name, action, description, dependencies };
  })
);


const generatePermissions = (maxLevel: number): string[] => {
    const permissions: string[] = [];
    RESOURCES.forEach((resource, index) => {
        if (index < (maxLevel + 2)) { // Simple logic to grant more permissions to higher roles
            permissions.push(`${resource.name}:manage`);
        } else if (index < (maxLevel + 4)) {
            permissions.push(`${resource.name}:read`, `${resource.name}:create`);
        }
    });
    return permissions;
};

export const ROLES_DATA: Role[] = Object.entries(ROLE_HIERARCHY).map(([key, value]) => ({
    id: key.toLowerCase(),
    name: value.name,
    level: value.level,
    permissions: value.level === 8 ? ['permission:manage', 'role:manage', 'user:manage', 'country:manage', 'province:manage', 'city:manage', 'town:manage', 'block:manage', 'street:manage', 'family:manage'] : generatePermissions(value.level)
}));
