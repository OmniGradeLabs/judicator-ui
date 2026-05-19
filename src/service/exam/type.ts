import { z } from 'zod';

export const ExamConfigSchema = z.object({
    title: z.string().min(3, 'Title must be at least 3 characters'),
    timeLimitMinutes: z.number().min(5, 'Minimum time is 5 minutes'),
    paceLimits: z.string().optional(), // Store as comma-separated string for simplicity in form
});

export type ExamConfigFormValues = z.infer<typeof ExamConfigSchema>;

export const ExamRuleSchema = z.object({
    keywords: z.string().optional(),
    reflectionClasses: z.string().optional(),
    // scriptFile handled outside React Hook Form or via custom field
});

export type ExamRuleFormValues = z.infer<typeof ExamRuleSchema>;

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
