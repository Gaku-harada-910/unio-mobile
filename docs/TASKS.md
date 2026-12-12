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

### TASK-007: LMS非依存ドメイン型の整備

- 状態: DONE
- 優先度: 高
- 対象:
  - `src/types/domain.ts`
  - `docs/DECISIONS.md`
- 完了内容:
  - 指定された9型と共通列挙型を定義した。
  - LMS側IDと内部IDを分離した。
  - 課題・授業をIDで関連付けた。
  - 提出状態と採点状態を分離した。
  - 期限なし・判定不能・提出免除を表現した。
  - 提出期限と受付終了日時を分離した。
  - 認証トークンや大学パスワードを含めない設計を維持した。
  - 同期成功件数と失敗・空状態を区別できる構造とした。
- 未確認:
  - アナウンス取得仕様。
  - LMS固有項目の正規化範囲。

## TODO

### TASK-002: 慶應義塾大学ポータル連携調査

- 状態: TODO
- 優先度: 最高
- 前提承認: 大学側の利用規約と認証制限を確認する。
- 成果物:
  - 正式な連携方式
  - 認証フロー案
  - 課題取得可能項目

### TASK-003: 提出状況判定エンジンの構築

- 状態: DONE
- 優先度: 高
- 対象:
  - `src/domain/submission-status.ts`
  - `src/domain/submission-status.test.ts`
- 完了内容:
  - 提出状況、採点状況、期限状況、提出受付状況を独立して判定する純粋関数を実装した。
  - 現在時刻を引数で受け取り、再現可能な判定にした。
  - 提出免除、遅延提出、期限なし、不正日時、外部ツール、矛盾データの安全側判定を実装した。
  - 架空データによる指定テストケースを作成した。
- 未検証:
  - LMS固有入力からの正規化方法。
  - アナウンス取得仕様。

### TASK-003-B: 自動テスト環境の構築

- 状態: DONE（解決済み）
- 優先度: 高
- 対象:
  - `package.json`
  - `package-lock.json`
  - `jest.config.js`
  - `docs/TASKS.md`
- 導入ライブラリ:
  - `jest-expo`: 58.0.16
  - `jest`: 30.5.2
  - `@types/jest`: 30.0.0
- 設定:
  - `jest-expo` presetを使用
  - `*.test.ts` / `*.test.tsx`をテスト対象に設定
  - `npm test`スクリプトを追加
- 検証結果:
  - `npm test -- --runInBand`を実行
  - テストスイート: 1件失敗
  - テスト件数: 0件
  - 成功: 0件、失敗: 1スイート、スナップショット: 0件
- 停止理由:
  - `src/domain/submission-status.test.ts`にはJestの`test` / `it` / `describe`宣言がなく、テストスイートとして認識されなかった。
  - テストファイルの期待値や判定エンジン本体は変更していない。
  - 指定変更範囲外のため、テストファイル変換や追加修正は実施せず停止した。
- 未実施:
  - なし。TASK-003-C完了後にJestテストと型チェックを実行済み。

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

### TASK-003-C: Jestテスト形式への変換

- 状態: DONE
- 優先度: 高
- 対象:
  - `src/domain/submission-status.test.ts`
- 完了内容:
  - 既存の架空テストケースをJestの`test.each`へ変換した。
  - 判定エンジン本体と既存テストの期待値は変更していない。
- 検証結果:
  - 最終検証: 32テストすべて成功。
  - テストスイート: 1件成功。
- 解決済み: TASK-003-CでJest形式へ変換し、テスト実行と型チェックを完了した。

### TASK-003-D: データ基盤・判定エンジンの最終レビュー

- 状態: DONE
- 優先度: 高
- レビュー対象:
  - ドメイン型、提出状況判定、テスト、Jest設定、意思決定、タスク記録。
- 結果:
  - 提出受付終了と提出期限の分離を高優先度指摘として記録。
  - 厳密な日時検証と境界テスト不足を指摘。
  - TASKS進捗記録の不整合を指摘。
  - 認証情報・個人データの混入は検出しなかった。

### TASK-003-E: 最終レビュー指摘事項の修正

- 状態: DONE
- 優先度: 高
- 対象:
  - `src/domain/submission-status.ts`
  - `src/domain/submission-status.test.ts`
  - `docs/TASKS.md`
- 修正内容:
  - 提出期限と受付終了日時を分離し、受付終了日時が不明な場合は`indeterminate`とした。
  - 明示的な受付終了日時と受付開始・終了日時の矛盾を安全判定にした。
  - 不正なISO 8601日時、存在しない月日、うるう年、時刻範囲、タイムゾーンなしを判定不能として処理した。
  - UTCとタイムゾーンオフセット、小数秒を検証可能にした。
  - 指定された15テストケースを既存17テストへ追加した。
- 検証結果:
  - `npm test -- --runInBand`：テストスイート1件成功、テスト32件成功、失敗0件。
  - `npx tsc --noEmit`：エラーなし。
- 残存課題:
  - 複数LMS固有データの正規化検証。
