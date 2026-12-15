import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/authOptions';
import { Button } from '@/components/dashboard/ui/button';
import PracticeClient from '@/app/(dashboard)/student/practice/[subject]/PracticeClient';
import {
    fetchPracticeQuestions,
    fetchTopicCounts,
    fetchTopicProgress,
    TopicProgressRow,
} from '@/lib/apiClient';
import { fetchTopicCatalogue } from '@/lib/api/topics';
import { PracticeQuestion } from '@/types/question';
import { releaseFeatureFlags } from '@/lib/featureFlags';
import { pilotEnabled, pilotRequest } from '@/lib/practice-pilot/server';
import { pilotPath } from '@/lib/practice-pilot/types';

export default async function StudentMathMethodsTopicPracticePage({
    searchParams,
}: {
    searchParams: Promise<{ topicCode?: string | string[] }>;
}) {
    const { topicCode } = await searchParams;
    const subject = 'MATH_METHODS';

    const session = await getServerSession(authOptions);
    const currentUserId = Number((session?.user as any)?.id);
    if (!session || !Number.isFinite(currentUserId) || currentUserId <= 0) {
        redirect('/auth/login?callbackUrl=/student/practice/math-methods/topic');
    }

    if (!releaseFeatureFlags.subjectMathMethodsEnabled || !releaseFeatureFlags.mathMethodsTopicPracticeEnabled) {
        redirect('/student/practice');
    }

    const hasPilotAccess = pilotEnabled() && (await pilotRequest('inventory')).ok;
    const catalogue = await fetchTopicCatalogue(subject);
    const topicCountsDto = await fetchTopicCounts(subject);
    const topicProgress: TopicProgressRow[] = await fetchTopicProgress(subject, currentUserId);

    const firstTopic = catalogue.groups.flatMap((g) => g.topics)[0];
    const initialTopicCode =
        (typeof topicCode === 'string' && topicCode) || firstTopic?.topicCode || 'MM_FUNC_BASICS';

    let initialQuestions: PracticeQuestion[] = [];
    let initialLoadFailed = false;
    try {
        initialQuestions = await fetchPracticeQuestions(subject, initialTopicCode);
    } catch {
        initialLoadFailed = true;
    }

    return (
        <div className="mx-auto max-w-6xl space-y-5 p-4 sm:p-6">
            <header className="space-y-2">
                <Link href="/student/practice/math-methods" className="inline-flex min-h-11 items-center text-sm font-medium underline">
                    Back to Mathematical Methods
                </Link>
                <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Topic practice</h1>
                <div className="flex flex-wrap gap-3">
                    {hasPilotAccess && (
                        <Button asChild variant="outline" className="min-h-11">
                            <Link href={pilotPath}>Open the internal practice pilot</Link>
                        </Button>
                    )}
                    <Button asChild variant="outline" className="min-h-11">
                        <Link href="/student/practice/math-methods/weak-area">Weak Area</Link>
                    </Button>
                    {releaseFeatureFlags.mathMethodsExam1Enabled && (
                        <Button asChild variant="outline" className="min-h-11">
                            <Link href="/student/practice/math-methods/exam-1">Exam 1</Link>
                        </Button>
                    )}
                </div>
            </header>

            <PracticeClient
                subject={subject}
                currentUserId={currentUserId}
                initialQuestions={initialQuestions}
                initialLoadFailed={initialLoadFailed}
                initialTopicCode={initialTopicCode}
                topicCounts={topicCountsDto.counts}
                topicGroups={catalogue.groups}
                initialTopicProgress={topicProgress}
                mode="landing"
                sessionHrefBase="/student/practice/math-methods/topic/session"
            />
        </div>
    );
}
