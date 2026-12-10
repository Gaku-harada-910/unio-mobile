# unio. TASKS

最終更新: 2026-12-10

## Task Status

- TODO
- IN_PROGRESS
- DONE
- BLOCKED
- APPROVAL_REQUIRED

## DONE

### TASK-001: プロジェクト開発基盤の整備

- 状態: ドキュメント作成完了・最終確認未実施
- 対象:
  - docs/VISION.md
  - docs/REQUIREMENTS.md
  - docs/ARCHITECTURE.md
  - docs/UI_GUIDELINES.md
  - docs/SECURITY.md
  - docs/ROADMAP.md
  - docs/TASKS.md
  - docs/DECISIONS.md
  - docs/CHANGELOG.md
  - .github/copilot-instructions.md
- 制限: アプリ画面、既存ソース、依存関係は変更しない。

## TODO

### TASK-002: 慶應義塾大学ポータル連携調査

- 状態: TODO
- 優先度: 最高
- 前提承認: 大学側の利用規約と認証制限を確認する。
- 成果物:
  - 正式な連携方式
  - 認証フロー案
  - 課題取得可能項目

### TASK-003: Supabase検証

- 状態: TODO
- 優先度: 高
- 確認項目:
  - 認証
  - Row Level Security
  - 課題・通知設定スキーマ
  - セッション管理

### TASK-004: プッシュ通知方式の検証

- 状態: TODO
- 優先度: 高
- 確認項目:
  - Expo Notificationsまたは推奨基盤
  - iOSの権限フロー
  - バックグラウンド同期方式

### TASK-005: MVP画面設計

- 状態: APPROVAL_REQUIRED
- 優先度: 中
- 前提: ポータル連携調査完了後。
- 対象:
  - 課題一覧
  - 課題詳細
  - 通知設定
  - 同期・認証エラー

### TASK-006: テスト基盤整備

- 状態: TODO
- 優先度: 中
- 確認項目:
  - Unit test
  - Component test
  - E2Eの必要性

## BLOCKED / 未確定

- 大学ポータル連携方式。
- 正式な認証方式。
- Supabaseの本番採用。
- プッシュ通知の実装方式。
- MVP画面範囲。
