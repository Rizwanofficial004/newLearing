import React, { useState } from 'react';
import { UserProfile } from '../../types';
import { MoreVertical, Edit, Trash2 } from 'lucide-react';
import { Menu, MenuItem, IconButton } from '@mui/material';
import Badge from '../../components/ui/Badge';
import { useUserStore } from '../../store/userStore';
import { useNotificationStore } from '../../store/notificationStore';
import Modal from '../../components/ui/Modal';

interface UsersTableProps {
  users: UserProfile[];
  onEdit: (user: UserProfile) => void;
  isLoading: boolean;
}

const UsersTable: React.FC<UsersTableProps> = ({ users, onEdit, isLoading }) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedUser, setSelectedUser] = useState<null | UserProfile>(null);
  const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);

  const deleteUser = useUserStore(state => state.deleteUser);
  const addNotification = useNotificationStore(state => state.addNotification);

  const handleMenuClick = (event: React.MouseEvent<HTMLElement>, user: UserProfile) => {
    setAnchorEl(event.currentTarget);
    setSelectedUser(user);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedUser(null);
  };

  const handleEditClick = () => {
    if (selectedUser) {
      onEdit(selectedUser);
    }
    handleMenuClose();
  };
  
  const handleDeleteClick = () => {
    setDeleteModalOpen(true);
    handleMenuClose();
  };

  const confirmDelete = async () => {
    if (selectedUser) {
        const { error } = await deleteUser(selectedUser.id);
        if (error) {
            addNotification({ type: 'error', message: error.message || 'Failed to delete user.' });
        } else {
            addNotification({ type: 'success', message: 'User deleted successfully!' });
        }
    }
    setDeleteModalOpen(false);
    setSelectedUser(null);
  }

  return (
    <>
    <div className="rounded-lg border border-border bg-secondary/30 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-border">
          <thead className="bg-secondary/50">
            <tr>
              <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-foreground sm:pl-6">Name</th>
              <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-foreground">Role</th>
              <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-foreground">Status</th>
              <th scope="col" className="relative py-3.5 pl-3 pr-4 sm:pr-6"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border bg-background">
            {isLoading ? (
                <tr><td colSpan={4} className="text-center p-8 text-muted-foreground">Loading users from Supabase...</td></tr>
            ) : users.map((user) => (
              <tr key={user.id} className="hover:bg-secondary/20">
                <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm sm:pl-6">
                  <div className="flex items-center">
                    <div className="h-10 w-10 flex-shrink-0">
                      <img className="h-10 w-10 rounded-full" src={user.avatar_url || ''} alt="" />
                    </div>
                    <div className="ml-4">
                      <div className="font-medium text-foreground">{user.full_name}</div>
                      <div className="text-muted-foreground">{user.email}</div>
                    </div>
                  </div>
                </td>
                <td className="whitespace-nowrap px-3 py-4 text-sm text-muted-foreground">{user.role.name}</td>
                <td className="whitespace-nowrap px-3 py-4 text-sm text-muted-foreground">
                  <Badge variant={user.status === 'active' ? 'success' : 'neutral'}>{user.status}</Badge>
                </td>
                <td className="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-6">
                  <IconButton onClick={(e) => handleMenuClick(e, user)}>
                    <MoreVertical className="h-5 w-5 text-muted-foreground" />
                  </IconButton>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
     <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        MenuListProps={{ 'aria-labelledby': 'basic-button' }}
        PaperProps={{ sx: { backgroundColor: '#1f2937', color: 'white', border: '1px solid #374151' } }}
      >
        <MenuItem onClick={handleEditClick}><Edit className="h-4 w-4 mr-2" />Edit</MenuItem>
        <MenuItem onClick={handleDeleteClick} sx={{ color: '#f87171' }}><Trash2 className="h-4 w-4 mr-2" />Delete</MenuItem>
      </Menu>

      <Modal isOpen={isDeleteModalOpen} onClose={() => setDeleteModalOpen(false)} title="Delete User">
        <div className="p-6">
            <p className="text-muted-foreground">Are you sure you want to delete user <strong className="text-foreground">{selectedUser?.full_name}</strong>? This action cannot be undone.</p>
        </div>
        <div className="bg-secondary/50 px-4 py-3 sm:flex sm:flex-row-reverse sm:px-6">
            <button
                type="button"
                className="inline-flex w-full justify-center rounded-md bg-red-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-red-500 sm:ml-3 sm:w-auto"
                onClick={confirmDelete}
            >
                Delete
            </button>
            <button
                type="button"
                className="mt-3 inline-flex w-full justify-center rounded-md bg-secondary px-3 py-2 text-sm font-semibold text-foreground shadow-sm ring-1 ring-inset ring-border hover:bg-muted sm:mt-0 sm:w-auto"
                onClick={() => setDeleteModalOpen(false)}
            >
                Cancel
            </button>
        </div>
      </Modal>
    </>
  );
};

export default UsersTable;
