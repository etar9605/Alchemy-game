// Builds ../cot-truyen.html (next to the game folder): every NPC's dialogue (and the MC's lines) as one editable page.
// Reads the game data only. Run: npx tsx scripts/build-cot-truyen.ts
import { writeFileSync } from 'node:fs';
import { NPCS, NpcId, NpcStoryLine } from '../src/types/game';
import { HEART_SCENES } from '../src/game/heartScenes';
import { NPC_TALK_PROFILES } from '../src/game/npcDialogueHelper';
import { NIGHT_EMERGENCY_DEFS } from '../src/game/nightEmergencies';
import { GUILD_QUEST_DEFS } from '../src/game/guildQuests';
import { allShopVisitLines } from '../src/game/shopVisit';
import { BOND_GREETINGS, BOND_WORK_LINES, ROMANCE_FAREWELLS, allSharedBondLines } from '../src/game/npcBondLines';

type Who = 'mc' | 'npc' | 'narr';
interface Line { id: string; who: Who; speaker: string; text: string }
interface Group { title: string; lines: Line[] }
interface Section { npcId: string; name: string; role: string; groups: Group[] }

const isMc = (speaker: string) => speaker.startsWith('Bạn');

function scriptLines(prefix: string, lines: NpcStoryLine[]): Line[] {
  return lines.map((l, i) => ({
    id: `${prefix}.${i}`,
    who: isMc(l.speaker) ? 'mc' : 'npc',
    speaker: isMc(l.speaker) ? 'MC' : l.speaker,
    text: l.text,
  }));
}
const npcLine = (id: string, name: string, text: string): Line => ({ id, who: 'npc', speaker: name, text });

const ids = Object.keys(NPCS) as NpcId[];
// The game picks visitors at random, so keep its own village order; ultra-rare travellers come last.
const ordered = [...ids.filter((id) => !NPCS[id].isUltraRare), ...ids.filter((id) => NPCS[id].isUltraRare)];

