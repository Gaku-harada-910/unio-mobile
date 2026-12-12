/// <reference types="jest" />

import type { Assignment, Submission } from '../types/domain';
import {
  evaluateSubmissionStatus,
  type SubmissionStatusResult,
} from './submission-status';

const NOW = '2026-12-10T12:00:00.000Z';

function assignment(overrides: Partial<Assignment> = {}): Assignment {
  return {
    id: 'assignment-1',
    courseId: 'course-1',
    connectionId: 'connection-1',
    externalId: 'lms-assignment-1',
    title: '架空の課題',
    type: 'standard_assignment',
    deadline: {
      state: 'scheduled',
      dueAt: '2026-12-11T12:00:00.000Z',
    },
    status: 'active',
    createdAt: '2026-12-01T00:00:00.000Z',
    updatedAt: '2026-12-01T00:00:00.000Z',
    ...overrides,
  };
}

function submission(overrides: Partial<Submission> = {}): Submission {
  return {
    id: 'submission-1',
    assignmentId: 'assignment-1',
    userId: 'fictional-user',
    connectionId: 'connection-1',
    submissionState: 'not_submitted',
    gradingState: 'not_graded',
    updatedAt: NOW,
    ...overrides,
  };
}

export interface SubmissionStatusTestCase {
  name: string;
  assignment: Assignment;
  submission?: Submission | null;
  now: string;
  acceptanceWindow?: { opensAt?: string; closesAt?: string };
  expected: Partial<SubmissionStatusResult>;
}

