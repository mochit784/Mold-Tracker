#!/bin/bash
# MoldTimeTracker 外部公開用起動スクリプト
# このスクリプトを実行すると、同じWi-Fiに繋がっていないスマホからもアクセス可能になります。

cd "$(dirname "$0")"

# 1. サーバーをバックグラウンドで起動
echo "📦 準備中..."
pip install -r requirements.txt -q

echo "🚀 1. ローカルサーバーを起動しています..."
# ログを出しつつバックグラウンド実行
uvicorn main:app --host 127.0.0.1 --port 8000 > /dev/null 2>&1 &
SERVER_PID=$!

# スクリプト終了時にサーバープロセスも確実に落とす
trap "kill $SERVER_PID; echo 'サーバーを停止しました。'; exit" INT TERM EXIT

sleep 2 # 起動待ち

echo "🌐 2. 外部公開用URL（トンネル）を発行しています..."
echo "------------------------------------------------------------"
echo "【重要】"
echo "1. 画面に表示される 'https://xxxx.lhr.life' というアドレスをコピーしてください。"
echo "2. スマホのブラウザにそのアドレスを貼り付けてアクセスしてください。"
echo "3. 初めて実行する場合、接続の確認 (yes/no) が出たら 'yes' と入力してください。"
echo "------------------------------------------------------------"
echo "接続を待機中..."
echo ""

# 2. SSHトンネルを開始 (localhost.run)
# このコマンドを実行すると、画面に公開URLが表示されます。
ssh -R 80:localhost:8000 nokey@localhost.run