const sections: Section[] = ordered.map((id) => {
  const npc = NPCS[id];
  const groups: Group[] = [];
  const bondGreet = BOND_GREETINGS[id];
  groups.push({
    title: 'Lời chào',
    lines: [
      npcLine(`${id}.bond.greeting.far`, `${npc.name} · xa`, bondGreet.far),
      npcLine(`${id}.greeting`, `${npc.name} · quen`, npc.greeting),
      npcLine(`${id}.bond.greeting.close`, `${npc.name} · thân`, bondGreet.close),
      ...(bondGreet.romance ? [npcLine(`${id}.bond.greeting.romance`, `${npc.name} · hẹn hò`, bondGreet.romance)] : []),
    ],
  });
  groups.push({
    title: 'Chuyện riêng chỉ kể khi thân',
    lines: BOND_WORK_LINES[id].map((t, i) => npcLine(`${id}.bond.work.${i}`, `${npc.name} · thân`, t)),
  });
  if (ROMANCE_FAREWELLS[id]) {
    groups.push({ title: 'Tạm biệt khi hẹn hò', lines: [npcLine(`${id}.bond.farewell.romance`, `${npc.name} · hẹn hò`, ROMANCE_FAREWELLS[id]!)] });
  }

  npc.stories.forEach((chapter, k) => {
    groups.push({ title: `Cốt truyện · Chương ${k + 1}`, lines: scriptLines(`${id}.stories.${k}`, chapter) });
  });

  const heart = HEART_SCENES[id];
  if (heart) {
    groups.push({ title: 'Kỷ niệm riêng · Thân thiết', lines: scriptLines(`${id}.heart.bond`, heart.bond) });
    groups.push({ title: 'Kỷ niệm riêng · Tri kỷ', lines: scriptLines(`${id}.heart.soul`, heart.soul) });
    const answers: Line[] = [];
    if (heart.confessAccept) {
      answers.push({ id: `${id}.heart.confessAccept.choice`, who: 'mc', speaker: 'MC', text: '(Chọn: Tỏ lòng)' });
      answers.push(npcLine(`${id}.heart.confessAccept`, npc.name, heart.confessAccept));
    }
    if (heart.confessFriend) {
      answers.push({ id: `${id}.heart.confessFriend.choice`, who: 'mc', speaker: 'MC', text: '(Chọn: Giữ tình bạn)' });
      answers.push(npcLine(`${id}.heart.confessFriend`, npc.name, heart.confessFriend));
    }
    if (answers.length) groups.push({ title: 'Kỷ niệm riêng · Lời đáp khi tỏ lòng', lines: answers });
    if (heart.romance) {
      groups.push({ title: 'Kỷ niệm riêng · Người thương', lines: scriptLines(`${id}.heart.romance`, heart.romance) });
    }
  }

  const talk = NPC_TALK_PROFILES[id];
  if (talk) {
    const lines: Line[] = [
      ...talk.workLines.map((t, i) => npcLine(`${id}.talk.work.${i}`, `${npc.name} · công việc`, t)),
      ...talk.villageLines.map((t, i) => npcLine(`${id}.talk.village.${i}`, `${npc.name} · chuyện làng`, t)),
      ...talk.teaLines.map((t, i) => npcLine(`${id}.talk.tea.${i}`, `${npc.name} · mời trà`, t)),
      npcLine(`${id}.talk.tip`, `${npc.name} · mẹo`, talk.tipLine),
      ...talk.farewells.map((t, i) => npcLine(`${id}.talk.farewell.${i}`, `${npc.name} · tạm biệt`, t)),
    ];
    groups.push({ title: 'Trò chuyện thường ngày', lines });
  }

  if (npc.orders.length) {
    groups.push({
      title: 'Đơn thuốc',
      lines: npc.orders.flatMap((o, i) => [
        npcLine(`${id}.orders.${i}.requestText`, `${npc.name} · nhờ`, o.requestText),
        npcLine(`${id}.orders.${i}.thankYouText`, `${npc.name} · cảm ơn`, o.thankYouText),
      ]),
    });
  }

  for (const em of Object.values(NIGHT_EMERGENCY_DEFS).filter((e) => e.npcId === id)) {
    const p = `${id}.emergency.${em.id}`;
    groups.push({
      title: `Sự cố ban đêm · ${em.title}`,
      lines: [
        ...scriptLines(`${p}.storyLines`, em.storyLines),
        { id: `${p}.potionRequestPrompt`, who: 'narr', speaker: 'Dẫn truyện', text: em.potionRequestPrompt },
        npcLine(`${p}.resolvedDialogue`, `${npc.name} · nhận thuốc`, em.resolvedDialogue),
        npcLine(`${p}.freeGiftDialogue`, `${npc.name} · được tặng`, em.freeGiftDialogue),
        npcLine(`${p}.firstAidDialogue`, `${npc.name} · sơ cứu`, em.firstAidDialogue),
      ],
    });
  }

  for (const q of Object.values(GUILD_QUEST_DEFS).filter((d) => d.adventurerNpcId === id)) {
    const p = `${id}.quest.${q.id}`;
    groups.push({
      title: `Ủy thác Hội · ${q.relicName}`,
      lines: [
        npcLine(`${p}.npcAcceptLine`, `${npc.name} · nhận việc`, q.npcAcceptLine),
        ...q.expeditionSteps.flatMap((st, i) => [
          { id: `${p}.steps.${i}.narration`, who: 'narr' as Who, speaker: 'Dẫn truyện', text: st.narration },
          npcLine(`${p}.steps.${i}.npcDialogue`, npc.name, st.npcDialogue),
          { id: `${p}.steps.${i}.actionLabel`, who: 'mc' as Who, speaker: 'MC', text: st.actionLabel },
        ]),
        npcLine(`${p}.completionDialogue`, `${npc.name} · hoàn thành`, q.completionDialogue),
      ],
    });
  }

  return { npcId: id, name: npc.name, role: npc.role, groups };
});