export const submissionStatusTestCases: SubmissionStatusTestCase[] = [
  {
    name: '期限内の未提出',
    assignment: assignment({ deadline: { state: 'scheduled', dueAt: '2026-12-20T12:00:00.000Z' } }),
    submission: submission(),
    now: NOW,
    expected: { submission: 'not_submitted', grading: 'not_graded', deadline: 'upcoming', acceptance: 'indeterminate' },
  },
  {
    name: '期限間近の未提出',
    assignment: assignment({ deadline: { state: 'scheduled', dueAt: '2026-12-11T12:00:00.000Z' } }),
    submission: submission(),
    now: NOW,
    expected: { deadline: 'due_soon', submission: 'not_submitted' },
  },
  {
    name: '期限超過の未提出',
    assignment: assignment({ deadline: { state: 'scheduled', dueAt: '2026-12-09T12:00:00.000Z' } }),
    submission: submission(),
    now: NOW,
    expected: { deadline: 'overdue', submission: 'not_submitted', acceptance: 'indeterminate' },
  },
  {
    name: '期限超過だが提出可能',
    assignment: assignment({ deadline: { state: 'scheduled', dueAt: '2026-12-09T12:00:00.000Z', acceptsUntil: '2026-12-12T12:00:00.000Z' } }),
    submission: submission(),
    now: NOW,
    expected: { deadline: 'overdue', submission: 'not_submitted', acceptance: 'open' },
  },
  {
    name: '提出受付終了',
    assignment: assignment({ deadline: { state: 'scheduled', dueAt: '2026-12-11T12:00:00.000Z', acceptsUntil: '2026-12-10T11:00:00.000Z' } }),
    submission: submission(),
    now: NOW,
    expected: { acceptance: 'closed' },
  },
  {
    name: '提出受付開始前',
    assignment: assignment(),
    submission: submission(),
    now: NOW,
    acceptanceWindow: { opensAt: '2026-12-10T13:00:00.000Z', closesAt: '2026-12-11T12:00:00.000Z' },
    expected: { acceptance: 'not_started' },
  },
  {
    name: '提出済み',
    assignment: assignment(),
    submission: submission({ submissionState: 'submitted', externalId: 'fictional-submission', submittedAt: '2026-12-10T10:00:00.000Z', gradingState: 'not_graded' }),
    now: NOW,
    expected: { submission: 'submitted', grading: 'not_graded' },
  },
  {
    name: '遅延提出済み',
    assignment: assignment({ deadline: { state: 'scheduled', dueAt: '2026-12-10T10:00:00.000Z' } }),
    submission: submission({ submissionState: 'submitted', submittedAt: '2026-12-10T11:00:00.000Z', externalId: 'fictional-late-submission' }),
    now: NOW,
    expected: { submission: 'submitted_late', deadline: 'overdue' },
  },
  {
    name: '提出免除',
    assignment: assignment({ deadline: { state: 'exempt' } }),
    submission: submission({ submissionState: 'exempt', gradingState: 'exempt' }),
    now: NOW,
    expected: { submission: 'exempt', grading: 'exempt', deadline: 'exempt', acceptance: 'exempt' },
  },
  {
    name: '採点済みだが提出記録なし',
    assignment: assignment(),
    submission: submission({ submissionState: 'indeterminate', gradingState: 'graded' }),
    now: NOW,
    expected: { submission: 'indeterminate', grading: 'graded' },
  },
  {
    name: '提出データなし',
    assignment: assignment(),
    submission: null,
    now: NOW,
    expected: { submission: 'not_submitted', grading: 'indeterminate' },
  },
  {
    name: '期限なし',
    assignment: assignment({ deadline: { state: 'none' } }),
    submission: submission(),
    now: NOW,
    expected: { deadline: 'none', acceptance: 'indeterminate' },
  },
  {
    name: '不正な日時',
    assignment: assignment({ deadline: { state: 'scheduled', dueAt: 'not-a-date' } }),
    submission: submission(),
    now: NOW,
    expected: { deadline: 'indeterminate', acceptance: 'indeterminate' },
  },
  {
    name: '外部ツールで提出状況不明',
    assignment: assignment({ type: 'external_tool' }),
    submission: null,
    now: NOW,
    expected: { submission: 'indeterminate' },
  },
  {
    name: '提出期限と現在時刻が一致',
    assignment: assignment({ deadline: { state: 'scheduled', dueAt: NOW } }),
    submission: submission(),
    now: NOW,
    expected: { deadline: 'due_now', acceptance: 'indeterminate' },
  },
  {
    name: '提出情報が矛盾している場合',
    assignment: assignment(),
    submission: submission({ submissionState: 'not_submitted', externalId: 'contradictory-submission', submittedAt: '2026-12-10T10:00:00.000Z' }),
    now: NOW,
    expected: { submission: 'indeterminate' },
  },
  {
    name: 'missing=falseだけでは提出済みと判定しない',
    assignment: assignment(),
    submission: submission({ submissionState: 'not_submitted', isMissing: false, gradingState: 'not_graded' }),
    now: NOW,
    expected: { submission: 'not_submitted' },
  },
  {
    name: '期限超過、受付終了日時なし',
    assignment: assignment({ deadline: { state: 'scheduled', dueAt: '2026-12-09T12:00:00.000Z' } }),
    submission: submission(),
    now: NOW,
    expected: { deadline: 'overdue', acceptance: 'indeterminate' },
  },
  {
    name: '期限超過、受付終了日時が未来',
    assignment: assignment({ deadline: { state: 'scheduled', dueAt: '2026-12-09T12:00:00.000Z', acceptsUntil: '2026-12-11T12:00:00.000Z' } }),
    submission: submission(),
    now: NOW,
    expected: { deadline: 'overdue', acceptance: 'open' },
  },
  {
    name: '受付終了日時を超過',
    assignment: assignment(),
    submission: submission(),
    now: NOW,
    acceptanceWindow: { closesAt: '2026-12-10T11:59:59.000Z' },
    expected: { acceptance: 'closed' },
  },
  {
    name: '受付終了日時と現在時刻が一致',
    assignment: assignment(),
    submission: submission(),
    now: NOW,
    acceptanceWindow: { closesAt: NOW },
    expected: { acceptance: 'closed' },
  },
  {
    name: '受付開始日時が不正',
    assignment: assignment(),
    submission: submission(),
    now: NOW,
    acceptanceWindow: { opensAt: '2026-12-10T25:00:00.000Z', closesAt: '2026-12-11T12:00:00.000Z' },
    expected: { acceptance: 'indeterminate' },
  },
  {
    name: '受付終了日時が不正',
    assignment: assignment(),
    submission: submission(),
    now: NOW,
    acceptanceWindow: { closesAt: '2026-12-32T12:00:00.000Z' },
    expected: { acceptance: 'indeterminate' },
  },
  {
    name: '受付開始日時と終了日時が矛盾',
    assignment: assignment(),
    submission: submission(),
    now: NOW,
    acceptanceWindow: { opensAt: '2026-12-12T12:00:00.000Z', closesAt: '2026-12-11T12:00:00.000Z' },
    expected: { acceptance: 'indeterminate' },
  },
  {
    name: '存在しない日付（2月30日）',
    assignment: assignment({ deadline: { state: 'scheduled', dueAt: '2026-02-30T12:00:00.000Z' } }),
    submission: submission(),
    now: NOW,
    expected: { deadline: 'indeterminate', acceptance: 'indeterminate' },
  },
  {
    name: 'うるう年の2月29日',
    assignment: assignment({ deadline: { state: 'scheduled', dueAt: '2028-02-29T12:00:00.000Z', acceptsUntil: '2028-02-29T13:00:00.000Z' } }),
    submission: submission(),
    now: NOW,
    expected: { deadline: 'upcoming', acceptance: 'open' },
  },
  {
    name: '平年の2月29日',
    assignment: assignment({ deadline: { state: 'scheduled', dueAt: '2026-02-29T12:00:00.000Z' } }),
    submission: submission(),
    now: NOW,
    expected: { deadline: 'indeterminate' },
  },
  {
    name: '不正な月',
    assignment: assignment({ deadline: { state: 'scheduled', dueAt: '2026-13-10T12:00:00.000Z' } }),
    submission: submission(),
    now: NOW,
    expected: { deadline: 'indeterminate' },
  },
  {
    name: '不正な時刻',
    assignment: assignment({ deadline: { state: 'scheduled', dueAt: '2026-12-11T24:00:00.000Z' } }),
    submission: submission(),
    now: NOW,
    expected: { deadline: 'indeterminate' },
  },
  {
    name: 'タイムゾーンなし',
    assignment: assignment({ deadline: { state: 'scheduled', dueAt: '2026-12-11T12:00:00' } }),
    submission: submission(),
    now: NOW,
    expected: { deadline: 'indeterminate', acceptance: 'indeterminate' },
  },
  {
    name: 'UTCとオフセット表記の同一時刻',
    assignment: assignment({ deadline: { state: 'scheduled', dueAt: '2026-12-10T12:00:00.000Z' } }),
    submission: submission(),
    now: '2026-12-10T21:00:00.000+09:00',
    expected: { deadline: 'due_now' },
  },
  {
    name: '小数秒を含む正常な日時',
    assignment: assignment({ deadline: { state: 'scheduled', dueAt: '2026-12-10T12:00:00.123Z' } }),
    submission: submission(),
    now: '2026-12-10T12:00:00.123Z',
    expected: { deadline: 'due_now' },
  },
];

describe('提出状況判定エンジン', () => {
  test.each(submissionStatusTestCases)('$name', (testCase) => {
    const actual = evaluateSubmissionStatus(
      testCase.assignment,
      testCase.submission,
      testCase.now,
      testCase.acceptanceWindow,
    );

    expect(actual).toMatchObject(testCase.expected);
  });
});
