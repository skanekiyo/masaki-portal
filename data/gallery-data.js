/*
 * みんなの作品ギャラリー：作品データ（公開用）
 *
 * このファイルはそのまま公開されます。公開の許可が取れた作品だけを載せてください。
 * 許可前の作品は _private/gallery-preview-data.js（Git管理外・ローカル確認専用）に置きます。
 *
 * ■ 作品を追加する手順
 *   1. 画像のEXIF（撮影情報・位置情報）を消したWebPを images/gallery/exhibits/ に置く
 *      （トリミング・色調整・縦横の伸縮はしない）
 *   2. 下の works に1件追加する（HTMLの修正は不要）
 *
 * ■ works の項目
 *   id        英数字とハイフン。重複させない（例: "christmas-2026-001"）
 *   title     作品名。未確認なら null（表示しない）
 *   creator   作者の公開希望表示名。未確認・非公開希望なら null（表示しない）
 *   comment   作者のコメント。なければ null
 *   themes    展示テーマのid（下の themes から選ぶ。複数可）
 *   genre     ジャンルのid（下の genres から選ぶ）。未分類なら null
 *   date      掲載日 "YYYY-MM-DD"。表示しない場合は null
 *   image     画像のパス（サイトのトップからの相対パス）
 *   width / height  画像の実寸（px）。読み込み中の表示崩れを防ぐために使う
 *   alt       画像の内容を説明する代替テキスト（必須）
 *   frame     額縁の色 "wood"（木製・既定）/ "ivory"（白木）/ "dark"（濃茶）
 *   published 公開してよい場合だけ true。false の作品は表示されない
 *   link      （任意）年賀カードなど操作できる作品のページ（サイトのトップからの相対パス）。
 *             指定すると拡大表示の代わりに、そのページを開くボタンを表示する
 *   linkLabel （任意）そのボタンの文言（例: "年賀カードを開く"）
 *   linkNote  （任意）ボタンの下の注意書き（例: 音楽が流れる旨）
 *
 * ■ 展示テーマを増やす
 *   themes に1件追加する（id は英数字）。作品が1点もないテーマは自動的に表示されない。
 *   バナー画像がないテーマは、見出しと説明文だけの展示ルームになる。
 *   並び順は themes の順（新しい展示を上に置く）。
 *
 * ■ ジャンル
 *   genres に登録しておくと、作品に2種類以上のジャンルが付いた時点で
 *   ページにジャンルの絞り込みボタンが自動で表示される。
 */
window.MASAKI_GALLERY = {
  themes: [
    {
      id: "newyear",
      label: "お正月展",
      eyebrow: "New Year Exhibition",
      description: "新しい一年を迎える、心温まる作品をご紹介します。",
      banner: "images/gallery/banner-newyear.webp",
      bannerWidth: 1672,
      bannerHeight: 941
    },
    {
      id: "christmas",
      label: "クリスマス展",
      eyebrow: "Christmas Exhibition",
      description: "クリスマスを彩る、心温まる作品を集めました。",
      banner: "images/gallery/banner-christmas.webp",
      bannerWidth: 1672,
      bannerHeight: 941
    }
  ],

  genres: {
    photo: "写真",
    illustration: "イラスト",
    painting: "絵画",
    craft: "工作・手芸",
    calligraphy: "書道"
  },

  works: [
    {
      id: "newyear-2027-001",
      title: "2027年 新年のご挨拶",
      creator: null,
      comment: "扉を開いて、正木先生、惠子先生、てるちゃん、けいちゃんと一緒に新しい年を迎えましょう。初日の出とともに、新年のご挨拶をお届けします。",
      themes: ["newyear"],
      genre: null,
      date: null,
      image: "images/gallery/exhibits/newyear-2027-001.webp",
      width: 1080,
      height: 1440,
      alt: "年賀カードの最終場面。正木先生と惠子先生の前で、てるちゃんとけいちゃんが正座して新年のご挨拶をしている。上部に「2027 明けましておめでとうございます。」の文字",
      link: "gallery/newyear-2027/index.html",
      linkLabel: "年賀カードを開く",
      linkNote: "※ 音楽が流れます。カードのページで「音なしで開く」も選べます。",
      frame: "wood",
      published: true
    },
    {
      id: "newyear-2027-002",
      title: null,
      creator: null,
      comment: null,
      themes: ["newyear"],
      genre: null,
      date: null,
      image: "images/gallery/exhibits/newyear-2027-002.webp",
      width: 1199,
      height: 1312,
      alt: "羊の着ぐるみを着たペンギンのぬいぐるみが手を振る年賀状。富士山と初日の出、梅の花、門松を背景に「謹賀新年」「2027」の文字と、「本年が皆さまにとって幸せな一年となりますよう心よりお祈り申し上げます 令和九年 元旦」の挨拶文",
      frame: "wood",
      published: true
    },
    {
      id: "christmas-2026-001",
      title: null,
      creator: null,
      comment: null,
      themes: ["christmas"],
      genre: null,
      date: null,
      image: "images/gallery/exhibits/christmas-2026-001.webp",
      width: 1448,
      height: 1086,
      alt: "サンタクロースの衣装を着た二人と、サンタ服を着たペンギンのぬいぐるみ。上部に「Merry Christmas」の文字があるクリスマス作品",
      frame: "wood",
      published: true
    },
    {
      id: "christmas-2026-002",
      title: null,
      creator: null,
      comment: null,
      themes: ["christmas"],
      genre: null,
      date: null,
      image: "images/gallery/exhibits/christmas-2026-002.webp",
      width: 1213,
      height: 1297,
      alt: "サンタクロースの衣装を着たペンギンのぬいぐるみが、クリスマスツリーとプレゼントの前で手を振っている。上部に「Merry Christmas!」の文字があるクリスマス作品",
      frame: "wood",
      published: true
    }
  ]
};