// Shared customer-visit lines (docs/ke-hoach-khach-ghe-tiem.md): one table for all NPCs,
// picked by personality (cởi mở / bình thường / kín đáo) and closeness (xa / quen / thân).
const VISIT_GROUPS: [string, string][] = [
  ['mc', 'Lời MC khi khách còn chờ mua'],
  ['replyA', 'Khách đáp "hết thuốc"'],
  ['replyB', 'Khách đáp "thiếu nguyên liệu"'],
  ['promiseArrival', 'Hôm sau quay lại theo lời hẹn'],
  ['promiseKept', 'Hôm sau quay lại theo lời hẹn'],
  ['promiseBroken', 'Hôm sau quay lại theo lời hẹn'],
  ['replyC', 'Khách đáp "đang bận"'],
  ['replyD', 'Khách đáp khi chỉ được chào, không giải thích'],
  ['clue', 'Khách nhận ra lời "hết thuốc"'],
  ['caught', 'Khách nhận ra lời "hết thuốc"'],
  ['wrongKind', 'Bán sai loại'],
  ['nudge', 'Trò chuyện lâu không mua'],
  ['patienceOut', 'Trò chuyện lâu không mua'],
  ['waitBrew', 'Chờ pha thuốc'],
  ['brewReady', 'Chờ pha thuốc'],
  ['brewNotYet', 'Chờ pha thuốc'],
  ['brewGiveUp', 'Chờ pha thuốc'],
  ['override', 'Câu riêng của từng NPC'],
];
const TONE: Record<string, string> = { warm: 'cởi mở', neutral: 'bình thường', reserved: 'kín đáo' };
const BAND: Record<string, string> = { far: 'xa', known: 'quen', close: 'thân' };
const visitGroups = new Map<string, Line[]>();
for (const l of allShopVisitLines()) {
  const [head, ...rest] = l.key.split('.');
  const title = VISIT_GROUPS.find(([k]) => k === head)?.[1] ?? 'Tình huống khác';
  const tags = rest.map((t) => TONE[t] ?? BAND[t] ?? (t in NPCS ? NPCS[t as NpcId].name : t)).join(' · ');
  const speaker = l.who === 'mc' ? 'MC' : `Khách${tags ? ` · ${tags}` : ''}`;
  if (!visitGroups.has(title)) visitGroups.set(title, []);
  visitGroups.get(title)!.push({ id: `shop_visit.${l.key}`, who: l.who, speaker, text: l.text });
}
sections.unshift({
  npcId: 'shop_visit',
  name: 'Khách ghé tiệm (chung)',
  role: 'Câu dùng chung cho mọi khách, chọn theo tính cách và độ thân thiết',
  groups: [...visitGroups].map(([title, lines]) => ({ title, lines })),
});

// Shared everyday lines by closeness and personality (docs/ke-hoach-thoai-than-thiet.md).
const BOND_GROUPS: Record<string, string> = {
  openerFar: 'Trò chuyện · xa · người cởi mở mở lời',
  deflectFar: 'Trò chuyện · xa · người bình thường lỡ kể rồi lảng',
  socialFar: 'Trò chuyện · xa · người kín đáo chỉ xã giao',
  closer: 'Trò chuyện · câu kết khi thân và hẹn hò',
  teaFar: 'Mời trà · xa',
  farewellFar: 'Tạm biệt · xa',
  farewellCloseTail: 'Tạm biệt · câu thêm khi thân',
};
const BOND_TAG: Record<string, string> = { ...TONE, close: 'thân', romance: 'hẹn hò' };
const bondGroups = new Map<string, Line[]>();
for (const l of allSharedBondLines()) {
  const [head, ...rest] = l.key.split('.');
  const title = BOND_GROUPS[head] ?? head;
  const tags = rest.filter((t) => !/^\d+$/.test(t)).map((t) => BOND_TAG[t] ?? t).join(' · ');
  if (!bondGroups.has(title)) bondGroups.set(title, []);
  bondGroups.get(title)!.push({ id: `bond.${l.key}`, who: 'npc', speaker: `NPC${tags ? ` · ${tags}` : ''}`, text: l.text });
}
sections.unshift({
  npcId: 'bond_shared',
  name: 'Trò chuyện theo độ thân (chung)',
  role: 'Câu dùng chung cho mọi NPC ngoài lúc mua thuốc, chọn theo tính cách và độ thân thiết',
  groups: [...bondGroups].map(([title, lines]) => ({ title, lines })),
});

