'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import {
    Activity,
    AlertTriangle,
    Search,
    ShieldAlert,
    Users,
} from 'lucide-react';
import { toast } from 'sonner';

import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import type { AntiCheatingEvent, Student } from '@/service/exam/type';

const MOCK_STUDENTS: Student[] = [
    { id: '1', username: 'john_doe', fullName: 'John Doe', isOnline: true },
    { id: '2', username: 'jane_smith', fullName: 'Jane Smith', isOnline: true },
    { id: '3', username: 'minh_tran', fullName: 'Minh Tran', isOnline: false },
    {
        id: '4',
        username: 'alice_nguyen',
        fullName: 'Alice Nguyen',
        isOnline: true,
    },
];

const INITIAL_EVENTS: AntiCheatingEvent[] = [
    {
        id: 'event-1',
        examId: 'exam-123',
        studentName: 'John Doe',
        eventType: 'TAB_SWITCH',
        details: 'Student left the exam tab for 15 seconds.',
        timestamp: new Date(Date.now() - 60_000).toLocaleTimeString(),
        riskLevel: 'LOW',
    },
    {
        id: 'event-2',
        examId: 'exam-123',
        studentName: 'Jane Smith',
        eventType: 'COPY_PASTE',
        details: 'Large paste event detected in the code editor.',
        timestamp: new Date(Date.now() - 180_000).toLocaleTimeString(),
        riskLevel: 'MEDIUM',
    },
];

const formatEventType = (eventType: AntiCheatingEvent['eventType']) =>
    eventType.replaceAll('_', ' ');

