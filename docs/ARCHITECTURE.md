# unio. ARCHITECTURE

最終更新: 2026-12-10

## 現在の技術構成

- クライアント: React Native 0.88.2
- フレームワーク: Expo 58、Expo Router
- 言語: TypeScript 6.0
- iOS優先、将来Android対応
- Webテンプレートを含むが、現フェーズの優先対象ではない
- Supabase: データ基盤候補（暫定採用）
- バージョン管理: GitHub（暫定運用）

## 現在のディレクトリ方針

- `src/app/`: 画面・レイアウトルート
- `src/components/`: 再利用可能なUIコンポーネント
- `src/constants/`: テーマ等の定数
- `src/hooks/`: React Hooks
- `assets/`: アイコン、画像等の静的リソース
- `docs/`: プロジェクトドキュメント
- `.github/`: AI共通ルール等

AGENTS.mdのExpo Routerルールを優先する。

## 想定レイヤー

実装時には次の責務分離を基本とする。

1. Presentation: Expo Router画面、コンポーネント。
2. State: クライアント状態と画面固有状態。
3. Domain: 課題、期限、通知、大学情報のビジネスルール。
4. Data: Supabase、キャッシュ、将来の大学連携アダプター。
5. Integration: 大学ポータル/LMS連携。方式確定後に実装。

## データ方針（暫定）

- 認証済み利用者ごとに課題・通知設定を管理する。
- 大学固有の取得結果は共通スキーマへ正規化する。
- 大学連携方式ごとにアダプターを分離する。
- オフライン表示や同期状態は将来検討する。

推奨エンティティ案:

- `users`
- `universities`
- `courses`
- `assignments`
- `reminder_settings`
- `sync_states`

正式スキーマは設計承認後に定義する。

## 大学ポータル連携（未確定）

- クライアント直接連携かサーバー連携か未確定。
- OAuth等の利用可否は大学側仕様と検証結果に依存。
- 認証情報の保存禁止を前提として連携方式を選定する。
- 公式APIがない場合、スクレイピング等を未検証で実装可能とみなさない。

## セキュリティ境界

- クライアントに秘密値を埋め込まない。
- Supabaseキーは公開クライアントキーとサービスロールキーを区別する。
- サーバーのみが扱うべき秘密情報はクライアントへ配布しない。
- Row Level Securityをデータ設計時に検討する。

## ビルド方針

- Expo Continuous Native Generationを前提にする。
- ネイティブディレクトリは手動編集しない。
- ネイティブ機能はapp.jsonまたはconfig pluginで設定する。
- ネイティブライブラリ追加時はdevelopment buildの必要性を確認する。

## 未確定事項

- Supabase認証と通知基盤の最終採用。
- 課題同期ジョブの実行環境。
- バックグラウンド更新方式。
- Android固有のビルド設定。
- 監視、分析、エラー報告基盤。
