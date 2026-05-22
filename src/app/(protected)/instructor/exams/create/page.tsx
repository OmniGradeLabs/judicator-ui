'use client';

import { createElement, useState } from 'react';
import type { DragEvent } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import axios from 'axios';
import JSZip from 'jszip';
import yaml from 'js-yaml';
import {
    ArrowLeft,
    ArrowRight,
    CheckCircle2,
    Code2,
    FileArchive,
    FileText,
    Loader2,
    Settings2,
    UploadCloud,
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useWatch } from 'react-hook-form';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { CodeEditor } from '@/components/ui/code-editor';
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
import { createExamApi } from '@/service/exam/api';
import {
    CreateExamFormInputValues,
    CreateExamFormValues,
    CreateExamSchema,
    JUDICATOR_YAML_TEMPLATE,
    PLAYWRIGHT_SCRIPT_TEMPLATE,
} from '@/service/exam/type';
import { getUploadUrl } from '@/service/storage/api';

const WIZARD_STEPS = [
    {
        value: 'general',
        label: 'General',
        icon: Settings2,
    },
    {
        value: 'content',
        label: 'Configurations',
        icon: FileText,
    },
    {
        value: 'rules',
        label: 'Submissions',
        icon: Code2,
    },
] as const;

type WizardStep = (typeof WIZARD_STEPS)[number]['value'];

type ZipMergeStatus = 'idle' | 'loading' | 'generating';

