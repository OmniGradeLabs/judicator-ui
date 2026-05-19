import { RoleWelcomeCard } from '@/components/role-welcome-card';

export default function InstructorPage() {
    return (
        <RoleWelcomeCard
            role="INSTRUCTOR"
            title="Instructor Dashboard"
            description="Manage assignments, review submissions, configure grading rubrics, and monitor student progress."
        />
    );
}
