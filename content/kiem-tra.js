#!/usr/bin/env node
/* Kiểm tra nội dung câu hỏi trước khi cập nhật.
   Cách chạy (trong thư mục content):  node kiem-tra.js
   Công cụ báo lỗi định dạng, thiếu trường, câu hỏi trùng, và lỗi riêng của từng dạng bài. */
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = __dirname;
const errs = [], warns = [];
const E = (f, m) => errs.push(`✗ ${f}: ${m}`), Wn = (f, m) => warns.push(`! ${f}: ${m}`);
const nfc = s => String(s).normalize('NFC');
const load = f => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8')); } catch (e) { E(f, 'không đọc được JSON: ' + e.message); return null; } };

/* ---- sơ đồ từng file: danh sách cần kiểm tra, các trường bắt buộc, khoá chống trùng, số lượng tối thiểu ---- */
const S = {
  'dem/do-vat-de-dem.json': [['do_vat', {hinh: 's', ten: 's', en: 's'}, x => x.hinh, 4]],
  'dem/nang-cao.json': [['dem_dung_loai', {hinh: 's', ten: 's', en: 's'}, x => x.hinh, 3], ['chan_con_vat', {hinh: 's', ten: 's', en: 's', chan: 'n'}, x => x.hinh, 1]],
  'cong-tru/truyen-bot-di.json': [['bai', {hinh: 's', vi: 's', en: 's'}, x => x.vi, 1]],
  'cong-tru/hinh-thay-so.json': [['hinh', 's', x => x, 2]],
  'cong-tru/loi-van.json': [['bai', {hinh: 's', vi: 's', en: 's'}, x => x.vi, 1]],
  'so-sanh/ten-cac-ban.json': [['ten', 's', x => x, 3]],
  'so-sanh/so-sanh-ba-ban.json': [['kieu', {hon: 's', nhat: 's', kem_nhat: 's', en_hon: 's', en_nhat: 's', en_kem_nhat: 's'}, x => x.hon, 1]],
  'quy-luat/bo-hinh.json': [['co_ban', 'a', x => x.join(''), 1], ['nang_cao', 'a', x => x.join(''), 1], ['bang_9_o', 'a', x => x.join(''), 1]],
  'hinh/con-vat-xep-hang.json': [['con_vat', {hinh: 's', ten: 's', en: 's'}, x => x.hinh, 6]],
  'khac-loai/nhom-co-ban.json': [['nhom', {nhom: 's', hinh: 'a'}, x => x.nhom, 2]],
  'khac-loai/nhom-nang-cao.json': [['nhom', {nhom: 's', hinh: 'a'}, x => x.nhom, 2]],
  'chu-cai/am-dau.json': [['tu', {hinh: 's', tu: 's', chu: 's'}, x => x.tu, 4]],
  'chu-cai/chon-van.json': [['tu', {hinh: 's', tu: 's', am_dau: 's', van: 's'}, x => x.tu, 4]],
  'ghep-van/tieng-de.json': [['tu', {hinh: 's', tieng: 's', cum_tu: 's'}, x => x.tieng, 5]],
  'ghep-van/tieng-kho.json': [['tu', {hinh: 's', tieng: 's', cum_tu: 's'}, x => x.tieng, 5]],
  'tri-nho/hinh-de-nho.json': [['hinh', 's', x => x, 10]],
  'tieng-anh/tu-vung.json': [['tu', {hinh: 's', en: 's'}, x => x.en, 4]],
  'tieng-anh/mau-sac.json': [['mau', {en: 's', vi: 's', ma: 's'}, x => x.en, 4]],
  'tieng-anh/co-the.json': [['tu', {hinh: 's', en: 's'}, x => x.en, 4]],
  'tieng-anh/dong-vat.json': [['tu', {hinh: 's', en: 's'}, x => x.en, 4]],
  'rung-chuong-vang/cau-hoi.json': [['cau_hoi', {hoi: 's', dung: 's', sai_1: 's', sai_2: 's', hinh: 's'}, x => x.hoi, 15]],
  'phong-van/cau-hoi.json': [['cau_hoi', {hoi: 's', goi_y: 's', en: 's'}, x => x.hoi, 3]]
};

