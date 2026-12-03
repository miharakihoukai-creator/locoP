#!/usr/bin/env python3
"""クラファン用アプリ（cf/index.html）を組み立てる。

    python3 tools/build_cf.py            # リポジトリのルートで実行 → cf/index.html を作り直す
    python3 tools/build_cf.py 通常版index.html cf_app.js 出力先.html

通常版（index.html）から次の部品を「そのまま」取り込み、クラファン用の画面の流れ
（tools/cf_app.js）と組み合わせて 1 ファイルにします。
  ・機種リスト（window.LOCOP_DEVICES）
  ・共通ヘルパー（bgName / 郵便番号→住所 / 端末への保存 / 画質の警告 / 保存・シェア）
  ・スタイル（CSS）
  ・ケースの描画と、写真の当たり判定
だから「機種を追加する」「色や見た目を変える」は通常版を直してからこのスクリプトを
実行するだけで、クラファン用にも同じ内容が入ります。
"""
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
normal_path = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "index.html")
app_path = sys.argv[2] if len(sys.argv) > 2 else os.path.join(HERE, "cf_app.js")
out_path = sys.argv[3] if len(sys.argv) > 3 else os.path.join(ROOT, "cf", "index.html")

d = open(normal_path, encoding="utf-8").read()
app = open(app_path, encoding="utf-8").read().strip()


def between(text, start, end, what, include_start=False):
    """start と end のあいだを取り出す。どちらもちょうど 1 回だけ出てくること。"""
    assert text.count(start) == 1, f"[{what}] 開始位置が {text.count(start)} 件"
    i = text.index(start)
    j = text.find(end, i + len(start))
    assert j > 0, f"[{what}] 終了位置が見つからない"
    return text[i if include_start else i + len(start):j]


# 1) 機種リスト：最初の <script> をまるごと
registry = between(d, "<script>\n/* =====", "</script>", "機種リスト", include_start=True)[len("<script>\n"):]
assert "window.LOCOP_DEVICES" in registry

# 2) 共通ヘルパー：2 つめの <script> の先頭〜バンドル本体の手前
helpers = between(d, "</script>\n<script>\nfunction bgName(", "(()=>{var kL=Object.create;", "共通ヘルパー", include_start=True)
helpers = helpers[len("</script>\n<script>\n"):]
for name in ("function bgName(", "function lpInit(", "function lpSave(", "function lpZip(", "function lpLow(", "function lpShare(", "function lpStrip(", "function lpSendImages(", "function lpMail(", "function lpLoad(", "function lpPlace(", "function lpSync(", "function lpTap("):
    assert name in helpers, f"共通ヘルパーに {name} がない"

# 3) スタイル：バンドル内のテンプレート文字列 Qg
css = between(d, "Qg=`", "`;", "スタイル")
assert "\\" not in css and "${" not in css and ".lp-root" in css

# 4) 描画と当たり判定：印刷枠 Fo ＋ 関数群
m = re.findall(r"\bFo=\{x:[\d.]+,y:[\d.]+,w:[\d.]+,h:[\d.]+\}", d)
assert len(m) == 1, f"印刷枠 Fo が {len(m)} 件"
draw = (
    "var " + m[0] + ";\n"
    + between(d, "function oL(", "async function uL(", "描画", include_start=True) + "\n"
    + between(d, "function Zg(", "function fL(", "当たり判定", include_start=True)
)
for name in ("function oL(", "function Ku(", "function Zg(", "function dL("):
    assert draw.count(name) == 1, f"描画コードに {name} が {draw.count(name)} 件"

CF_CSS = """.lp-cf .lp-plan-price{font-size:18px}
.lp-cf .lp-plan-name small{display:block;font-family:var(--body);font-size:11px;font-weight:700;color:var(--primary-d);margin:0 0 2px -5px;line-height:1.4}
.lp-sheets{margin-bottom:8px}
.lp-sheets .lp-tab{display:flex;align-items:center;justify-content:center;gap:5px}
.lp-chips{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:0 2px 10px;font-size:11.5px;color:var(--soft-ink)}
.lp-mini.on{background:var(--ink);color:#fff;border-color:var(--ink)}
.lp-picked{font-size:12px;color:var(--soft-ink);margin:12px 2px 0;line-height:1.7}
.lp-picked b{color:var(--ink)}
.lp-copy{margin-top:12px}
.lp-final2{gap:12px}
.lp-final2 .lp-finalimg{max-width:44%}
.lp-unused{margin:0 0 14px}
"""

html = f"""<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
<meta name="apple-mobile-web-app-capable" content="yes" />
<title>LOCO-P｜CAMPFIRE リターン デザイン入稿</title>
<!--
  このファイルは tools/build_cf.py が自動で組み立てています。直接は編集しないでください。
    ・画面の流れ／リターンの内容を変える … tools/cf_app.js を直す
    ・機種の追加／見た目（色・形）を変える … 通常版 index.html を直す
  直したあと「python3 tools/build_cf.py」を実行すると、このファイルが作り直されます。
-->
<style>html,body{{margin:0;padding:0;background:#FFFDF8;-webkit-tap-highlight-color:transparent;}}#root{{min-height:100vh;}}</style>
<style>
/* ===== 通常版と同じスタイル（index.html から取り込み） ===== */{css}
/* ===== クラファン用だけの追加 ===== */
{CF_CSS}</style>
</head>
<body>
<div id="root"></div>
<noscript>このページを使うには JavaScript を有効にしてください。</noscript>
<script>
{registry}</script>
<script>
/* ===== 通常版と同じ共通ヘルパー（index.html から取り込み） ===== */
{helpers}</script>
<script>
/* ===== 通常版と同じ「ケースの描画・写真の当たり判定」（index.html から取り込み） ===== */
{draw}
</script>
<script>
{app}
</script>
</body>
</html>
"""

bad = [c for c in html if (ord(c) < 32 and c not in "\t\n\r") or c == chr(0xFFFD)]
assert not bad, f"制御文字・文字化け {len(bad)} 個"
assert html.count("</script>") == 4 and html.count("<script>") == 4, "script タグの数がおかしい"
os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
open(out_path, "w", encoding="utf-8").write(html)
print(f"cf/index.html を作成: {len(html):,} 文字（スタイル {len(css):,}／描画 {len(draw):,}／アプリ本体 {len(app):,}）")
