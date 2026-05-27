# TechCache

技術記事・ドキュメント・コードスニペット等の Web ページをローカルにキャッシュし、
後から検索・参照できる Chrome 拡張機能 (Manifest V3) です。

> Phase 1 MVP のスキャフォールド段階です。要件は [`docs/requirements.md`](docs/requirements.md) を参照してください。

## 主な機能 (Phase 1)

- 現在のタブの URL / タイトル / メモを保存
- 保存済みエントリの一覧表示・キーワード検索
- 個別削除 / オプションページからの全削除
- JSON エクスポート / インポート
- `chrome.storage.local` によるローカル永続化

## ディレクトリ構成

```
TechCache/
├── manifest.json
├── icons/                       # 自動生成プレースホルダ
├── _locales/ja/messages.json
├── src/
│   ├── background/
│   │   ├── service-worker.js    # メッセージハンドラ
│   │   └── storage.js           # storage I/O
│   ├── popup/                   # ツールバーポップアップ UI
│   │   ├── popup.html
│   │   ├── popup.css
│   │   └── popup.js
│   └── options/                 # オプションページ
│       ├── options.html
│       ├── options.css
│       └── options.js
├── scripts/
│   └── generate-placeholder-icons.py
└── docs/
    └── requirements.md
```

## ローカルでの読み込み手順

1. Chrome で `chrome://extensions` を開く
2. 右上の「デベロッパーモード」を ON にする
3. 「パッケージ化されていない拡張機能を読み込む」をクリック
4. このリポジトリのルートディレクトリを選択

ビルドステップは不要 (素の JS / HTML / CSS で動作)。

## アイコンの再生成

```sh
python3 scripts/generate-placeholder-icons.py
```

Phase 2 以降で正式なアートワークに置き換える予定。

## ライセンス

未定 (Phase 1 完了時に決定)
