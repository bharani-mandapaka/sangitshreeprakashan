'use client';

import { useState, useMemo, useEffect, useCallback } from 'react';
import Image from 'next/image';
import {
  RefreshCw, Search, Plus, Pencil, Trash2, X, Package, BookOpen, Upload, ArrowLeft, ArrowRight,
} from 'lucide-react';
import { getSupabase } from '@/lib/supabase';
import type { DbBookRow } from '@/lib/books-data';
import { categoryMeta, type BookCategory, type BookLevel, type BookLanguage } from '@/lib/books';
import { formatPrice } from '@/lib/utils';

const CATEGORIES: BookCategory[] = ['instrumental', 'vocal', 'raag-theory', 'kathak', 'research', 'cbse', 'bundle'];
const LEVELS: BookLevel[] = ['beginner', 'intermediate', 'advanced', 'research', 'bundle'];
const LANGUAGES: BookLanguage[] = ['hindi', 'english', 'bilingual'];

// Shape the form works with — mirrors BookInput in app/api/admin/books/route.ts.
// Authors/tags are edited as newline-separated text and split/joined at the
// form boundary, since the DB columns are text[].
interface BookFormState {
  id: string | null; // null = creating a new book
  slug: string;
  titleEnglish: string;
  titleHindi: string;
  price: string;
  category: BookCategory;
  level: BookLevel;
  language: BookLanguage;
  authorsText: string;
  description: string;
  descriptionHindi: string;
  coverImage: string;
  series: string;
  part: string;
  isBundle: boolean;
  isFeatured: boolean;
  inStock: boolean;
  /** Copies left as text; empty = copies are not counted (only the In Stock switch applies). */
  stockQuantity: string;
  // Optional details (book-details.sql), kept as text in the form.
  isbn: string;
  edition: string;
  pages: string;
  publicationYear: string;
  tocText: string;        // one table-of-contents entry per line
  aboutAuthors: string;
  samplePages: string[];  // "Look inside" image addresses, in order
  tagsText: string;
}

const EMPTY_FORM: BookFormState = {
  id: null,
  slug: '',
  titleEnglish: '',
  titleHindi: '',
  price: '',
  category: 'instrumental',
  level: 'beginner',
  language: 'hindi',
  authorsText: '',
  description: '',
  descriptionHindi: '',
  coverImage: '',
  series: '',
  part: '',
  isBundle: false,
  isFeatured: false,
  inStock: true,
  stockQuantity: '',
  isbn: '',
  edition: '',
  pages: '',
  publicationYear: '',
  tocText: '',
  aboutAuthors: '',
  samplePages: [],
  tagsText: '',
};

function rowToForm(row: DbBookRow): BookFormState {
  return {
    id: row.id,
    slug: row.slug,
    titleEnglish: row.title_english,
    titleHindi: row.title_hindi,
    price: String(row.price),
    category: row.category as BookCategory,
    level: row.level as BookLevel,
    language: row.language as BookLanguage,
    authorsText: (row.authors ?? []).join('\n'),
    description: row.description ?? '',
    descriptionHindi: row.description_hindi ?? '',
    coverImage: row.cover_image ?? '',
    series: row.series ?? '',
    part: row.part != null ? String(row.part) : '',
    isBundle: row.is_bundle,
    isFeatured: row.is_featured,
    inStock: row.in_stock,
    stockQuantity: typeof row.stock_quantity === 'number' ? String(row.stock_quantity) : '',
    isbn: row.isbn ?? '',
    edition: row.edition ?? '',
    pages: row.pages != null ? String(row.pages) : '',
    publicationYear: row.publication_year != null ? String(row.publication_year) : '',
    tocText: (row.table_of_contents ?? []).join('\n'),
    aboutAuthors: row.about_authors ?? '',
    samplePages: row.sample_pages ?? [],
    tagsText: (row.tags ?? []).join(', '),
  };
}

