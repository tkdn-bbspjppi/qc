/**
 * Penyimpanan bersama untuk aplikasi Form Evaluator QC TKDN.
 * Menyimpan daftar penandatangan (nama, peran, gambar tanda tangan) dan daftar
 * Dasar Penilaian di satu file JSON di Google Drive milik pemilik script.
 *
 * GANTI nilai ACCESS_KEY di bawah dengan kode rahasia buatan Anda sendiri,
 * lalu deploy sebagai Web app (lihat PANDUAN.md).
 */
const ACCESS_KEY = 'GANTI-DENGAN-KODE-RAHASIA';
const FILE_NAME = 'QC TKDN - Data Master.json';

function doGet() {
  return ContentService.createTextOutput('QC TKDN API aktif');
}

function doPost(e) {
  let out;
  try {
    const req = JSON.parse(e.postData.contents);
    if (!ACCESS_KEY || ACCESS_KEY === 'GANTI-DENGAN-KODE-RAHASIA') throw new Error('ACCESS_KEY belum diatur di Code.gs');
    if (req.key !== ACCESS_KEY) throw new Error('Kode akses salah');
    const lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try { out = handle_(req); } finally { lock.releaseLock(); }
  } catch (err) {
    out = { ok: false, error: String((err && err.message) || err) };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

function handle_(req) {
  const m = read_();
  switch (req.action) {
    case 'get':
      break;
    case 'upsertSigner': {
      const s = cleanSigner_(req.signer);
      const i = m.signers.findIndex(x => x.id === s.id);
      if (i >= 0) m.signers[i] = s; else m.signers.push(s);
      write_(m);
      break;
    }
    case 'deleteSigner':
      m.signers = m.signers.filter(x => x.id !== String(req.id));
      write_(m);
      break;
    case 'setRules':
      m.rules = cleanRules_(req.rules);
      write_(m);
      break;
    case 'merge': { // gabungkan data dari browser: tambah yang belum ada
      const inc = req.master || {};
      (inc.signers || []).forEach(raw => {
        const s = cleanSigner_(raw);
        if (!m.signers.some(x => x.id === s.id)) m.signers.push(s);
      });
      cleanRules_(inc.rules || []).forEach(r => { if (m.rules.indexOf(r) < 0) m.rules.push(r); });
      write_(m);
      break;
    }
    case 'replaceAll': {
      const inc = req.master || {};
      m.signers = (inc.signers || []).map(cleanSigner_);
      m.rules = cleanRules_(inc.rules || []);
      write_(m);
      break;
    }
    default:
      throw new Error('Aksi tidak dikenal');
  }
  return { ok: true, master: { signers: m.signers, rules: m.rules }, rev: m.rev };
}

function cleanSigner_(s) {
  if (!s || typeof s !== 'object') throw new Error('Data penandatangan tidak valid');
  const id = String(s.id || '').slice(0, 64);
  const name = String(s.name || '').trim().slice(0, 200);
  if (!id || !name) throw new Error('ID dan nama wajib diisi');
  let sig = s.sig || null;
  if (sig !== null) {
    if (typeof sig !== 'string' || sig.indexOf('data:image/png;base64,') !== 0) throw new Error('Tanda tangan harus berupa PNG');
    if (sig.length > 2000000) throw new Error('Gambar tanda tangan terlalu besar');
  }
  return { id: id, name: name, assessor: !!s.assessor, pemeriksa: !!s.pemeriksa, sig: sig, sw: Number(s.sw) || 0, sh: Number(s.sh) || 0 };
}

function cleanRules_(rules) {
  if (!Array.isArray(rules)) throw new Error('Daftar aturan tidak valid');
  const out = [];
  rules.forEach(r => { const t = String(r || '').trim().slice(0, 300); if (t && out.indexOf(t) < 0) out.push(t); });
  return out;
}

function file_() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty('FILE_ID');
  if (id) { try { return DriveApp.getFileById(id); } catch (e) { /* dibuat ulang */ } }
  const f = DriveApp.createFile(FILE_NAME, JSON.stringify({ signers: [], rules: [], rev: 0 }), MimeType.PLAIN_TEXT);
  props.setProperty('FILE_ID', f.getId());
  return f;
}

function read_() {
  let m;
  try { m = JSON.parse(file_().getBlob().getDataAsString()); } catch (e) { m = {}; }
  m.signers = Array.isArray(m.signers) ? m.signers : [];
  m.rules = Array.isArray(m.rules) ? m.rules : [];
  m.rev = m.rev || 0;
  return m;
}

function write_(m) {
  m.rev = (m.rev || 0) + 1;
  file_().setContent(JSON.stringify(m));
}

/** Jalankan sekali dari editor untuk memberi izin akses Drive. */
function otorisasi() { file_(); }
