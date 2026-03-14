# Mold Work Tracker (Cloud Version)

金型製造部門向けの作業時間管理アプリです。Android スマートフォンのホーム画面に追加して、24時間どこからでも利用できます。

## 🚀 クラウド公開（デプロイ）の手順

### 1. GitHub にコードを保存する
1. [GitHub](https://github.com/) で新しいリポジトリ（例: `mold-tracker`）を作成します。
2. このフォルダのファイルをすべてアップロード（Push）してください。

### 2. Render でアプリを動かす
1. [Render.com](https://render.com/) に GitHub アカウントでログインします。
2. 「New +」→「Blueprint」を選択します。
3. 作成した GitHub リポジトリを選択します。
4. **ここが重要**: 無料枠でもデータが消えないよう、`render.yaml` の設定に基づき自動的に「専用ディスク」が割り当てられます。
5. 「Apply」を押すと、2〜3分で `https://xxx.onrender.com` という自分専用のURLが発行されます。

## 📱 スマホでの使い方
1. 発行された `https://xxx.onrender.com` にスマホでアクセスします。
2. ブラウザメニューから「ホーム画面に追加」を選択すれば、アプリとして利用開始できます！

## 🛠 開発者向け
- Backend: FastAPI (Python)
- Database: SQLite (Persistent Disk)
- Frontend: Vanilla JS (PWA 対応)
