'use client';

import Link from 'next/link';
import { createElement } from 'react';
import { motion } from 'framer-motion';
import {
    Activity,
    ArrowRight,
    Boxes,
    CheckCircle2,
    Code2,
    Gauge,
    GitBranch,
    Layers3,
    LockKeyhole,
    PlayCircle,
    Radar,
    ShieldCheck,
    Sparkles,
    TerminalSquare,
    TimerReset,
    UploadCloud,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const fadeUp = {
    hidden: { opacity: 0, y: 24 },
    visible: { opacity: 1, y: 0 },
};

const staggerContainer = {
    hidden: {},
    visible: {
        transition: {
            staggerChildren: 0.1,
        },
    },
};

const FEATURES = [
    {
        title: 'Dockerized Sandbox',
        description:
            'Every grading job runs inside isolated containers with strict CPU, memory, filesystem, and timeout limits.',
        icon: Boxes,
        className: 'md:col-span-2',
        metric: '0.5 CPU / 512m / 60s',
    },
    {
        title: 'Playwright E2E Integration',
        description:
            'Ship browser-level TypeScript tests with the exam and grade UI behavior from the same contract.',
        icon: PlayCircle,
        className: '',
        metric: 'JSON reporter ready',
    },
    {
        title: 'Real-time Telemetry',
        description:
            'Watch queues, verdicts, retries, manual review signals, and suspicious patterns as submissions flow in.',
        icon: Radar,
        className: '',
        metric: 'Live grading signals',
    },
    {
        title: 'Contract-first Exams',
        description:
            'Authors define judicator.yaml and grading.spec.ts in the browser. The app merges them into each upload bundle automatically.',
        icon: GitBranch,
        className: 'md:col-span-2',
        metric: 'No file explorer configs',
    },
] as const;

const WORKFLOW = [
    {
        title: 'Create Exam',
        description:
            'Define instructions, sandbox limits, and Playwright checks in a guided instructor wizard.',
        icon: Layers3,
    },
    {
        title: 'Students Code',
        description:
            'Learners submit source bundles while Judicator keeps pacing rules and session state visible.',
        icon: Code2,
    },
    {
        title: 'Auto-Graded in Seconds',
        description:
            'RabbitMQ-backed jobs build, test, score, and surface results for manual verification.',
        icon: Gauge,
    },
] as const;

const TRUST_POINTS = [
    'Tenant-scoped object storage',
    'Presigned MinIO uploads',
    'Backend-enforced authorization',
    'Instructor review workflows',
] as const;

export default function Home() {
    return (
        <main className="bg-background text-foreground min-h-svh overflow-hidden">
            <HeroSection />
            <FeatureBento />
            <WorkflowSection />
            <CtaFooter />
        </main>
    );
}

function HeroSection() {
    return (
        <section className="border-border relative isolate border-b">
            <div className="bg-[linear-gradient(to_right,theme(colors.border)_1px,transparent_1px),linear-gradient(to_bottom,theme(colors.border)_1px,transparent_1px)] absolute inset-0 -z-10 bg-[size:56px_56px] opacity-30" />
            <div className="from-primary/15 via-primary/5 absolute inset-x-0 top-0 -z-10 h-56 bg-gradient-to-b to-transparent" />

            <div className="mx-auto grid min-h-[86svh] w-full max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:px-8 lg:py-24">
                <motion.div
                    variants={staggerContainer}
                    initial="hidden"
                    animate="visible"
                    className="flex flex-col items-start gap-7"
                >
                    <motion.div
                        variants={fadeUp}
                        className="border-border bg-background/70 shadow-primary/10 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium shadow-2xl backdrop-blur"
                    >
                        <Sparkles className="text-info size-3.5" />
                        Polyglot grading for serious coursework
                    </motion.div>

                    <motion.div variants={fadeUp} className="space-y-5">
                        <h1 className="max-w-5xl text-5xl leading-[0.98] font-semibold tracking-tight sm:text-6xl lg:text-7xl">
                            <span className="from-foreground via-foreground to-muted-foreground bg-gradient-to-b bg-clip-text text-transparent drop-shadow-[0_0_32px_var(--primary)]">
                                The Ultimate Polyglot Auto-Grader
                            </span>
                        </h1>
                        <p className="text-muted-foreground max-w-2xl text-base leading-7 sm:text-lg">
                            Judicator combines isolated Docker execution,
                            browser-side exam packaging, Playwright E2E tests,
                            and real-time instructor telemetry into one
                            production-grade grading engine.
                        </p>
                    </motion.div>

                    <motion.div
                        variants={fadeUp}
                        className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row"
                    >
                        <Button
                            asChild
                            size="lg"
                            className="shadow-primary/20 h-11 px-5 shadow-2xl"
                        >
                            <Link href="/auth/login">
                                Get Started
                                <ArrowRight className="size-4" />
                            </Link>
                        </Button>
                        <Button
                            asChild
                            size="lg"
                            variant="outline"
                            className="border-border bg-background/70 h-11 px-5 backdrop-blur"
                        >
                            <Link href="#workflow">View Docs</Link>
                        </Button>
                    </motion.div>

                    <motion.div
                        variants={fadeUp}
                        className="text-muted-foreground flex flex-wrap gap-3 text-xs"
                    >
                        {TRUST_POINTS.map((point) => (
                            <span
                                key={point}
                                className="border-border bg-muted/30 inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5"
                            >
                                <CheckCircle2 className="text-success size-3.5" />
                                {point}
                            </span>
                        ))}
                    </motion.div>
                </motion.div>

                <HeroConsole />
            </div>
        </section>
    );
}

function HeroConsole() {
    return (
        <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.18, ease: 'easeOut' }}
            className="relative mx-auto w-full max-w-xl"
        >
            <div className="shadow-primary/20 bg-card/75 rounded-md border border-white/10 shadow-2xl backdrop-blur">
                <div className="border-border flex items-center justify-between border-b px-4 py-3">
                    <div className="flex items-center gap-2">
                        <span className="bg-destructive size-2.5 rounded-full" />
                        <span className="bg-warning size-2.5 rounded-full" />
                        <span className="bg-success size-2.5 rounded-full" />
                    </div>
                    <div className="text-muted-foreground flex items-center gap-2 font-mono text-xs">
                        <TerminalSquare className="size-3.5" />
                        grading-pipeline
                    </div>
                </div>

                <div className="grid gap-4 p-4 sm:p-5">
                    <div className="border-border bg-background/80 grid gap-3 rounded-md border p-4">
                        <PipelineRow
                            icon={UploadCloud}
                            label="Merged bundle uploaded"
                            value="200 OK"
                            tone="success"
                        />
                        <PipelineRow
                            icon={LockKeyhole}
                            label="Sandbox policy applied"
                            value="isolated"
                            tone="info"
                        />
                        <PipelineRow
                            icon={PlayCircle}
                            label="Playwright suite"
                            value="18 tests"
                            tone="warning"
                        />
                        <PipelineRow
                            icon={TimerReset}
                            label="Median verdict time"
                            value="8.4s"
                            tone="success"
                        />
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                        <StatCard label="Queue" value="live" />
                        <StatCard label="Tenants" value="scoped" />
                        <StatCard label="Review" value="ready" />
                    </div>
                </div>
            </div>
        </motion.div>
    );
}

