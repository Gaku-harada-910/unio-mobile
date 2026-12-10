# GitHub Copilot Instructions for unio.

## 最優先ルール

- `AGENTS.md`を尊重し、上書きしない。
- 実装前に関連ドキュメントを読む: `docs/VISION.md`、`docs/REQUIREMENTS.md`、`docs/ARCHITECTURE.md`、`docs/UI_GUIDELINES.md`、`docs/SECURITY.md`、`docs/ROADMAP.md`、`docs/TASKS.md`、`docs/DECISIONS.md`。
- 指示されていない機能を追加しない。
- 既存機能を無断で変更・削除しない。
- 一度に複数の大規模変更を行わない。
- 重要な設計変更は事前承認を求める。

## Expo / React Native

- Expo SDKの主要バージョンを`package.json`の`expo`から確認する。
- Expo、EAS、React Native APIを触る前に、該当SDKバージョンの公式ドキュメントを確認する。
- Expo Routerを使用する。
- ルートは`src/app/`、非ルートのUI・ロジックはそれ以外へ配置する。
- `ios/`、`android/`が存在しない場合はContinuous Native Generationを前提とする。
- ネイティブディレクトリを手動で作成・編集しない。
- ネイティブ機能は`app.json`またはconfig pluginで設定する。
- ネイティブモジュールを追加する場合はdevelopment buildの必要性を確認する。
- 新規ライブラリは`npx expo install`を優先し、不要な依存を追加しない。

## 作業方針

- ドキュメントがある場合は関連箇所を確認してから実装する。
- 確定事項、暫定事項、未確定事項を混同しない。
- 未検証の大学連携を実現可能と断定しない。
- エラーを隠す修正や型を弱める回避をしない。
- 既存コードのスタイルと構成を尊重する。
- 変更ごとに目的、影響範囲、検証結果を明確にする。

## セキュリティ

- 大学ID・パスワードを保存しない。
- 大学側の認証制限を回避しない。
- APIキー、トークン、認証情報をコードへ直接記載しない。
- サーバー秘密情報をクライアントへ配布しない。
- 個人情報は必要最小限にする。
- ログへトークン、パスワード、大学IDを出さない。
- 大学ポータル連携は公式または許可された方式を優先する。

## 品質チェック

実装タスク完了時は、変更に応じて次を実施する。

- `npx tsc --noEmit`
- `npx expo lint`
- 必要なテスト
- 変更箇所の差分確認

テストが実行できない場合は、理由と影響を報告する。

## ドキュメント更新

- 作業完了後に関連ドキュメントを更新する。
- 技術的決定は`docs/DECISIONS.md`へ記録する。
- タスク進捗は`docs/TASKS.md`へ反映する。
- 変更履歴は`docs/CHANGELOG.md`へ反映する。

## 完了報告

日本語で次の項目を簡潔に報告する。

1. 変更内容
2. 確定事項
3. 暫定事項
4. 未確定事項
5. 発見した問題
6. 実行した検証
7. 次の推奨タスク
