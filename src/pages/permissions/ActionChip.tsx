import React from 'react';
import { Action } from '../../types';
import { cn } from '../../lib/utils';

interface ActionChipProps {
    action: Action;
}

const actionColors: Record<Action, string> = {
    create: 'bg-green-500/10 text-green-400 border-green-500/20',
    read: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    update: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
    delete: 'bg-red-500/10 text-red-400 border-red-500/20',
    manage: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
};

const ActionChip: React.FC<ActionChipProps> = ({ action }) => {
    return (
        <span
            className={cn(
                'inline-flex items-center rounded-md px-2 py-1 text-xs font-medium font-mono uppercase border',
                actionColors[action]
            )}
        >
            {action}
        </span>
    );
};

export default ActionChip;
