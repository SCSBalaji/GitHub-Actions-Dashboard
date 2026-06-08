import { NextResponse } from 'next/server';
import { Octokit } from 'octokit';

const OWNER = 'scsbalaji';
const REPO = 'leetcode-solutions';

export async function GET() {
  try {
    const octokit = new Octokit({
      auth: process.env.GITHUB_TOKEN,
    });

    // Fetch workflow runs (last 100)
    const { data: workflowRuns } = await octokit.rest.actions.listWorkflowRunsForRepo({
      owner: OWNER,
      repo: REPO,
      per_page: 100,
    });

    const runs = workflowRuns.workflow_runs;

    // Calculate metrics
    const completedRuns = runs.filter(run => run.status === 'completed');
    const successfulRuns = completedRuns.filter(run => run.conclusion === 'success');
    const failedRuns = completedRuns.filter(run => run.conclusion === 'failure');

    const successRate = completedRuns.length > 0
      ? ((successfulRuns.length / completedRuns.length) * 100).toFixed(1)
      : '0';

    // Calculate average build duration (in seconds)
    const durations = completedRuns
      .filter(run => run.run_started_at && run.updated_at)
      .map(run => {
        const start = new Date(run.run_started_at!).getTime();
        const end = new Date(run.updated_at).getTime();
        return (end - start) / 1000; // Convert to seconds
      });

    const averageDuration = durations.length > 0
      ? Math.round(durations.reduce((a, b) => a + b, 0) / durations.length)
      : 0;

    // Get test pass rate from recent runs with tests
    const runsWithTests = completedRuns.filter(run => 
      run.name?.toLowerCase().includes('test') || 
      run.name?.toLowerCase().includes('ci')
    );
    const passedTests = runsWithTests.filter(run => run.conclusion === 'success');
    const testPassRate = runsWithTests.length > 0
      ? ((passedTests.length / runsWithTests.length) * 100).toFixed(1)
      : '0';

    // Get recent build history for chart
    const recentBuilds = runs.slice(0, 10).reverse().map(run => ({
      id: run.id,
      name: run.name,
      status: run.status,
      conclusion: run.conclusion,
      created_at: run.created_at,
      duration: run.run_started_at && run.updated_at 
        ? Math.round((new Date(run.updated_at).getTime() - new Date(run.run_started_at).getTime()) / 1000)
        : 0,
    }));

    return NextResponse.json({
      successRate: parseFloat(successRate),
      averageDuration,
      failedBuilds: failedRuns.length,
      testPassRate: parseFloat(testPassRate),
      totalBuilds: completedRuns.length,
      recentBuilds,
    });
  } catch (error: unknown) {
    console.error('Error fetching GitHub stats:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch GitHub stats' },
      { status: 500 }
    );
  }
}