const total = sections.reduce((n, s) => n + s.groups.reduce((m, g) => m + g.lines.length, 0), 0);
const data = JSON.stringify(sections).replace(/</g, '\\u003c');

const html = `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Cốt truyện NPC · Tiệm Thuốc Rừng Sương</title>
<style>
  :root { --ink:#2c221a; --muted:#6d5a47; --line:#e4d6c0; --paper:#fbf6ec; --mc:#0f766e; --npc:#5d4677; --edit:#fef3c7; }
  * { box-sizing:border-box; }
  body { margin:0; font:15px/1.55 system-ui, "Segoe UI", sans-serif; color:var(--ink); background:#f3ead8; }
  header { position:sticky; top:0; z-index:5; display:flex; flex-wrap:wrap; gap:10px; align-items:center; padding:10px 18px; background:var(--paper); border-bottom:1px solid var(--line); }
  header h1 { font-size:17px; margin:0 auto 0 0; }
  header .stat { color:var(--muted); font-size:13px; }
  button { font:inherit; font-size:13px; padding:6px 12px; border-radius:8px; border:1px solid #bfa98a; background:#fff; cursor:pointer; }
  button.primary { background:var(--npc); color:#fff; border-color:var(--npc); }
  .wrap { display:grid; grid-template-columns:200px 1fr; gap:18px; max-width:1100px; margin:0 auto; padding:18px; }
  nav { position:sticky; top:64px; align-self:start; max-height:calc(100vh - 80px); overflow:auto; font-size:13px; }
  nav a { display:block; padding:3px 6px; color:var(--ink); text-decoration:none; border-radius:6px; }
  nav a:hover { background:var(--paper); }
  nav a .n { color:#b45309; font-weight:600; }
  section.npc { background:var(--paper); border:1px solid var(--line); border-radius:12px; padding:14px 18px; margin-bottom:18px; }
  section.npc h2 { margin:0 0 2px; font-size:20px; }
  section.npc .role { color:var(--muted); margin-bottom:8px; }
  h3 { font-size:14px; margin:16px 0 6px; color:#7c5c3c; text-transform:uppercase; letter-spacing:.03em; }
  .line { position:relative; display:grid; grid-template-columns:150px 1fr auto; gap:10px; padding:4px 0; border-top:1px dashed #efe5d5; }
  .tools { display:flex; gap:4px; align-items:flex-start; opacity:0; transition:opacity .15s; }
  .line:hover .tools, .line:focus-within .tools { opacity:1; }
  .tools button { padding:2px 8px; font-size:12px; border-radius:6px; }
  .tools .del { color:#b91c1c; border-color:#fecaca; }
  .line.added { background:#f0fdf4; border-radius:6px; }
  .line.added .who select { font:inherit; font-size:13px; font-weight:600; color:inherit; border:1px solid #bbf7d0; border-radius:6px; background:#fff; padding:1px 2px; max-width:140px; }
  .badge { display:inline-block; margin-left:4px; padding:0 5px; border-radius:4px; background:#16a34a; color:#fff; font-size:10px; font-weight:700; vertical-align:middle; }
  .orphan h3 { color:#b91c1c; }
  @media (hover:none) { .tools { opacity:1; } }
  .who { font-weight:600; font-size:13px; padding-top:3px; color:var(--npc); }
  .line.mc .who { color:var(--mc); }
  .line.narr .who { color:var(--muted); font-style:italic; }
  .text { padding:3px 6px; border-radius:6px; outline:none; white-space:pre-wrap; }
  .text:hover { background:#fff; }
  .text:focus { background:#fff; box-shadow:0 0 0 2px #d6c6ab; }
  .line.edited .text { background:var(--edit); }
  .line.edited .who::after { content:" ✎"; color:#b45309; }
  .hint { color:var(--muted); font-size:13px; margin:0 0 10px; }
  code { background:#fff; padding:0 4px; border-radius:4px; }
  @media (max-width:760px) { .wrap { grid-template-columns:1fr; } nav { display:none; } .line { grid-template-columns:1fr; gap:0; } .tools { opacity:1; } }
</style>
</head>
<body>
<header>
  <h1>Cốt truyện NPC · Tiệm Thuốc Rừng Sương</h1>
  <span class="stat" id="stat"></span>
  <button class="primary" id="download">Tải bản đã sửa (JSON)</button>
  <button id="reset">Xoá mọi chỉnh sửa</button>
</header>
<div class="wrap">
  <nav id="nav"></nav>
  <main>
    <p class="hint">Bấm vào câu thoại để sửa. Rê chuột lên một dòng rồi bấm <b>+ Thêm dòng</b> để viết thêm lượt thoại ngay sau dòng đó, chọn người nói (MC, NPC hoặc Dẫn truyện); dòng thêm có nhãn <span class="badge">MỚI</span> và xoá được. Mọi thay đổi tự lưu trong trình duyệt này, tải lại trang không mất.
    Các mã như <code>{ban}</code>, <code>{ta}</code>, <code>{xung}</code>, <code>{goi}</code>, <code>{ạ}</code>, <code>{nữ|nam}</code> là cách xưng hô game tự thay theo giới tính nhân vật chính, nên giữ nguyên.
    Thứ tự NPC theo danh sách dân làng của game (game cho khách ghé ngẫu nhiên); người cực hiếm gặp để cuối. Tổng ${total} dòng.</p>
    <div id="content"></div>
  </main>
</div>
<script>
const DATA = ${data};
const KEY = 'cot-truyen-edits-v1';
const KEY_ADDED = 'cot-truyen-added-v1';
// Opened straight from disk this still works in Chrome, Edge and Firefox; if a browser blocks
// storage, editing and download keep working and the header says edits won't survive a reload.
let canSave = true;
function load(key) { try { return JSON.parse(localStorage.getItem(key) || '{}'); } catch { canSave = false; return {}; } }
function store(key, v) { try { localStorage.setItem(key, JSON.stringify(v)); } catch { canSave = false; } }
let edits = load(KEY);
// New lines, keyed by the id of the original line they follow (ids survive rebuilding the page).
let added = load(KEY_ADDED);
function saveEdits() { store(KEY, edits); renderNav(); }
function saveAdded() { store(KEY_ADDED, added); renderNav(); }

const original = {};
const known = new Set();
const content = document.getElementById('content');
const nav = document.getElementById('nav');
const WHO_LABEL = { mc: 'MC', narr: 'Dẫn truyện' };

function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
function addedCount(prefix) {
  let n = 0;
  for (const [a, list] of Object.entries(added)) if (!prefix || a.startsWith(prefix)) n += list.length;
  return n;
}
function countEdited(sec) { let n = 0; for (const g of sec.groups) for (const l of g.lines) if (l.id in edits) n++; return n; }

function renderNav() {
  nav.innerHTML = '';
  for (const sec of DATA) {
    const a = el('a'); a.href = '#npc-' + sec.npcId; a.textContent = sec.name;
    const e = countEdited(sec), n = addedCount(sec.npcId + '.');
    const parts = []; if (e) parts.push(e + ' sửa'); if (n) parts.push(n + ' mới');
    if (parts.length) a.appendChild(el('span', 'n', ' · ' + parts.join(', ')));
    nav.appendChild(a);
  }
  const e = Object.keys(edits).length, n = addedCount();
  const parts = []; if (e) parts.push(e + ' dòng đã sửa'); if (n) parts.push(n + ' dòng mới');
  document.getElementById('stat').textContent =
    (parts.length ? parts.join(' · ') : 'Chưa sửa dòng nào') +
    (canSave ? '' : ' · Trình duyệt chặn lưu: nhớ bấm Tải bản đã sửa trước khi đóng');
}

function newId() { return 'new-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

// Insert a blank line after position index in the list following anchor (-1 = right after the original line).
function addLine(anchor, index, who, rerender) {
  const list = added[anchor] || (added[anchor] = []);
  const item = { id: newId(), who, text: '' };
  list.splice(index + 1, 0, item);
  saveAdded();
  rerender();
  const t = content.querySelector('[data-id="' + item.id + '"]');
  if (t) t.focus();
}

function toolButton(label, title, cls, onClick) {
  const b = el('button', cls, label); b.type = 'button'; b.title = title;
  b.addEventListener('click', onClick);
  return b;
}

function originalRow(l, sec, anchorWho, rerender) {
  original[l.id] = l.text;
  known.add(l.id);
  const row = el('div', 'line ' + l.who);
  row.appendChild(el('div', 'who', l.speaker));
  const t = el('div', 'text', l.id in edits ? edits[l.id] : l.text);
  t.contentEditable = 'plaintext-only';
  t.spellcheck = false;
  t.dataset.id = l.id;
  if (l.id in edits) row.classList.add('edited');
  t.addEventListener('input', () => {
    const v = t.textContent;
    if (v === original[l.id]) delete edits[l.id]; else edits[l.id] = v;
    row.classList.toggle('edited', l.id in edits);
    saveEdits();
  });
  row.appendChild(t);
  const tools = el('div', 'tools');
  // A reply usually comes from the other side, so suggest the opposite speaker.
  tools.appendChild(toolButton('+ Thêm dòng', 'Thêm một lượt thoại ngay sau dòng này', '', () =>
    addLine(l.id, -1, l.who === 'mc' ? 'npc' : 'mc', rerender)));
  row.appendChild(tools);
  return row;
}

function addedRow(anchor, item, idx, sec, rerender) {
  const row = el('div', 'line added ' + item.who);
  const who = el('div', 'who');
  const sel = el('select');
  for (const [v, label] of [['mc', 'MC'], ['npc', sec.name], ['narr', 'Dẫn truyện']]) {
    const o = el('option', null, label); o.value = v; if (v === item.who) o.selected = true; sel.appendChild(o);
  }
  sel.title = 'Chọn người nói';
  sel.addEventListener('change', () => {
    item.who = sel.value;
    row.className = 'line added ' + item.who;
    saveAdded();
  });
  who.appendChild(sel);
  who.appendChild(el('span', 'badge', 'MỚI'));
  row.appendChild(who);
  const t = el('div', 'text', item.text);
  t.contentEditable = 'plaintext-only';
  t.spellcheck = false;
  t.dataset.id = item.id;
  t.dataset.placeholder = 'Viết lời thoại…';
  t.addEventListener('input', () => { item.text = t.textContent; saveAdded(); });
  row.appendChild(t);
  const tools = el('div', 'tools');
  tools.appendChild(toolButton('+ Thêm dòng', 'Thêm một lượt thoại ngay sau dòng này', '', () =>
    addLine(anchor, idx, item.who === 'mc' ? 'npc' : 'mc', rerender)));
  tools.appendChild(toolButton('✕', 'Xoá dòng mới này', 'del', () => {
    if (item.text.trim() && !confirm('Xoá dòng mới này?')) return;
    const list = added[anchor];
    list.splice(list.indexOf(item), 1);
    if (!list.length) delete added[anchor];
    saveAdded();
    rerender();
  }));
  row.appendChild(tools);
  return row;
}

function renderGroup(box, sec, g) {
  const rerender = () => renderGroup(box, sec, g);
  box.innerHTML = '';
  box.appendChild(el('h3', null, g.title));
  for (const l of g.lines) {
    box.appendChild(originalRow(l, sec, l.who, rerender));
    (added[l.id] || []).forEach((item, idx) => box.appendChild(addedRow(l.id, item, idx, sec, rerender)));
  }
}

for (const sec of DATA) {
  const s = el('section', 'npc'); s.id = 'npc-' + sec.npcId;
  s.appendChild(el('h2', null, sec.name));
  s.appendChild(el('div', 'role', sec.role));
  for (const g of sec.groups) {
    const box = el('div');
    renderGroup(box, sec, g);
    s.appendChild(box);
  }
  content.appendChild(s);
}

// Lines added after a line that no longer exists in the game (after rebuilding): keep them visible.
function renderOrphans() {
  document.querySelectorAll('.orphan').forEach((n) => n.remove());
  for (const sec of DATA) {
    const anchors = Object.keys(added).filter((a) => a.startsWith(sec.npcId + '.') && !known.has(a));
    if (!anchors.length) continue;
    const box = el('div', 'orphan');
    const draw = () => {
      box.innerHTML = '';
      box.appendChild(el('h3', null, 'Dòng mới mất vị trí cũ (câu gốc đã đổi trong game)'));
      for (const a of anchors) (added[a] || []).forEach((item, idx) => box.appendChild(addedRow(a, item, idx, sec, draw)));
    };
    draw();
    document.getElementById('npc-' + sec.npcId).appendChild(box);
  }
}
renderOrphans();
renderNav();

const placeholderStyle = document.createElement('style');
placeholderStyle.textContent = '.text:empty::before{content:attr(data-placeholder);color:#a8a29e;}';
document.head.appendChild(placeholderStyle);

function speakerOf(item, sec) { return item.who === 'npc' ? sec.name : WHO_LABEL[item.who]; }

document.getElementById('download').addEventListener('click', () => {
  // Every original line keeps its id (where it lives in the game data); new lines sit in their
  // place in the conversation with "added": true and "after": the original line they follow.
  const out = {
    exportedAt: new Date().toISOString(),
    editedCount: Object.keys(edits).length,
    addedCount: addedCount(),
    npcs: DATA.map((sec) => ({
      npcId: sec.npcId, name: sec.name,
      groups: sec.groups.map((g) => ({
        title: g.title,
        lines: g.lines.flatMap((l) => [
          {
            id: l.id, speaker: l.speaker,
            text: l.id in edits ? edits[l.id] : l.text,
            ...(l.id in edits ? { original: l.text, edited: true } : {}),
          },
          ...(added[l.id] || []).map((item) => ({
            id: item.id, speaker: speakerOf(item, sec), who: item.who, text: item.text, added: true, after: l.id,
          })),
        ]),
      })),
      orphanAdded: Object.keys(added)
        .filter((a) => a.startsWith(sec.npcId + '.') && !known.has(a))
        .flatMap((a) => added[a].map((item) => ({
          id: item.id, speaker: speakerOf(item, sec), who: item.who, text: item.text, added: true, after: a,
        }))),
    })),
  };
  const blob = new Blob([JSON.stringify(out, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'cot-truyen-da-sua.json';
  a.click();
  URL.revokeObjectURL(a.href);
});

document.getElementById('reset').addEventListener('click', () => {
  const e = Object.keys(edits).length, n = addedCount();
  if (!e && !n) return;
  if (!confirm('Xoá ' + e + ' chỉnh sửa và ' + n + ' dòng mới, trả về câu thoại gốc?')) return;
  edits = {}; added = {};
  try { localStorage.removeItem(KEY); localStorage.removeItem(KEY_ADDED); } catch {}
  location.reload();
});
</script>
</body>
</html>
`;

// The page lives outside the game folder, opened by double-clicking (no server needed).
const outFile = new URL('../../cot-truyen.html', import.meta.url);
writeFileSync(outFile, html, 'utf8');
console.log(`${decodeURIComponent(outFile.pathname).replace(/^\//, '')}: ${sections.length} NPC, ${total} dòng`);
