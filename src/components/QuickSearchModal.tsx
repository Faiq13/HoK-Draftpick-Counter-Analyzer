import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { displayHeroName } from '../lib/hero';
import { getItemIconUrl, ITEM_FALLBACK_SVG } from '../lib/counterItems';
import { useModalDialog } from '../lib/useModalDialog';
import type { DraftHero, SearchItem } from '../types/draft';

export type SearchResult =
  | { type: 'hero'; id: string; name: string; role: string; tier: string; avatar: string }
  | { type: 'item'; id: string; name: string; category: string; price: number; icon: string; tier?: string };

type SearchTarget = 'hero' | 'item' | 'counter';

interface QuickSearchModalProps {
  heroes: DraftHero[];
  items: SearchItem[];
  nameMode: 'global' | 'title';
  onClose: () => void;
  onNavigate: (target: SearchTarget, id: string) => void;
}

export function QuickSearchModal({ heroes, items, nameMode, onClose, onNavigate }: QuickSearchModalProps) {
  const { t } = useTranslation();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useModalDialog();
  const resultRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const query = searchTerm.toLowerCase().trim();
  const results = useMemo<SearchResult[]>(() => {
    if (!query) return [];
    return [
      ...heroes.filter(hero => `${hero.chinese_hero_name} ${hero.english_hero_name} ${Array.isArray(hero.roles) ? hero.roles.join(' ') : hero.roles ?? ''} ${hero.popularity ?? ''}`.toLowerCase().includes(query)).map(hero => ({
        type: 'hero' as const,
        id: String(hero.id),
        name: displayHeroName(hero, nameMode),
        role: Array.isArray(hero.roles) ? hero.roles.join(', ') : hero.roles || '',
        tier: String(hero.popularity ?? ''),
        avatar: hero.image_url,
      })),
      ...items.filter(item => `${item.name} ${item.category}`.toLowerCase().includes(query)).map(item => ({ ...item, type: 'item' as const, id: String(item.id) })),
    ];
  }, [heroes, items, nameMode, query]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    inputRef.current?.focus();
    return () => { resultRefs.current = []; };
  }, []);

  useEffect(() => {
    resultRefs.current[selectedIndex]?.scrollIntoView({ block: 'nearest' });
  }, [selectedIndex]);

  const closeSearch = () => {
    dialogRef.current?.close();
    onClose();
  };

  const selectResult = (result: SearchResult) => {
    onNavigate(result.type, result.id);
    closeSearch();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      closeSearch();
      return;
    }
    if (!results.length) return;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setSelectedIndex(index => (index + 1) % results.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setSelectedIndex(index => (index - 1 + results.length) % results.length);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      selectResult(results[selectedIndex]);
    }
  };

  return <dialog ref={dialogRef} className="workspace-modal quick-search-overlay" aria-labelledby="quick-search-title" onCancel={event => { event.preventDefault(); closeSearch(); }} onClick={event => event.target === event.currentTarget && closeSearch()}>
    <section id="quick-search-modal" className="modal-panel quick-search-panel">
      <div className="modal-heading"><label htmlFor="quick-search-input" id="quick-search-title">{t('search')}</label><button type="button" onClick={closeSearch} aria-label={t('close')} className="modal-close">×</button></div>
      <div className="modal-search"><input id="quick-search-input" ref={inputRef} value={searchTerm} onChange={event => setSearchTerm(event.target.value)} onKeyDown={handleKeyDown} placeholder={t('productSearch')} role="combobox" aria-expanded="true" aria-autocomplete="list" aria-controls="quick-search-results" aria-activedescendant={results.length ? `quick-search-result-${selectedIndex}` : undefined} /></div>
      <div id="quick-search-results" role="listbox" aria-label={t('productSearch')} className="max-h-[min(520px,65vh)] overflow-y-auto p-3">{query && results.length === 0 && <p className="py-12 text-center text-sm text-slate-400">{t('noSearchResults')} '{searchTerm.trim()}'</p>}{!query && <p className="py-12 text-center text-sm text-slate-500">{t('typeSearch')}</p>}{results.map((result, index) => <button type="button" role="option" aria-selected={index === selectedIndex} id={`quick-search-result-${index}`} ref={element => { resultRefs.current[index] = element; }} key={`${result.type}-${result.id}`} onClick={() => selectResult(result)} className={`flex w-full items-center gap-3 rounded-2xl p-3 text-left transition hover:bg-[#a3e635]/10 ${index === selectedIndex ? 'bg-[#a3e635]/15 outline outline-1 outline-[#a3e635]/50' : ''}`}>{result.type === 'hero' ? <img src={result.avatar} alt={result.name} width="44" height="44" onError={event => { event.currentTarget.onerror = null; event.currentTarget.src = ITEM_FALLBACK_SVG; }} className="h-11 w-11 rounded-xl object-cover"/> : <img src={getItemIconUrl(result.icon)} alt="" width="44" height="44" onError={event => { event.currentTarget.onerror = null; event.currentTarget.src = ITEM_FALLBACK_SVG; }} className="h-11 w-11 rounded-xl bg-white/[0.06] object-cover"/>}<span className="min-w-0 flex-1"><strong className="block truncate text-sm text-slate-100">{result.name}</strong><span className="block truncate text-xs text-slate-400">{result.type === 'hero' ? `${result.role} · ${t('tier')} ${result.tier}` : `${result.category} · ${result.price.toLocaleString()}`}</span></span><span className="rounded-full bg-[#a3e635]/15 px-2 py-0.5 text-[10px] font-bold uppercase text-[#bef264]">{result.type}</span></button>)}</div>
    </section>
  </dialog>;
}