function PipelineRow({
    icon,
    label,
    tone,
    value,
}: {
    icon: LucideIcon;
    label: string;
    tone: 'success' | 'info' | 'warning';
    value: string;
}) {
    const toneClass = {
        info: 'text-info bg-info/10',
        success: 'text-success bg-success/10',
        warning: 'text-warning bg-warning/10',
    }[tone];

    return (
        <div className="flex items-center gap-3">
            <div
                className={cn(
                    'grid size-8 place-items-center rounded-md',
                    toneClass,
                )}
            >
                {createElement(icon, { className: 'size-4' })}
            </div>
            <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{label}</p>
                <div className="bg-border mt-2 h-px" />
            </div>
            <span className="text-muted-foreground font-mono text-xs">
                {value}
            </span>
        </div>
    );
}

function StatCard({ label, value }: { label: string; value: string }) {
    return (
        <div className="border-border bg-muted/25 rounded-md border p-3">
            <p className="text-muted-foreground text-xs">{label}</p>
            <p className="mt-1 text-sm font-semibold">{value}</p>
        </div>
    );
}

function FeatureBento() {
    return (
        <section className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-120px' }}
                transition={{ duration: 0.5 }}
                className="mb-9 max-w-3xl"
            >
                <p className="text-muted-foreground text-sm font-medium">
                    Built for instructors who need trust, speed, and evidence.
                </p>
                <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
                    A complete grading control plane, not another upload form.
                </h2>
            </motion.div>

            <div className="grid gap-4 md:grid-cols-3">
                {FEATURES.map((feature, index) => (
                    <motion.article
                        key={feature.title}
                        initial={{ opacity: 0, y: 24 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, margin: '-100px' }}
                        transition={{ duration: 0.45, delay: index * 0.08 }}
                        className={cn(
                            'group border-border bg-card/80 hover:border-primary/40 hover:bg-primary/10 hover:shadow-[0_0_54px_theme(colors.primary/12)] rounded-md border p-5 backdrop-blur transition-all duration-300 hover:scale-105',
                            feature.className,
                        )}
                    >
                        <div className="mb-10 flex items-start justify-between gap-4">
                            <div className="bg-primary/10 text-foreground ring-border grid size-11 place-items-center rounded-md ring-1 transition-transform duration-300 group-hover:scale-105">
                                {createElement(feature.icon, {
                                    className: 'size-5',
                                })}
                            </div>
                            <span className="text-muted-foreground border-border bg-background/60 rounded-md border px-2 py-1 font-mono text-xs">
                                {feature.metric}
                            </span>
                        </div>
                        <h3 className="text-xl font-semibold">
                            {feature.title}
                        </h3>
                        <p className="text-muted-foreground mt-3 max-w-xl text-sm leading-6">
                            {feature.description}
                        </p>
                    </motion.article>
                ))}
            </div>
        </section>
    );
}

