// Salvataggi: due posti diversi sul dispositivo, più una copia per ogni giorno di gioco. Niente si perde per un errore.
const LS = 'mattonia-2', GIORNI = 10; let idb = null;
const apri = () => idb ||= new Promise(r => { try { const q = indexedDB.open('mattonia', 1); q.onupgradeneeded = () => q.result.createObjectStore('k'); q.onsuccess = () => r(q.result); q.onerror = q.onblocked = () => r(null); setTimeout(() => r(null), 4000); } catch { r(null); } });
const fai = async (m, f) => { const d = await apri(); if (!d) return null; return new Promise(r => { try { const t = d.transaction('k', m), q = f(t.objectStore('k')); t.oncomplete = () => r(q?.result ?? true); t.onerror = t.onabort = () => r(null); } catch { r(null); } }); };
const dai = k => fai('readonly', s => s.get(k)), metti = (k, v) => fai('readwrite', s => s.put(v, k)), via = k => fai('readwrite', s => s.delete(k)), chiavi = async () => { const k = await fai('readonly', s => s.getAllKeys()); return Array.isArray(k) ? k : []; };
export const buona = g => !!g && g.v === 2 && Array.isArray(g.lo) && g.lo.length > 0 && Array.isArray(g.og) && Array.isArray(g.st) && Number.isFinite(g.s) && !!g.te && !!g.ac;
const pezzi = s => { try { const g = JSON.parse(s); return buona(g) ? g : null; } catch { return null; } }, giorno = t => { const d = new Date(t); return 'g:' + d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
// dal più recente al più vecchio, solo quelli leggibili
export async function candidati() { let a = null; try { a = pezzi(localStorage.getItem(LS)); } catch { } const L = [a, pezzi(await dai('ora'))].filter(Boolean).sort((x, y) => y.t - x.t); for (const k of (await chiavi()).filter(k => k.startsWith('g:')).sort().reverse()) { const g = pezzi(await dai(k)); if (g) L.push(g); } return L; }
export async function scrivi(g) { const s = JSON.stringify(g); if (!buona(JSON.parse(s))) return false; let ok = 0; try { localStorage.setItem(LS, s); ok++; } catch { } if (await metti('ora', s)) ok++; await metti(giorno(g.t), s); const v = (await chiavi()).filter(k => k.startsWith('g:')).sort(); while (v.length > GIORNI) await via(v.shift()); return ok > 0; }
export async function copie() { return (await chiavi()).filter(k => k.startsWith('g:')).sort().reverse(); }
export async function riprendi(k) { const g = pezzi(await dai(k)); if (!g) return false; await archivia(); return rimetti(g); }
export async function rimetti(g) { g.t = Date.now(); const s = JSON.stringify(g); let ok = 0; try { localStorage.setItem(LS, s); ok++; } catch { } if (await metti('ora', s)) ok++; return ok > 0; }
// prima di ricominciare o tornare indietro, l'isola di adesso va da parte
export async function archivia() { const s = (await dai('ora')) || localStorage.getItem(LS); if (s) await metti('g:' + giorno(Date.now()).slice(2) + ' ' + new Date().toTimeString().slice(0, 5), s); }
export async function daCapo() { await archivia(); try { localStorage.removeItem(LS); } catch { } await via('ora'); try { sessionStorage.setItem('mattonia-nuova', '1'); } catch { } }
