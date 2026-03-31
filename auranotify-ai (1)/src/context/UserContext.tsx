import React, { createContext, useContext, useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { userService, User } from '../services/userService';

export interface UserWithStatus extends User {
  status: 'Active' | 'Inactive';
  avatar: string;
  lastActive: string;
}

interface UserContextType {
  users: UserWithStatus[];
  loading: boolean;
  error: string | null;
  deleteUser: (id: number) => void;
  refreshUsers: () => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [users, setUsers] = useState<UserWithStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      const backendUsers = await userService.getAllUsers();
      
      // Transform backend users to frontend format
      const transformedUsers: UserWithStatus[] = backendUsers.map(user => ({
        ...user,
        status: user.enabled ? 'Active' : 'Inactive',
        avatar: `https://picsum.photos/seed/${user.id}/100/100`,
        lastActive: user.updatedAt ? new Date(user.updatedAt).toLocaleDateString() : 'Unknown'
      }));
      
      setUsers(transformedUsers);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch users';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const deleteUser = async (id: number) => {
    try {
      await userService.deleteUser(id);
      setUsers(prev => prev.filter(u => u.id !== id));
      toast.success('User deleted successfully');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete user';
      toast.error(errorMessage);
    }
  };

  const refreshUsers = () => {
    fetchUsers();
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  return (
    <UserContext.Provider value={{ users, loading, error, deleteUser, refreshUsers }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUsers = () => {
  const context = useContext(UserContext);
  if (!context) throw new Error('useUsers must be used within UserProvider');
  return context;
};
