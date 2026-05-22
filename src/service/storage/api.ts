import apiClient, { type ApiResponse } from '@/lib/api/axios-config';

export interface PresignedUploadUrlResponse {
    url: string;
    objectKey: string;
}

const getApiResult = <T>(response: ApiResponse<T>): T => {
    if (!response.result) {
        throw new Error(response.message || 'Empty response result');
    }

    return response.result;
};

export const getUploadUrl = async (
    examId: string,
    fileName: string,
    contentType = 'application/zip',
) => {
    const response = await apiClient.get<
        ApiResponse<PresignedUploadUrlResponse>,
        ApiResponse<PresignedUploadUrlResponse>
    >('/storage/upload-url', {
        params: {
            contentType,
            examId,
            fileName,
        },
    });

    return getApiResult(response);
};
