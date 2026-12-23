# Factory Card Game 4.8.0-alpha.3.46（公開用）

このZIPはGitHub Pages / Render向けの公開用ビルドです。ゲームの開発、バランス変更、CSS・カード外観の修正は **full ZIP** のソースで行い、毎回そこから公開用を生成してください。

## 起動

プロジェクトルートで `python -m http.server 8000` を実行し、http://localhost:8000/ を開きます。

- `src/app.js` は自動生成したブラウザ用JavaScriptです。
- `src/style.css` と `src/menu.css` は生成済みのCSSです。
- `src/network-config.js` の接続先設定は独立しています。
- `assets/` に実行用画像を収録しています。
- オンラインサーバーは `npm install` の後に `npm run server` で起動します。詳細は [RENDER_DEPLOY_GUIDE.md](RENDER_DEPLOY_GUIDE.md)。
- `npm run check` で収録JSの構文を確認できます。開発用テストはfullにあります。

GitHubではZIPを展開して中身を公開ルートに置いてください。既存のリポジトリ固有設定・履歴は保持してください。旧版の配布ファイルは上書きだけでは消えないので、不要になったものを確認して整理してください。3DとオンラインSDKは外部配信ライブラリを使用します。
