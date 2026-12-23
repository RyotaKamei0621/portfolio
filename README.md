# 亀井 涼太 | Ryota KAMEI

[ポートフォリオを見る](https://ryotakamei0621.github.io/portfolio/)

研究と開発の実績をまとめた個人サイトです。GitHub Pages で公開しています。

## 掲載内容

- [About Me](https://ryotakamei0621.github.io/portfolio/#about) — 所属、研究テーマ、資格、主な実績
- [Research](https://ryotakamei0621.github.io/portfolio/#research) — 上肢の日常動作想起の判別に向けた基礎的検討、第13回日本BMI研究会での口頭発表
- [Works](https://ryotakamei0621.github.io/portfolio/#works) — [自律ゲーム実況AITuber「アスカ」](https://ryotakamei0621.github.io/portfolio/#work-asca)、[NTTドコモ インターンシップ](https://ryotakamei0621.github.io/portfolio/#work-docomo)、[InnerRank](https://ryotakamei0621.github.io/portfolio/#work-inner)
- [Other Works](https://ryotakamei0621.github.io/portfolio/#more) — [一人称ホラーゲーム「研究事件」](https://ryotakamei0621.github.io/portfolio/#work-kenkyu)、会話型AITuber、画像処理ツール、解説動画など
- [Contact](https://ryotakamei0621.github.io/portfolio/#contact) — 連絡先

## ファイル構成

| 場所 | 内容 |
| --- | --- |
| `index.html` | ページ本体。作品詳細の本文は各作品に対応する `template` 内にあります。 |
| `assets/site.css` | 配色、レイアウト、モバイル表示 |
| `assets/site.js` | 作品詳細、動画の再生と拡大、右下の顔の動き |
| `assets/captions.js` | アスカの日本語字幕。各クリップの冒頭からの秒数で指定します。 |
| `assets/research/` | 3動作の比較動画、電極位置と解析対象の図 |
| `assets/works/` | 作品の画像と動画、再生前の静止画 |
| `assets/avatar/` | 右下に表示する顔の画像 |
| `assets/fonts/` | 使用する文字を収録した [Cinzel](assets/fonts/cinzel-OFL.txt) と [Noto Sans JP](assets/fonts/noto-sans-jp-OFL.txt) |
| `img/` | 以前のサイトの素材 |

## ローカルでの確認

ビルドは不要です。リポジトリのルートで次のコマンドを実行し、[ローカルのページ](http://127.0.0.1:8000/) を開きます。

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

作品の詳細は `#work-作品ID` で直接開けます。たとえば [場繋ぎコメントの実演](https://ryotakamei0621.github.io/portfolio/#work-asca-2) には `#work-asca-2` を使います。
