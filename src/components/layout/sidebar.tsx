'use client';

import { createElement, useMemo } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useMutation } from '@tanstack/react-query';
import { Gauge, LogOut, MoreHorizontal } from 'lucide-react';
import { toast } from 'sonner';

import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { getNavigationForRoles } from '@/config/Maps';
import { cn } from '@/lib/utils';
import { logoutApi } from '@/service/user/api';
import { useAuthStore } from '@/stores/use-auth-store';
import { useUIStore } from '@/stores/use-ui-store';

const getInitials = (name?: string | null) => {
    if (!name) {
        return 'JU';
    }

    return name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part.charAt(0).toUpperCase())
        .join('');
};

export function AppSidebar() {
    const pathname = usePathname();
    const router = useRouter();
    const user = useAuthStore((state) => state.user);
    const clearAuth = useAuthStore((state) => state.clearAuth);
    const isSidebarExpanded = useUIStore((state) => state.isSidebarExpanded);
    const navItems = useMemo(
        () => getNavigationForRoles(user?.roles ?? []),
        [user?.roles],
    );
    const displayName = user?.fullName || user?.username || 'Judicator User';

    const logoutMutation = useMutation({
        mutationFn: logoutApi,
        onSettled: () => {
            clearAuth();
            toast.success('Logged out');
            router.replace('/auth/login');
        },
    });

    return (
        <aside
            className={cn(
                'bg-sidebar text-sidebar-foreground border-sidebar-border fixed inset-y-0 left-0 z-40 flex flex-col border-r transition-[width] duration-200',
                isSidebarExpanded ? 'w-64' : 'w-16',
            )}
        >
            <div className="flex h-14 items-center gap-3 border-b px-3">
                <Link
                    href="/"
                    className={cn(
                        'hover:bg-accent hover:text-accent-foreground flex min-w-0 items-center gap-3 rounded-md px-2 py-1.5 transition-colors',
                        !isSidebarExpanded && 'justify-center',
                    )}
                    title="Judicator"
                >
                    <span className="bg-primary text-primary-foreground flex size-8 shrink-0 items-center justify-center rounded-md">
                        <Gauge className="size-4" />
                    </span>
                    <span
                        className={cn(
                            'truncate text-sm font-semibold',
                            !isSidebarExpanded && 'sr-only',
                        )}
                    >
                        Judicator
                    </span>
                </Link>
            </div>

            <nav className="flex-1 space-y-1 overflow-y-auto px-2 py-3">
                {navItems.map((item) => {
                    const isActive =
                        pathname === item.href ||
                        pathname.startsWith(`${item.href}/`);

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            title={!isSidebarExpanded ? item.title : undefined}
                            aria-current={isActive ? 'page' : undefined}
                            className={cn(
                                'flex h-9 items-center gap-3 rounded-md px-3 text-sm font-medium transition-colors',
                                isActive
                                    ? 'bg-accent text-accent-foreground'
                                    : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
                                !isSidebarExpanded && 'justify-center px-0',
                            )}
                        >
                            {createElement(item.icon, {
                                className: 'size-4 shrink-0',
                            })}
                            <span
                                className={cn(
                                    'truncate',
                                    !isSidebarExpanded && 'sr-only',
                                )}
                            >
                                {item.title}
                            </span>
                        </Link>
                    );
                })}
            </nav>

            <div className="border-t p-2">
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button
                            type="button"
                            variant="ghost"
                            className={cn(
                                'h-auto w-full justify-start gap-3 px-2 py-2',
                                !isSidebarExpanded && 'justify-center',
                            )}
                        >
                            <Avatar size="sm">
                                <AvatarFallback>
                                    {getInitials(displayName)}
                                </AvatarFallback>
                            </Avatar>
                            <span
                                className={cn(
                                    'min-w-0 flex-1 text-left',
                                    !isSidebarExpanded && 'sr-only',
                                )}
                            >
                                <span className="block truncate text-sm font-medium">
                                    {displayName}
                                </span>
                                <span className="text-muted-foreground block truncate text-xs">
                                    {user?.roles.join(', ') || 'No role'}
                                </span>
                            </span>
                            <MoreHorizontal
                                className={cn(
                                    'size-4 shrink-0',
                                    !isSidebarExpanded && 'sr-only',
                                )}
                            />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                        align="end"
                        side="right"
                        className="w-56"
                    >
                        <DropdownMenuLabel>
                            <span className="block truncate">
                                {displayName}
                            </span>
                            <span className="text-muted-foreground block truncate text-xs font-normal">
                                {user?.username || 'Signed in'}
                            </span>
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                            variant="destructive"
                            disabled={logoutMutation.isPending}
                            onSelect={() => logoutMutation.mutate()}
                        >
                            <LogOut className="size-4" />
                            {logoutMutation.isPending
                                ? 'Logging out'
                                : 'Logout'}
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </aside>
    );
}
