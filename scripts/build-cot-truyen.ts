// Builds public/cot-truyen.html: every NPC's dialogue (and the MC's lines) as one editable page.
// Reads the game data only. Run: npx tsx scripts/build-cot-truyen.ts
import { writeFileSync } from 'node:fs';
import { NPCS, NpcId, NpcStoryLine } from '../src/types/game';
import { HEART_SCENES } from '../src/game/heartScenes';
import { NPC_TALK_PROFILES } from '../src/game/npcDialogueHelper';
import { NIGHT_EMERGENCY_DEFS } from '../src/game/nightEmergencies';
import { GUILD_QUEST_DEFS } from '../src/game/guildQuests';

type Who = 'mc' | 'npc' | 'narr';
interface Line { id: string; who: Who; speaker: string; text: string }
interface Group { title: string; lines: Line[] }
interface Section { npcId: NpcId; name: string; role: string; groups: Group[] }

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
  groups.push({ title: 'Lời chào', lines: [npcLine(`${id}.greeting`, npc.name, npc.greeting)] });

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
  .line { display:grid; grid-template-columns:150px 1fr; gap:10px; padding:4px 0; border-top:1px dashed #efe5d5; }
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
  @media (max-width:760px) { .wrap { grid-template-columns:1fr; } nav { display:none; } .line { grid-template-columns:1fr; gap:0; } }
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
    <p class="hint">Bấm vào câu thoại để sửa. Chỉnh sửa tự lưu trong trình duyệt này, tải lại trang không mất.
    Các mã như <code>{ban}</code>, <code>{ta}</code>, <code>{xung}</code>, <code>{goi}</code>, <code>{ạ}</code>, <code>{nữ|nam}</code> là cách xưng hô game tự thay theo giới tính nhân vật chính, nên giữ nguyên.
    Thứ tự NPC theo danh sách dân làng của game (game cho khách ghé ngẫu nhiên); người cực hiếm gặp để cuối. Tổng ${total} dòng.</p>
    <div id="content"></div>
  </main>
</div>
<script>
const DATA = ${data};
const KEY = 'cot-truyen-edits-v1';
// Opened straight from disk this still works in Chrome, Edge and Firefox; if a browser blocks
// storage, editing and download keep working and the header says edits won't survive a reload.
let canSave = true;
let edits = {};
try { edits = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { edits = {}; canSave = false; }
function saveEdits() {
  try { localStorage.setItem(KEY, JSON.stringify(edits)); } catch { canSave = false; renderNav(); }
}
const original = {};
const content = document.getElementById('content');
const nav = document.getElementById('nav');

function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

function countEdited(sec) { let n = 0; for (const g of sec.groups) for (const l of g.lines) if (l.id in edits) n++; return n; }

function renderNav() {
  nav.innerHTML = '';
  for (const sec of DATA) {
    const a = el('a'); a.href = '#npc-' + sec.npcId; a.textContent = sec.name;
    const n = countEdited(sec); if (n) { const s = el('span', 'n', ' · ' + n + ' sửa'); a.appendChild(s); }
    nav.appendChild(a);
  }
  const all = Object.keys(edits).length;
  document.getElementById('stat').textContent =
    (all ? all + ' dòng đã sửa' : 'Chưa sửa dòng nào') +
    (canSave ? '' : ' · Trình duyệt chặn lưu: nhớ bấm Tải bản đã sửa trước khi đóng');
}

for (const sec of DATA) {
  const s = el('section', 'npc'); s.id = 'npc-' + sec.npcId;
  s.appendChild(el('h2', null, sec.name));
  s.appendChild(el('div', 'role', sec.role));
  for (const g of sec.groups) {
    s.appendChild(el('h3', null, g.title));
    for (const l of g.lines) {
      original[l.id] = l.text;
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
        renderNav();
      });
      row.appendChild(t);
      s.appendChild(row);
    }
  }
  content.appendChild(s);
}
renderNav();

document.getElementById('download').addEventListener('click', () => {
  // Every line keeps its id (where it lives in the game data) so edits can be merged back later.
  const out = {
    exportedAt: new Date().toISOString(),
    editedCount: Object.keys(edits).length,
    npcs: DATA.map((sec) => ({
      npcId: sec.npcId, name: sec.name,
      groups: sec.groups.map((g) => ({
        title: g.title,
        lines: g.lines.map((l) => ({
          id: l.id, speaker: l.speaker,
          text: l.id in edits ? edits[l.id] : l.text,
          ...(l.id in edits ? { original: l.text, edited: true } : {}),
        })),
      })),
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
  if (!Object.keys(edits).length) return;
  if (!confirm('Xoá toàn bộ ' + Object.keys(edits).length + ' chỉnh sửa và trả về câu thoại gốc?')) return;
  edits = {};
  try { localStorage.removeItem(KEY); } catch {}
  location.reload();
});
</script>
</body>
</html>
`;

writeFileSync(new URL('../public/cot-truyen.html', import.meta.url), html, 'utf8');
console.log(`public/cot-truyen.html: ${sections.length} NPC, ${total} dòng`);
