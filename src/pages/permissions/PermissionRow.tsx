import React from 'react';
import { Switch } from '@mui/material';
import { styled } from '@mui/material/styles';
import { Permission } from '../../types';
import { usePermissionStore } from '../../store/permissionStore';
import ActionChip from './ActionChip';
import { cn } from '../../lib/utils';

interface PermissionRowProps {
    permission: Permission;
    isLast: boolean;
}

const StyledSwitch = styled(Switch)(({ theme }) => ({
    width: 42,
    height: 26,
    padding: 0,
    '& .MuiSwitch-switchBase': {
        padding: 0,
        margin: 2,
        transitionDuration: '300ms',
        '&.Mui-checked': {
            transform: 'translateX(16px)',
            color: '#fff',
            '& + .MuiSwitch-track': {
                backgroundColor: '#2563eb', // blue-600
                opacity: 1,
                border: 0,
            },
            '&.Mui-disabled + .MuiSwitch-track': {
                opacity: 0.5,
            },
        },
    },
    '& .MuiSwitch-thumb': {
        boxSizing: 'border-box',
        width: 22,
        height: 22,
    },
    '& .MuiSwitch-track': {
        borderRadius: 26 / 2,
        backgroundColor: '#374151', // gray-700
        opacity: 1,
    },
}));

const PermissionRow: React.FC<PermissionRowProps> = ({ permission, isLast }) => {
    const { hasPermission, togglePermission, getSelectedRole } = usePermissionStore();
    const selectedRole = getSelectedRole();
    const isChecked = hasPermission(permission.id);

    const handleToggle = () => {
        togglePermission(permission.id);
    };

    return (
        <div className={cn("flex items-center justify-between p-4", !isLast && "border-b border-border")}>
            <div className="flex items-center gap-3">
                <ActionChip action={permission.action} />
                <span className="text-sm text-foreground">{permission.description}</span>
            </div>
            <StyledSwitch
                checked={isChecked}
                onChange={handleToggle}
                disabled={selectedRole?.level === 8 && permission.resource === 'permission'} // Super user cannot revoke their own permission management rights
            />
        </div>
    );
};

export default PermissionRow;
