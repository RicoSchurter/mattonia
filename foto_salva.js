// Salva la foto con un tocco: il telefono chiede dove metterla; sul computer va tra i file scaricati
export async function salvaFoto(u, avviso) {
  const o = new Date(), n = `Mattonia ${o.getDate()}.${o.getMonth() + 1}.${o.getFullYear()}.jpg`; let b;
  try { const s = atob(u.split(',')[1]), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); b = new Blob([a], { type: 'image/jpeg' }); } catch { return avviso('Non riesco adesso. Riprova'); }
  const F = new File([b], n, { type: 'image/jpeg' });
  try { if (navigator.canShare?.({ files: [F] })) { await navigator.share({ files: [F], title: 'Mattonia' }); return; } } catch (e) { if (e.name === 'AbortError') return; }
  const l = URL.createObjectURL(b), a = document.createElement('a'); a.href = l; a.download = n; a.click(); setTimeout(() => URL.revokeObjectURL(l), 9000); avviso('Foto salvata');
}