function formToPayload(form: BookFormState) {
  return {
    ...(form.id ? { id: form.id } : {}),
    slug: form.slug.trim(),
    titleEnglish: form.titleEnglish.trim(),
    titleHindi: form.titleHindi.trim(),
    price: Number(form.price),
    category: form.category,
    level: form.level,
    language: form.language,
    authors: form.authorsText.split('\n').map((a) => a.trim()).filter(Boolean),
    description: form.description.trim(),
    descriptionHindi: form.descriptionHindi.trim() || null,
    coverImage: form.coverImage.trim() || null,
    series: form.series.trim() || null,
    part: form.part.trim() ? Number(form.part) : null,
    isBundle: form.isBundle,
    isFeatured: form.isFeatured,
    inStock: form.inStock,
    stockQuantity: form.stockQuantity.trim() === '' ? null : Number(form.stockQuantity),
    isbn: form.isbn.trim() || null,
    edition: form.edition.trim() || null,
    pages: form.pages.trim() ? Number(form.pages) : null,
    publicationYear: form.publicationYear.trim() ? Number(form.publicationYear) : null,
    tableOfContents: form.tocText.split('\n').map((l) => l.trim()).filter(Boolean),
    aboutAuthors: form.aboutAuthors.trim() || null,
    samplePages: form.samplePages,
    tags: form.tagsText.split(',').map((t) => t.trim()).filter(Boolean),
  };
}

// ── Cover image: upload + live preview, with the underlying path/URL still
// editable directly for anyone who wants to paste one in (e.g. an existing
// /covers/*.jpg from public/, or a URL from elsewhere). Uploads go through
// app/api/admin/books/upload-cover/route.ts to Supabase Storage. ───────────
function CoverImageField({
  form,
  onChange,
}: {
  form: BookFormState;
  onChange: (f: BookFormState) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // allow re-selecting the same file later
    if (!file) return;
    setUploading(true);
    setUploadError('');
    const fd = new FormData();
    fd.append('file', file);
    const res = await fetch('/api/admin/books/upload-cover', { method: 'POST', body: fd });
    const data = await res.json().catch(() => ({}));
    setUploading(false);
    if (!res.ok) {
      setUploadError(data.error ?? 'Upload failed.');
      return;
    }
    onChange({ ...form, coverImage: data.url });
  };

  return (
    <div>
      <label className="block text-cream/40 text-xs uppercase tracking-widest font-cinzel mb-1.5">Cover Image</label>
      <div className="flex items-start gap-4">
        <div className="relative w-16 h-20 rounded-lg overflow-hidden bg-black/40 border border-gold/10 flex-shrink-0">
          {form.coverImage ? (
            <Image src={form.coverImage} alt="" fill sizes="64px" className="object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gold/20">
              <BookOpen size={20} />
            </div>
          )}
        </div>
        <div className="flex-1 space-y-2">
          <div className="flex flex-wrap gap-2">
            <label className={`inline-flex items-center gap-2 border font-cinzel text-xs px-3 py-2 rounded-lg transition-all w-fit ${
              uploading
                ? 'border-gold/15 text-cream/30 cursor-wait'
                : 'border-gold/25 hover:border-gold/50 text-gold/80 hover:text-gold cursor-pointer'
            }`}>
              <Upload size={13} />
              {uploading ? 'Uploading…' : 'Upload Image'}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                className="hidden"
                onChange={handleFileChange}
                disabled={uploading}
              />
            </label>
            {form.coverImage && (
              <button
                type="button"
                onClick={() => onChange({ ...form, coverImage: '' })}
                disabled={uploading}
                className="inline-flex items-center gap-1.5 border border-red-500/25 hover:border-red-500/50 text-red-400/80 hover:text-red-400 font-cinzel text-xs px-3 py-2 rounded-lg transition-all disabled:opacity-50"
              >
                <X size={13} /> Remove
              </button>
            )}
          </div>
          <input
            className="input-gold text-xs py-1.5"
            value={form.coverImage}
            onChange={(e) => onChange({ ...form, coverImage: e.target.value })}
            placeholder="/covers/swar-vadan-part-1.jpg, or upload above"
          />
          {uploadError && <p className="text-red-400 text-[10px]">{uploadError}</p>}
        </div>
      </div>
    </div>
  );
}

// ── Create/edit form (modal) ─────────────────────────────────────────────────
// ── Sample pages ("Look inside"): up to 8 page images, uploaded one by one through the same
// route as covers (app/api/admin/books/upload-cover/route.ts), reorderable and removable.
// Shown on the book's page as a gallery once there is at least one. ─────────────────────
const MAX_SAMPLE_PAGES = 8;

