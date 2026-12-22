import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Image as ImageIcon, Pencil, Trash2 } from 'lucide-react';
import { adminFetch, API_BASE_URL } from '../services/adminApi';
import { resolveImage } from '../services/resolveImage';

type Slot = { position: number; image: string; alt: string };
type Diary = { _id: string; slots: Slot[]; isPublished: boolean; createdAt: string; authorName?: string; followers?: number; likes?: number; caption?: string; timeAgo?: string; extraCount?: number; commentsCount?: number; captionTitle?: string; verified?: boolean };
type Details = Pick<Diary, 'authorName' | 'followers' | 'likes' | 'caption' | 'timeAgo' | 'extraCount' | 'commentsCount' | 'captionTitle' | 'verified'>;
const emptySlots = (): Slot[] => [1, 2, 3, 4].map(position => ({ position, image: '', alt: '' }));
const emptyDetails: Details = { authorName: '', followers: 0, likes: 0, captionTitle: '', caption: '', commentsCount: 0, timeAgo: '', extraCount: 0, verified: true };
const errorMessage = (status: number, json: any) => `${status} ${json?.message || json?.error || 'The server could not complete the request.'}`;

async function uploadDiary(url: string, data: FormData, method: string, onProgress: (value: number) => void) {
  return new Promise<{ response: number; json: any }>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(method, url);
    xhr.setRequestHeader('Accept', 'application/json');
    xhr.withCredentials = true;
    const token = localStorage.getItem('kyraa_admin_token');
    if (token) xhr.setRequestHeader('Authorization', `Bearer ${token}`);
    xhr.upload.onprogress = event => { if (event.lengthComputable) onProgress(Math.round(event.loaded / event.total * 100)); };
    xhr.onerror = () => reject(new Error('Cannot reach the server on port 5000.'));
    xhr.onload = () => {
      try { resolve({ response: xhr.status, json: JSON.parse(xhr.responseText || '{}') }); }
      catch { reject(new Error(`${xhr.status} The server returned an invalid response.`)); }
    };
    xhr.send(data);
  });
}

type CollageImage = { src: string; alt?: string };
const COLLAGE_CSS = `.diary-collage{display:grid;grid-template-columns:2fr 1fr;grid-template-rows:repeat(3,minmax(0,1fr));grid-template-areas:"a b" "a c" "a d";gap:2px;aspect-ratio:3/2;width:100%;max-width:100%;border-radius:10px;overflow:hidden;background:#efe9e4}.diary-collage>:nth-child(1){grid-area:a}.diary-collage>:nth-child(2){grid-area:b}.diary-collage>:nth-child(3){grid-area:c}.diary-collage>:nth-child(4){grid-area:d}.diary-collage img{width:100%;height:100%;object-fit:cover;object-position:center top;display:block}.diary-collage-empty{display:flex;align-items:center;justify-content:center;flex-direction:column;gap:3px;background:#f1f1f1;color:#8b8784;font-size:12px;line-height:1.1}`;

const CollageThumb: React.FC<{ images: CollageImage[]; emptyLabels: string[]; className?: string; lazy?: boolean; maxWidth?: number; maxHeight?: number }> = ({ images, emptyLabels, className = '', lazy = false, maxWidth, maxHeight }) => <>
  <style>{COLLAGE_CSS}</style>
  <div className={`diary-collage ${className}`} style={{ maxWidth: maxWidth ?? '100%', maxHeight }}>
    {[0, 1, 2, 3].map(index => images[index]?.src
      ? <div key={index} className="min-h-0 min-w-0 overflow-hidden"><img src={resolveImage(images[index].src)} alt={images[index].alt || ''} loading={lazy ? 'lazy' : 'eager'} decoding="async" /></div>
      : <div key={index} className="diary-collage-empty min-h-0 min-w-0 overflow-hidden"><ImageIcon size={18} strokeWidth={1.5} /><span>{emptyLabels[index] || `Slot ${index + 1}`}</span></div>)}
  </div>
</>;

const collageImagesFromSlots = (slots: Slot[], previews: Record<number, string> = {}) => [1, 2, 3, 4].map(position => {
  const slot = slots.find(item => item.position === position);
  return { src: previews[position] || slot?.image || '', alt: slot?.alt || '' };
});

