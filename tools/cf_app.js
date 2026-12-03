/* ===================================================================
   LOCO-P クラファン用（リターン入稿）アプリ本体
   -------------------------------------------------------------------
   見た目（CSS）・機種リスト・ケースの描画・写真の当たり判定・共通機能は
   通常版 index.html から build_cf.py が取り込みます。このファイルには
   クラファン用に固有の「画面の流れ」だけを書いています。
   リターンが変わったら REWARDS を直して build_cf.py を実行してください。
   =================================================================== */
(function () {
"use strict";

/* ============ 設定（変えるのは基本ここだけ） ============ */
var IMGBB_KEY = "dd1bf14593abaa5519ccffd61a022aab";
var W3F_KEY = "b113d10b-f725-49e9-b41b-b8a401260d53";
var SHOP = {
  name: "LOCO-P（株式会社さむらい）",
  email: "mihara@kihoukai.or.jp",
  ig: "https://www.instagram.com/loco_p.official/"
};

/* リターン一覧（CAMPFIRE 第2弾 2026/10/22〜11/30）
   cases = ケース本体の個数 / sheets = 着せ替えシートの枚数
   cases が 0 のものは「すでにケースをお持ちの方」向け → お持ちのケースの機種を聞く */
var REWARDS = [
  { id: "a2500", price: "2,500円", name: "【超早割限定10個】はじめてセット",          note: "クリアケース1コ＋着せ替えシート1枚", cases: 1, sheets: 1 },
  { id: "b2500", price: "2,500円", name: "【超早割】リピーターセット",                note: "着せ替えシートのみ2枚／すでにケースをお持ちの方", cases: 0, sheets: 2 },
  { id: "a2700", price: "2,700円", name: "【早割・限定20個】はじめてセット",          note: "クリアケース1コ＋着せ替えシート1枚", cases: 1, sheets: 1 },
  { id: "b2800", price: "2,800円", name: "【クラファン特別価格】リピーターセット",    note: "着せ替えシートのみ2枚／すでにケースをお持ちの方", cases: 0, sheets: 2 },
  { id: "a3000", price: "3,000円", name: "【通常応援】はじめてセット",                note: "クリアケース1コ＋着せ替えシート1枚", cases: 1, sheets: 1 },
  { id: "c3000", price: "3,000円", name: "【超早割】着せ替え体験セット",              note: "クリアケース1コ＋着せ替えシート2枚", cases: 1, sheets: 2 },
  { id: "c3800", price: "3,800円", name: "【早割】着せ替え体験セット",                note: "クリアケース1コ＋着せ替えシート2枚", cases: 1, sheets: 2 },
  { id: "c4000", price: "4,000円", name: "【クラファン特別価格】着せ替え体験セット",  note: "クリアケース1コ＋着せ替えシート2枚", cases: 1, sheets: 2 },
  { id: "d5000", price: "5,000円", name: "【ペア割り・限定20個】",                    note: "クリアケース2コ＋着せ替えシート2枚／ご家族やお友だちと", cases: 2, sheets: 2 }
];

/* ここから下は通常版と同じ値（通常版を変えたら合わせる） */
var PALETTE = ["#FFFFFF", "#000000", "#3FA9F5", "#FF8FB1", "#19C3A6", "#FFE08A"];
var MAX_PHOTOS = 5;      // 1枚のシートに置ける写真の数
var STAGE_H = 360;       // 編集画面のケースの高さ(px)
var OUT_H = 1300;        // 仕上がりイメージの高さ(px)
var MIN_SCALE = 0.15, MAX_SCALE = 4;
var STEPS = ["返礼品", "機種", "写真", "お届け先", "入稿"];   // 4文字以上は2行に折れるので短く
var DEVICES = window.LOCOP_DEVICES || [];

/* ============ 小さな部品 ============ */
var ICONS = {
  camera: '<path d="M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4z"/><circle cx="12" cy="13" r="3"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  left: '<path d="m15 18-6-6 6-6"/>',
  right: '<path d="m9 18 6-6-6-6"/>',
  plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
  rotate: '<path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/>',
  send: '<path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"/><path d="m21.854 2.147-10.94 10.939"/>',
  phone: '<rect width="14" height="20" x="5" y="2" rx="2" ry="2"/><path d="M12 18h.01"/>',
  trash: '<path d="M10 11v6"/><path d="M14 11v6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  upload: '<path d="M12 3v12"/><path d="m17 8-5-5-5 5"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>',
  zoomIn: '<circle cx="11" cy="11" r="8"/><line x1="21" x2="16.65" y1="21" y2="16.65"/><line x1="11" x2="11" y1="8" y2="14"/><line x1="8" x2="14" y1="11" y2="11"/>',
  zoomOut: '<circle cx="11" cy="11" r="8"/><line x1="21" x2="16.65" y1="21" y2="16.65"/><line x1="8" x2="14" y1="11" y2="11"/>'
};
function icon(name, size, cls) {
  return '<svg xmlns="http://www.w3.org/2000/svg" width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide' + (cls ? " " + cls : "") + '" aria-hidden="true">' + ICONS[name] + "</svg>";
}
function esc(s) {
  return (s == null ? "" : String(s)).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function uid() { return "L" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
function $(sel) { return document.querySelector(sel); }
function $$(sel) { return [].slice.call(document.querySelectorAll(sel)); }
function on(sel, type, fn) { $$(sel).forEach(function (el) { el.addEventListener(type, fn); }); }
function allModels() { var a = []; DEVICES.forEach(function (g) { g.models.forEach(function (m) { a.push(m); }); }); return a; }
function findModel(name) { var r = null; allModels().forEach(function (m) { if (!r && m.name === name) r = m; }); return r; }
function field(label, req, inner) {
  return '<div class="lp-field"><label class="lp-label">' + esc(label) + (req ? "<i>必須</i>" : "") + "</label>" + inner + "</div>";
}
function li(k, v) { return '<div class="lp-li"><span>' + esc(k) + "</span><b>" + (v || "—") + "</b></div>"; }

/* ============ 状態 ============ */
var $root = document.getElementById("root");
var S;
function fresh() {
  return {
    step: 1, reward: null, tab: DEVICES.length ? DEVICES[0].id : "", models: [], sheets: [], spare: [], cur: 0,
    form: lpInit({ name: "", mail: "", method: "LINE", contact: "", zip: "", address: "", notes: "" }),
    orderNo: "", finals: [], sending: false, sent: false, warn: "", err: "", loading: false
  };
}
function sheetsOnly() { return !!(S.reward && S.reward.cases === 0); }
function maxModels() { return S.reward ? (sheetsOnly() ? S.reward.sheets : S.reward.cases) : 1; }
function filled(i) { return !!(S.sheets[i] && S.sheets[i].layers.length); }
function sheet() { return S.sheets[S.cur]; }
function curLayer() { var sh = sheet(), r = null; if (sh) sh.layers.forEach(function (L) { if (L.id === sh.sel) r = L; }); return r; }
function rewardLabel() { return S.reward.price + "｜" + S.reward.name + "（" + S.reward.note + "）"; }

/* ケース本体の個数を、えらんだ機種に割りふる（1機種なら全部、2機種なら1コずつ…） */
function distribute() {
  var n = S.models.length; if (!n) return;
  if (sheetsOnly()) { S.models.forEach(function (m) { m.qty = 1; }); return; }
  var total = S.reward.cases, base = Math.floor(total / n), extra = total % n;
  S.models.forEach(function (m, i) { m.qty = base + (i < extra ? 1 : 0); });
}
/* リターンの枚数ぶんのシートを用意し、機種を割り当てる。
   ・いま選ばれている機種のシートは、そのまま（作ったデザインの機種を勝手に入れ替えない）
   ・外された機種のシート／新しいシートだけ、シートのいちばん少ない機種に割り当てる
   ・シートが1枚もない機種があれば、まだ写真のないシートを回す
   ・リターンを替えて余ったシートは捨てずに取っておき、枚数が戻ったら元に戻す */
function ensureSheets() {
  var n = S.reward.sheets, names = S.models.map(function (m) { return m.name; });
  while (S.sheets.length > n) S.spare.unshift(S.sheets.pop());
  while (S.sheets.length < n) S.sheets.push(S.spare.shift() || { model: null, layers: [], bg: "#FFFFFF", sel: null });
  var count = function (name) { return S.sheets.filter(function (sh) { return sh.model === name; }).length; };
  var least = function () {
    var best = names[0];
    names.forEach(function (x) { if (count(x) < count(best)) best = x; });
    return best;
  };
  S.sheets.forEach(function (sh) { if (names.indexOf(sh.model) < 0) setSheetModel(sh, least()); });
  names.forEach(function (name) {
    if (count(name) > 0) return;
    var free = null;
    S.sheets.forEach(function (sh) { if (!free && !sh.layers.length && count(sh.model) > 1) free = sh; });
    if (free) setSheetModel(free, name);
  });
  if (S.cur >= n) S.cur = 0;
}
/* シートの機種を替える。写真があれば、枠いっぱいの写真が枠いっぱいのままになるよう倍率を直す */
function setSheetModel(sh, name) {
  var a = sh.model ? findModel(sh.model) : null, b = findModel(name);
  if (a && b && a.ratio !== b.ratio && sh.layers.length) sh.layers = lpRefit(sh.layers, a.ratio, b.ratio);
  sh.model = name;
}
/* えらんだ機種のうち、シートが1枚も割り当てられていないもの */
function unusedModels() {
  return S.models.filter(function (m) { return !S.sheets.some(function (sh) { return sh.model === m.name; }); })
    .map(function (m) { return m.name; });
}
function stageSize(m) { return { W: Math.round(STAGE_H * m.ratio), H: STAGE_H }; }

/* ============ 画面の組み立て ============ */
function render(animate) {
  $root.innerHTML = '<div class="lp-root lp-cf">' + head() +
    '<main class="lp-main"><section class="lp-sec"' + (animate ? "" : ' style="animation:none"') + ">" + body() + "</section></main>" +
    foot() + "</div>";
  bind();
  sync();
  if (animate) window.scrollTo(0, 0);
}
function head() {
  var pips = STEPS.map(function (name, i) {
    var n = i + 1, cls = n === S.step ? " on" : (n < S.step ? " done" : "");
    return '<div class="lp-pip' + cls + '"><span>' + (n < S.step ? icon("check", 12) : n) + "</span>" + esc(name) + "</div>";
  }).join("");
  return '<header class="lp-head"><div class="lp-brand"><span class="lp-dot"></span><b>LOCO-P</b><span class="lp-tag">クラファン リターン入稿</span></div><div class="lp-steps">' + pips + "</div></header>";
}
function body() {
  return [null, bodyReward, bodyModel, bodyPhoto, bodyShip, bodyConfirm][S.step]();
}
function foot() {
  var back = '<span></span>', next;
  if (S.step > 1 && !S.sent && !S.sending) back = '<button class="lp-back" id="back">' + icon("left", 18) + "戻る</button>";
  if (S.step < 5) {
    var st = nextState();
    next = '<button class="lp-next" id="next"' + (st.ok ? "" : " disabled") + ">" + esc(st.label) + icon("right", 18) + "</button>";
  } else {
    next = '<button class="lp-next" id="restart"' + (S.sending ? " disabled" : "") + ">" + icon("rotate", 16) + "最初から</button>";
  }
  return '<footer class="lp-foot">' + back + next + "</footer>";
}
/* 「次へ」ボタンの文言と、押せるかどうか */
function nextState() {
  if (S.step === 1) return { ok: !!S.reward, label: "次へ" };
  if (S.step === 2) return { ok: S.models.length > 0, label: "次へ" };
  if (S.step === 3) {
    var rest = -1;
    S.sheets.forEach(function (sh, i) { if (rest < 0 && !sh.layers.length && i !== S.cur) rest = i; });
    return { ok: filled(S.cur) && !S.loading, label: rest >= 0 ? "次のシートへ" : "次へ", rest: rest };
  }
  var f = S.form;
  return { ok: !!(f.name.trim() && validMail(f.mail) && f.contact.trim() && f.address.trim()), label: "内容を確認する" };
}
/* メールアドレスの形になっているか（半角英数字と記号のみ） */
function validMail(v) { return /^[A-Za-z0-9._%+\-]+@[A-Za-z0-9\-]+(\.[A-Za-z0-9\-]+)+$/.test(String(v || "").trim()); }
/* 全角の英数字・記号（＠など）を半角にそろえる */
function toHalf(v) {
  return String(v || "").replace(/[！-～]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 65248); }).replace(/　/g, " ").trim();
}
function refreshFoot() {
  var el = $(".lp-foot"); if (!el) return;
  el.outerHTML = foot(); bindFoot();
}

/* ---------- STEP1 リターン ---------- */
function rewardName(r) {
  var m = /^【(.+?)】(.+)$/.exec(r.name);
  return m ? "<small>【" + esc(m[1]) + "】</small>" + esc(m[2]) : esc(r.name);
}
function bodyReward() {
  var h = '<h1 class="lp-h1">リターンをえらぶ</h1>' +
    '<p class="lp-lead">CAMPFIREで<b>ご支援いただいたリターン（返礼品）</b>をえらんでください。</p><div class="lp-plans">';
  REWARDS.forEach(function (r) {
    var sel = S.reward && S.reward.id === r.id;
    h += '<button type="button" class="lp-plan' + (sel ? " on" : "") + '" data-r="' + r.id + '">' +
      '<span class="lp-plan-check">' + (sel ? icon("check", 14) : "") + "</span>" +
      '<span class="lp-plan-name">' + rewardName(r) + "</span>" +
      '<span class="lp-plan-price">' + esc(r.price) + "</span>" +
      '<span class="lp-plan-note">' + esc(r.note) + "</span></button>";
  });
  return h + '</div><p class="lp-note">ご支援いただいたリターンは、CAMPFIREから届いた支援完了メールでご確認いただけます。着せ替えシートは何度でも貼り替えできます。気分や季節でデザインを変えられます。</p>';
}

/* ---------- STEP2 機種 ---------- */
function bodyModel() {
  var so = sheetsOnly(), max = maxModels(), group = null;
  DEVICES.forEach(function (g) { if (g.id === S.tab) group = g; });
  if (!group) group = DEVICES[0];
  var h = '<h1 class="lp-h1">' + (so ? "お持ちのケースの機種" : "機種をえらぶ") + "</h1>";
  if (so) h += '<p class="lp-lead">このリターンは着せ替えシートのみです。<b>すでにお持ちのLOCO-Pケースの機種</b>をえらんでください。' + (max > 1 ? "機種のちがうケースをお持ちの方は、" + max + "つまでえらべます。" : "") + "</p>";
  else if (max > 1) h += '<p class="lp-lead">ケース本体は<b>' + max + "コ</b>です。" + max + "コとも同じ機種なら1つ、別々の機種なら" + max + "つえらんでください。</p>";
  else h += '<p class="lp-lead">お使いのスマホに合わせて、ぴったりのケースをお作りします。</p>';
  h += '<div class="lp-tabs">' + DEVICES.map(function (g) {
    return '<button class="lp-tab' + (g.id === group.id ? " on" : "") + '" data-tab="' + esc(g.id) + '">' + esc(g.label) + "</button>";
  }).join("") + '</div><div class="lp-grid">';
  group.models.forEach(function (m) {
    var sel = S.models.some(function (x) { return x.name === m.name; });
    h += '<button class="lp-model' + (sel ? " on" : "") + '" data-m="' + esc(m.name) + '">' + icon("phone", 16) + "<span>" + esc(m.name) + "</span>" + (sel ? icon("check", 16, "lp-mk") : "") + "</button>";
  });
  h += "</div>";
  if (max > 1 && S.models.length) {
    h += '<p class="lp-picked">えらんだ機種：<b>' + S.models.map(function (m) { return esc(m.name) + (so ? "" : " × " + m.qty + "コ"); }).join("　／　") + "</b></p>";
  }
  h += '<details class="lp-help"' + (S.helpOpen ? " open" : "") + '><summary>機種がわからないときは</summary><div><b>iPhone</b>：「設定」→「一般」→「情報」→「機種名」<br><b>Android</b>：「設定」→「デバイス情報（端末情報）」→「モデル」<br>※ すでにケースをお持ちの方は、そのケースと同じ機種をえらんでください。</div></details>';
  return h + '<p class="lp-note">対応機種は順次追加しています。お探しの機種がない場合は、メール（' + esc(SHOP.email) + "）でご相談ください。</p>";
}

/* ---------- STEP3 写真 ---------- */
function bodyPhoto() {
  var h = '<h1 class="lp-h1">写真をえらぶ</h1>';
  if (S.sheets.length > 1) {
    h += '<div class="lp-tabs lp-sheets">' + S.sheets.map(function (sh, i) {
      return '<button class="lp-tab' + (i === S.cur ? " on" : "") + '" data-sheet="' + i + '">シート' + (i + 1) + (filled(i) ? icon("check", 14) : "") + "</button>";
    }).join("") + '</div><p class="lp-tiny">着せ替えシートは<b>全部で' + S.sheets.length + "枚</b>。1枚ずつデザインをつくります。</p>";
  }
  return h + '<div id="ph">' + photoArea() + "</div>";
}
function chips() {
  if (S.models.length < 2) return "";
  var sh = sheet();
  return '<div class="lp-chips"><span>このシートの機種</span>' + S.models.map(function (m) {
    return '<button class="lp-mini' + (m.name === sh.model ? " on" : "") + '" data-sm="' + esc(m.name) + '">' + esc(m.name) + "</button>";
  }).join("") + "</div>";
}
function photoArea() {
  var sh = sheet(), m = findModel(sh.model);
  if (!sh.layers.length) {
    var from = -1;
    S.sheets.forEach(function (x, i) { if (from < 0 && i !== S.cur && x.layers.length) from = i; });
    return chips() +
      '<label class="lp-drop" id="drop"><input type="file" accept="image/*" multiple style="display:none" class="lp-file">' + icon("upload", 30) +
      "<b>" + (S.loading ? "読み込み中…" : "写真をアップロード") + "</b><span>タップして選ぶ／複数選択OK／ドラッグ＆ドロップ／貼り付け</span></label>" +
      (S.err ? '<p class="lp-err">' + esc(S.err) + "</p>" : "") +
      (from >= 0 ? '<button type="button" class="lp-act wide lp-copy" id="copy" data-from="' + from + '">シート' + (from + 1) + "と同じ写真を使う</button>" : "");
  }
  var z = stageSize(m), r = z.W * 0.11;
  return '<div class="lp-modeltag">' + esc(m.tag) + "</div>" + chips() +
    '<p class="lp-lead">写真をタップで選択 → 1本指で移動、<b>2本指でつまんで拡大・縮小・回転</b>。＋で写真を組み合わせられます。</p>' +
    '<div class="lp-stage"><div class="lp-case" id="case" style="width:' + z.W + "px;height:" + z.H + "px;border-radius:" + r + 'px">' +
    '<canvas class="lp-canvas" id="pv" style="width:' + z.W + "px;height:" + z.H + "px;border-radius:" + r + 'px"></canvas></div></div>' +
    '<p class="lp-camnote">カメラ部分はクリア（印刷なし）。それ以外の枠の中に画像が入ります。</p>' +
    '<div id="ctl">' + ctlHTML() + "</div>";
}
/* 仕上がりが粗くなりそうな写真の警告 */
function warnHTML() {
  var sh = sheet(), m = findModel(sh.model), z = stageSize(m), low = lpLow(sh.layers, oL(z.W, z.H));
  return low.length ? '<p class="lp-qwarn">⚠ 写真' + low.join("・") + "は小さめ（または拡大しすぎ）のため、仕上がりが粗くなることがあります。大きいサイズの写真がおすすめです。</p>" : "";
}
function ctlHTML() {
  var sh = sheet(), L = curLayer(), dis = L ? "" : " disabled";
  var h = '<div class="lp-ctrl">' +
    '<button class="lp-rnd" id="zo"' + dis + ' aria-label="縮小">' + icon("zoomOut", 18) + "</button>" +
    '<input class="lp-range" id="rg" type="range" min="' + MIN_SCALE + '" max="' + MAX_SCALE + '" step="0.01" value="' + (L ? L.relScale : 1) + '"' + dis + ' aria-label="大きさ">' +
    '<button class="lp-rnd" id="zi"' + dis + ' aria-label="拡大">' + icon("zoomIn", 18) + "</button>" +
    '<button class="lp-rnd" id="rot"' + dis + ' aria-label="90度回転">' + icon("rotate", 18) + "</button>" +
    '<button class="lp-rnd danger" id="del"' + dis + ' aria-label="削除">' + icon("trash", 18) + "</button></div>" +
    '<div class="lp-order"><button class="lp-mini" id="front"' + dis + '>前面へ</button><button class="lp-mini" id="backward"' + dis + ">背面へ</button>" +
    '<span class="lp-hint">' + (S.loading ? "写真を読み込み中…" : L ? "選択中の写真を操作します" : "写真をタップで選択") + "</span></div>" +
    '<div id="qw">' + warnHTML() + "</div>" +
    '<div class="lp-thumbs">';
  sh.layers.forEach(function (x) {
    h += '<button class="lp-thumb' + (x.id === sh.sel ? " on" : "") + '" data-ly="' + x.id + '"><img src="' + (x.thumb || x.src) + '" alt=""></button>';
  });
  if (sh.layers.length < MAX_PHOTOS) {
    h += '<label class="lp-addtile"><input type="file" accept="image/*" multiple style="display:none" class="lp-file">' + icon("plus", 20) + "<span>追加</span></label>";
  }
  h += "</div>" + (S.err ? '<p class="lp-err">' + esc(S.err) + "</p>" : "") +
    '<div class="lp-bgrow"><span class="lp-bglabel">背景色</span><div class="lp-swatches">';
  PALETTE.forEach(function (col) {
    h += '<button class="lp-sw' + (sh.bg.toLowerCase() === col.toLowerCase() ? " on" : "") + '" style="background:' + col + '" data-bg="' + col + '" aria-label="背景色 ' + col + '"></button>';
  });
  var custom = !PALETTE.some(function (col) { return col.toLowerCase() === sh.bg.toLowerCase(); });
  return h + '<label class="lp-sw lp-swcustom' + (custom ? " on" : "") + '" aria-label="背景色をえらぶ"><input type="color" id="cc" value="' + esc(sh.bg) + '"></label></div></div>';
}

/* ---------- STEP4 お届け先 ---------- */
function bodyShip() {
  var f = S.form;
  return '<h1 class="lp-h1">お届け先</h1><p class="lp-lead">作成後、ご記入の連絡先・ご住所にお届けします。</p>' +
    field("お名前", true, '<input class="lp-in" id="f_name" value="' + esc(f.name) + '" placeholder="山口 花子" autocomplete="name">') +
    field("ご支援時のメールアドレス", true, '<input class="lp-in" id="f_mail" type="email" inputmode="email" value="' + esc(f.mail) + '" placeholder="example@mail.com" autocomplete="email">' +
      '<p class="lp-ziphint">CAMPFIREに登録しているメールアドレスです。ご支援の確認に使います。</p>' +
      '<p class="lp-ziphint lp-qtyerr" id="mailerr"' + (f.mail.trim() && !validMail(f.mail) ? "" : " hidden") + ">メールアドレスの形をご確認ください（例：name@example.com）。＠や文字は半角で、アドレス以外の文字は入れないでください。</p>") +
    field("ご連絡先", true, '<div class="lp-inline"><select class="lp-sel" id="f_method">' +
      ["LINE", "電話", "メール"].map(function (x) { return "<option" + (f.method === x ? " selected" : "") + ">" + x + "</option>"; }).join("") +
      '</select><input class="lp-in" id="f_contact" value="' + esc(f.contact) + '" placeholder="ID・番号・アドレス"></div>') +
    field("郵便番号", false, '<input class="lp-in lp-zip" id="f_zip" value="' + esc(f.zip) + '" inputmode="numeric" autocomplete="postal-code" placeholder="750-0001" maxlength="9">' +
      '<p class="lp-ziphint">7桁を入れると住所が自動で入ります。つづけて番地・建物名を入力してください。</p>') +
    field("お届け先ご住所", true, '<textarea class="lp-in lp-ta" id="f_address" rows="2" placeholder="都道府県・市区町村・番地・建物名">' + esc(f.address) + "</textarea>") +
    field("ご要望（任意）", false, '<textarea class="lp-in lp-ta" id="f_notes" rows="2" placeholder="機種の補足・仕上がりのご希望など">' + esc(f.notes) + "</textarea>") +
    '<label class="lp-save"><input type="checkbox" id="f_save"' + (f.save !== false ? " checked" : "") + "><span>次回のために、お名前・ご連絡先・ご住所をこの端末に保存する</span></label>";
}

/* ---------- STEP5 確認・送信 ---------- */
function sheetLine(sh) {
  var m = findModel(sh.model);
  return esc(m.name) + "（" + esc(m.tag) + "）／写真" + sh.layers.length + "枚／背景 " + esc(bgName(sh.bg));
}
function leadConfirm() {
  return S.sent ? "ご入稿ありがとうございました。お送りいただいた内容は次のとおりです。"
    : "内容を確認して、いちばん下の<b>送信ボタン</b>を押してください。入稿内容と画像が自動でお店に届きます。";
}
function bodyConfirm() {
  var f = S.form, so = sheetsOnly(), multi = S.sheets.length > 1;
  var h = '<h1 class="lp-h1">入稿内容の確認</h1>' +
    '<p class="lp-lead" id="lead5">' + leadConfirm() + "</p>" +
    '<div class="lp-final' + (multi ? " lp-final2" : "") + '">' +
    S.finals.map(function (u, i) { return '<img src="' + u + '" alt="仕上がりイメージ' + (multi ? i + 1 : "") + '" class="lp-finalimg">'; }).join("") + "</div>" +
    '<div class="lp-card">' + li("受付番号", esc(S.orderNo)) + li("リターン", esc(S.reward.price + "｜" + S.reward.name));
  if (multi) {
    h += li(so ? "お持ちの機種" : "ケース本体", S.models.map(function (m) { return esc(m.name) + (so ? "" : " × " + m.qty + "コ"); }).join("<br>"));
    S.sheets.forEach(function (sh, i) { h += li("シート" + (i + 1), sheetLine(sh)); });
  } else {
    h += li("機種", esc(findModel(S.sheets[0].model).name) + "（" + esc(findModel(S.sheets[0].model).tag) + "）") + li("写真", S.sheets[0].layers.length + "枚");
  }
  h += li("お名前", esc(f.name)) + li("ご支援メール", esc(f.mail)) + li("ご連絡先", esc(f.method + "／" + f.contact)) +
    li("お届け先", esc(lpZipFmt(f.zip) + f.address)) + (f.notes ? li("ご要望", esc(f.notes)) : "") + "</div>";
  var un = unusedModels();
  if (un.length) h += '<p class="lp-qwarn lp-unused">⚠ ' + esc(un.join("・")) + " のシートがありません。写真の画面で「このシートの機種」をご確認ください（このままでよければ、そのまま入稿できます）。</p>";
  h += '<div class="lp-send" id="sendbox">' + sendBox() + "</div>";
  return h;
}
function sendBox() {
  var h;
  if (S.sent) {
    h = '<div class="lp-sent">' + icon("check", 16) + "入稿が完了しました。スタッフが内容を確認し、順次制作・発送いたします。ありがとうございました。</div>" +
      (S.warn ? '<p class="lp-warn lp-warn2">' + esc(S.warn) + "</p>" : "") +
      '<div class="lp-after"><button type="button" class="lp-act wide" id="share">' + icon("upload", 16) + "仕上がりイメージを保存・シェア</button>" +
      '<a class="lp-act wide ig" href="' + SHOP.ig + '" target="_blank" rel="noopener noreferrer">Instagramで作例を見る（@loco_p.official）</a>' +
      '<p class="lp-tiny lp-savehint">保存できないときは、上の仕上がりイメージを長押しして保存してください。</p></div>';
  } else {
    h = '<button class="lp-share" id="send"' + (S.sending ? " disabled" : "") + ">" +
      (S.sending ? '<span class="lp-spin"></span>送信中…<span id="lp-prog"></span>' : icon("send", 18) + "この内容で入稿する") + "</button>" +
      (S.sending ? '<p class="lp-shint lp-wait">送信が終わるまで、この画面を閉じずにお待ちください。</p>' : "") +
      '<p class="lp-shint">ボタンを押すと、<b>入稿内容と画像（仕上がりイメージ・元の写真）が自動でお店に届きます</b>。メールを開いたり、写真を添付したりする必要はありません。</p>' +
      (S.warn ? '<p class="lp-warn">' + esc(S.warn) + "</p>" : "");
  }
  return h + '<p class="lp-note">画像を確認後、順次制作・発送いたします。送信後は、この画面を閉じて大丈夫です。</p>' +
    '<p class="lp-note">※ キャラクターや芸能人の写真など、権利者の許可がない画像はお作りできない場合があります。</p>';
}

/* ============ イベント ============ */
function go(step) { S.step = step; S.err = ""; render(true); }
/* 1つ前へ（写真の画面ではシート2→シート1）。戻れたら true */
function goBack() {
  if (S.step <= 1 || S.sent || S.sending) return false;
  if (S.step === 3 && S.cur > 0) { S.cur -= 1; S.err = ""; lpNavMark(); render(true); return true; }
  go(S.step - 1); return true;
}
function hasWork() { return S.sheets.some(function (sh) { return sh.layers.length > 0; }); }
/* 端末の「戻る」・閉じる前の確認のために、いまの状態を共通ヘルパーへ伝える */
function sync() {
  lpSync(S.step, hasWork() && !S.sent, function () { return S.sending ? true : goBack(); }, S.step === 3 ? addFiles : null);
}
function bind() {
  bindFoot();
  if (S.step === 1) on("[data-r]", "click", function () {
    var id = this.getAttribute("data-r"), r = null;
    REWARDS.forEach(function (x) { if (x.id === id) r = x; });
    if (!S.reward || S.reward.id !== r.id) { S.reward = r; S.models = []; }      // リターンを替えたら機種は選び直し
    render(false);
  });
  if (S.step === 2) {
    on("details.lp-help", "toggle", function () { S.helpOpen = this.open; });
    on("[data-tab]", "click", function () {
      S.tab = this.getAttribute("data-tab");
      if (maxModels() === 1) S.models = [];        // 通常版と同じ：タブを替えたら選び直し
      render(false);
    });
    on("[data-m]", "click", function () {
      var name = this.getAttribute("data-m"), max = maxModels();
      var at = -1; S.models.forEach(function (m, i) { if (m.name === name) at = i; });
      if (max === 1) S.models = [{ name: name, qty: 1 }];
      else if (at >= 0) S.models.splice(at, 1);
      else { S.models.push({ name: name, qty: 1 }); while (S.models.length > max) S.models.shift(); }
      distribute(); render(false);
    });
  }
  if (S.step === 3) bindPhoto();
  if (S.step === 4) bindShip();
  if (S.step === 5) bindSend();
}
function bindFoot() {
  var b = $("#back"), n = $("#next"), r = $("#restart");
  if (b) b.onclick = function (ev) { if (lpTap(ev)) goBack(); };
  if (n) n.onclick = function (ev) {
    var st = nextState(); if (!st.ok || !lpTap(ev)) return;
    if (S.step === 2) { ensureSheets(); S.cur = 0; return go(3); }
    if (S.step === 3 && st.rest >= 0) { S.cur = st.rest; S.err = ""; lpNavMark(); return render(true); }
    if (S.step === 4) {
      try { prepareConfirm(); } catch (e) {
        window.alert("仕上がりイメージを作れませんでした。ほかのアプリやタブを閉じてから、もう一度お試しください。");
        return;
      }
      return go(5);
    }
    go(S.step + 1);
  };
  if (r) r.onclick = function (ev) {
    if (S.sending || !lpTap(ev)) return;
    var has = S.sheets.some(function (sh) { return sh.layers.length; });
    if (!S.sent && has && !window.confirm("入力した内容をすべて消して、最初からやり直しますか？")) return;
    S = fresh(); render(true);
  };
}

/* ---------- 写真ステップ ---------- */
var PT = new Map(), GEST = null;
function bindPhoto() {
  on("[data-sheet]", "click", function () { S.cur = +this.getAttribute("data-sheet"); S.err = ""; render(false); });
  bindArea();
}
function redrawArea() {           // 写真エリアだけ作り直す（0枚⇄1枚以上の切り替えなど）
  var ph = $("#ph"); if (!ph) return;
  ph.innerHTML = photoArea(); bindArea(); refreshFoot(); sync();
  $$("[data-sheet]").forEach(function (b, i) {
    b.innerHTML = "シート" + (i + 1) + (filled(i) ? icon("check", 14) : "");
  });
}
function bindArea() {
  on("#ph [data-sm]", "click", function () { setSheetModel(sheet(), this.getAttribute("data-sm")); redrawArea(); });
  var drop = $("#drop");
  if (drop) {
    drop.addEventListener("dragover", function (e) { e.preventDefault(); });
    drop.addEventListener("drop", function (e) { e.preventDefault(); addFiles(e.dataTransfer.files); });
  }
  var copy = $("#copy");
  if (copy) copy.onclick = function () {
    var src = S.sheets[+copy.getAttribute("data-from")], sh = sheet();
    sh.layers = src.layers.map(function (L) {
      return { id: uid(), src: L.src, img: L.img, thumb: L.thumb, iw: L.iw, ih: L.ih, fx: L.fx, fy: L.fy, relScale: L.relScale, rot: L.rot };
    });
    var ma = findModel(src.model), mb = findModel(sh.model);
    if (ma && mb && ma.ratio !== mb.ratio) sh.layers = lpRefit(sh.layers, ma.ratio, mb.ratio);
    sh.bg = src.bg; sh.sel = sh.layers.length ? sh.layers[sh.layers.length - 1].id : null;
    S.err = "";
    redrawArea();
  };
  bindFiles("#ph");
  if ($("#case")) { bindStage(); bindCtl(); }
}
function bindFiles(scope) {
  on(scope + " .lp-file", "change", function () { addFiles(this.files); this.value = ""; });
}
function updateCtl() {            // 操作ボタン・サムネイル・背景色だけ作り直す（キャンバスには触らない）
  var c = $("#ctl"); if (!c) return;
  c.innerHTML = ctlHTML(); bindCtl(); bindFiles("#ctl");
}
function syncRange() { var r = $("#rg"), L = curLayer(); if (r && L) r.value = L.relScale; }
function bindCtl() {
  var sh = sheet(), L = curLayer();
  var setScale = function (v) { var x = curLayer(); if (!x) return; x.relScale = clamp(v, MIN_SCALE, MAX_SCALE); syncRange(); paint(); };
  var zo = $("#zo"), zi = $("#zi"), rg = $("#rg"), rot = $("#rot"), del = $("#del"), front = $("#front"), back = $("#backward"), cc = $("#cc");
  if (zo) zo.onclick = function () { var x = curLayer(); if (x) setScale(x.relScale - 0.12); };
  if (zi) zi.onclick = function () { var x = curLayer(); if (x) setScale(x.relScale + 0.12); };
  if (rg) rg.oninput = function () { var x = curLayer(); if (!x) return; x.relScale = clamp(parseFloat(rg.value), MIN_SCALE, MAX_SCALE); paint(); };
  if (rot) rot.onclick = function () { var x = curLayer(); if (!x) return; x.rot = (x.rot + 90) % 360; paint(); };
  if (del) del.onclick = function () {
    if (!sh.sel) return;
    S.err = "";
    sh.layers = sh.layers.filter(function (x) { return x.id !== sh.sel; });
    sh.sel = sh.layers.length ? sh.layers[sh.layers.length - 1].id : null;
    if (!sh.layers.length) redrawArea(); else { updateCtl(); paint(); }
  };
  if (front) front.onclick = function () {
    var x = curLayer(); if (!x) return;
    sh.layers = sh.layers.filter(function (y) { return y.id !== x.id; }).concat([x]); updateCtl(); paint();
  };
  if (back) back.onclick = function () {
    var x = curLayer(); if (!x) return;
    sh.layers = [x].concat(sh.layers.filter(function (y) { return y.id !== x.id; })); updateCtl(); paint();
  };
  on("#ctl [data-ly]", "click", function () { sh.sel = this.getAttribute("data-ly"); updateCtl(); paint(); });
  on("#ctl [data-bg]", "click", function () { sh.bg = this.getAttribute("data-bg"); updateCtl(); paint(); });
  if (cc) {
    cc.oninput = function () {
      sh.bg = cc.value; paint();
      var hit = false;
      $$("#ctl [data-bg]").forEach(function (b) {
        var on = b.getAttribute("data-bg").toLowerCase() === sh.bg.toLowerCase(); if (on) hit = true;
        b.className = "lp-sw" + (on ? " on" : "");
      });
      cc.parentNode.className = "lp-sw lp-swcustom" + (hit ? "" : " on");
    };
  }
}
/* キャンバスの操作：1本指=移動／2本指=拡大・縮小・回転（通常版と同じ動き） */
function bindStage() {
  var box = $("#case"), sh = sheet(), m = findModel(sh.model), z = stageSize(m), fr = oL(z.W, z.H);
  var dist = function (a, b) { return Math.hypot(a.x - b.x, a.y - b.y); };
  var ang = function (a, b) { return Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI; };
  var mid = function (a, b) { return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; };
  var byId = function (id) { var r = null; sh.layers.forEach(function (L) { if (L.id === id) r = L; }); return r; };
  var select = function (id) { if (sh.sel !== id) { sh.sel = id; updateCtl(); } };
  PT.clear(); GEST = null;
  paint();
  box.onpointerdown = function (e) {
    try { box.setPointerCapture(e.pointerId); } catch (x) {}
    PT.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (PT.size === 1) {
      var r = box.getBoundingClientRect();
      var id = Zg(sh.layers, e.clientX - r.left, e.clientY - r.top, fr);
      if (id) {
        var L = byId(id);
        select(id); box.classList.add("grab");
        GEST = { mode: "drag", id: id, sx: e.clientX, sy: e.clientY, fx: L.fx, fy: L.fy };
      } else { select(null); GEST = null; }
      paint();
    } else if (PT.size === 2) {
      var tid = sh.sel || (sh.layers.length ? sh.layers[sh.layers.length - 1].id : null);
      if (tid) {
        var T = byId(tid), p = Array.from(PT.values()), c = mid(p[0], p[1]);
        select(tid); box.classList.add("grab");
        GEST = { mode: "pinch", id: tid, d0: dist(p[0], p[1]), a0: ang(p[0], p[1]), mx: c.x, my: c.y, rel0: T.relScale, rot0: T.rot, fx: T.fx, fy: T.fy };
        paint();
      }
    }
  };
  box.onpointermove = function (e) {
    if (!PT.has(e.pointerId)) return;
    PT.set(e.pointerId, { x: e.clientX, y: e.clientY });
    var g = GEST; if (!g) return;
    var L = byId(g.id); if (!L) return;
    if (g.mode === "drag") {
      L.fx = clamp(g.fx + (e.clientX - g.sx) / fr.w, -0.5, 0.5);
      L.fy = clamp(g.fy + (e.clientY - g.sy) / fr.h, -0.5, 0.5);
      paint();
    } else if (g.mode === "pinch") {
      var p = Array.from(PT.values()); if (p.length < 2) return;
      var c = mid(p[0], p[1]);
      L.relScale = clamp(g.rel0 * (dist(p[0], p[1]) / g.d0), MIN_SCALE, MAX_SCALE);
      var rr = g.rot0 + (ang(p[0], p[1]) - g.a0);
      L.rot = (rr % 360 + 360) % 360;
      L.fx = clamp(g.fx + (c.x - g.mx) / fr.w, -0.5, 0.5);
      L.fy = clamp(g.fy + (c.y - g.my) / fr.h, -0.5, 0.5);
      syncRange(); paint();
    }
  };
  var up = function (e) {
    PT.delete(e.pointerId);
    if (PT.size === 0) { GEST = null; box.classList.remove("grab"); }
    else if (PT.size === 1 && GEST) {
      var p = Array.from(PT.values())[0], L = byId(GEST.id);
      if (L) GEST = { mode: "drag", id: L.id, sx: p.x, sy: p.y, fx: L.fx, fy: L.fy };
    }
  };
  box.onpointerup = up; box.onpointercancel = up;
}
function paint() {
  var cv = $("#pv"); if (!cv) return;
  var sh = sheet(), m = findModel(sh.model), z = stageSize(m);
  var dpr = Math.min(2, window.devicePixelRatio || 1);
  var w = Math.round(z.W * dpr), h = Math.round(z.H * dpr);
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  var ctx = cv.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, z.W, z.H);
  dL(ctx, { layers: sh.layers, bg: sh.bg, W: z.W, H: z.H, radius: z.W * 0.11, island: m.island, cam: m.cam, withCam: true, selectedId: sh.sel });
  var q = $("#qw"), html = warnHTML();
  if (q && q.getAttribute("data-h") !== html) { q.innerHTML = html; q.setAttribute("data-h", html); }
}

/* 写真の追加（複数同時OK。1枚目は枠いっぱい、2枚目以降は少しずらして置く＝通常版と同じ共通ヘルパーを使う） */
function addFiles(files) {
  var sh = sheet(); if (!sh) return;
  var wasEmpty = !sh.layers.length;
  var show = function () { if (wasEmpty) redrawArea(); else { updateCtl(); refreshFoot(); } };
  if (lpBusy) {                                            // 前の写真を読み込み中
    S.err = "写真を読み込み中です。表示されてから追加してください。";
    show(); return;
  }
  var list = [].slice.call(files || []).filter(function (f) { return f && (!f.type || f.type.indexOf("image/") === 0); });
  var room = MAX_PHOTOS - sh.layers.length, use = list.slice(0, room);
  S.err = "";
  if (!use.length) {
    if (list.length === 0 && files && files.length) S.err = "画像ファイルを選んでください。";
    else if (room <= 0) S.err = "写真は最大" + MAX_PHOTOS + "枚までです。";
    show(); return;
  }
  if (list.length > room) S.err = "写真は最大" + MAX_PHOTOS + "枚まで。" + room + "枚を追加しました。";
  lpBusy = true; S.loading = true;
  if (wasEmpty) { var b = $("#drop b"); if (b) b.textContent = "読み込み中…"; refreshFoot(); } else { updateCtl(); refreshFoot(); }
  var m = findModel(sh.model), z = stageSize(m), fr = oL(z.W, z.H);
  var left = use.length, added = [];
  var done = function () {
    left -= 1; if (left !== 0) return;
    lpBusy = false; S.loading = false;
    lpPlace(added, sh.layers.length, fr);                  // えらんだ順に並べて置き場所を決める
    added.forEach(function (L) { sh.layers.push(L); });
    if (S.step !== 3) { sync(); return; }                  // 読み込み中に別の画面へ移っていた
    if (sheet() !== sh) { redrawArea(); return; }          // 読み込み中に別のシートへ移っていた
    if (added.length) sh.sel = added[added.length - 1].id;
    if (wasEmpty) redrawArea(); else { updateCtl(); paint(); refreshFoot(); sync(); }
  };
  use.forEach(function (f, idx) {
    var rd = new FileReader();
    rd.onload = function (ev) {
      lpLoad(ev.target.result, function (src, img) {
        added.push({ id: uid(), src: src, img: img, iw: img.naturalWidth || img.width, ih: img.naturalHeight || img.height, fx: 0, fy: 0, relScale: 1, rot: 0, lpI: idx });
        done();
      }, function () { S.err = "読み込めない写真がありました（JPEG/PNGでお試しください）。"; done(); });
    };
    rd.onerror = function () { S.err = "ファイルを読み込めませんでした。"; done(); };
    rd.readAsDataURL(f);
  });
}
window.addEventListener("paste", function (ev) {
  if (!S || S.step !== 3) return;
  var fs = [], items = (ev.clipboardData && ev.clipboardData.items) || [];
  for (var i = 0; i < items.length; i++) {
    if (items[i].type && items[i].type.indexOf("image/") === 0) { var f = items[i].getAsFile(); if (f) fs.push(f); }
  }
  if (fs.length) addFiles(fs);
});

/* ---------- お届け先 ---------- */
function bindShip() {
  var f = S.form;
  var upd = function () {
    var n = $("#next"); if (n) n.disabled = !nextState().ok;
    var me = $("#mailerr"); if (me) me.hidden = !(f.mail.trim() && !validMail(f.mail));
  };
  var tie = function (id, key) { var el = $(id); if (el) el.addEventListener("input", function () { f[key] = el.value; upd(); }); };
  tie("#f_name", "name"); tie("#f_contact", "contact"); tie("#f_address", "address"); tie("#f_notes", "notes");
  /* 連絡方法が「メール」のとき、連絡先が空か自動で入れたままなら、支援時メールと同じにする */
  var follow = function () {
    if (f.method !== "メール" || (f.contact.trim() && f.contact !== f.autoContact)) return;
    f.contact = f.mail.trim(); f.autoContact = f.contact;
    var c = $("#f_contact"); if (c) c.value = f.contact;
  };
  var mail = $("#f_mail");
  mail.addEventListener("input", function () { f.mail = mail.value; follow(); upd(); });
  mail.addEventListener("change", function () {          // 入力を終えたら、全角の＠や英数字を半角にそろえる
    var h = toHalf(mail.value);
    if (h !== mail.value) { mail.value = h; f.mail = h; follow(); upd(); }
  });
  $("#f_method").addEventListener("change", function () { f.method = this.value; follow(); upd(); });
  $("#f_zip").addEventListener("input", function () {
    f.zip = this.value;
    lpZip(f.zip, function (addr) {
      if (f.address && f.address !== f.auto) return;        // 手で直した住所は上書きしない
      f.address = addr; f.auto = addr;
      var ta = $("#f_address"); if (ta) ta.value = addr;
      upd();
    });
  });
  $("#f_save").addEventListener("change", function () { f.save = this.checked; });
}

/* ---------- 確認・送信 ---------- */
function makeNo() {
  var d = new Date(), p = function (n) { return String(n).padStart(2, "0"); };
  return "CF" + String(d.getFullYear()).slice(2) + p(d.getMonth() + 1) + p(d.getDate()) + "-" + String(Math.floor(Math.random() * 9000) + 1000);
}
/* 仕上がりイメージ（下に「LOCO-P／製作用タグ／受付番号」の帯つき＝通常版と同じ体裁） */
function compose(sh, label) {
  var m = findModel(sh.model), H = OUT_H, W = Math.round(H * m.ratio), k = 96, R = W * 0.11;
  var c = document.createElement("canvas"); c.width = W; c.height = H + k;
  var x = c.getContext("2d");
  x.fillStyle = "#FFFDF8"; x.fillRect(0, 0, W, H + k);
  dL(x, { layers: sh.layers, bg: sh.bg, W: W, H: H, radius: R, island: m.island, cam: m.cam, withCam: true, selectedId: null });
  x.lineWidth = 4; x.strokeStyle = "rgba(0,0,0,0.10)"; Ku(x, 2, 2, W - 4, H - 4, R); x.stroke();
  lpStrip(x, m.tag + "  ／  " + label, W, H + k / 2);
  var out = c.toDataURL("image/png");
  c.width = c.height = 0;                                 // 使い終わった canvas はすぐ手放す
  return out;
}
function prepareConfirm() {
  if (!S.orderNo) S.orderNo = makeNo();
  var multi = S.sheets.length > 1;
  S.finals = S.sheets.map(function (sh, i) { return compose(sh, S.orderNo + (multi ? "-" + (i + 1) : "")); });
  S.warn = "";
}
function bindSend() {
  var send = $("#send"), share = $("#share");
  if (send) send.onclick = submit;
  if (share) share.onclick = function () { lpShare(S.finals, S.orderNo); };
}
function refreshSend() {
  var b = $("#sendbox"), l = $("#lead5");
  if (b) { b.innerHTML = sendBox(); bindSend(); }
  if (l) l.innerHTML = leadConfirm();
  refreshFoot(); sync();
}

/* お店に届くメールの本文（画像リンクより上の部分）。送信ボタンを押した時点の内容で作る */
function mailBody() {
  var f = S.form, so = sheetsOnly(), L = [];
  L.push("【LOCO-P クラファン返礼 入稿】");
  L.push("受付番号：" + S.orderNo);
  L.push("■リターン：" + rewardLabel());
  L.push((so ? "■お持ちのケース（シートのみ）：" : "■ケース本体：") + S.models.map(function (m) {
    var x = findModel(m.name); return m.name + "（" + (x ? x.tag : "") + "）" + (so ? "" : "× " + m.qty + "コ");
  }).join(" ／ "));
  L.push("■シート：" + S.sheets.length + "枚");
  S.sheets.forEach(function (sh, i) {
    var x = findModel(sh.model);
    L.push("　・シート" + (i + 1) + "： " + x.name + "（" + x.tag + "）／写真" + sh.layers.length + "枚／背景色 " + bgName(sh.bg) + "（" + sh.bg + "）");
  });
  var un = unusedModels();
  if (un.length) L.push("※ シートが割り当てられていない機種：" + un.join("、") + "（お客さまにご確認ください）");
  L.push("■お名前：" + f.name);
  L.push("■ご支援メール：" + f.mail.trim());
  L.push("■ご連絡先：" + f.method + "／" + f.contact);
  L.push("■お届け先：" + lpZipFmt(f.zip) + f.address);
  L.push("■ご要望：" + (f.notes || "なし"));
  L.push("（" + SHOP.name + "）");
  return L.join("\n");
}
/* 入稿する：画像を1枚ずつ送り（共通ヘルパー）、届いたリンクを本文に付けてお店へメール */
function submit() {
  if (S.sending || S.sent) return;
  var me = S, no = S.orderNo, multi = S.sheets.length > 1, items = [], miss = [];
  S.sheets.forEach(function (sh, i) {
    var pre = multi ? "シート" + (i + 1) + " " : "";
    items.push({ data: S.finals[i], name: no + "_s" + (i + 1) + "_image", label: pre + "仕上がりイメージ" });
    sh.layers.forEach(function (L, j) { items.push({ data: L.src, name: no + "_s" + (i + 1) + "_orig" + (j + 1), label: pre + "元の写真" + (j + 1) }); });
  });
  var body = mailBody();
  S.sending = true; S.warn = ""; refreshSend();
  lpSendImages(items, IMGBB_KEY).then(function (r) {
    if (S !== me) throw new Error("restarted");          // 念のため：途中でやり直された入稿は送らない
    miss = r.missing;
    return lpMail(W3F_KEY, "LOCO-P クラファン返礼 入稿 " + no, "LOCO-P リターン入稿フォーム", body + "\n\n" + lpMailImages(r));
  }).then(function () {
    if (S !== me) return;
    lpSave(S.form);
    S.sent = true; S.sending = false;
    if (miss.length) S.warn = lpMissMsg("入稿", no);
    refreshSend();
  }).catch(function () {
    if (S !== me) return;
    S.sending = false; S.warn = LP_FAIL;
    refreshSend();
  });
}

/* ============ 起動 ============ */
S = fresh();
render(true);
})();
