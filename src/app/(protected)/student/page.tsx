import { RoleWelcomeCard } from '@/components/role-welcome-card';

export default function StudentPage() {
    return (
        <RoleWelcomeCard
            role="STUDENT"
            title="Student Dashboard"
            description="View your submissions, check grading results, track assignment progress, and manage your account."
        />
    );
}
