'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import type { ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';

import { AppHeader } from '@/components/layout/header';
import { AppSidebar } from '@/components/layout/sidebar';
import { cn } from '@/lib/utils';
import { getMyProfileApi } from '@/service/user/api';
import { useAuthStore } from '@/stores/use-auth-store';
import { useUIStore } from '@/stores/use-ui-store';

interface ProtectedLayoutProps {
    children: ReactNode;
}

export default function ProtectedLayout({ children }: ProtectedLayoutProps) {
    const router = useRouter();
    const pathname = usePathname();
    const user = useAuthStore((state) => state.user);
    const setAuth = useAuthStore((state) => state.setAuth);
    const clearAuth = useAuthStore((state) => state.clearAuth);
    const setCheckingAuth = useAuthStore((state) => state.setCheckingAuth);
    const isSidebarExpanded = useUIStore((state) => state.isSidebarExpanded);

    const profileQuery = useQuery({
        queryKey: ['auth', 'me'],
        queryFn: getMyProfileApi,
        retry: false,
        staleTime: 60 * 1000,
    });

    useEffect(() => {
        setCheckingAuth(profileQuery.isPending);
    }, [profileQuery.isPending, setCheckingAuth]);

    useEffect(() => {
        if (profileQuery.isSuccess) {
            setAuth(profileQuery.data);
        }
    }, [profileQuery.data, profileQuery.isSuccess, setAuth]);

    useEffect(() => {
        if (profileQuery.isError) {
            clearAuth();
            router.replace(`/auth/login?next=${encodeURIComponent(pathname)}`);
        }
    }, [clearAuth, pathname, profileQuery.isError, router]);

    if (!user && profileQuery.isPending) {
        return (
            <div className="bg-background flex min-h-svh items-center justify-center">
                <div className="text-muted-foreground text-sm">
                    Checking session...
                </div>
            </div>
        );
    }

    if (profileQuery.isError) {
        return null;
    }

    return (
        <div className="bg-background min-h-svh">
            <AppSidebar />
            <div
                className={cn(
                    'min-h-svh transition-[padding-left] duration-200',
                    isSidebarExpanded ? 'pl-64' : 'pl-16',
                )}
            >
                <AppHeader />
                <main className="p-4 md:p-6">{children}</main>
            </div>
        </div>
    );
}