export default function AntiCheatingMonitorPage() {
    const params = useParams();
    const examId = Array.isArray(params.examId)
        ? params.examId[0]
        : (params.examId ?? '');
    const [events, setEvents] = useState<AntiCheatingEvent[]>(INITIAL_EVENTS);
    const [search, setSearch] = useState('');

    useEffect(() => {
        const timer = window.setTimeout(() => {
            const highRiskEvent: AntiCheatingEvent = {
                id: 'event-live-high-risk',
                examId,
                studentName: 'Alice Nguyen',
                eventType: 'SUDDEN_PERFECT_CODE',
                details:
                    'Complex solution appeared in the editor within two seconds.',
                timestamp: new Date().toLocaleTimeString(),
                riskLevel: 'HIGH',
            };

            setEvents((currentEvents) => {
                if (
                    currentEvents.some((event) => event.id === highRiskEvent.id)
                ) {
                    return currentEvents;
                }

                return [highRiskEvent, ...currentEvents];
            });

            toast.error('High-risk activity detected', {
                description: `${highRiskEvent.studentName}: ${formatEventType(
                    highRiskEvent.eventType,
                )}`,
            });
        }, 3500);

        return () => window.clearTimeout(timer);
    }, [examId]);

    const filteredStudents = MOCK_STUDENTS.filter((student) =>
        student.fullName.toLowerCase().includes(search.toLowerCase()),
    );
    const onlineCount = MOCK_STUDENTS.filter(
        (student) => student.isOnline,
    ).length;
    const highRiskCount = events.filter(
        (event) => event.riskLevel === 'HIGH',
    ).length;

    return (
        <div className="flex h-[calc(100svh-8rem)] min-h-[38rem] flex-col gap-5">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
                <div>
                    <div className="flex items-center gap-2">
                        <ShieldAlert className="text-destructive size-5" />
                        <h1 className="text-2xl font-semibold tracking-tight">
                            Anti-Cheating Live Monitor
                        </h1>
                    </div>
                    <p className="text-muted-foreground mt-1 text-sm">
                        Exam {examId} activity, roster presence, and high-risk
                        event stream.
                    </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-lg border px-4 py-3">
                        <p className="text-muted-foreground text-xs font-medium">
                            Online Students
                        </p>
                        <p className="text-2xl font-semibold">{onlineCount}</p>
                    </div>
                    <div className="border-destructive rounded-lg border px-4 py-3">
                        <p className="text-destructive text-xs font-medium">
                            High Risk Events
                        </p>
                        <p className="text-2xl font-semibold">
                            {highRiskCount}
                        </p>
                    </div>
                </div>
            </div>

            <div className="grid min-h-0 flex-1 gap-5 lg:grid-cols-[20rem_1fr]">
                <Card className="min-h-0">
                    <CardHeader className="gap-3">
                        <CardTitle className="flex items-center gap-2 text-base">
                            <Users className="size-4" />
                            Online Students
                        </CardTitle>
                        <div className="relative">
                            <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
                            <Input
                                value={search}
                                onChange={(event) =>
                                    setSearch(event.target.value)
                                }
                                placeholder="Search roster"
                                className="pl-9"
                            />
                        </div>
                    </CardHeader>
                    <CardContent className="min-h-0 p-0">
                        <ScrollArea className="h-full max-h-[calc(100svh-20rem)] px-4 pb-4">
                            <div className="grid gap-2">
                                {filteredStudents.map((student) => (
                                    <div
                                        key={student.id}
                                        className="hover:bg-accent hover:text-accent-foreground flex items-center gap-3 rounded-lg px-2 py-2 transition-colors"
                                    >
                                        <div className="relative">
                                            <Avatar>
                                                <AvatarFallback>
                                                    {student.fullName.charAt(0)}
                                                </AvatarFallback>
                                            </Avatar>
                                            <span
                                                className={cn(
                                                    'border-background absolute right-0 bottom-0 size-3 rounded-full border-2',
                                                    student.isOnline
                                                        ? 'bg-success'
                                                        : 'bg-muted-foreground',
                                                )}
                                                aria-label={
                                                    student.isOnline
                                                        ? 'Online'
                                                        : 'Offline'
                                                }
                                            />
                                        </div>
                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-medium">
                                                {student.fullName}
                                            </p>
                                            <p className="text-muted-foreground truncate text-xs">
                                                @{student.username}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </ScrollArea>
                    </CardContent>
                </Card>

                <Card className="min-h-0">
                    <CardHeader className="border-b">
                        <CardTitle className="flex items-center gap-2 text-base">
                            <Activity className="size-4" />
                            Activity Events
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="min-h-0 p-0">
                        <ScrollArea className="h-full max-h-[calc(100svh-16rem)] p-4">
                            <div className="grid gap-3">
                                {events.map((event) => {
                                    const isHighRisk =
                                        event.riskLevel === 'HIGH';

                                    return (
                                        <div
                                            key={event.id}
                                            className={cn(
                                                'rounded-lg border p-4',
                                                isHighRisk
                                                    ? 'border-destructive bg-destructive/5'
                                                    : 'border-border bg-card',
                                            )}
                                        >
                                            <div className="flex items-start gap-3">
                                                {isHighRisk ? (
                                                    <AlertTriangle className="text-destructive mt-0.5 size-4 shrink-0" />
                                                ) : (
                                                    <Activity className="text-muted-foreground mt-0.5 size-4 shrink-0" />
                                                )}
                                                <div className="min-w-0 flex-1">
                                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                                        <div>
                                                            <p className="text-sm font-medium">
                                                                {
                                                                    event.studentName
                                                                }
                                                            </p>
                                                            <p className="text-muted-foreground text-xs">
                                                                {formatEventType(
                                                                    event.eventType,
                                                                )}
                                                            </p>
                                                        </div>
                                                        <Badge
                                                            variant={
                                                                isHighRisk
                                                                    ? 'destructive'
                                                                    : 'outline'
                                                            }
                                                        >
                                                            {event.riskLevel}
                                                        </Badge>
                                                    </div>
                                                    <p className="mt-2 text-sm">
                                                        {event.details}
                                                    </p>
                                                    <p className="text-muted-foreground mt-3 text-xs">
                                                        {event.timestamp}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </ScrollArea>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
