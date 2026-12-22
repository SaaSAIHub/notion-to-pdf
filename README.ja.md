[English](README.md) · [简体中文](README.zh-CN.md) · 日本語 · [한국어](README.ko.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Español](README.es.md) · [Tiếng Việt](README.vi.md) · [Português (Brasil)](README.pt-BR.md)

[![Notion to PDF — Chrome に追加](docs/images/ja-landing.webp)](https://chromewebstore.google.com/detail/notion-to-pdf/njhenaikdhlghmdongmhiaagpdaokfho?hl=ja)

[↓ Chrome に追加](https://chromewebstore.google.com/detail/notion-to-pdf/njhenaikdhlghmdongmhiaagpdaokfho?hl=ja)

# Notion to PDF — NotionのページをPDFで保存

議事録や企画書、旅行の予定をPDFにしておけば、オフラインでも読み返せます。Notionのページから直接書き出し、保存前にChromeの印刷プレビューで改ページを確認できます。

**ローカル処理 · サブスクリプション不要 · パソコン版 Chrome 120 以降 · 9言語対応**

![春の京都 — PDF](docs/images/ja-workspace.webp)

*架空の旅行メモから書き出したPDFです。旅程表とチェックリストは残り、Notionのツールバーは印刷されません。*

## Notion文書を印刷・閲覧しやすく

- **画像の分割を防ぐ** · 画像の改ページ設定を有効にすると、1枚の画像がページをまたいで分かれるのをできるだけ防ぎます。縦長の画像は縮小される場合があります。
- **書き出し時に折りたたみを展開** · 書き出し時に対応する折りたたみや入れ子の内容を展開します。処理後は元の開閉状態に戻します。
- **印刷倍率** · 50%～100%のプリセット倍率に対応。用紙サイズ、向き、ページ範囲はブラウザーの印刷プレビューで調整できます。

## NotionページをPDFとして保存する方法

1. [Chrome ウェブストア](https://chromewebstore.google.com/detail/notion-to-pdf/njhenaikdhlghmdongmhiaagpdaokfho?hl=ja) から拡張機能をインストールし、Notionのタブを再読み込みします。
2. 文書をフルページで開き、拡張機能のアイコンをクリックして印刷オプションを調整します。
3. 右上の「**PDF に書き出す**」をクリックします。タブは開いたままにし、警告が表示されたら内容を確認します。
4. ブラウザーの印刷プレビューで「PDFに保存」を選び、レイアウトを確認して保存します。

![春の京都 — PDF に書き出す](docs/images/ja-export.webp)

*サンプルページの右上にある赤丸が、拡張機能の書き出しボタンです。*

## 設定は次回もそのまま

![印刷オプション — 言語を選択](docs/images/ja-settings.webp)

言語と印刷設定はこの端末に自動保存されます。表示言語を切り替えても文書の言語は変わりません。 設定の保存には Chrome の `storage` 権限を使います。表示言語は既定でブラウザーの言語に合わせますが、手動でも選べます。

**初期設定** · 画像の分割を防ぐ (オン) · 書き出し時に折りたたみを展開 (オフ) · 印刷倍率 (100%)

## 印刷のヒント

- 読み取れない内容があれば印刷前に通知します。データベース、保護された画像、外部埋め込みには制限があります。
- Chromeの印刷倍率は拡張機能の倍率に重ねて適用されます。拡張機能の倍率だけを使う場合は、Chrome側を100%にしてください。

## ローカル処理とプライバシー

**Notion** · `app.notion.com` · `notion.so` · `notion.site`

本文はローカルで処理し、外部の変換サービスには送信しません。Notionページや画像の読み込みでは、元の配信元にアクセスする場合があります。 [拡張機能のプライバシーポリシーを見る](https://cdn.pdftranslator.org/tam/cdn/chrome-notion-to-pdf-ext/privacy-policy.html)

## PDFを翻訳したいときは

[PDFTranslator.org](https://pdftranslator.org/ja) へのリンクを開くと、別のサービスに移動します。リンクには文書の内容は含まれません。保存したPDFをアップロードするかどうかはご自身で選べます。

## ソースからビルド

Node.js 22+ · npm

```sh
npm ci
npm run build
```

`chrome://extensions` でデベロッパーモードを有効にし、「パッケージ化されていない拡張機能を読み込む」で `dist` を選びます。以下のコマンドでテストを実行し、ZIPファイルを作成できます。

```sh
npx playwright install chromium
npm run check
npm run zip
```

[更新履歴](CHANGELOG.md)