export default function CreateExamPage() {
    const [activeStep, setActiveStep] = useState<WizardStep>('general');
    const [isDragging, setIsDragging] = useState(false);
    const [zipMergeStatus, setZipMergeStatus] =
        useState<ZipMergeStatus>('idle');

    const form = useForm<
        CreateExamFormInputValues,
        unknown,
        CreateExamFormValues
    >({
        resolver: zodResolver(CreateExamSchema),
        mode: 'onChange',
        defaultValues: {
            bulkZipFile: null,
            keywords: '',
            markdown: '',
            paceLimits: '',
            playwrightScript: PLAYWRIGHT_SCRIPT_TEMPLATE,
            reflectionClasses: '',
            title: '',
            timeLimitMinutes: 60,
            yamlConfig: JUDICATOR_YAML_TEMPLATE,
        },
    });

    const bulkZipFile = useWatch({
        control: form.control,
        name: 'bulkZipFile',
    });

    const createExamMutation = useMutation({
        mutationFn: async (formValues: CreateExamFormValues) => {
            const zipFile = formValues.bulkZipFile;

            if (!zipFile) {
                throw new Error(
                    'Upload a student submissions bulk .zip package',
                );
            }

            setZipMergeStatus('loading');
            const zip = await JSZip.loadAsync(formValues.bulkZipFile);
            zip.file('judicator.yaml', formValues.yamlConfig);
            zip.file('grading.spec.ts', formValues.playwrightScript);

            setZipMergeStatus('generating');
            const finalZipBlob = await zip.generateAsync({ type: 'blob' });
            setZipMergeStatus('idle');

            const temporaryExamId = crypto.randomUUID();
            const uploadUrl = await getUploadUrl(
                temporaryExamId,
                zipFile.name,
                'application/zip',
            );

            await axios.put(uploadUrl.url, finalZipBlob, {
                headers: {
                    'Content-Type': 'application/zip',
                },
                withCredentials: false,
            });

            const rulePayloadJsonString = JSON.stringify(
                yaml.load(formValues.yamlConfig),
            );

            return createExamApi({
                markdown: formValues.markdown,
                paceLimits: formValues.paceLimits || undefined,
                playwrightZipUrl: uploadUrl.objectKey,
                rulePayload: rulePayloadJsonString,
                status: 'DRAFT',
                timeLimitMinutes: formValues.timeLimitMinutes,
                title: formValues.title,
            });
        },
        onSuccess: () => {
            toast.success('Exam created successfully!');
        },
        onError: (error: Error) => {
            setZipMergeStatus('idle');
            toast.error(error.message || 'Failed to create exam');
        },
    });

    const selectScriptFile = (file?: File) => {
        if (!file) {
            return;
        }

        if (!file.name.toLowerCase().endsWith('.zip')) {
            toast.error('Upload a student submissions bulk .zip package');
            return;
        }

        form.setValue('bulkZipFile', file, {
            shouldDirty: true,
            shouldTouch: true,
            shouldValidate: true,
        });
    };

    const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
        event.preventDefault();
        setIsDragging(false);
        selectScriptFile(event.dataTransfer.files.item(0) ?? undefined);
    };

    const goToContent = async () => {
        const isValid = await form.trigger([
            'title',
            'timeLimitMinutes',
            'paceLimits',
        ]);

        if (isValid) {
            setActiveStep('content');
        }
    };

    const goToRules = async () => {
        const isValid = await form.trigger([
            'markdown',
            'yamlConfig',
            'playwrightScript',
        ]);

        if (isValid) {
            setActiveStep('rules');
        }
    };

    const handleCreateExam = (values: CreateExamFormValues) => {
        createExamMutation.mutate(values);
    };

    return (
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
            <div className="flex flex-col gap-1">
                <h1 className="text-2xl font-semibold tracking-tight">
                    Create Exam
                </h1>
                <p className="text-muted-foreground text-sm">
                    Build the exam shell, author grading configs, then merge
                    them into the student submissions ZIP before upload.
                </p>
            </div>

            <Form {...form}>
                <form onSubmit={form.handleSubmit(handleCreateExam)}>
                    <Tabs
                        value={activeStep}
                        onValueChange={(value) =>
                            setActiveStep(value as WizardStep)
                        }
                        className="w-full"
                    >
                        <TabsList className="grid w-full grid-cols-3">
                            {WIZARD_STEPS.map((step) => (
                                <TabsTrigger
                                    key={step.value}
                                    value={step.value}
                                    className="gap-2"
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
                                        Set the visible title, exam duration,
                                        and pacing limit used by the grading
                                        workflow.
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="grid gap-5">
                                    <FormField
                                        control={form.control}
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
                                            control={form.control}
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
                                            control={form.control}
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
                                </CardContent>
                            </Card>
                        </TabsContent>

                        <TabsContent value="content">
                            <Card>
                                <CardHeader>
                                    <CardTitle>
                                        Prompt And Configurations
                                    </CardTitle>
                                    <CardDescription>
                                        Draft student instructions, sandbox
                                        limits, and the Playwright grading
                                        script that will be injected into the
                                        submissions bundle.
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="grid gap-6">
                                    <FormField
                                        control={form.control}
                                        name="markdown"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>
                                                    Markdown Prompt
                                                </FormLabel>
                                                <FormControl>
                                                    <Textarea
                                                        placeholder="# Problem&#10;&#10;Implement the required service and explain the edge cases you handled."
                                                        className="min-h-56 font-mono"
                                                        {...field}
                                                    />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    <FormField
                                        control={form.control}
                                        name="yamlConfig"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>
                                                    judicator.yaml
                                                </FormLabel>
                                                <FormControl>
                                                    <CodeEditor
                                                        height={320}
                                                        language="yaml"
                                                        value={field.value}
                                                        onChange={
                                                            field.onChange
                                                        }
                                                    />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    <FormField
                                        control={form.control}
                                        name="playwrightScript"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>
                                                    grading.spec.ts
                                                </FormLabel>
                                                <FormControl>
                                                    <CodeEditor
                                                        height={320}
                                                        language="typescript"
                                                        value={field.value}
                                                        onChange={
                                                            field.onChange
                                                        }
                                                    />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    <div className="flex justify-between">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={() =>
                                                setActiveStep('general')
                                            }
                                        >
                                            <ArrowLeft className="size-4" />
                                            Back
                                        </Button>
                                        <Button
                                            type="button"
                                            onClick={goToRules}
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
                                    <CardTitle>
                                        Student Submissions Bundle
                                    </CardTitle>
                                    <CardDescription>
                                        Upload the bulk ZIP of student
                                        submissions. The browser will inject
                                        judicator.yaml and grading.spec.ts into
                                        the ZIP before MinIO upload.
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="grid gap-5">
                                    <div className="grid gap-5 md:grid-cols-2">
                                        <FormField
                                            control={form.control}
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
                                            control={form.control}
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

                                    <FormField
                                        control={form.control}
                                        name="bulkZipFile"
                                        render={() => (
                                            <FormItem>
                                                <FormLabel htmlFor="bulk-zip">
                                                    Student Submissions Bulk ZIP
                                                </FormLabel>
                                                <FormControl>
                                                    <label
                                                        htmlFor="bulk-zip"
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
                                                        {bulkZipFile ? (
                                                            <FileArchive className="text-primary size-10" />
                                                        ) : (
                                                            <UploadCloud className="text-muted-foreground size-10" />
                                                        )}
                                                        <span className="text-sm font-medium">
                                                            {bulkZipFile
                                                                ? bulkZipFile.name
                                                                : 'Drop the student submissions ZIP here'}
                                                        </span>
                                                        <span className="text-muted-foreground text-xs">
                                                            The selected ZIP
                                                            will be merged with
                                                            the Monaco editor
                                                            configs in your
                                                            browser.
                                                        </span>
                                                        <input
                                                            id="bulk-zip"
                                                            type="file"
                                                            accept=".zip,application/zip,application/x-zip-compressed"
                                                            className="sr-only"
                                                            onChange={(event) =>
                                                                selectScriptFile(
                                                                    event.target.files?.item(
                                                                        0,
                                                                    ) ??
                                                                        undefined,
                                                                )
                                                            }
                                                        />
                                                    </label>
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    {zipMergeStatus !== 'idle' && (
                                        <div className="border-border bg-muted/30 text-muted-foreground flex items-center gap-2 rounded-md border px-3 py-2 text-sm">
                                            <Loader2 className="size-4 animate-spin" />
                                            {zipMergeStatus === 'loading'
                                                ? 'Loading student submissions ZIP...'
                                                : 'Generating merged grading ZIP...'}
                                        </div>
                                    )}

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
                                                ? zipMergeStatus ===
                                                  'generating'
                                                    ? 'Merging ZIP'
                                                    : zipMergeStatus ===
                                                        'loading'
                                                      ? 'Reading ZIP'
                                                      : 'Creating'
                                                : 'Create Exam'}
                                            {createExamMutation.isPending ? (
                                                <Loader2 className="size-4 animate-spin" />
                                            ) : (
                                                <CheckCircle2 className="size-4" />
                                            )}
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        </TabsContent>
                    </Tabs>
                </form>
            </Form>
        </div>
    );
}
