'use client';

import { useEffect } from 'react';
import { useParams } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { ClipboardCheck, Terminal, UserRound } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
    ResizableHandle,
    ResizablePanel,
    ResizablePanelGroup,
} from '@/components/ui/resizable';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { useGetSubmission, useVerifySubmission } from '@/service/exam/api';

const verificationSchema = z.object({
    final_score: z.number().min(0).max(10),
    teacher_comment: z.string().max(1000).optional(),
});

type VerificationFormValues = z.infer<typeof verificationSchema>;

export default function SubmissionReviewPage() {
    const params = useParams();
    const submissionId = Array.isArray(params.id)
        ? params.id[0]
        : (params.id ?? '');
    const { data: submission, isLoading } = useGetSubmission(submissionId);
    const verifyMutation = useVerifySubmission();

    const form = useForm<VerificationFormValues>({
        resolver: zodResolver(verificationSchema),
        defaultValues: {
            final_score: 0,
            teacher_comment: '',
        },
    });

    useEffect(() => {
        if (submission) {
            form.reset({
                final_score: submission.finalScore ?? submission.autoScore ?? 0,
                teacher_comment: submission.teacherComment ?? '',
            });
        }
    }, [form, submission]);

    const onSubmit = (values: VerificationFormValues) => {
        verifyMutation.mutate({
            id: submissionId,
            finalScore: values.final_score,
            teacherComment: values.teacher_comment,
        });
    };

    if (isLoading || !submission) {
        return (
            <div className="text-muted-foreground flex min-h-80 items-center justify-center text-sm">
                Loading submission...
            </div>
        );
    }

    return (
        <div className="flex h-[calc(100svh-8rem)] min-h-[38rem] flex-col gap-4">
            <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
                <div className="min-w-0">
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Review Submission
                    </h1>
                    <div className="text-muted-foreground mt-1 flex flex-wrap items-center gap-2 text-sm">
                        <UserRound className="size-4" />
                        <span>{submission.studentName}</span>
                        <Badge
                            variant={
                                submission.status === 'VERIFIED'
                                    ? 'secondary'
                                    : 'outline'
                            }
                        >
                            {submission.status.replaceAll('_', ' ')}
                        </Badge>
                    </div>
                </div>

                <div className="rounded-lg border px-4 py-3">
                    <p className="text-muted-foreground text-xs font-medium">
                        Auto Score
                    </p>
                    <p className="font-mono text-2xl font-semibold">
                        {submission.autoScore.toFixed(1)}
                    </p>
                </div>
            </div>

            <ResizablePanelGroup
                orientation="horizontal"
                className="min-h-0 flex-1 overflow-hidden rounded-lg border"
            >
                <ResizablePanel defaultSize={52} minSize={32}>
                    <div className="bg-muted flex h-full min-h-0 flex-col">
                        <div className="bg-background flex h-12 items-center justify-between border-b px-4">
                            <div className="flex items-center gap-2 text-sm font-medium">
                                <Terminal className="size-4" />
                                Source Code
                            </div>
                            <Badge variant="outline" className="font-mono">
                                Main.java
                            </Badge>
                        </div>
                        <ScrollArea className="min-h-0 flex-1">
                            <pre className="min-h-full p-4 font-mono text-sm leading-relaxed whitespace-pre-wrap">
                                <code>{submission.sourceCode}</code>
                            </pre>
                        </ScrollArea>
                    </div>
                </ResizablePanel>
                <ResizableHandle withHandle />
                <ResizablePanel defaultSize={48} minSize={32}>
                    <Tabs defaultValue="logs" className="flex h-full gap-0">
                        <TabsList className="bg-background h-12 w-full justify-start rounded-none border-b p-2">
                            <TabsTrigger value="logs">AI Logs</TabsTrigger>
                            <TabsTrigger value="verify">
                                Verification Form
                            </TabsTrigger>
                        </TabsList>

                        <TabsContent
                            value="logs"
                            className="min-h-0 flex-1 overflow-hidden p-0"
                        >
                            <ScrollArea className="h-full">
                                <div className="grid gap-3 p-4">
                                    <div className="bg-muted rounded-lg border p-4">
                                        <p className="mb-2 text-xs font-medium">
                                            stdout
                                        </p>
                                        <pre className="font-mono text-xs leading-relaxed whitespace-pre-wrap">
                                            {submission.aiLogs}
                                        </pre>
                                    </div>
                                    <div className="bg-muted rounded-lg border p-4">
                                        <p className="mb-2 text-xs font-medium">
                                            stderr
                                        </p>
                                        <pre className="font-mono text-xs leading-relaxed whitespace-pre-wrap">
                                            {`[WARN] Timeout observed in test case 3.
                                                [INFO] Manual verification recommended before finalizing the score.`}
                                        </pre>
                                    </div>
                                </div>
                            </ScrollArea>
                        </TabsContent>

                        <TabsContent
                            value="verify"
                            className="min-h-0 flex-1 overflow-auto p-4"
                        >
                            <Form {...form}>
                                <form
                                    className="grid gap-5"
                                    onSubmit={form.handleSubmit(onSubmit)}
                                >
                                    <div className="flex items-center gap-2">
                                        <ClipboardCheck className="size-4" />
                                        <h2 className="text-base font-semibold">
                                            Final Verification
                                        </h2>
                                    </div>

                                    <FormField
                                        control={form.control}
                                        name="final_score"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>
                                                    final_score
                                                </FormLabel>
                                                <FormControl>
                                                    <Input
                                                        type="number"
                                                        step="0.1"
                                                        min={0}
                                                        max={10}
                                                        value={field.value}
                                                        onChange={(event) =>
                                                            field.onChange(
                                                                event.target
                                                                    .valueAsNumber,
                                                            )
                                                        }
                                                        onBlur={field.onBlur}
                                                        name={field.name}
                                                        ref={field.ref}
                                                    />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    <FormField
                                        control={form.control}
                                        name="teacher_comment"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>
                                                    teacher_comment
                                                </FormLabel>
                                                <FormControl>
                                                    <Textarea
                                                        placeholder="Add concise reasoning for the final score."
                                                        className="min-h-40"
                                                        {...field}
                                                    />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    <Button
                                        type="submit"
                                        disabled={verifyMutation.isPending}
                                    >
                                        {verifyMutation.isPending
                                            ? 'Saving'
                                            : 'Verify & Save'}
                                    </Button>
                                </form>
                            </Form>
                        </TabsContent>
                    </Tabs>
                </ResizablePanel>
            </ResizablePanelGroup>
        </div>
    );
}