function WorkflowSection() {
    return (
        <section id="workflow" className="border-border bg-muted/20 border-y">
            <div className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-120px' }}
                    transition={{ duration: 0.5 }}
                    className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end"
                >
                    <div>
                        <p className="text-muted-foreground text-sm font-medium">
                            How it works
                        </p>
                        <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
                            Create once. Grade every submission consistently.
                        </h2>
                    </div>
                    <div className="text-muted-foreground flex items-center gap-2 text-sm">
                        <Activity className="text-info size-4" />
                        Seconds from queue to verdict
                    </div>
                </motion.div>

                <div className="grid gap-4 lg:grid-cols-3">
                    {WORKFLOW.map((step, index) => (
                        <motion.div
                            key={step.title}
                            initial={{ opacity: 0, y: 24 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, margin: '-100px' }}
                            transition={{ duration: 0.45, delay: index * 0.1 }}
                            className="border-border bg-background relative rounded-md border p-5"
                        >
                            <div className="mb-8 flex items-center justify-between">
                                <div className="bg-primary/10 ring-border grid size-10 place-items-center rounded-md ring-1">
                                    {createElement(step.icon, {
                                        className: 'size-5',
                                    })}
                                </div>
                                <span className="text-muted-foreground font-mono text-xs">
                                    0{index + 1}
                                </span>
                            </div>
                            <h3 className="text-lg font-semibold">
                                {step.title}
                            </h3>
                            <p className="text-muted-foreground mt-3 text-sm leading-6">
                                {step.description}
                            </p>
                            {index < WORKFLOW.length - 1 && (
                                <ArrowRight className="text-muted-foreground absolute top-1/2 right-[-1.35rem] hidden size-5 lg:block" />
                            )}
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}

function CtaFooter() {
    return (
        <section className="px-4 py-16 sm:px-6 lg:px-8">
            <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-120px' }}
                transition={{ duration: 0.55 }}
                className="bg-card/80 shadow-primary/10 mx-auto max-w-5xl rounded-md border border-white/10 p-6 shadow-2xl backdrop-blur sm:p-10"
            >
                <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
                    <div>
                        <div className="text-muted-foreground mb-4 flex items-center gap-2 text-sm font-medium">
                            <ShieldCheck className="text-success size-4" />
                            Ready for the next grading window
                        </div>
                        <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                            Launch a safer, faster exam pipeline today.
                        </h2>
                        <p className="text-muted-foreground mt-3 max-w-2xl text-sm leading-6">
                            Give instructors a focused command center for exam
                            contracts, bulk uploads, automated grading, and
                            review workflows.
                        </p>
                    </div>
                    <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
                        <Button asChild size="lg" className="h-11 px-5">
                            <Link href="/auth/login">
                                Sign in
                                <ArrowRight className="size-4" />
                            </Link>
                        </Button>
                        <Button
                            asChild
                            size="lg"
                            variant="outline"
                            className="border-border bg-background/70 h-11 px-5"
                        >
                            <Link href="/auth/login">Request access</Link>
                        </Button>
                    </div>
                </div>
            </motion.div>
        </section>
    );
}
