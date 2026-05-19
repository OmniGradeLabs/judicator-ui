'use client';

import { createElement } from 'react';
import type { ComponentType } from 'react';
import { BookOpen, GraduationCap, ShieldCheck, UserRound } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Role } from '@/service/user/type';
import { useAuthStore } from '@/stores/use-auth-store';

interface RoleWelcomeCardProps {
    role: Role;
    title: string;
    description: string;
}

type IconComponent = ComponentType<{
    className?: string;
}>;

const ROLE_ICONS: Record<Role, IconComponent> = {
    SYSTEM_ADMIN: ShieldCheck,
    INSTRUCTOR: GraduationCap,
    STAFF: UserRound,
    STUDENT: BookOpen,
};

export function RoleWelcomeCard({
    role,
    title,
    description,
}: RoleWelcomeCardProps) {
    const user = useAuthStore((state) => state.user);
    const Icon = ROLE_ICONS[role];

    return (
        <div className="mx-auto grid w-full max-w-4xl gap-6">
            <div className="flex flex-col gap-1">
                <h1 className="text-2xl font-semibold tracking-tight">
                    {title}
                </h1>
                <p className="text-muted-foreground max-w-2xl text-sm">
                    {description}
                </p>
            </div>

            <Card>
                <CardHeader className="items-center text-center">
                    <div className="bg-primary/10 text-primary mb-3 flex size-14 items-center justify-center rounded-full">
                        {createElement(Icon, {
                            className: 'size-7',
                        })}
                    </div>

                    <CardTitle className="text-xl font-semibold">
                        {user?.fullName || user?.username || 'Judicator User'}
                    </CardTitle>

                    <Badge>{role}</Badge>
                </CardHeader>

                <CardContent>
                    <div className="grid gap-3 text-sm md:grid-cols-3">
                        <div className="rounded-lg border p-4">
                            <p className="text-muted-foreground">Username</p>
                            <p className="mt-1 font-medium">
                                {user?.username || '-'}
                            </p>
                        </div>

                        <div className="rounded-lg border p-4">
                            <p className="text-muted-foreground">Phone</p>
                            <p className="mt-1 font-medium">
                                {user?.phone || '-'}
                            </p>
                        </div>

                        <div className="rounded-lg border p-4">
                            <p className="text-muted-foreground">Permissions</p>
                            <p className="mt-1 font-medium">
                                {user?.permissions.length ?? 0}
                            </p>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
