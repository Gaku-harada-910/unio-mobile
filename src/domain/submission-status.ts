import type {
  Assignment,
  Submission,
  ISO8601DateTime,
} from '../types/domain';

export type SubmissionStatus =
  | 'submitted'
  | 'submitted_late'
  | 'not_submitted'
  | 'indeterminate'
  | 'exempt';

export type GradingStatus =
  | 'not_graded'
  | 'graded'
  | 'returned'
  | 'indeterminate'
  | 'exempt';

export type DeadlineStatus =
  | 'upcoming'
  | 'due_soon'
  | 'due_now'
  | 'overdue'
  | 'none'
  | 'indeterminate'
  | 'exempt';

export type AcceptanceStatus =
  | 'not_started'
  | 'open'
  | 'closed'
  | 'indeterminate'
  | 'exempt';

export interface AcceptanceWindow {
  opensAt?: ISO8601DateTime;
  closesAt?: ISO8601DateTime;
}

export interface SubmissionStatusResult {
  submission: SubmissionStatus;
  grading: GradingStatus;
  deadline: DeadlineStatus;
  acceptance: AcceptanceStatus;
}

const SOON_MS = 24 * 60 * 60 * 1000;

function parseISO8601(value: string | undefined): number | null {
  if (!value) return null;

  const match = /^([+-]?\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d{1,9})?(Z|[+-]\d{2}:?\d{2})$/.exec(value);
  if (!match) return null;

  const [, yearText, monthText, dayText, hourText, minuteText, secondText, timezone] = match;
  const year = Number(yearText);
  const month = Number(monthText);
  const day = Number(dayText);
  const hour = Number(hourText);
  const minute = Number(minuteText);
  const second = Number(secondText);

  if (month < 1 || month > 12 || day < 1 || hour > 23 || minute > 59 || second > 59) {
    return null;
  }

  const isLeapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const daysInMonth = [31, isLeapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  if (day > daysInMonth[month - 1]) return null;

  let offsetMinutes = 0;
  if (timezone !== 'Z') {
    const offsetMatch = /^([+-])(\d{2}):?(\d{2})$/.exec(timezone);
    if (!offsetMatch) return null;

    const offsetHour = Number(offsetMatch[2]);
    const offsetMinute = Number(offsetMatch[3]);
    if (offsetHour > 14 || offsetMinute > 59 || (offsetHour === 14 && offsetMinute !== 0)) {
      return null;
    }

    const direction = offsetMatch[1] === '+' ? 1 : -1;
    offsetMinutes = direction * (offsetHour * 60 + offsetMinute);
  }

  const fractionMatch = /\.(\d{1,9})(?=Z|[+-]\d{2}:?\d{2}$)/.exec(value);
  const millisecond = fractionMatch
    ? Number(fractionMatch[1].slice(0, 3).padEnd(3, '0'))
    : 0;

  const localDate = new Date(0);
  localDate.setUTCFullYear(year, month - 1, day);
  localDate.setUTCHours(hour, minute, second, millisecond);

  const timestamp = localDate.getTime();
  if (!Number.isFinite(timestamp)) return null;

  return timestamp - offsetMinutes * 60 * 1000;
}

function parseNow(now: ISO8601DateTime | Date): number | null {
  if (now instanceof Date) {
    const timestamp = now.getTime();
    return Number.isFinite(timestamp) ? timestamp : null;
  }
  return parseISO8601(now);
}

function evaluateSubmission(
  assignment: Assignment,
  submission: Submission | null | undefined,
  dueTimestamp: number | null,
): SubmissionStatus {
  if (assignment.deadline.state === 'exempt') return 'exempt';
  if (submission?.submissionState === 'exempt') return 'exempt';

  if (submission?.submissionState === 'indeterminate') {
    const submittedAt = parseISO8601(submission.submittedAt);
    if (submittedAt !== null) {
      if (submission.isMissing === true) return 'indeterminate';
      if (dueTimestamp !== null && submittedAt > dueTimestamp) return 'submitted_late';
      return 'submitted';
    }
    return 'indeterminate';
  }

  if (!submission) {
    if (assignment.type === 'external_tool' || assignment.type === 'unknown') {
      return 'indeterminate';
    }
    return 'not_submitted';
  }

  if (submission.submissionState === 'submitted') {
    if (submission.isMissing === true) return 'indeterminate';

    if (submission.submittedAt) {
      const submittedAt = parseISO8601(submission.submittedAt);
      if (submittedAt === null) return 'indeterminate';
      if (dueTimestamp !== null && submittedAt > dueTimestamp) return 'submitted_late';
      return 'submitted';
    }

    if (submission.externalId) return 'submitted';
    return 'indeterminate';
  }

  if (submission.submissionState === 'not_submitted') {
    if (submission.submittedAt || submission.externalId) {
      return 'indeterminate';
    }
    return 'not_submitted';
  }

  return 'indeterminate';
}

function evaluateGrading(submission: Submission | null | undefined): GradingStatus {
  if (!submission) return 'indeterminate';

  switch (submission.gradingState) {
    case 'exempt':
      return 'exempt';
    case 'graded':
      return 'graded';
    case 'returned':
      return 'returned';
    case 'not_graded':
      return 'not_graded';
    case 'indeterminate':
      return 'indeterminate';
  }
}

function evaluateDeadline(
  assignment: Assignment,
  nowTimestamp: number | null,
): DeadlineStatus {
  if (assignment.deadline.state === 'exempt') return 'exempt';
  if (assignment.deadline.state === 'none') return 'none';
  if (assignment.deadline.state === 'indeterminate') return 'indeterminate';

  const dueTimestamp = parseISO8601(assignment.deadline.dueAt);
  if (dueTimestamp === null) return 'indeterminate';
  if (nowTimestamp === null) return 'indeterminate';

  if (nowTimestamp === dueTimestamp) return 'due_now';
  if (nowTimestamp > dueTimestamp) return 'overdue';

  const remaining = dueTimestamp - nowTimestamp;
  return remaining <= SOON_MS ? 'due_soon' : 'upcoming';
}

function evaluateAcceptance(
  assignment: Assignment,
  nowTimestamp: number | null,
  window?: AcceptanceWindow,
): AcceptanceStatus {
  if (assignment.deadline.state === 'exempt') return 'exempt';
  if (nowTimestamp === null) return 'indeterminate';

  const opensValue = window?.opensAt;
  const opensTimestamp = parseISO8601(opensValue);
  if (opensValue && opensTimestamp === null) return 'indeterminate';

  const closesValue = window?.closesAt ?? assignment.deadline.acceptsUntil;
  const closesTimestamp = parseISO8601(closesValue);
  if (closesValue && closesTimestamp === null) return 'indeterminate';

  if (closesValue === undefined) return 'indeterminate';

  if (opensTimestamp !== null && closesTimestamp !== null && opensTimestamp > closesTimestamp) {
    return 'indeterminate';
  }

  if (opensTimestamp !== null && nowTimestamp < opensTimestamp) return 'not_started';
  if (nowTimestamp >= closesTimestamp!) return 'closed';
  return 'open';
}

export function evaluateSubmissionStatus(
  assignment: Assignment,
  submission: Submission | null | undefined,
  now: ISO8601DateTime | Date,
  acceptanceWindow?: AcceptanceWindow,
): SubmissionStatusResult {
  const nowTimestamp = parseNow(now);
  const dueTimestamp = parseISO8601(assignment.deadline.dueAt);

  return {
    submission: evaluateSubmission(assignment, submission, dueTimestamp),
    grading: evaluateGrading(submission),
    deadline: evaluateDeadline(assignment, nowTimestamp),
    acceptance: evaluateAcceptance(assignment, nowTimestamp, acceptanceWindow),
  };
}
