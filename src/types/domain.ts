/**
 * LMS-independent domain types for unio.
 *
 * `id` fields are internal IDs. `externalId` fields identify records in an LMS
 * through an LMS connection. The common model intentionally does not contain
 * LMS-specific response shapes or credentials.
 */

export type ISO8601DateTime = string;
export type EntityId = string;
export type LMSExternalId = string;

export type SyncStatus =
  | 'never_synced'
  | 'syncing'
  | 'success'
  | 'partial_failure'
  | 'failed';

export interface User {
  id: EntityId;
  universityId: EntityId;
  createdAt: ISO8601DateTime;
  updatedAt: ISO8601DateTime;
}

export interface University {
  id: EntityId;
  name: string;
  code?: string;
  createdAt: ISO8601DateTime;
  updatedAt: ISO8601DateTime;
}

export interface LMSConnection {
  id: EntityId;
  userId: EntityId;
  universityId: EntityId;
  provider: string;
  status: 'connected' | 'reauthentication_required' | 'disconnected' | 'unknown';
  createdAt: ISO8601DateTime;
  updatedAt: ISO8601DateTime;
  lastSuccessfulSyncAt?: ISO8601DateTime;
}

export interface Course {
  id: EntityId;
  universityId: EntityId;
  connectionId: EntityId;
  externalId: LMSExternalId;
  title: string;
  term?: string;
  status: 'active' | 'inactive' | 'unknown';
  createdAt: ISO8601DateTime;
  updatedAt: ISO8601DateTime;
}

export type AssignmentType =
  | 'standard_assignment'
  | 'quiz'
  | 'external_tool'
  | 'unknown';

export type DeadlineState =
  | 'scheduled'
  | 'none'
  | 'indeterminate'
  | 'exempt';

export type SubmissionState =
  | 'not_submitted'
  | 'submitted'
  | 'indeterminate'
  | 'exempt';

export type GradingState =
  | 'not_graded'
  | 'graded'
  | 'returned'
  | 'indeterminate'
  | 'exempt';

export interface Assignment {
  id: EntityId;
  courseId: EntityId;
  connectionId: EntityId;
  externalId: LMSExternalId;
  title: string;
  description?: string;
  type: AssignmentType;
  deadline: {
    state: DeadlineState;
    dueAt?: ISO8601DateTime;
    acceptsUntil?: ISO8601DateTime;
  };
  status: 'active' | 'closed' | 'cancelled' | 'unknown';
  createdAt: ISO8601DateTime;
  updatedAt: ISO8601DateTime;
}

export interface Submission {
  id: EntityId;
  assignmentId: EntityId;
  userId: EntityId;
  connectionId: EntityId;
  externalId?: LMSExternalId;
  submissionState: SubmissionState;
  submittedAt?: ISO8601DateTime;
  gradingState: GradingState;
  gradedAt?: ISO8601DateTime;
  score?: number;
  maxScore?: number;
  isMissing?: boolean;
  updatedAt: ISO8601DateTime;
}

export interface Announcement {
  id: EntityId;
  universityId?: EntityId;
  courseId?: EntityId;
  connectionId: EntityId;
  externalId: LMSExternalId;
  title: string;
  body?: string;
  publishedAt?: ISO8601DateTime;
  expiresAt?: ISO8601DateTime;
  readState: 'unread' | 'read' | 'indeterminate';
  createdAt: ISO8601DateTime;
  updatedAt: ISO8601DateTime;
}

export type SyncResource =
  | 'courses'
  | 'assignments'
  | 'submissions'
  | 'announcements';

export interface SyncState {
  connectionId: EntityId;
  userId: EntityId;
  resource: SyncResource;
  status: SyncStatus;
  fetchedCount: number;
  startedAt: ISO8601DateTime;
  completedAt?: ISO8601DateTime;
  lastSuccessfulSyncAt?: ISO8601DateTime;
  errorCode?: string;
  errorMessage?: string;
}

export interface NotificationPreference {
  id: EntityId;
  userId: EntityId;
  assignmentRemindersEnabled: boolean;
  announcementNotificationsEnabled: boolean;
  reminderLeadMinutes?: number[];
  quietHours?: {
    start: string;
    end: string;
  };
  createdAt: ISO8601DateTime;
  updatedAt: ISO8601DateTime;
}
