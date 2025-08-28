import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { router } from '@inertiajs/react';
// Define a generic payload type for user updates
type RequestPayload = Record<string, any>;
import { isEqual } from 'lodash';

interface User {
    id: number;
    username: string;
    email: string;
    role: string;
    [key: string]: any;
}

interface AuthContextType {
    users: User[];
    currentUser: User | null;
    loading: boolean;
    createUser: (username: string, email: string, password: string, role: string) => Promise<void>;
    updateUser: (userId: number, userData: RequestPayload) => Promise<void>;
    deleteUser: (userId: number) => Promise<void>;
    canManageUsers: boolean;
    isAdmin: boolean;
    isSystemAdmin: boolean;
    isSupport: boolean;
    flash: any;
    errors: any;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const ROLES = {
    ADMIN: 'admin',
    SYSTEM_ADMIN: 'system_admin',
    SUPPORT: 'support'
} as const;

interface AuthProviderProps {
    users?: User[];
    auth?: {
        user?: User;
        [key: string]: any;
    };
    flash?: any;
    errors?: any;
    children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({
    children,
    users: initialUsers = [],
    auth,
    flash = {},
    errors = {}
}) => {
    const [users, setUsers] = useState<User[]>(Array.isArray(initialUsers) ? initialUsers : []);
    const [loading, setLoading] = useState(false);

    // Effet optimisé pour éviter les boucles infinies
    useEffect(() => {
        if (!isEqual(initialUsers, users)) {
            setUsers(Array.isArray(initialUsers) ? initialUsers : []);
        }
    }, [initialUsers]);

    const createUser = async (username: string, email: string, password: string, role: string) => {
        setLoading(true);
        try {
            await router.post('/users', {
                username,
                email,
                password,
                role
            }, {
                onSuccess: (page) => {
                    setUsers(page.props.users as User[]);
                },
                preserveState: true,
                preserveScroll: true
            });
        } catch (error) {
            console.error('Erreur création utilisateur:', error);
        } finally {
            setLoading(false);
        }
    };

    const updateUser = async (userId: number, userData: RequestPayload) => {
        setLoading(true);
        try {
            await router.put(`/users/${userId}`, userData, {
                onSuccess: (page) => {
                    setUsers(page.props.users as User[]);
                },
                preserveState: true,
                preserveScroll: true
            });
        } catch (error) {
            console.error('Erreur mise à jour utilisateur:', error);
        } finally {
            setLoading(false);
        }
    };

    const deleteUser = async (userId: number) => {
        setLoading(true);
        try {
            await router.delete(`/users/${userId}`, {
                onSuccess: (page) => {
                    setUsers(page.props.users as User[]);
                },
                preserveState: true,
                preserveScroll: true
            });
        } catch (error) {
            console.error('Erreur suppression utilisateur:', error);
        } finally {
            setLoading(false);
        }
    };

    const currentUser = auth?.user || null;

    const roleChecks = useMemo(() => ({
        canManageUsers: currentUser?.role === ROLES.ADMIN,
        isAdmin: currentUser?.role === ROLES.ADMIN,
        isSystemAdmin: currentUser?.role === ROLES.SYSTEM_ADMIN,
        isSupport: currentUser?.role === ROLES.SUPPORT
    }), [currentUser?.role]);

    const contextValue = useMemo(() => ({
        users,
        currentUser,
        loading,
        createUser,
        updateUser,
        deleteUser,
        ...roleChecks,
        flash,
        errors
    }), [users, currentUser, loading, roleChecks, flash, errors]);

    return (
        <AuthContext.Provider value={contextValue}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = (): AuthContextType => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
