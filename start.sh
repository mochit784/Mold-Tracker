#!/bin/bash
# MoldTimeTracker 起動スクリプト
cd "$(dirname "$0")"

echo "📦 依存パッケージをインストール中..."
pip install -r requirements.txt -q

echo ""
echo "🚀 サーバーを起動します  →  http://localhost:8000"
echo "   停止: Ctrl+C"
echo ""

uvicorn main:app --reload --host 0.0.0.0 --port 8000
