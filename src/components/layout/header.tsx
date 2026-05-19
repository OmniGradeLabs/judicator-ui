'use client';

import { Fragment } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';

import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/layout/theme-toggle';
import { useUIStore } from '@/stores/use-ui-store';

const SEGMENT_LABELS: Record<string, string> = {
    admin: 'Admin',
    appeals: 'Appeals',
    create: 'Create',
    exams: 'Exams',
    instructor: 'Instructor',
    monitor: 'Monitor',
    staff: 'Staff',
    student: 'Student',
    submissions: 'Submissions',
};

const getSegmentLabel = (segment: string) => {
    const label = SEGMENT_LABELS[segment];

    if (label) {
        return label;
    }

    return decodeURIComponent(segment)
        .replaceAll('-', ' ')
        .replaceAll('_', ' ');
};

export function AppHeader() {
    const pathname = usePathname();
    const isSidebarExpanded = useUIStore((state) => state.isSidebarExpanded);
    const toggleSidebar = useUIStore((state) => state.toggleSidebar);
    const segments = pathname.split('/').filter(Boolean);

    return (
        <header className="bg-background/95 sticky top-0 z-30 border-b backdrop-blur">
            <div className="flex h-14 items-center justify-between gap-4 px-4 md:px-6">
                <div className="flex min-w-0 items-center gap-2">
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={
                            isSidebarExpanded
                                ? 'Collapse sidebar'
                                : 'Expand sidebar'
                        }
                        onClick={toggleSidebar}
                    >
                        {isSidebarExpanded ? (
                            <PanelLeftClose className="size-4" />
                        ) : (
                            <PanelLeftOpen className="size-4" />
                        )}
                    </Button>

                    <Breadcrumb>
                        <BreadcrumbList>
                            {segments.map((segment, index) => {
                                const href = `/${segments
                                    .slice(0, index + 1)
                                    .join('/')}`;
                                const isLast = index === segments.length - 1;
                                const label = getSegmentLabel(segment);

                                return (
                                    <Fragment key={href}>
                                        <BreadcrumbItem>
                                            {isLast ? (
                                                <BreadcrumbPage className="capitalize">
                                                    {label}
                                                </BreadcrumbPage>
                                            ) : (
                                                <BreadcrumbLink asChild>
                                                    <Link
                                                        href={href}
                                                        className="capitalize"
                                                    >
                                                        {label}
                                                    </Link>
                                                </BreadcrumbLink>
                                            )}
                                        </BreadcrumbItem>

                                        {!isLast && <BreadcrumbSeparator />}
                                    </Fragment>
                                );
                            })}
                        </BreadcrumbList>
                    </Breadcrumb>
                </div>

                <ThemeToggle />
            </div>
        </header>
    );
}
