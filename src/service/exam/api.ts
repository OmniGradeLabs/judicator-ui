import { useMutation, useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';

import apiClient, { type ApiResponse } from '@/lib/api/axios-config';

import type {
    Appeal,
    CreateExamRequest,
    ExamResponse,
    Submission,
} from './type';

const getApiResult = <T>(response: ApiResponse<T>): T => {
    if (!response.result) {
        throw new Error(response.message || 'Empty response result');
    }

    return response.result;
};

// Mock Data
const MOCK_SUBMISSION: Submission = {
    id: 'sub-123',
    examId: 'exam-1',
    studentId: 'st-01',
    studentName: 'John Doe',
    sourceCode: `public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello Judicator");\n    }\n}`,
    autoScore: 8.5,
    finalScore: null,
    teacherComment: null,
    status: 'PENDING_REVIEW',
    aiLogs: '[INFO] Started Playwright test\n[INFO] Compiling source code...\n[SUCCESS] Build passed.\n[INFO] Running test cases...\n[WARN] Test case 3 failed due to timeout.\n[INFO] AI Evaluation: Logic is mostly correct, but needs optimization.',
};

const MOCK_APPEALS: Appeal[] = [
    {
        id: 'app-1',
        submissionId: 'sub-123',
        studentName: 'John Doe',
        examTitle: 'Java Midterm',
        complaint:
            'I believe my test case 3 should have passed, there is no infinite loop.',
        status: 'PENDING',
        createdAt: new Date().toISOString(),
    },
    {
        id: 'app-2',
        submissionId: 'sub-456',
        studentName: 'Jane Smith',
        examTitle: 'React Basics',
        complaint:
            'AI grader penalized me for not using Tailwind, but it was not required.',
        status: 'RESOLVED',
        createdAt: new Date(Date.now() - 86400000).toISOString(),
    },
];

// Hooks
export const createExamApi = async (data: CreateExamRequest) => {
    const response = await apiClient.post<
        ApiResponse<ExamResponse>,
        ApiResponse<ExamResponse>,
        CreateExamRequest
    >('/api/v1/exams', data);

    return getApiResult(response);
};

export const useCreateExam = () => {
    return useMutation({
        mutationFn: createExamApi,
        onSuccess: () => {
            toast.success('Exam created successfully!');
        },
        onError: (error: Error) => {
            toast.error(error.message || 'Failed to create exam');
        },
    });
};

export const useGetSubmission = (id: string) => {
    return useQuery({
        queryKey: ['submission', id],
        queryFn: async () => {
            await new Promise((resolve) => setTimeout(resolve, 500));
            return MOCK_SUBMISSION;
        },
    });
};

export const useVerifySubmission = () => {
    return useMutation({
        mutationFn: async (data: {
            id: string;
            finalScore: number;
            teacherComment?: string;
        }) => {
            await new Promise((resolve) => setTimeout(resolve, 800));
            return data;
        },
        onSuccess: () => {
            toast.success('Verification saved successfully!');
        },
        onError: () => {
            toast.error('Failed to save verification');
        },
    });
};

export const useGetAppeals = () => {
    return useQuery({
        queryKey: ['appeals'],
        queryFn: async () => {
            await new Promise((resolve) => setTimeout(resolve, 600));
            return MOCK_APPEALS;
        },
    });
};

export const useReviewAppeal = () => {
    return useMutation({
        mutationFn: async (id: string) => {
            await new Promise((resolve) => setTimeout(resolve, 1000));
            return id;
        },
        onSuccess: () => {
            toast.success(
                'Appeal re-run successfully submitted to grading queue.',
            );
        },
        onError: () => {
            toast.error('Failed to re-run appeal.');
        },
    });
};