const man = load('manifest.json');
if (man) {
  if (!Number.isInteger(man.version) || man.version < 1) E('manifest.json', '"version" phải là số nguyên ≥ 1 (tăng lên mỗi lần cập nhật).');
  const listed = new Set(man.files || []);
  for (const f of Object.keys(S)) if (!listed.has(f)) E('manifest.json', `thiếu file "${f}" trong danh sách "files".`);
  for (const f of listed) if (!S[f]) E('manifest.json', `file "${f}" không phải file nội dung mà app biết.`);
}

const D = {};
for (const [f, lists] of Object.entries(S)) {
  const d = load(f); if (!d) continue; D[f] = d;
  for (const [key, shape, sig, min] of lists) {
    const arr = d[key];
    if (!Array.isArray(arr)) { E(f, `thiếu danh sách "${key}".`); continue; }
    if (arr.length < min) E(f, `"${key}" cần ít nhất ${min} mục (đang có ${arr.length}).`);
    const seen = new Map();
    arr.forEach((x, i) => {
      const at = `${key}[${i + 1}]`;
      if (shape === 's') { if (typeof x !== 'string' || !x.trim()) E(f, `${at} phải là chữ hoặc emoji, không được để trống.`); }
      else if (shape === 'a') { if (!Array.isArray(x) || !x.length) E(f, `${at} phải là danh sách.`); }
      else {
        if (!x || typeof x !== 'object' || Array.isArray(x)) { E(f, `${at} phải có dạng { … }.`); return; }
        for (const [k, t] of Object.entries(shape)) {
          const v = x[k];
          if (t === 's' && (typeof v !== 'string' || !v.trim())) E(f, `${at} thiếu "${k}" (hoặc để trống).`);
          if (t === 'n' && typeof v !== 'number') E(f, `${at} "${k}" phải là số.`);
          if (t === 'a' && !Array.isArray(v)) E(f, `${at} "${k}" phải là danh sách.`);
        }
      }
      let s; try { s = nfc(sig(x)).toLowerCase(); } catch (e) { return; }
      if (seen.has(s)) E(f, `${at} bị trùng với ${key}[${seen.get(s)}]: "${s}".`); else seen.set(s, i + 1);
    });
  }
}

/* ---- kiểm tra riêng từng dạng ---- */
const each = (f, key, fn) => (D[f] && Array.isArray(D[f][key]) ? D[f][key] : []).forEach((x, i) => { try { fn(x, `${key}[${i + 1}]`); } catch (e) {} });
each('dem/nang-cao.json', 'chan_con_vat', (x, at) => { if (![2, 4].includes(x.chan)) E('dem/nang-cao.json', `${at} "chan" chỉ được là 2 hoặc 4.`); });
for (const f of ['cong-tru/truyen-bot-di.json']) each(f, 'bai', (x, at) => { for (const p of ['{a}', '{b}']) { if (!x.vi.includes(p)) E(f, `${at} câu tiếng Việt thiếu ${p}.`); if (!x.en.includes(p)) E(f, `${at} câu tiếng Anh thiếu ${p}.`); } });
each('cong-tru/loi-van.json', 'bai', (x, at) => { for (const p of ['{a}', '{b}', '{c}']) { if (!x.vi.includes(p)) E('cong-tru/loi-van.json', `${at} câu tiếng Việt thiếu ${p}.`); if (!x.en.includes(p)) E('cong-tru/loi-van.json', `${at} câu tiếng Anh thiếu ${p}.`); } });
const QL = 'quy-luat/bo-hinh.json';
for (const [k, n] of [['co_ban', 3], ['nang_cao', 3], ['bang_9_o', 4]]) each(QL, k, (x, at) => { if (x.length !== n) E(QL, `${at} phải có đúng ${n} hình.`); if (new Set(x).size !== x.length) E(QL, `${at} có hình bị lặp.`); });
for (const f of ['khac-loai/nhom-co-ban.json', 'khac-loai/nhom-nang-cao.json']) {
  const owner = new Map();
  each(f, 'nhom', (x, at) => { if (x.hinh.length < 3) E(f, `${at} nhóm "${x.nhom}" cần ít nhất 3 hình.`);
    x.hinh.forEach(h => { if (owner.has(h) && owner.get(h) !== x.nhom) E(f, `hình ${h} nằm ở 2 nhóm "${owner.get(h)}" và "${x.nhom}".`); owner.set(h, x.nhom); }); });
}
const DIG = ['ch', 'nh', 'ng', 'gh', 'kh', 'ph', 'th', 'tr', 'gi', 'qu'];
each('chu-cai/am-dau.json', 'tu', (x, at) => { const w = nfc(x.tu).toLowerCase(), c = nfc(x.chu).toLowerCase();
  if ([...c].length !== 1) E('chu-cai/am-dau.json', `${at} "chu" phải là đúng một chữ cái.`);
  else if (w.normalize('NFD').replace(/[\u0300\u0301\u0303\u0309\u0323]/g, '').normalize('NFC')[0] !== c) E('chu-cai/am-dau.json', `${at} "${x.tu}" không bắt đầu bằng chữ "${x.chu}".`);
  if (DIG.some(d => w.startsWith(d))) E('chu-cai/am-dau.json', `${at} "${x.tu}" bắt đầu bằng âm ghép (${DIG.find(d => w.startsWith(d))}), hãy chọn từ khác.`); });
