import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { ChevronDown } from 'lucide-react';
import { usePermissionStore } from '../../store/permissionStore';
import { ALL_PERMISSIONS } from '../../data/permissions';
import PermissionRow from './PermissionRow';
import { Resource } from '../../types';
import { cn } from '../../lib/utils';

interface ResourceCardProps {
    resource: { name: Resource, title: string };
    index: number;
}

const ResourceCard: React.FC<ResourceCardProps> = ({ resource, index }) => {
    const [isOpen, setIsOpen] = useState(index < 3); // Open first 3 by default
    const resourcePermissions = ALL_PERMISSIONS.filter(p => p.resource === resource.name);
    const { hasPermission } = usePermissionStore();

    const grantedCount = resourcePermissions.filter(p => hasPermission(p.id)).length;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.05 }}
        >
            <Card className="bg-secondary/30 border-secondary overflow-hidden">
                <CardHeader className="p-4 cursor-pointer" onClick={() => setIsOpen(!isOpen)}>
                    <div className="flex items-center justify-between">
                        <div>
                            <CardTitle className="text-base">{resource.title}</CardTitle>
                            <p className="text-xs text-muted-foreground mt-1">
                                {grantedCount} of {resourcePermissions.length} permissions granted
                            </p>
                        </div>
                        <motion.div animate={{ rotate: isOpen ? 180 : 0 }}>
                            <ChevronDown className="h-5 w-5 text-muted-foreground" />
                        </motion.div>
                    </div>
                </CardHeader>
                <AnimatePresence>
                    {isOpen && (
                        <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.3, ease: 'easeInOut' }}
                        >
                            <CardContent className="p-0">
                                <div className="divide-y divide-border">
                                    {resourcePermissions.map((permission, pIndex) => (
                                        <PermissionRow key={permission.id} permission={permission} isLast={pIndex === resourcePermissions.length - 1} />
                                    ))}
                                </div>
                            </CardContent>
                        </motion.div>
                    )}
                </AnimatePresence>
            </Card>
        </motion.div>
    );
};

export default ResourceCard;
