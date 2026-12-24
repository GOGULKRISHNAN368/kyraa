import React, { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, Search } from 'lucide-react';
import { useHomepageCatalog } from '../../services/homepageCatalog';
import { fallbackBrokenImage, resolveImage } from '../../utils/resolveImage';
import type { Product } from '../../types/product';

const searchText = (product: Product) => `${product.name} ${product.brand || ''} ${product.designer} ${product.categoryTitle} ${product.occasion}`.toLowerCase();

function imageSignature(source: Blob | string): Promise<number[]> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = 'anonymous';
    const objectUrl = typeof source === 'string' ? undefined : URL.createObjectURL(source);
    const releaseObjectUrl = () => { if (objectUrl) URL.revokeObjectURL(objectUrl); };
    image.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = 64; canvas.height = 64;
        const context = canvas.getContext('2d', { willReadFrequently: true });
        if (!context) throw new Error('Image matching is unavailable in this browser.');
        context.drawImage(image, 0, 0, 64, 64);
        const pixels = context.getImageData(0, 0, 64, 64).data;
        const signature: number[] = [];
        for (let gridY = 0; gridY < 4; gridY += 1) {
          for (let gridX = 0; gridX < 4; gridX += 1) {
            let red = 0; let green = 0; let blue = 0; let count = 0;
            for (let y = gridY * 16; y < (gridY + 1) * 16; y += 1) {
              for (let x = gridX * 16; x < (gridX + 1) * 16; x += 1) {
                const offset = (y * 64 + x) * 4;
                red += pixels[offset]; green += pixels[offset + 1]; blue += pixels[offset + 2]; count += 1;
              }
            }
            signature.push(red / count / 255, green / count / 255, blue / count / 255);
          }
        }
        resolve(signature);
      } catch (error) { reject(error); }
      finally { releaseObjectUrl(); }
    };
    image.onerror = () => { releaseObjectUrl(); reject(new Error('This image could not be read.')); };
    image.src = objectUrl || source as string;
  });
}

const similarity = (left: number[], right: number[]) => 1 - left.reduce((total, value, index) => total + Math.abs(value - right[index]), 0) / left.length;