export const DiariesPage: React.FC = () => {
  const [diaries, setDiaries] = useState<Diary[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const load = async () => {
    setLoading(true);
    try {
      const response = await adminFetch(`${API_BASE_URL}/admin/diaries`);
      const json = await response.json();
      if (!response.ok) throw new Error(errorMessage(response.status, json));
      setDiaries(json.data || []);
      setError('');
    } catch (cause) {
      setError(cause instanceof Error && cause.message === 'Failed to fetch' ? 'Cannot reach the server on port 5000.' : cause instanceof Error ? cause.message : 'Diaries could not be loaded.');
    } finally { setLoading(false); }
  };
  useEffect(() => { void load(); }, []);
  const toggle = async (diary: Diary) => {
    try {
      const response = await adminFetch(`${API_BASE_URL}/admin/diaries/${diary._id}/status`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ isPublished: !diary.isPublished }) });
      const json = await response.json();
      if (!response.ok) throw new Error(errorMessage(response.status, json));
      await load();
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Diary status could not be updated.'); }
  };
  const remove = async (diary: Diary) => {
    if (!window.confirm('Hide this diary from admin and storefront lists? The saved record and images are retained.')) return;
    try {
      const response = await adminFetch(`${API_BASE_URL}/admin/diaries/${diary._id}`, { method: 'DELETE' });
      const json = await response.json();
      if (!response.ok) throw new Error(errorMessage(response.status, json));
      await load();
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Diary could not be hidden.'); }
  };

  return <section className="mx-auto w-full max-w-[1280px] p-3 sm:p-5">
    <style>{`.diary-list-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:16px;align-items:start}@media(min-width:1440px){.diary-list-grid{grid-template-columns:repeat(5,minmax(0,1fr))}}@media(min-width:1024px) and (max-width:1439px){.diary-list-grid{grid-template-columns:repeat(4,minmax(0,1fr))}}@media(min-width:640px) and (max-width:1023px){.diary-list-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}@media(max-width:639px){.diary-list-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:350px){.diary-list-grid{grid-template-columns:minmax(0,1fr)}}`}</style>
    <header className="mb-3 flex min-h-10 flex-wrap items-center justify-between gap-3">
      <div><h1 className="text-xl font-semibold">Kyraa Diaries</h1><p className="mt-0.5 text-xs text-gray-500">Manage the published storefront collages.</p></div>
      <Link to="/diaries/new" className="inline-flex h-10 min-h-10 items-center rounded-lg bg-[#6B1D2F] px-4 text-sm font-semibold text-white">Create Diary</Link>
    </header>
    {error && <p role="alert" className="mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error} <button onClick={() => void load()} className="ml-2 underline">Retry</button></p>}
    {loading ? <p className="rounded-xl border bg-white p-8 text-center text-sm text-gray-500">Loading diaries…</p> : diaries.length ? <div className="diary-list-grid">
      {diaries.map(diary => <article key={diary._id} className="min-w-0 self-start overflow-hidden rounded-xl border border-gray-200 bg-white p-2 shadow-xs">
        <CollageThumb images={collageImagesFromSlots(diary.slots)} emptyLabels={[1, 2, 3, 4].map(position => `Slot ${position}`)} lazy />
        <div className="px-3 py-2.5">
          <p className="truncate text-sm font-semibold">{diary.authorName || 'Kyraa Style'}</p>
          <p className="text-xs text-gray-500">{new Date(diary.createdAt).toLocaleDateString()}</p>
          <div className="mt-2 flex items-center justify-between gap-2">
            <button onClick={() => void toggle(diary)} className={`min-h-8 rounded-full px-2.5 text-[11px] font-semibold ${diary.isPublished ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-600'}`}>{diary.isPublished ? 'Published' : 'Hidden'}</button>
            <div className="flex items-center gap-1">
              <Link aria-label="Edit diary" title="Edit" to={`/diaries/${diary._id}/edit`} className="grid h-8 w-8 place-items-center rounded-md text-[#6B1D2F] hover:bg-gray-50"><Pencil size={15} /></Link>
              <button aria-label="Delete diary" title="Delete" onClick={() => void remove(diary)} className="grid h-8 w-8 place-items-center rounded-md text-rose-700 hover:bg-rose-50"><Trash2 size={15} /></button>
            </div>
          </div>
        </div>
      </article>)}
    </div> : <div className="rounded-xl border border-dashed bg-white p-8 text-center"><p className="mb-3 text-sm text-gray-500">No saved diaries yet.</p><Link to="/diaries/new" className="inline-flex h-10 items-center rounded-lg bg-[#6B1D2F] px-4 text-sm font-semibold text-white">Create Diary</Link></div>}
  </section>;
};

export const DiaryEditorPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const editing = Boolean(id);
  const [slots, setSlots] = useState<Slot[]>(emptySlots());
  const [files, setFiles] = useState<Record<number, File>>({});
  const [details, setDetails] = useState<Details>(emptyDetails);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [altOpen, setAltOpen] = useState<Record<number, boolean>>({});
  const [progress, setProgress] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(editing);

  useEffect(() => {
    if (!id) return;
    let active = true;
    void adminFetch(`${API_BASE_URL}/admin/diaries/${id}`).then(async response => {
      const json = await response.json();
      if (!response.ok) throw new Error(errorMessage(response.status, json));
      if (active) { setSlots(json.data.slots); setDetails({ ...emptyDetails, ...json.data }); setDetailsOpen(false); }
    }).catch(cause => { if (active) setError(cause instanceof Error ? cause.message : 'Diary could not be loaded.'); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);
  const previews = useMemo(() => Object.fromEntries(Object.entries(files).map(([position, file]) => [position, URL.createObjectURL(file)])), [files]);
  useEffect(() => () => Object.values(previews).forEach(URL.revokeObjectURL), [previews]);
  const replace = (position: number, file?: File) => {
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) { setError(`Slot ${position}: choose a JPG, PNG or WEBP image.`); return; }
    if (file.size > 10 * 1024 * 1024) { setError(`Slot ${position}: image must be 10 MB or smaller.`); return; }
    setFiles(old => ({ ...old, [position]: file }));
    setError('');
  };
  const setAlt = (position: number, alt: string) => setSlots(old => old.map(slot => slot.position === position ? { ...slot, alt } : slot));
  const update = (key: keyof Details, value: string | number | boolean) => setDetails(old => ({ ...old, [key]: value }));
  const publish = async () => {
    setBusy(true); setError(''); setProgress(0);
    try {
      const data = new FormData();
      slots.forEach(slot => { data.append(`alt${slot.position}`, slot.alt || ''); if (files[slot.position]) data.append(`slot${slot.position}`, files[slot.position]); });
      Object.entries(details).forEach(([key, value]) => data.append(key, String(value ?? '')));
      const result = await uploadDiary(`${API_BASE_URL}/admin/diaries${id ? `/${id}` : ''}`, data, id ? 'PUT' : 'POST', setProgress);
      if (result.response < 200 || result.response >= 300) {
        const field = result.json.field ? `${result.json.field}: ` : '';
        throw new Error(`${result.response} ${field}${result.json.message || result.json.error || 'Diary save failed.'}`);
      }
      navigate('/diaries');
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Diary save failed.'); }
    finally { setBusy(false); }
  };
  const complete = slots.every(slot => Boolean(files[slot.position] || slot.image));
  if (loading) return <section className="p-8 text-center text-sm text-gray-500">Loading diary…</section>;

  return <section className="mx-auto flex min-h-[calc(100dvh-64px)] w-full max-w-[1280px] flex-col overflow-x-hidden p-3 pb-16 sm:p-5 sm:pb-16 min-[900px]:h-[calc(100dvh-64px)] min-[900px]:min-h-0 min-[900px]:overflow-hidden">
    <style>{`.diary-editor-layout{display:grid;grid-template-columns:minmax(0,1fr);gap:24px;align-items:start}.diary-editor-collage{max-height:200px}@media(min-width:900px){.diary-editor-layout{grid-template-columns:340px minmax(0,1fr)}.diary-editor-collage{max-height:240px}}.diary-upload-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}@media(min-width:900px){.diary-upload-grid{grid-template-columns:repeat(4,minmax(0,1fr))}}`}</style>
    <header className="mb-3 flex items-center justify-between gap-3"><div><h1 className="text-[22px] font-semibold leading-tight">{editing ? 'Edit Diary' : 'Create Diary'}</h1><p className="mt-0.5 text-[13px] text-gray-500">Upload a four-image collage. Details are optional.</p></div></header>
    {error && <p role="alert" className="mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    <div className="diary-editor-layout min-h-0 flex-1">
      <CollageThumb images={collageImagesFromSlots(slots, previews)} emptyLabels={slots.map(slot => `Slot ${slot.position}`)} className="diary-editor-collage mx-auto" maxWidth={340} />
      <div className="min-w-0">
        <div className="diary-upload-grid">
          {slots.map(slot => <div key={slot.position} className="min-w-0">
            <div className="mx-auto aspect-square w-full max-w-[110px] overflow-hidden rounded-lg bg-gray-100">{previews[slot.position] || slot.image ? <img src={resolveImage(previews[slot.position] || slot.image)} alt={slot.alt} className="h-full w-full object-cover object-top" /> : <div className="flex h-full flex-col items-center justify-center gap-1 text-xs text-gray-400"><ImageIcon size={18} strokeWidth={1.5} /><span>Slot {slot.position}</span></div>}</div>
            <label className="mt-2 flex h-[34px] min-h-[34px] w-full cursor-pointer items-center justify-center rounded-md border border-[#6B1D2F] px-2 text-center text-[11px] font-semibold text-[#6B1D2F]">{previews[slot.position] || slot.image ? 'Replace' : 'Upload'}<input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={event => replace(slot.position, event.target.files?.[0])} /></label>
            <button type="button" onClick={() => setAltOpen(old => ({ ...old, [slot.position]: !old[slot.position] }))} className="mt-1 block min-h-8 text-xs text-gray-500 underline">{altOpen[slot.position] ? 'Hide Alt' : 'Alt'}</button>
            {altOpen[slot.position] && <input value={slot.alt} onChange={event => setAlt(slot.position, event.target.value)} aria-label={`Image ${slot.position} alt text`} className="min-h-[38px] w-full rounded border px-2 text-xs" />}
          </div>)}
        </div>
        <p className="mt-2 text-[11px] text-gray-500">Slot 1 large 1600 x 1600, others 800 x 1000, JPG/PNG/WEBP, max 10 MB</p>
      </div>
    </div>
    <details open={detailsOpen} onToggle={event => setDetailsOpen(event.currentTarget.open)} className="mt-3 rounded-lg border bg-white"><summary className="cursor-pointer px-3 py-2.5 text-sm font-semibold">Post details (optional)</summary><div className="grid grid-cols-1 gap-2 border-t p-3 sm:grid-cols-2">{([['authorName', 'Author name', 'text'], ['followers', 'Followers', 'number'], ['likes', 'Likes', 'number'], ['caption', 'Caption', 'text'], ['timeAgo', 'Time ago', 'text'], ['extraCount', '+N count', 'number']] as const).map(([key, label, type]) => <label key={key} className="min-w-0 text-[11px] text-gray-600">{label}<input type={type} value={details[key] as string | number ?? ''} onChange={event => update(key, type === 'number' ? Number(event.target.value) : event.target.value)} className="mt-1 h-[38px] w-full rounded-md border px-2 text-sm" /></label>)}</div></details>
    {busy && <p className="mt-1 text-xs text-gray-600" aria-live="polite">Uploading… {progress}%</p>}
    <footer className="sticky bottom-0 z-20 mt-auto flex h-14 shrink-0 items-center justify-between border-t bg-white/95 px-3 shadow-[0_-6px_24px_rgba(0,0,0,0.08)] min-[900px]:rounded-lg min-[900px]:border"><button onClick={() => navigate('/diaries')} className="min-h-11 rounded-lg border px-4 text-sm">Back</button><button disabled={!complete || busy} onClick={() => void publish()} className="min-h-11 rounded-lg bg-[#6B1D2F] px-5 text-sm font-semibold text-white disabled:opacity-50">{busy ? `Uploading ${progress}%` : editing ? 'Save Diary' : 'Publish Diary'}</button></footer>
  </section>;
};
