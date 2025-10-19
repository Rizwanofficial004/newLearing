import React, { useEffect } from 'react';
import { usePermissionStore } from '../store/permissionStore';
import { RESOURCES } from '../data/permissions';
import PermissionSummary from './permissions/PermissionSummary';
import RoleSelector from './permissions/RoleSelector';
import ResourceCard from './permissions/ResourceCard';
import { motion } from 'framer-motion';

const PermissionsPage = () => {
  const { fetchRoles, saveChanges, discardChanges, modifiedPermissions, getSelectedRole, selectRole, selectedRoleId } = usePermissionStore();
  
  useEffect(() => {
    fetchRoles();
  }, [fetchRoles]);

  const selectedRole = getSelectedRole();
  // This logic is imperfect with mock data but gives a basic idea
  const hasChanges = selectedRole ? selectedRole.id === selectedRoleId : false;

  return (
    <div>
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 mb-6">
        <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">Permission Management</h1>
            <p className="text-muted-foreground mt-1">Manage permissions for different roles in the system.</p>
        </div>
        <div className="flex items-center gap-4">
            <RoleSelector />
            {hasChanges && (
                 <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-2">
                    <button
                        onClick={saveChanges}
                        className="px-4 py-2 text-sm font-semibold text-white bg-green-600 rounded-md shadow-sm hover:bg-green-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600"
                    >
                        Save Changes
                    </button>
                    <button
                        onClick={discardChanges}
                        className="px-4 py-2 text-sm font-semibold text-gray-300 bg-secondary rounded-md shadow-sm hover:bg-muted"
                    >
                        Discard
                    </button>
                </motion.div>
            )}
        </div>
      </div>
      
      <PermissionSummary />

      <div className="mt-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 2xl:grid-cols-3 gap-6">
            {RESOURCES.map((resource, index) => (
                <ResourceCard key={resource.name} resource={resource} index={index} />
            ))}
        </div>
      </div>
    </div>
  );
};

export default PermissionsPage;