export const ProductSearchBox: React.FC<{ mobile?: boolean; onOverlayChange?: (open: boolean) => void }> = ({ mobile = false, onOverlayChange }) => {
  const { products, loading } = useHomepageCatalog();
  const navigate = useNavigate();
  const fileInput = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [imagePreview, setImagePreview] = useState('');
  const [imageMatches, setImageMatches] = useState<Product[]>([]);
  const [imageBusy, setImageBusy] = useState(false);
  const [imageError, setImageError] = useState('');

  useEffect(() => () => { if (imagePreview) URL.revokeObjectURL(imagePreview); }, [imagePreview]);
  const overlayOpen = open && Boolean(query.trim() || imagePreview);
  useEffect(() => { onOverlayChange?.(overlayOpen); }, [onOverlayChange, overlayOpen]);
  useEffect(() => () => onOverlayChange?.(false), [onOverlayChange]);

  const results = useMemo(() => {
    const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length) return [];
    return products.filter(product => {
      const text = searchText(product);
      return terms.every(term => text.includes(term));
    }).slice(0, 6);
  }, [products, query]);

  const openProduct = (product: Product) => {
    setOpen(false); setQuery(''); setImagePreview(''); setImageMatches([]); setImageError('');
    navigate(`/product/${product.slug}`);
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (results[0]) openProduct(results[0]);
    else if (query.trim()) setOpen(true);
  };

  const chooseImage = async (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) { setImageError('Choose an image file to search.'); setOpen(true); return; }
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImagePreview(URL.createObjectURL(file)); setImageMatches([]); setImageError(''); setImageBusy(true); setOpen(true); setQuery('');
    try {
      const target = await imageSignature(file);
      const ranked = await Promise.all(products.map(async product => {
        try {
          if (!product.images[0]) return null;
          return { product, score: similarity(target, await imageSignature(resolveImage(product.images[0], 240))) };
        } catch { return null; }
      }));
      const matches = ranked.filter((item): item is { product: Product; score: number } => item !== null).sort((a, b) => b.score - a.score).slice(0, 6).map(item => item.product);
      setImageMatches(matches);
      if (!matches.length) setImageError('Could not compare product photos. Try another image.');
    } catch (error) {
      setImageError(error instanceof Error ? error.message : 'Could not read this image. Try another one.');
    } finally { setImageBusy(false); if (fileInput.current) fileInput.current.value = ''; }
  };

  return <form onSubmit={submit} className={`relative flex min-w-0 items-center border border-gray-200 bg-white transition-colors hover:border-gray-400 focus-within:border-black ${overlayOpen ? 'z-[140]' : ''} ${mobile ? 'rounded-xs px-3 py-1.5' : 'rounded-sm px-3 py-1.5'}`}>
    <Search className="mr-2.5 h-4 w-4 shrink-0 text-gray-400" />
    <input type="search" value={query} onFocus={() => { setImagePreview(''); setImageMatches([]); setImageError(''); setOpen(true); }} onChange={event => { setQuery(event.target.value); setImagePreview(''); setImageMatches([]); setImageError(''); setOpen(true); }} onKeyDown={event => { if (event.key === 'Escape') setOpen(false); }} placeholder="Search for products, brands and more" className={`w-full min-w-0 bg-transparent focus:outline-none ${mobile ? 'text-xs placeholder:text-gray-400' : 'text-xs font-light placeholder:text-gray-400 xl:text-[13px]'}`} />
    <button type="button" onClick={() => fileInput.current?.click()} aria-label="Search by image" title="Search by image" className={`flex shrink-0 items-center border-l border-gray-300 text-gray-600 hover:text-[#6B1D2F] ${mobile ? 'ml-1 pl-2' : 'gap-x-1.5 pl-2.5'}`}>
      <Camera className="h-4 w-4" />{!mobile && <span className="hidden text-xs font-light xl:inline">Image Search</span>}
    </button>
    <input ref={fileInput} type="file" accept="image/*" className="hidden" onChange={event => void chooseImage(event.target.files?.[0])} />

    {open && (query.trim() || imagePreview) && <div className={`absolute left-0 right-0 top-full z-[130] mt-1 max-h-80 overflow-y-auto rounded-lg border border-gray-200 bg-white p-2 shadow-xl ${mobile ? '' : 'min-w-[300px]'}`}>
      {imagePreview && <div className="mb-2 flex items-center gap-2 border-b border-gray-100 pb-2"><img src={imagePreview} alt="Selected image" className="h-12 w-10 rounded object-cover"/><p className="text-xs font-medium text-gray-700">{imageBusy ? 'Finding similar products…' : 'Closest image matches'}</p></div>}
      {!imagePreview && loading && <p className="p-2 text-xs text-gray-500">Loading products…</p>}
      {imageError && <p role="status" className="p-2 text-xs text-gray-500">{imageError}</p>}
      {(imagePreview ? imageMatches : results).map(product => <button type="button" key={product.id} onClick={() => openProduct(product)} className="flex w-full items-center gap-3 rounded-md p-2 text-left hover:bg-gray-50">
        <img src={resolveImage(product.images[0], 240)} onError={fallbackBrokenImage} alt={product.name} loading="lazy" className="h-12 w-10 shrink-0 rounded-sm object-cover" />
        <span className="min-w-0"><span className="block truncate text-xs font-medium text-gray-900">{product.name}</span><span className="block truncate text-[10px] text-gray-500">{product.designer} · ₹{product.price.toLocaleString('en-IN')}</span></span>
      </button>)}
      {!imagePreview && !loading && query.trim() && !results.length && <p className="p-2 text-xs text-gray-500">No matching products found.</p>}
    </div>}
  </form>;
};
