import type { LucideIcon } from 'lucide-react';
import {
    BookOpen,
    ClipboardCheck,
    FileQuestion,
    Gauge,
    Gavel,
    LayoutDashboard,
    MonitorDot,
    ShieldCheck,
    UserRound,
    UsersRound,
} from 'lucide-react';

import type { Role } from '@/service/user/type';

export interface NavigationItem {
    title: string;
    href: string;
    icon: LucideIcon;
    roles: Role[];
}

export const instructorNav: NavigationItem[] = [
    {
        title: 'Dashboard',
        href: '/instructor',
        icon: LayoutDashboard,
        roles: ['INSTRUCTOR'],
    },
    {
        title: 'Create Exam',
        href: '/instructor/exams/create',
        icon: FileQuestion,
        roles: ['INSTRUCTOR'],
    },
    {
        title: 'Review Submission',
        href: '/instructor/submissions/sub-123',
        icon: ClipboardCheck,
        roles: ['INSTRUCTOR'],
    },
    {
        title: 'Live Monitor',
        href: '/instructor/monitor/exam-123',
        icon: MonitorDot,
        roles: ['INSTRUCTOR'],
    },
    {
        title: 'Appeals',
        href: '/instructor/appeals',
        icon: Gavel,
        roles: ['INSTRUCTOR'],
    },
];

export const adminNav: NavigationItem[] = [
    {
        title: 'Admin',
        href: '/admin',
        icon: ShieldCheck,
        roles: ['SYSTEM_ADMIN'],
    },
    {
        title: 'Users',
        href: '/admin/users',
        icon: UsersRound,
        roles: ['SYSTEM_ADMIN'],
    },
];

export const staffNav: NavigationItem[] = [
    {
        title: 'Staff',
        href: '/staff',
        icon: UserRound,
        roles: ['STAFF'],
    },
];

export const studentNav: NavigationItem[] = [
    {
        title: 'Student',
        href: '/student',
        icon: BookOpen,
        roles: ['STUDENT'],
    },
];

export const roleNavigationMap: Record<Role, NavigationItem[]> = {
    SYSTEM_ADMIN: adminNav,
    INSTRUCTOR: instructorNav,
    STAFF: staffNav,
    STUDENT: studentNav,
};

export const getNavigationForRoles = (roles: Role[] = []) => {
    const itemsByHref = new Map<string, NavigationItem>();

    roles.forEach((role) => {
        roleNavigationMap[role]?.forEach((item) => {
            itemsByHref.set(item.href, item);
        });
    });

    return Array.from(itemsByHref.values());
};

export const getDefaultRouteByRoles = (roles: Role[] = []) => {
    if (roles.includes('SYSTEM_ADMIN')) {
        return '/admin';
    }

    if (roles.includes('INSTRUCTOR')) {
        return '/instructor';
    }

    if (roles.includes('STAFF')) {
        return '/staff';
    }

    if (roles.includes('STUDENT')) {
        return '/student';
    }

    return '/';
};

export const productNavItem: NavigationItem = {
    title: 'Judicator',
    href: '/',
    icon: Gauge,
    roles: ['SYSTEM_ADMIN', 'INSTRUCTOR', 'STAFF', 'STUDENT'],
};
