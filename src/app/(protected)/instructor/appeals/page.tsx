'use client';

import { useState } from 'react';
import { Eye, Gavel, Play } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { useGetAppeals, useReviewAppeal } from '@/service/exam/api';
import type { Appeal } from '@/service/exam/type';

const dateFormatter = new Intl.DateTimeFormat('en', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
});

export default function AppealsDashboardPage() {
    const { data: appeals = [], isLoading } = useGetAppeals();
    const reviewMutation = useReviewAppeal();
    const [selectedAppeal, setSelectedAppeal] = useState<Appeal | null>(null);

    const handleRerun = () => {
        if (!selectedAppeal) {
            return;
        }

        reviewMutation.mutate(selectedAppeal.id, {
            onSuccess: () => setSelectedAppeal(null),
        });
    };

    return (
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
            <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                    <Gavel className="size-5" />
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Appeals Dashboard
                    </h1>
                </div>
                <p className="text-muted-foreground text-sm">
                    Review student appeals and re-run the grading pipeline when
                    the evidence supports it.
                </p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Recent Appeals</CardTitle>
                    <CardDescription>
                        Student requests awaiting instructor review.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Student</TableHead>
                                <TableHead>Exam</TableHead>
                                <TableHead>Date</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">
                                    Action
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading ? (
                                <TableRow>
                                    <TableCell
                                        colSpan={5}
                                        className="text-muted-foreground h-24 text-center"
                                    >
                                        Loading appeals...
                                    </TableCell>
                                </TableRow>
                            ) : null}

                            {!isLoading &&
                                appeals.map((appeal) => (
                                    <TableRow key={appeal.id}>
                                        <TableCell className="font-medium">
                                            {appeal.studentName}
                                        </TableCell>
                                        <TableCell>
                                            {appeal.examTitle}
                                        </TableCell>
                                        <TableCell>
                                            {dateFormatter.format(
                                                new Date(appeal.createdAt),
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            <Badge
                                                variant={
                                                    appeal.status === 'RESOLVED'
                                                        ? 'secondary'
                                                        : 'outline'
                                                }
                                            >
                                                {appeal.status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={() =>
                                                    setSelectedAppeal(appeal)
                                                }
                                            >
                                                <Eye className="size-4" />
                                                Review
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}

                            {!isLoading && appeals.length === 0 ? (
                                <TableRow>
                                    <TableCell
                                        colSpan={5}
                                        className="text-muted-foreground h-24 text-center"
                                    >
                                        No appeals found.
                                    </TableCell>
                                </TableRow>
                            ) : null}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <Dialog
                open={!!selectedAppeal}
                onOpenChange={(open) => {
                    if (!open) {
                        setSelectedAppeal(null);
                    }
                }}
            >
                <DialogContent className="sm:max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>
                            Appeal from {selectedAppeal?.studentName}
                        </DialogTitle>
                        <DialogDescription>
                            Submission {selectedAppeal?.submissionId} for{' '}
                            {selectedAppeal?.examTitle}
                        </DialogDescription>
                    </DialogHeader>

                    <div className="grid gap-4 md:grid-cols-2">
                        <div className="bg-muted/30 rounded-lg border p-4">
                            <h3 className="text-sm font-medium">
                                Student Appeal
                            </h3>
                            <ScrollArea className="mt-3 h-40">
                                <p className="text-muted-foreground text-sm">
                                    {selectedAppeal?.complaint}
                                </p>
                            </ScrollArea>
                        </div>

                        <div className="bg-muted/30 rounded-lg border p-4">
                            <h3 className="text-sm font-medium">
                                Submission Snapshot
                            </h3>
                            <ScrollArea className="mt-3 h-40">
                                <pre className="bg-muted rounded-md p-3 font-mono text-xs whitespace-pre-wrap">
                                    {`// Submission ${selectedAppeal?.submissionId ?? ''}
                                    public void check() {
                                        System.out.println("verification requested");
                                    }`}
                                </pre>
                            </ScrollArea>
                        </div>
                    </div>

                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setSelectedAppeal(null)}
                        >
                            Close
                        </Button>
                        <Button
                            type="button"
                            onClick={handleRerun}
                            disabled={reviewMutation.isPending}
                        >
                            {reviewMutation.isPending ? (
                                'Submitting'
                            ) : (
                                <>
                                    <Play className="size-4" />
                                    Re-run AI Grader
                                </>
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
