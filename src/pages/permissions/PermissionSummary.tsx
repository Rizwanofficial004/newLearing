import React from 'react';
import { usePermissionStore } from '../../store/permissionStore';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Lock, ShieldCheck, UserCheck } from 'lucide-react';

const PermissionSummary = () => {
    const { permissions, getSelectedRole, modifiedPermissions } = usePermissionStore();
    const selectedRole = getSelectedRole();

    const stats = [
        { name: 'Total Permissions', stat: permissions.length, icon: Lock },
        { name: 'Roles', stat: usePermissionStore.getState().roles.length, icon: ShieldCheck },
        { name: `Permissions for ${selectedRole?.name || '...'}`, stat: modifiedPermissions.size, icon: UserCheck },
    ];

    return (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {stats.map((item) => (
                <Card key={item.name} className="bg-secondary/50 border-secondary">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">{item.name}</CardTitle>
                        <item.icon className="h-5 w-5 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-foreground">{item.stat}</div>
                    </CardContent>
                </Card>
            ))}
        </div>
    );
};

export default PermissionSummary;
