# ローカル起動・公開手順（α3.26）

## ローカル

1. プロジェクトルートで `npm install`（ColyseusとWebSocket transportを導入）。
2. `npm run server` でポート2567の対戦サーバー起動。HTTPルートは簡易ステータスJSONを返す。
3. 別ターミナルで `python -m http.server 8000`、2つのブラウザ画面から http://localhost:8000/ を開き、ルームIDで参加する。
4. ロビー、準備完了、命令、切断・再接続、再戦を確認する。

## GitHub Pages / Render

- github ZIP の中身をリポジトリの公開ルートに置く。公開用HTML、src、data、server、package.json、render.yaml は同じ版を使う。
- Render側の付属定義 render.yaml は `npm install` / `npm run server`、healthCheckPath / を指定している。既存サービスがある場合は設定値とログを確認する。
- 公開クライアントの WebSocket URL は src/network-config.js の ONLINE_SERVER。別のサービスURLで運用する場合はそこを更新する。HTTPS公開ではwssの接続先を設定。
- 3DレンダラーとオンラインSDKは外部配信URLからロードするため、公開環境のアクセスも検証する。
- Pagesとサーバーの公開版を揃え、2端末の通常プレイ・切断復帰・再戦を確認する。

この手順は収録設定に基づく。今回の作業で実際に公開や既存サービスの更新を行ったわけではない。