each('chu-cai/chon-van.json', 'tu', (x, at) => { if (nfc(x.am_dau + x.van) !== nfc(x.tu)) E('chu-cai/chon-van.json', `${at} "${x.am_dau}" + "${x.van}" không thành "${x.tu}".`); });
const GV_INIT = ['ngh', 'ng', 'gh', 'kh', 'ch', 'tr', 'th', 'nh', 'ph', 'b', 'c', 'd', 'đ', 'g', 'h', 'k', 'l', 'm', 'n', 'r', 's', 't', 'v', 'x'];
const VOW = 'aăâeêioôơuưy';
const gv = w => { const d = nfc(w).normalize('NFD').replace(/[\u0300\u0301\u0303\u0309\u0323]/g, '').normalize('NFC'); const ini = GV_INIT.find(x => d.startsWith(x)) || ''; return {d, ini, van: d.slice(ini.length)}; };
for (const [f, easy] of [['ghep-van/tieng-de.json', 1], ['ghep-van/tieng-kho.json', 0]]) each(f, 'tu', (x, at) => {
  const t = nfc(x.tieng).toLowerCase(), p = gv(t);
  if (/\s/.test(t)) E(f, `${at} "tieng" chỉ được là một tiếng (không có dấu cách).`);
  if (t.startsWith('gi') || t.startsWith('qu')) E(f, `${at} "${x.tieng}" bắt đầu bằng gi/qu, app chưa hỗ trợ.`);
  if (!p.ini) Wn(f, `${at} "${x.tieng}" không có âm đầu.`);
  if (easy && !(p.van.length === 1 && VOW.includes(p.van))) E(f, `${at} "${x.tieng}" có vần "${p.van}": mức dễ chỉ dùng tiếng có một nguyên âm (như bà, cá, nhà).`);
  if (!easy && p.van.length < 2) Wn(f, `${at} "${x.tieng}" có vần một chữ, nên để ở mức dễ.`);
});
each('tieng-anh/mau-sac.json', 'mau', (x, at) => { if (!/^#[0-9a-fA-F]{6}$/.test(x.ma)) E('tieng-anh/mau-sac.json', `${at} mã màu "${x.ma}" phải có dạng #rrggbb.`); });
each('rung-chuong-vang/cau-hoi.json', 'cau_hoi', (x, at) => { const a = [x.dung, x.sai_1, x.sai_2].map(s => nfc(s).toLowerCase()); if (new Set(a).size !== 3) E('rung-chuong-vang/cau-hoi.json', `${at} có 2 đáp án giống nhau.`); });
if (D['tri-nho/hinh-de-nho.json']) { const h = D['tri-nho/hinh-de-nho.json'].hinh || []; if (h.length < 10) E('tri-nho/hinh-de-nho.json', 'cần ít nhất 10 hình.'); }

warns.forEach(m => console.log(m));
if (errs.length) { errs.forEach(m => console.log(m)); console.log(`\nCó ${errs.length} lỗi. Sửa xong rồi chạy lại nhé.`); process.exit(1); }
console.log(`✓ Nội dung hợp lệ (${Object.keys(D).length} file${man ? ', phiên bản ' + man.version : ''}).`);
