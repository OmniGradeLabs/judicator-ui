'use client';

import { createElement, useState } from 'react';
import type { DragEvent } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import {
    ArrowLeft,
    ArrowRight,
    CheckCircle2,
    Code2,
    FileArchive,
    FileText,
    Settings2,
    UploadCloud,
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    Form,
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { useCreateExam } from '@/service/exam/api';
import {
    ExamConfigFormValues,
    ExamConfigSchema,
    ExamRuleFormValues,
    ExamRuleSchema,
} from '@/service/exam/type';

const WIZARD_STEPS = [
    {
        value: 'general',
        label: 'General',
        icon: Settings2,
    },
    {
        value: 'content',
        label: 'Content',
        icon: FileText,
    },
    {
        value: 'rules',
        label: 'Rules',
        icon: Code2,
    },
] as const;

type WizardStep = (typeof WIZARD_STEPS)[number]['value'];

export default function CreateExamPage() {
    const [activeStep, setActiveStep] = useState<WizardStep>('general');
    const [markdown, setMarkdown] = useState('');
    const [scriptFile, setScriptFile] = useState<File | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const createExamMutation = useCreateExam();

    const configForm = useForm<ExamConfigFormValues>({
        resolver: zodResolver(ExamConfigSchema),
        mode: 'onChange',
        defaultValues: {
            title: '',
            timeLimitMinutes: 60,
            paceLimits: '',
        },
    });

    const ruleForm = useForm<ExamRuleFormValues>({
        resolver: zodResolver(ExamRuleSchema),
        defaultValues: {
            keywords: '',
            reflectionClasses: '',
        },
    });

    const selectScriptFile = (file?: File) => {
        if (!file) {
            return;
        }

        if (!file.name.endsWith('.zip')) {
            toast.error('Upload a Playwright .zip package');
            return;
        }

        setScriptFile(file);
    };

    const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
        event.preventDefault();
        setIsDragging(false);
        selectScriptFile(event.dataTransfer.files.item(0) ?? undefined);
    };

    const goToContent = async () => {
        const isValid = await configForm.trigger();

        if (isValid) {
            setActiveStep('content');
        }
    };

    const handleCreateExam = (values: ExamRuleFormValues) => {
        createExamMutation.mutate({
            ...configForm.getValues(),
            ...values,
            markdown,
            playwrightZip: scriptFile?.name ?? null,
        });
    };

    return (
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
            <div className="flex flex-col gap-1">
                <h1 className="text-2xl font-semibold tracking-tight">
                    Create Exam
                </h1>
                <p className="text-muted-foreground text-sm">
                    Build the exam shell, author the prompt, then attach grading
                    rules and Playwright checks.
                </p>
            </div>

            <Tabs
                value={activeStep}
                onValueChange={(value) => setActiveStep(value as WizardStep)}
                className="w-full"
            >
                <TabsList className="grid w-full grid-cols-3">
                    {WIZARD_STEPS.map((step) => (
                        <TabsTrigger
                            key={step.value}
                            value={step.value}
                            className="gap-2"
                            disabled={
                                step.value === 'rules' &&
                                !configForm.formState.isValid
                            }
                        >
                            {createElement(step.icon, {
                                className: 'size-4',
                            })}
                            {step.label}
                        </TabsTrigger>
                    ))}
                </TabsList>

                <TabsContent value="general">
                    <Card>
                        <CardHeader>
                            <CardTitle>General Settings</CardTitle>
                            <CardDescription>
                                Set the visible title, exam duration, and pacing
                                limit used by the grading workflow.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Form {...configForm}>
                                <form className="grid gap-5">
                                    <FormField
                                        control={configForm.control}
                                        name="title"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Title</FormLabel>
                                                <FormControl>
                                                    <Input
                                                        placeholder="Midterm Java Lab"
                                                        {...field}
                                                    />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    <div className="grid gap-5 md:grid-cols-2">
                                        <FormField
                                            control={configForm.control}
                                            name="timeLimitMinutes"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>
                                                        Time Limit
                                                    </FormLabel>
                                                    <FormControl>
                                                        <Input
                                                            type="number"
                                                            min={5}
                                                            step={5}
                                                            value={field.value}
                                                            onChange={(event) =>
                                                                field.onChange(
                                                                    event.target
                                                                        .valueAsNumber,
                                                                )
                                                            }
                                                            onBlur={
                                                                field.onBlur
                                                            }
                                                            name={field.name}
                                                            ref={field.ref}
                                                        />
                                                    </FormControl>
                                                    <FormDescription>
                                                        Minutes available after
                                                        the student starts.
                                                    </FormDescription>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />

                                        <FormField
                                            control={configForm.control}
                                            name="paceLimits"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>
                                                        Exam Pace Rate Limit
                                                    </FormLabel>
                                                    <FormControl>
                                                        <Input
                                                            placeholder="5 submissions / 10 minutes"
                                                            {...field}
                                                        />
                                                    </FormControl>
                                                    <FormDescription>
                                                        A human-readable limit
                                                        for MVP configuration.
                                                    </FormDescription>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    </div>

                                    <div className="flex justify-end">
                                        <Button
                                            type="button"
                                            onClick={goToContent}
                                        >
                                            Continue
                                            <ArrowRight className="size-4" />
                                        </Button>
                                    </div>
                                </form>
                            </Form>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="content">
                    <Card>
                        <CardHeader>
                            <CardTitle>Markdown Prompt</CardTitle>
                            <CardDescription>
                                Draft the instructions students will see during
                                the exam.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="grid gap-4">
                            <Textarea
                                value={markdown}
                                onChange={(event) =>
                                    setMarkdown(event.target.value)
                                }
                                placeholder="# Problem&#10;&#10;Implement the required service and explain the edge cases you handled."
                                className="min-h-80 font-mono"
                            />

                            <div className="flex justify-between">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setActiveStep('general')}
                                >
                                    <ArrowLeft className="size-4" />
                                    Back
                                </Button>
                                <Button
                                    type="button"
                                    onClick={() => setActiveStep('rules')}
                                >
                                    Continue
                                    <ArrowRight className="size-4" />
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="rules">
                    <Card>
                        <CardHeader>
                            <CardTitle>Rules And Verification</CardTitle>
                            <CardDescription>
                                Add lightweight rule hints and upload the
                                Playwright test bundle.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Form {...ruleForm}>
                                <form
                                    className="grid gap-5"
                                    onSubmit={ruleForm.handleSubmit(
                                        handleCreateExam,
                                    )}
                                >
                                    <div className="grid gap-5 md:grid-cols-2">
                                        <FormField
                                            control={ruleForm.control}
                                            name="keywords"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>
                                                        Required Keywords
                                                    </FormLabel>
                                                    <FormControl>
                                                        <Input
                                                            placeholder="for, map, reduce"
                                                            {...field}
                                                        />
                                                    </FormControl>
                                                    <FormDescription>
                                                        Optional comma-separated
                                                        static checks.
                                                    </FormDescription>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />

                                        <FormField
                                            control={ruleForm.control}
                                            name="reflectionClasses"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>
                                                        Reflection Targets
                                                    </FormLabel>
                                                    <FormControl>
                                                        <Input
                                                            placeholder="com.judicator.MainService"
                                                            {...field}
                                                        />
                                                    </FormControl>
                                                    <FormDescription>
                                                        Classes inspected by the
                                                        grader.
                                                    </FormDescription>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    </div>

                                    <div className="grid gap-2">
                                        <FormLabel htmlFor="playwright-zip">
                                            Playwright .zip Upload
                                        </FormLabel>
                                        <label
                                            htmlFor="playwright-zip"
                                            onDragOver={(event) => {
                                                event.preventDefault();
                                                setIsDragging(true);
                                            }}
                                            onDragLeave={() =>
                                                setIsDragging(false)
                                            }
                                            onDrop={handleDrop}
                                            className={cn(
                                                'flex min-h-48 cursor-pointer flex-col items-center justify-center gap-3 rounded-lg border border-dashed p-6 text-center transition-colors',
                                                isDragging
                                                    ? 'border-primary bg-accent'
                                                    : 'border-border bg-muted/30 hover:bg-muted/60',
                                            )}
                                        >
                                            {scriptFile ? (
                                                <FileArchive className="text-primary size-10" />
                                            ) : (
                                                <UploadCloud className="text-muted-foreground size-10" />
                                            )}
                                            <span className="text-sm font-medium">
                                                {scriptFile
                                                    ? scriptFile.name
                                                    : 'Drop the Playwright package here'}
                                            </span>
                                            <span className="text-muted-foreground text-xs">
                                                Only .zip bundles are accepted
                                                for this MVP flow.
                                            </span>
                                            <input
                                                id="playwright-zip"
                                                type="file"
                                                accept=".zip,application/zip,application/x-zip-compressed"
                                                className="sr-only"
                                                onChange={(event) =>
                                                    selectScriptFile(
                                                        event.target.files?.item(
                                                            0,
                                                        ) ?? undefined,
                                                    )
                                                }
                                            />
                                        </label>
                                    </div>

                                    <div className="flex justify-between pt-2">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={() =>
                                                setActiveStep('content')
                                            }
                                        >
                                            <ArrowLeft className="size-4" />
                                            Back
                                        </Button>
                                        <Button
                                            type="submit"
                                            disabled={
                                                createExamMutation.isPending
                                            }
                                        >
                                            {createExamMutation.isPending
                                                ? 'Creating'
                                                : 'Create Exam'}
                                            {!createExamMutation.isPending && (
                                                <CheckCircle2 className="size-4" />
                                            )}
                                        </Button>
                                    </div>
                                </form>
                            </Form>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}