function SamplePagesField({
  form,
  onChange,
}: {
  form: BookFormState;
  onChange: (f: BookFormState) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const pages = form.samplePages;

  const handleFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (files.length === 0) return;
    setUploadError('');
    const room = MAX_SAMPLE_PAGES - pages.length;
    if (files.length > room) setUploadError(`Only ${room} more page${room === 1 ? '' : 's'} fit (the limit is ${MAX_SAMPLE_PAGES}); the first ${room} will be added.`);
    setUploading(true);
    const added: string[] = [];
    for (const file of files.slice(0, Math.max(room, 0))) {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/admin/books/upload-cover', { method: 'POST', body: fd });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setUploadError(`${file.name}: ${data.error ?? 'Upload failed.'}`); break; }
      added.push(data.url as string);
    }
    setUploading(false);
    if (added.length > 0) onChange({ ...form, samplePages: [...pages, ...added] });
  };

  const move = (from: number, to: number) => {
    const next = [...pages];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    onChange({ ...form, samplePages: next });
  };

  return (
    <div className="space-y-3 border-t border-gold/10 pt-5">
      <p className="font-cinzel text-gold text-sm font-semibold">
        Sample pages <span className="text-cream/35 text-xs font-normal">(optional — a “Look inside” gallery on the book’s page, up to {MAX_SAMPLE_PAGES})</span>
      </p>
      {pages.length > 0 && (
        <ul className="grid grid-cols-3 sm:grid-cols-4 gap-3">
          {pages.map((url, i) => (
            <li key={url} className="rounded-lg border border-gold/15 bg-black/30 p-1.5">
              <div className="relative aspect-[3/4] rounded overflow-hidden bg-black/40">
                <Image src={url} alt={`Sample page ${i + 1}`} fill sizes="120px" className="object-cover" />
                <span className="absolute top-1 left-1 bg-black/70 text-cream/80 text-[10px] font-cinzel px-1.5 rounded">{i + 1}</span>
              </div>
              <div className="flex items-center justify-between mt-1.5 text-cream/50">
                <button type="button" onClick={() => move(i, i - 1)} disabled={i === 0 || uploading} aria-label={`Move page ${i + 1} earlier`} className="p-1 hover:text-gold disabled:opacity-25"><ArrowLeft size={13} /></button>
                <button type="button" onClick={() => onChange({ ...form, samplePages: pages.filter((_, j) => j !== i) })} disabled={uploading} aria-label={`Remove page ${i + 1}`} className="p-1 hover:text-red-400 disabled:opacity-25"><Trash2 size={13} /></button>
                <button type="button" onClick={() => move(i, i + 1)} disabled={i === pages.length - 1 || uploading} aria-label={`Move page ${i + 1} later`} className="p-1 hover:text-gold disabled:opacity-25"><ArrowRight size={13} /></button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <label className={`inline-flex items-center gap-2 border font-cinzel text-xs px-3 py-2 rounded-lg transition-all w-fit ${
        uploading || pages.length >= MAX_SAMPLE_PAGES
          ? 'border-gold/15 text-cream/30 cursor-not-allowed'
          : 'border-gold/25 hover:border-gold/50 text-gold/80 hover:text-gold cursor-pointer'
      }`}>
        <Upload size={13} />
        {uploading ? 'Uploading…' : pages.length >= MAX_SAMPLE_PAGES ? 'Limit reached' : 'Add page images'}
        <input
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp,image/avif"
          className="hidden"
          onChange={handleFiles}
          disabled={uploading || pages.length >= MAX_SAMPLE_PAGES}
        />
      </label>
      <p className="text-cream/35 text-xs">JPG, PNG or WebP, 5 MB each. They show in the order above. Save the book to publish them.</p>
      {uploadError && <p className="text-red-400 text-xs">{uploadError}</p>}
    </div>
  );
}

function BookFormModal({
  form,
  onChange,
  onClose,
  onSaved,
  stockSupported,
  detailsSupported,
  samplePagesSupported,
}: {
  form: BookFormState;
  onChange: (f: BookFormState) => void;
  onClose: () => void;
  onSaved: (row: DbBookRow) => void;
  /** False until stock-quantity.sql has been run: the quantity field is then hidden and never sent. */
  stockSupported: boolean;
  /** False until book-details.sql has been run: the details fields are then hidden and never sent. */
  detailsSupported: boolean;
  /** False until book-sample-pages.sql has been run: the sample pages section is then hidden and never sent. */
  samplePagesSupported: boolean;
}) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const isEdit = !!form.id;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    // Without the stock_quantity column, sending it would make every save fail.
    // The same goes for the optional details columns (book-details.sql).
    const { stockQuantity, isbn, edition, pages, publicationYear, tableOfContents, aboutAuthors, samplePages, ...rest } = formToPayload(form);
    const payload = rest;
    const details = { isbn, edition, pages, publicationYear, tableOfContents, aboutAuthors };
    const counted = stockSupported && stockQuantity !== null;
    const res = await fetch('/api/admin/books', {
      method: isEdit ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...payload,
        ...(stockSupported ? { stockQuantity } : {}),
        ...(detailsSupported ? details : {}),
        ...(samplePagesSupported ? { samplePages } : {}),
      }),
    });
    const data = await res.json().catch(() => ({}));
    setSaving(false);
    if (!res.ok) {
      setError(data.error ?? 'Failed to save book.');
      return;
    }
    // The API only echoes back { success, id } / { success } — not the full
    // row — so build the saved row locally from what we already know plus the
    // id the server assigned (new books) or already had (edits).
    const id = isEdit ? (form.id as string) : (data.id as string);
    const row: DbBookRow = {
      id,
      slug: payload.slug,
      title_hindi: payload.titleHindi,
      title_english: payload.titleEnglish,
      price: payload.price,
      category: payload.category,
      level: payload.level,
      language: payload.language,
      authors: payload.authors,
      description: payload.description,
      description_hindi: payload.descriptionHindi,
      cover_image: payload.coverImage,
      series: payload.series,
      part: payload.part,
      is_bundle: payload.isBundle,
      is_featured: payload.isFeatured,
      // A counted book is in stock exactly when copies are left (the API does the same).
      in_stock: counted ? (stockQuantity as number) > 0 : payload.inStock,
      ...(stockSupported ? { stock_quantity: stockQuantity } : {}),
      ...(detailsSupported ? {
        isbn, edition, pages,
        publication_year: publicationYear,
        table_of_contents: tableOfContents,
        about_authors: aboutAuthors,
      } : {}),
      ...(samplePagesSupported ? { sample_pages: samplePages } : {}),
      tags: payload.tags,
    };
    onSaved(row);
  };

  return (
    // A flex+overflow-y-auto wrapper clips the top of tall content on short
    // viewports (a known flexbox/scroll interaction quirk) -- plain block
    // layout with mx-auto centering scrolls correctly from the very top.
    <div className="fixed inset-0 bg-black/70 z-50 overflow-y-auto p-4">
      <form
        onSubmit={handleSubmit}
        className="bg-[#130304] border border-gold/15 rounded-2xl w-full max-w-2xl mx-auto my-8 p-6 space-y-5"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-cinzel text-gold font-bold text-lg">
            {isEdit ? 'Edit Book' : 'New Book'}
          </h2>
          <button type="button" onClick={onClose} className="text-cream/40 hover:text-cream">
            <X size={18} />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-cream/40 text-xs uppercase tracking-widest font-cinzel mb-1.5">Slug</label>
            <input
              className="input-gold text-sm"
              value={form.slug}
              onChange={(e) => onChange({ ...form, slug: e.target.value })}
              placeholder="swar-vadan-part-1"
              required
            />
          </div>
          <div>
            <label className="block text-cream/40 text-xs uppercase tracking-widest font-cinzel mb-1.5">Price (₹)</label>
            <input
              type="number"
              min="0"
              step="1"
              className="input-gold text-sm"
              value={form.price}
              onChange={(e) => onChange({ ...form, price: e.target.value })}
              required
            />
          </div>

          <div>
            <label className="block text-cream/40 text-xs uppercase tracking-widest font-cinzel mb-1.5">Title (English)</label>
            <input
              className="input-gold text-sm"
              value={form.titleEnglish}
              onChange={(e) => onChange({ ...form, titleEnglish: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="block text-cream/40 text-xs uppercase tracking-widest font-cinzel mb-1.5">Title (Hindi)</label>
            <input
              className="input-gold text-sm font-devanagari"
              value={form.titleHindi}
              onChange={(e) => onChange({ ...form, titleHindi: e.target.value })}
              required
            />
          </div>

          <div>
            <label className="block text-cream/40 text-xs uppercase tracking-widest font-cinzel mb-1.5">Category</label>
            <select
              className="input-gold text-sm cursor-pointer"
              value={form.category}
              onChange={(e) => onChange({ ...form, category: e.target.value as BookCategory })}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{categoryMeta[c].label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-cream/40 text-xs uppercase tracking-widest font-cinzel mb-1.5">Level</label>
            <select
              className="input-gold text-sm cursor-pointer"
              value={form.level}
              onChange={(e) => onChange({ ...form, level: e.target.value as BookLevel })}
            >
              {LEVELS.map((l) => (
                <option key={l} value={l}>{l.charAt(0).toUpperCase() + l.slice(1)}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-cream/40 text-xs uppercase tracking-widest font-cinzel mb-1.5">Language</label>
            <select
              className="input-gold text-sm cursor-pointer"
              value={form.language}
              onChange={(e) => onChange({ ...form, language: e.target.value as BookLanguage })}
            >
              {LANGUAGES.map((l) => (
                <option key={l} value={l}>{l.charAt(0).toUpperCase() + l.slice(1)}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-cream/40 text-xs uppercase tracking-widest font-cinzel mb-1.5">
              Series <span className="normal-case text-cream/25">(optional)</span>
            </label>
            <input
              className="input-gold text-sm"
              value={form.series}
              onChange={(e) => onChange({ ...form, series: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-cream/40 text-xs uppercase tracking-widest font-cinzel mb-1.5">
              Part # <span className="normal-case text-cream/25">(optional)</span>
            </label>
            <input
              type="number"
              min="1"
              step="1"
              className="input-gold text-sm"
              value={form.part}
              onChange={(e) => onChange({ ...form, part: e.target.value })}
            />
          </div>
        </div>

        <CoverImageField form={form} onChange={onChange} />

        <div>
          <label className="block text-cream/40 text-xs uppercase tracking-widest font-cinzel mb-1.5">
            Authors <span className="normal-case text-cream/25">(one per line)</span>
          </label>
          <textarea
            className="input-gold text-sm min-h-[70px] font-devanagari"
            value={form.authorsText}
            onChange={(e) => onChange({ ...form, authorsText: e.target.value })}
            required
          />
        </div>

        <div>
          <label className="block text-cream/40 text-xs uppercase tracking-widest font-cinzel mb-1.5">Description</label>
          <textarea
            className="input-gold text-sm min-h-[90px]"
            value={form.description}
            onChange={(e) => onChange({ ...form, description: e.target.value })}
            required
          />
        </div>

        <div>
          <label className="block text-cream/40 text-xs uppercase tracking-widest font-cinzel mb-1.5">
            Description (Hindi) <span className="normal-case text-cream/25">(optional)</span>
          </label>
          <textarea
            className="input-gold text-sm min-h-[70px] font-devanagari"
            value={form.descriptionHindi}
            onChange={(e) => onChange({ ...form, descriptionHindi: e.target.value })}
          />
        </div>

        <div>
          <label className="block text-cream/40 text-xs uppercase tracking-widest font-cinzel mb-1.5">
            Tags <span className="normal-case text-cream/25">(comma separated)</span>
          </label>
          <input
            className="input-gold text-sm"
            value={form.tagsText}
            onChange={(e) => onChange({ ...form, tagsText: e.target.value })}
            placeholder="instrumental, sitar, beginner"
          />
        </div>

        <div className="flex flex-wrap gap-6 pt-1">
          <label className="flex items-center gap-2 text-cream/70 text-sm font-cinzel cursor-pointer">
            <input
              type="checkbox"
              checked={form.isBundle}
              onChange={(e) => onChange({ ...form, isBundle: e.target.checked })}
              className="accent-gold w-4 h-4"
            />
            Bundle Set
          </label>
          <label className="flex items-center gap-2 text-cream/70 text-sm font-cinzel cursor-pointer">
            <input
              type="checkbox"
              checked={form.isFeatured}
              onChange={(e) => onChange({ ...form, isFeatured: e.target.checked })}
              className="accent-gold w-4 h-4"
            />
            Featured on Homepage
          </label>
          <label className="flex items-center gap-2 text-cream/70 text-sm font-cinzel cursor-pointer">
            <input
              type="checkbox"
              checked={form.inStock}
              onChange={(e) => onChange({ ...form, inStock: e.target.checked })}
              className="accent-gold w-4 h-4"
            />
            In Stock
          </label>
        </div>

        {stockSupported && (
          <div>
            <label className="block text-cream/50 text-xs uppercase tracking-widest mb-1.5 font-cinzel">Copies left</label>
            <input
              type="number"
              min={0}
              step={1}
              inputMode="numeric"
              className="input-gold w-40"
              value={form.stockQuantity}
              onChange={(e) => onChange({ ...form, stockQuantity: e.target.value })}
              placeholder="Not counted"
            />
            <p className="text-cream/40 text-xs mt-1.5">
              Leave empty to not count copies. When a number is set it goes down as orders arrive: the book shows as sold out at
              0 and as in stock above 0, whatever the In Stock box says. To hide a counted book, set it to 0.
            </p>
          </div>
        )}

        {detailsSupported && (
          <div className="space-y-4 border-t border-gold/10 pt-5">
            <div>
              <p className="font-cinzel text-gold text-sm font-semibold">Book details <span className="text-cream/35 text-xs font-normal">(optional — shown on the book’s page when filled in)</span></p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="col-span-2">
                <label className="block text-cream/50 text-xs uppercase tracking-widest mb-1.5 font-cinzel">ISBN</label>
                <input className="input-gold" value={form.isbn} maxLength={25} onChange={(e) => onChange({ ...form, isbn: e.target.value })} placeholder="978-81-…" />
              </div>
              <div>
                <label className="block text-cream/50 text-xs uppercase tracking-widest mb-1.5 font-cinzel">Edition</label>
                <input className="input-gold" value={form.edition} maxLength={60} onChange={(e) => onChange({ ...form, edition: e.target.value })} placeholder="e.g. 3rd" />
              </div>
              <div>
                <label className="block text-cream/50 text-xs uppercase tracking-widest mb-1.5 font-cinzel">Pages</label>
                <input type="number" min={1} step={1} className="input-gold" value={form.pages} onChange={(e) => onChange({ ...form, pages: e.target.value })} />
              </div>
              <div>
                <label className="block text-cream/50 text-xs uppercase tracking-widest mb-1.5 font-cinzel">Year</label>
                <input type="number" min={1900} max={2100} step={1} className="input-gold" value={form.publicationYear} onChange={(e) => onChange({ ...form, publicationYear: e.target.value })} placeholder="e.g. 2019" />
              </div>
            </div>
            <div>
              <label className="block text-cream/50 text-xs uppercase tracking-widest mb-1.5 font-cinzel">
                Table of contents <span className="normal-case tracking-normal text-cream/30">(one chapter per line)</span>
              </label>
              <textarea className="input-gold min-h-[110px]" value={form.tocText} onChange={(e) => onChange({ ...form, tocText: e.target.value })} placeholder={'1. Introduction\n2. Swar Parichay\n3. …'} />
            </div>
            <div>
              <label className="block text-cream/50 text-xs uppercase tracking-widest mb-1.5 font-cinzel">About the author(s)</label>
              <textarea className="input-gold min-h-[90px]" value={form.aboutAuthors} maxLength={2000} onChange={(e) => onChange({ ...form, aboutAuthors: e.target.value })} placeholder="A few lines about who wrote this book." />
            </div>
          </div>
        )}

        {samplePagesSupported && <SamplePagesField form={form} onChange={onChange} />}

        {error && (
          <p className="text-red-400 text-xs font-cinzel bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="flex-1 bg-gold hover:bg-gold-300 text-dark font-cinzel font-bold text-sm py-3 rounded-xl transition-colors disabled:opacity-50"
          >
            {saving ? 'Saving…' : isEdit ? 'Save Changes' : 'Create Book'}
          </button>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="flex-1 border border-cream/15 hover:border-cream/30 text-cream/60 hover:text-cream font-cinzel text-sm py-3 rounded-xl transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

// ── Page ─────────────────────────────────────────────────────────────────────
export default function AdminBooksPage() {
  const [books, setBooks] = useState<DbBookRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<BookCategory | 'all'>('all');
  const [bundleOnly, setBundleOnly] = useState(false);

  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<BookFormState>(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState<DbBookRow | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  // Reads go straight through the anon client — `books` SELECT is public per
  // the read_books RLS policy (see supabase/schema.sql), so no admin API
  // round-trip is needed just to list the catalog. Only writes go through
  // app/api/admin/books/route.ts.
  const fetchBooks = useCallback(async () => {
    setLoading(true);
    setError('');
    const { data, error: fetchError } = await getSupabase()
      .from('books')
      .select('*')
      .order('title_english', { ascending: true });
    if (fetchError) setError(fetchError.message);
    else setBooks((data as DbBookRow[]) ?? []);
    setLoading(false);
  }, []);

  useEffect(() => { fetchBooks(); }, [fetchBooks]);

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    return books.filter((b) => {
      const matchQ =
        !q ||
        b.title_english.toLowerCase().includes(q) ||
        b.title_hindi.includes(q) ||
        b.slug.toLowerCase().includes(q);
      const matchC = categoryFilter === 'all' || b.category === categoryFilter;
      const matchBundle = !bundleOnly || b.is_bundle;
      return matchQ && matchC && matchBundle;
    });
  }, [books, query, categoryFilter, bundleOnly]);

  const [editLoading, setEditLoading] = useState(false);

  const openCreate = () => { setForm(EMPTY_FORM); setFormOpen(true); };

  // Refetches the single book fresh rather than trusting the cached `books`
  // list, which is only loaded once on mount and after this page's own
  // writes — never on an external change (another admin, another tab, a
  // direct DB fix). The form always sends every field back on save (a full
  // replace, not a partial diff), so editing from a stale cached row would
  // silently revert any change made outside this page since the list was
  // last loaded. Falls back to the cached row if the refetch fails, so a
  // transient error degrades to the old (stale-but-working) behavior instead
  // of blocking the edit entirely.
  const openEdit = async (row: DbBookRow) => {
    setEditLoading(true);
    const { data, error: fetchError } = await getSupabase()
      .from('books')
      .select('*')
      .eq('id', row.id)
      .maybeSingle();
    setEditLoading(false);
    setForm(rowToForm(!fetchError && data ? (data as DbBookRow) : row));
    setFormOpen(true);
  };

  const handleSaved = (row: DbBookRow) => {
    setBooks((prev) => {
      const exists = prev.some((b) => b.id === row.id);
      return exists ? prev.map((b) => (b.id === row.id ? row : b)) : [...prev, row];
    });
    setFormOpen(false);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setDeleteError('');
    const res = await fetch('/api/admin/books', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: deleteTarget.id }),
    });
    const data = await res.json().catch(() => ({}));
    setDeleting(false);
    if (!res.ok) {
      setDeleteError(data.error ?? 'Failed to delete book.');
      return;
    }
    setBooks((prev) => prev.filter((b) => b.id !== deleteTarget.id));
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="font-cinzel text-2xl font-bold text-cream">Catalog</h1>
          <p className="text-cream/40 text-sm mt-1">
            {loading ? 'Loading…' : `${filtered.length} of ${books.length} books`}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={fetchBooks}
            disabled={loading}
            className="flex items-center gap-2 border border-gold/15 hover:border-gold/30 text-cream/50 hover:text-cream font-cinzel text-xs px-3 py-2 rounded-xl transition-all disabled:opacity-40"
            title="Refresh"
          >
            <RefreshCw size={12} className={loading ? 'animate-spin' : ''} />
          </button>
          <button
            onClick={openCreate}
            className="flex items-center gap-2 bg-gold hover:bg-gold-300 text-dark font-cinzel font-bold text-xs px-4 py-2 rounded-xl transition-colors"
          >
            <Plus size={14} /> New Book
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 text-red-400 text-sm font-cinzel">
          Database error: {error}. Check Supabase connection.
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="flex-1 min-w-[180px] relative">
          <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-cream/30 pointer-events-none" />
          <input
            className="input-gold text-sm py-2"
            style={{ paddingLeft: '2.25rem' }}
            placeholder="Search title, slug…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoComplete="off"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value as BookCategory | 'all')}
          className="input-gold text-sm py-2 pr-8 min-w-[160px] cursor-pointer"
        >
          <option value="all">All Categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{categoryMeta[c].label}</option>
          ))}
        </select>
        <label className="flex items-center gap-2 px-4 py-2 border border-gold/15 rounded-lg text-cream/60 text-sm font-cinzel cursor-pointer">
          <input
            type="checkbox"
            checked={bundleOnly}
            onChange={(e) => setBundleOnly(e.target.checked)}
            className="accent-gold w-4 h-4"
          />
          Bundles only
        </label>
      </div>

      {/* Table */}
      <div className="bg-[#130304] border border-gold/10 rounded-2xl overflow-hidden">
        {loading ? (
          <div className="py-16 text-center">
            <RefreshCw size={22} className="text-gold/40 animate-spin mx-auto mb-3" />
            <p className="font-cinzel text-cream/30 text-sm">Loading catalog…</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gold/10">
                  {['', 'Title', 'Category', 'Level', 'Price', 'Stock', ''].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-[10px] font-cinzel uppercase tracking-widest text-cream/35">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-16 text-center">
                      <Package size={28} className="text-cream/10 mx-auto mb-3" />
                      <p className="font-cinzel text-cream/30 text-sm">
                        {books.length === 0 ? 'No books yet — click "New Book" to add one.' : 'No books match your filters.'}
                      </p>
                    </td>
                  </tr>
                ) : (
                  filtered.map((b) => {
                    const meta = categoryMeta[b.category as BookCategory];
                    return (
                      <tr key={b.id} className="border-b border-gold/5 hover:bg-white/[0.02] transition-colors">
                        <td className="px-4 py-3">
                          <div className="relative w-9 h-12 rounded overflow-hidden bg-black/40 border border-gold/10 flex-shrink-0">
                            {b.cover_image ? (
                              <Image src={b.cover_image} alt="" fill sizes="36px" className="object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-gold/30">
                                <BookOpen size={14} />
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <p className="text-cream text-xs font-cinzel font-semibold">{b.title_english}</p>
                          <p className="text-cream/40 text-[10px] mt-0.5">{b.slug}</p>
                        </td>
                        <td className="px-4 py-3 hidden sm:table-cell">
                          <span className="text-[10px] font-cinzel uppercase tracking-widest px-2 py-0.5 rounded-full border border-gold/20 text-gold/80">
                            {meta?.icon} {meta?.label ?? b.category}
                          </span>
                          {b.is_bundle && (
                            <span className="ml-1.5 text-[10px] font-cinzel uppercase tracking-widest px-2 py-0.5 rounded-full bg-gold/15 text-gold">
                              Bundle
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 hidden md:table-cell">
                          <span className="text-cream/50 text-xs capitalize">{b.level}</span>
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-cinzel text-gold font-bold text-sm">{formatPrice(b.price)}</p>
                        </td>
                        <td className="px-4 py-3 hidden lg:table-cell">
                          {(() => {
                            const counted = typeof b.stock_quantity === 'number';
                            const available = b.in_stock && !(counted && (b.stock_quantity as number) <= 0);
                            return (
                              <span className={`text-[10px] font-cinzel font-bold uppercase tracking-widest px-2 py-0.5 rounded-full border ${
                                available
                                  ? 'bg-green-500/15 text-green-300 border-green-500/30'
                                  : 'bg-red-500/15 text-red-300 border-red-500/30'
                              }`}>
                                {available ? (counted ? `In Stock · ${b.stock_quantity} left` : 'In Stock') : 'Out of Stock'}
                              </span>
                            );
                          })()}
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          <button
                            onClick={() => openEdit(b)}
                            disabled={editLoading}
                            className="text-cream/40 hover:text-gold transition-colors p-1.5 disabled:opacity-40"
                            title="Edit"
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            onClick={() => { setDeleteTarget(b); setDeleteError(''); }}
                            className="text-cream/40 hover:text-red-400 transition-colors p-1.5"
                            title="Delete"
                          >
                            <Trash2 size={14} />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {formOpen && (
        <BookFormModal
          form={form}
          onChange={setForm}
          onClose={() => setFormOpen(false)}
          onSaved={handleSaved}
          stockSupported={books.some((b) => 'stock_quantity' in b)}
          detailsSupported={books.some((b) => 'isbn' in b)}
          samplePagesSupported={books.some((b) => 'sample_pages' in b)}
        />
      )}

      {/* Delete confirmation */}
      {deleteTarget && (
        <div className="fixed inset-0 bg-black/70 z-50 overflow-y-auto p-4">
          <div className="bg-[#130304] border border-gold/15 rounded-2xl w-full max-w-sm mx-auto my-8 p-6 space-y-4">
            <h2 className="font-cinzel text-cream font-bold text-base">Delete this book?</h2>
            <p className="text-cream/50 text-sm">
              <span className="text-cream">{deleteTarget.title_english}</span> will be permanently removed from the catalog. This can&apos;t be undone.
            </p>
            {deleteError && <p className="text-red-400 text-xs">{deleteError}</p>}
            <div className="flex gap-3 pt-1">
              <button
                onClick={confirmDelete}
                disabled={deleting}
                className="flex-1 bg-red-500/20 hover:bg-red-500/30 text-red-300 font-cinzel font-bold text-sm py-2.5 rounded-xl transition-colors disabled:opacity-50"
              >
                {deleting ? 'Deleting…' : 'Delete'}
              </button>
              <button
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
                className="flex-1 border border-cream/15 hover:border-cream/30 text-cream/60 hover:text-cream font-cinzel text-sm py-2.5 rounded-xl transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
