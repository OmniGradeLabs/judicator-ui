import { z } from 'zod';

export const JUDICATOR_YAML_TEMPLATE = `version: "1.0"
type: "stateless"
sandbox:
  cpu_limit: "0.5"
  memory_limit: "512m"
  timeout_seconds: 60
runtime:
  build_command: "npm install"
grading:
  test_command: "npx playwright test --reporter=json"
  output_json_path: "results.json"`;

export const PLAYWRIGHT_SCRIPT_TEMPLATE = `import { test, expect } from '@playwright/test';

test('student submission renders required UI', async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveTitle(/Judicator|Exam|Submission/i);
});`;

const isZipFile = (value: unknown): value is File => {
    return (
        typeof File !== 'undefined' &&
        value instanceof File &&
        value.name.toLowerCase().endsWith('.zip')
    );
};

export const CreateExamSchema = z.object({
    title: z.string().min(3, 'Title must be at least 3 characters'),
    markdown: z.string().min(1, 'Markdown prompt is required'),
    timeLimitMinutes: z
        .number()
        .min(5, 'Minimum time is 5 minutes')
        .max(1440, 'Maximum time is 1440 minutes'),
    paceLimits: z.string().max(255, 'Pace limit is too long').optional(),
    yamlConfig: z.string().min(1, 'YAML contract is required'),
    playwrightScript: z.string().min(1, 'Playwright script is required'),
    keywords: z.string().optional(),
    reflectionClasses: z.string().optional(),
    bulkZipFile: z
        .custom<File | null>((value) => value === null || isZipFile(value))
        .refine((file) => file !== null, {
            message: 'Upload a student submissions bulk .zip package',
        }),
});

export type CreateExamFormInputValues = z.input<typeof CreateExamSchema>;

export type CreateExamFormValues = z.output<typeof CreateExamSchema>;

export type ExamStatus = 'DRAFT' | 'PUBLISHED' | 'CLOSED';

export interface CreateExamRequest {
    title: string;
    markdown: string;
    timeLimitMinutes: number;
    paceLimits?: string;
    status: ExamStatus;
    rulePayload: string;
    playwrightZipUrl?: string;
}

export interface ExamResponse extends CreateExamRequest {
    id: string;
    tenantId: string;
    createdByTeacherId: string;
    createdByTeacherName: string;
    createdAt: string;
    updatedAt: string;
}

export const VerificationSchema = z.object({
    finalScore: z.number().min(0).max(10),
    teacherComment: z.string().optional(),
});

export type VerificationFormValues = z.infer<typeof VerificationSchema>;

// Mock Interfaces
export interface Student {
    id: string;
    username: string;
    fullName: string;
    isOnline: boolean;
    avatarUrl?: string;
}

export interface Submission {
    id: string;
    examId: string;
    studentId: string;
    studentName: string;
    sourceCode: string;
    autoScore: number;
    finalScore: number | null;
    teacherComment: string | null;
    status: 'PENDING_REVIEW' | 'VERIFIED' | 'REJECTED';
    aiLogs: string;
}

export interface Appeal {
    id: string;
    submissionId: string;
    studentName: string;
    examTitle: string;
    complaint: string;
    status: 'PENDING' | 'RESOLVED';
    createdAt: string;
}

export interface AntiCheatingEvent {
    id: string;
    examId: string;
    studentName: string;
    eventType: 'SUDDEN_PERFECT_CODE' | 'TAB_SWITCH' | 'COPY_PASTE';
    details: string;
    timestamp: string;
    riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
}
