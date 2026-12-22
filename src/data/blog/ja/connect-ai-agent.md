---
author: Velxio
pubDatetime: 2026-08-26T14:44:38Z
title: "Claude CodeまたはCodexをVelxioプロジェクトに接続する"
translationKey: connect-ai-agent
featured: true
draft: false
tags:
  - お知らせ
  - ai
  - エージェント
  - claude-code
  - codex
  - mcp
  - pro
description: "Velxio Proでは、保存したプロジェクトに独自のAIエージェント（Claude CodeまたはOpenAI Codex）をMCP経由で接続できるようになりました。エージェントがターミナルから回路を組み立て、ファームウェアを書き込み、その様子がVelxioキャンバスにライブで表示されます。"
ogImage: "/blog/blog-shots/features/connect-ai-agent/modal.webp"
---

Velxioには以前からアプリ内AIエージェントが搭載されています。回路を依頼すると部品を配置し、配線し、スケッチを書いて実行してくれます。今回、その仕組みを逆転させます。**Connect AI agent**を使えば、_あなた自身の_エージェント — ターミナルで既に実行している**Claude Code**や**OpenAI Codex** — が、保存済みのVelxioプロジェクトにアクセスし、キャンバス上でライブに回路を組み立ててくれます。

これは[MCP](https://modelcontextprotocol.io)（Model Context Protocol）を介して動作します。Velxioは回路とコードのツールをMCPサーバーとして公開し、単一プロジェクトにスコープされたトークンを使ってエージェントを接続します。

![VelxioのConnect AI agentモーダル：Claude CodeとCodexのタブ、ワンライナーのセットアップコマンド、Revokeボタン付きのアクティブな接続](/blog/blog-shots/features/connect-ai-agent/modal.webp)

## なぜ独自エージェントを接続するのか？

アプリ内エージェントは、Velxio内で作業しているときには最適です。しかし、多くの人はターミナルで作業しており、より大きなプロジェクト（ファームウェアのリポジトリ、ハードウェアの立ち上げ、授業の課題など）の最中に、回路とスケッチを同じセッション内で、他の作業と一緒にまとめたいと考えています。今や、既に会話しているエージェントが、ボード、配線、シミュレーターを処理しながら、Velxioでハードウェア部分を担当できるようになりました。

## 仕組み：3つのステップ

1. Velxioで**プロジェクトを保存**します（エージェントは保存済みプロジェクトに接続します）。
2. **File → Connect AI agent (Claude/Codex)** を開き、CLIを選択して、**Generate connection token**をクリックします。
3. 表示されたワンライナーを実行します：

   ```bash
   claude mcp add --transport http velxio https://velxio.dev/api/pro/mcp \
     --header "Authorization: Bearer vlxmcp_your_token_here"
   ```

   （Codexユーザーには、代わりに`~/.codex/config.toml`のスニペットが表示されます。）

あとは、ターミナルから指示するだけです：

> _"velxioツールを使って、HC-SR04をボードに配線し、シリアルで距離を出力するファームウェアを書いてください。"_

エージェントはVelxioの全ツールセット（コンポーネントの追加と配線、ボードの追加、ブレッドボードへの部品配置、スケッチの作成と編集、回路の検証）に加えて、アプリ内エージェントが使用するコンポーネントごとの**スキル**を利用できるため、SSD1306やDHT22の正確なピン名を推測ではなく正確に把握できます。すべての変更は数秒以内に開いているVelxioキャンバスに反映されます。完了したら、**Run**を押します。

## CLIに貼り付けても安全な設計

サードパーティ製ツールに渡すトークンは、限定されたものである必要があります。そのため、以下の仕様になっています：

- **単一プロジェクトにスコープ** — 他のプロジェクトやアカウントには一切アクセスできません。
- **ハッシュ化して保存、表示は一度だけ** — Velxioはトークンのハッシュのみを保持します。
- **即時失効可能** — モーダルにはすべてのライブ接続が**Revoke**ボタンと**Revoke all**アクション付きで一覧表示されます。
- **有効期限付き** — すべてのトークンは90日後に失効します。

万一トークンが意図しない場所に漏れた場合でも、ワンクリックで無効化できます。

## 利用可能プラン

Connect AI agentは**Velxio Pro**（月額$19）の一部です。アプリ内の[アシスタント](https://velxio.dev/docs/ai/overview/)にProは必要ありません。Freeプランでは質問に答えて手順を提案し（「質問する」と「プラン」）、Makerプラン以上では回路の組み立ても行い、教えてくれます（AutoとTutor）。

- 完全なチュートリアル：[Connect Claude Code or Codex](https://velxio.dev/docs/ai/connect-external-agent/)
- [プランを見る](https://velxio.dev/pricing)

プロジェクトを開いて、エージェントを接続し、ビルドさせましょう。
