import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  BarChart3, Bookmark, ChevronDown, ChevronLeft, ChevronRight, Inbox, Languages,
  Package, Radio, RotateCcw, Save, Search, Swords, Type, Users, Wrench, Zap, type LucideIcon,
} from 'lucide-react';
import { animateRailGeometry, cleanupPill, slideDrilldown, slidePill } from '../motion';

export type NavView = 'simulator' | 'heroes' | 'items' | 'analytics';
type PresetSummary = { id: string; name: string };
interface NavItem { id: NavView; icon: LucideIcon; tooltipKey: string; labelKey: string; }
const NAV_ITEMS: NavItem[] = [
  { id: 'simulator', icon: Swords, tooltipKey: 'tooltipSimulator', labelKey: 'simulator' },
  { id: 'heroes', icon: Users, tooltipKey: 'tooltipHeroes', labelKey: 'database' },
  { id: 'items', icon: Package, tooltipKey: 'tooltipItems', labelKey: 'items' },
  { id: 'analytics', icon: BarChart3, tooltipKey: 'tooltipAnalytics', labelKey: 'analytics' },
];
interface IconRailProps {
  activeView: NavView; onViewChange: (view: NavView) => void; isMobile?: boolean;
  onQuickSearch?: () => void; language?: 'en' | 'id'; onLanguageToggle?: () => void;
  nameMode?: 'global' | 'title'; onNameModeToggle?: () => void; onResetDraft?: () => void;
  onSavePreset?: () => void;
}
const glass = 'bg-neutral-900/60 backdrop-blur-2xl border border-white/15 shadow-[0_12px_40px_rgba(0,0,0,0.55)]';
const focus = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a3e635]';

export function IconRail({ activeView, onViewChange, isMobile = false, onQuickSearch, language = 'en', onLanguageToggle, nameMode = 'title', onNameModeToggle, onResetDraft, onSavePreset }: IconRailProps) {
  const { t } = useTranslation();
  const railRef = useRef<HTMLElement>(null); const pillRef = useRef<HTMLDivElement>(null); const drilldownRef = useRef<HTMLDivElement>(null);
  const buttonRefs = useRef<Map<NavView, HTMLButtonElement>>(new Map());
  const [isExpanded, setIsExpanded] = useState(false); const [drilldownView, setDrilldownView] = useState<'presets' | 'inbox' | null>(null);
  const [toolsOpen, setToolsOpen] = useState(false); const [presets, setPresets] = useState<PresetSummary[]>([]);

  useEffect(() => {
    const readPresets = () => { try { const parsed = JSON.parse(localStorage.getItem('hok-draft-presets') || '[]'); setPresets(Array.isArray(parsed) ? parsed.map(item => ({ id: String(item.id), name: String(item.name) })) : []); } catch { setPresets([]); } };
    readPresets(); window.addEventListener('storage', readPresets); window.addEventListener('hok-presets-updated', readPresets);
    return () => { window.removeEventListener('storage', readPresets); window.removeEventListener('hok-presets-updated', readPresets); };
  }, []);
  useEffect(() => { if (railRef.current && !isMobile) animateRailGeometry(railRef.current, isExpanded); }, [isExpanded, isMobile]);
  useEffect(() => {
    const pill = pillRef.current;
    const button = buttonRefs.current.get(activeView);
    if (!pill || !button || isMobile) return;
    const syncPill = () => slidePill(pill, button, { duration: 0.3, ease: 'power3.out' });
    const raf = requestAnimationFrame(syncPill);
    const parent = pill.parentElement;
    const observer = parent ? new ResizeObserver(syncPill) : null;
    if (parent && observer) observer.observe(parent);
    return () => {
      cancelAnimationFrame(raf);
      observer?.disconnect();
    };
  }, [activeView, isExpanded, isMobile]);
  useEffect(() => { if (drilldownView) slideDrilldown(drilldownRef.current); }, [drilldownView]);
  useEffect(() => () => { if (pillRef.current) cleanupPill(pillRef.current); }, []);

  const loadPreset = (id: string) => { try { const stored = JSON.parse(localStorage.getItem('hok-draft-presets') || '[]'); const preset = Array.isArray(stored) ? stored.find(item => String(item.id) === id) : null; if (preset) { window.dispatchEvent(new CustomEvent('hok-load-preset', { detail: preset })); setDrilldownView(null); } } catch { /* storage stays isolated */ } };
  const renderCoreItems = (compact: boolean) => <div className={compact && isMobile ? 'flex w-full items-center justify-around gap-1' : 'relative flex flex-col gap-1'}>
    {!isMobile && <div ref={pillRef} className="pointer-events-none absolute left-0 top-0 z-0 h-11 w-full rounded-full border border-white/20 bg-white/15 shadow-inner" aria-hidden="true" />}
    {NAV_ITEMS.map(({ id, icon: Icon, tooltipKey, labelKey }) => { const count = id === 'analytics' ? presets.length : 0; const active = activeView === id; return <button key={id} type="button" ref={element => { if (element) buttonRefs.current.set(id, element); }} onClick={() => onViewChange(id)} className={`group/item relative z-10 flex min-h-11 items-center ${compact ? 'w-11 justify-center px-0' : 'w-full gap-3 px-3'} rounded-full text-left transition hover:bg-white/10 hover:text-white ${active ? 'text-white' : 'text-white/65'} ${focus}`} aria-label={t(tooltipKey)} aria-current={active ? 'page' : undefined} data-view={id}>
      <span className="relative shrink-0"><Icon size={compact ? 20 : 18} aria-hidden="true" />{count > 0 && compact && <span className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-[#a3e635]" />}</span>
      {!compact && <span className="min-w-0 flex-1 truncate text-xs font-medium">{t(labelKey)}</span>}
      {!compact && count > 0 && <span className="rounded-full bg-[#a3e635] px-2 py-0.5 text-[10px] font-bold text-neutral-950">{count}</span>}
      {compact && !isMobile && <span className="pointer-events-none absolute left-[74px] z-50 flex items-center gap-2 whitespace-nowrap rounded-full border border-white/15 bg-neutral-900/90 px-3 py-1.5 text-xs font-medium text-white opacity-0 shadow-lg backdrop-blur-xl transition group-hover/item:opacity-100 group-focus-visible/item:opacity-100">{t(labelKey)}{count > 0 && <span className="rounded-full bg-[#a3e635] px-1.5 py-0.5 text-[10px] font-bold text-neutral-950">{count}</span>}</span>}
    </button>; })}
  </div>;

  if (isMobile) return <nav className={`fixed bottom-3 left-3 right-3 z-40 flex h-16 items-center justify-around rounded-full px-2 backdrop-blur-2xl ${glass}`} aria-label={t('workspace')} data-testid="icon-rail-mobile">{renderCoreItems(true)}</nav>;

  return <nav ref={railRef} className={`sticky top-4 z-40 flex h-[calc(100vh-2rem)] w-[62px] shrink-0 flex-col justify-between overflow-visible rounded-full py-3 ${glass}`} aria-label={t('workspace')} data-testid="icon-rail">
    <button type="button" onClick={() => { setDrilldownView(null); setIsExpanded(value => !value); }} className={`absolute -right-3 top-6 z-50 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-white text-neutral-900 shadow-md transition-transform duration-300 active:scale-90 ${isExpanded ? 'rotate-180' : ''} ${focus}`} aria-label={isExpanded ? t('railCollapse') : t('railExpand')} aria-expanded={isExpanded}>{isExpanded ? <ChevronLeft size={14} className="rotate-180" aria-hidden="true" /> : <ChevronRight size={14} aria-hidden="true" />}</button>
    <div className={`flex min-h-0 flex-1 flex-col ${isExpanded ? 'overflow-hidden' : 'overflow-visible'}`}>
      <div className={`flex shrink-0 items-center ${isExpanded ? 'gap-3 px-1' : 'justify-center'}`}><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#a3e635] text-neutral-950"><Zap size={18} aria-hidden="true" /></span>{isExpanded && <div className="min-w-0"><strong className="block truncate text-xs font-semibold text-white">HoK Draft Analyzer</strong><span className="block truncate text-[10px] text-white/45">{t('railSubtitle')}</span></div>}</div>
      {isExpanded && <button type="button" onClick={onQuickSearch} className={`mt-4 flex min-h-10 w-full shrink-0 items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3.5 py-2 text-xs text-white/60 transition hover:bg-white/10 hover:text-white ${focus}`}><Search size={14} aria-hidden="true" /><span className="flex-1 truncate text-left">{t('productSearch')}</span><kbd className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold text-white/70">K</kbd></button>}
      {isExpanded ? <div className="mt-2 flex min-h-0 flex-1 flex-col overflow-y-auto pr-0.5 scrollbar-none">
        <div className="mt-1 px-3 text-[10px] uppercase tracking-wider text-white/40">{t('railMain')}</div>
        <div className="mt-1 shrink-0">{renderCoreItems(false)}</div>
        <div className="mt-3 px-3 text-[10px] uppercase tracking-wider text-white/40">{t('railWorkspace')}</div>
        <div className="mt-1 flex flex-col gap-0.5 pb-2">
          <button type="button" onClick={() => setDrilldownView('presets')} className={`flex min-h-11 shrink-0 items-center gap-3 rounded-full px-3 text-left text-xs text-white/65 transition hover:bg-white/10 hover:text-white ${focus}`}><Bookmark size={17} aria-hidden="true" /><span className="flex-1 truncate">{t('railSavedPresets')}</span>{presets.length > 0 && <span className="rounded-full bg-[#a3e635] px-2 py-0.5 text-[10px] font-bold text-neutral-950">{presets.length}</span>}</button>
          <button type="button" onClick={() => setDrilldownView('inbox')} className={`flex min-h-11 shrink-0 items-center gap-3 rounded-full px-3 text-left text-xs text-white/65 transition hover:bg-white/10 hover:text-white ${focus}`}><Inbox size={17} aria-hidden="true" /><span className="flex-1 truncate">{t('railScrimInbox')}</span></button>
          <button type="button" onClick={() => setToolsOpen(value => !value)} aria-expanded={toolsOpen} className={`flex min-h-11 shrink-0 items-center gap-3 rounded-full px-3 text-left text-xs text-white/65 transition hover:bg-white/10 hover:text-white ${focus}`}><Wrench size={17} aria-hidden="true" /><span className="flex-1 truncate">{t('railDraftTools')}</span><ChevronDown size={14} className={`transition-transform duration-200 ${toolsOpen ? 'rotate-180' : ''}`} aria-hidden="true" /></button>
          {toolsOpen && <div className="ml-5 flex flex-col gap-1 border-l border-white/15 pl-3">
            <button type="button" onClick={onSavePreset} className={`flex min-h-10 items-center gap-2 rounded-lg px-2 text-left text-xs text-white/60 transition hover:bg-white/5 hover:text-white ${focus}`}><Save size={14} aria-hidden="true" /><span className="truncate">{t('railSaveDraft')}</span></button>
            <button type="button" onClick={onResetDraft} className={`flex min-h-10 items-center gap-2 rounded-lg px-2 text-left text-xs text-white/60 transition hover:bg-white/5 hover:text-white ${focus}`}><RotateCcw size={14} aria-hidden="true" /><span className="truncate">{t('railResetDraft')}</span></button>
          </div>}
        </div>
      </div> : <div className="mt-5 flex shrink-0 justify-center">{renderCoreItems(true)}</div>}
      <div className={`mt-auto shrink-0 ${isExpanded ? 'border-t border-white/10 pt-3' : 'flex flex-col items-center gap-1.5 border-t border-white/10 pt-2.5'}`}>{isExpanded ? <div className="space-y-1.5">
        <button type="button" role="switch" aria-checked={language === 'id'} onClick={onLanguageToggle} className={`flex min-h-9 w-full items-center gap-2 rounded-full px-3 text-xs text-white/75 transition hover:bg-white/10 hover:text-white ${focus}`} aria-label={language === 'id' ? t('railLangActiveId') : t('railLangInactiveEn')}>
          <Languages size={15} aria-hidden="true" />
          <span className="flex-1 text-left">{language === 'id' ? t('railLangActiveId') : t('railLangInactiveEn')}</span>
          <span className={`flex h-5 w-10 shrink-0 items-center rounded-full p-0.5 transition-colors ${language === 'id' ? 'bg-[#84cc16]' : 'bg-white/20'}`}><span className={`h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${language === 'id' ? 'translate-x-5' : 'translate-x-0'}`} /></span>
        </button>
        <button type="button" role="switch" aria-checked={nameMode === 'title'} onClick={onNameModeToggle} className={`flex min-h-9 w-full items-center gap-2 rounded-full px-3 text-xs text-white/75 transition hover:bg-white/10 hover:text-white ${focus}`} aria-label={`${t('nameMode')}: ${nameMode === 'title' ? t('titleNames') : t('globalNames')}`}>
          <Type size={15} aria-hidden="true" />
          <span className="flex-1 text-left">{t('railHeroTitles')}</span>
          <span className={`flex h-5 w-10 shrink-0 items-center rounded-full p-0.5 transition-colors ${nameMode === 'title' ? 'bg-[#84cc16]' : 'bg-white/20'}`}><span className={`h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${nameMode === 'title' ? 'translate-x-5' : 'translate-x-0'}`} /></span>
        </button>
        <div className="flex items-center gap-2.5 px-2 pt-1.5 text-[10px] text-white/50"><span className="relative flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/10 text-[10px] font-bold text-white">HK<span className="absolute bottom-0 right-0 h-2 w-2 rounded-full bg-[#a3e635]" /></span><div className="min-w-0 flex-1"><strong className="block truncate text-[11px] text-white/85">{t('railMetaStatus')}</strong><span className="block truncate">{t('railLiveSnapshot')}</span></div><button type="button" onClick={onResetDraft} className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white/60 transition hover:bg-white/10 hover:text-white ${focus}`} aria-label={t('railResetDraft')} title={t('railResetDraft')}><Radio size={14} aria-hidden="true" /></button></div>
      </div> : <>
        <button type="button" onClick={onQuickSearch} className={`group/item relative flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white/70 transition hover:bg-white/12 hover:text-white ${focus}`} aria-label={`${t('productSearch')} (K)`}>
          <Search size={16} aria-hidden="true" />
          <span className="pointer-events-none absolute left-[74px] z-50 flex items-center gap-2 whitespace-nowrap rounded-full border border-white/15 bg-neutral-900/90 px-3 py-1.5 text-xs font-medium text-white opacity-0 shadow-lg backdrop-blur-xl transition group-hover/item:opacity-100 group-focus-visible/item:opacity-100">{t('find')} <kbd className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold text-white/80">K</kbd></span>
        </button>
        <button type="button" role="switch" aria-checked={language === 'id'} onClick={onLanguageToggle} className={`group/item relative flex h-9 w-9 items-center justify-center rounded-full border text-[11px] font-bold transition ${language === 'id' ? 'border-[#a3e635]/40 bg-[#a3e635]/15 text-[#a3e635] hover:bg-[#a3e635]/20' : 'border-white/10 bg-white/5 text-white/75 hover:bg-white/12 hover:text-white'} ${focus}`} aria-label={language === 'id' ? t('railLangActiveId') : t('railLangInactiveEn')}>
          <span>{language.toUpperCase()}</span>
          <span className="pointer-events-none absolute left-[74px] z-50 whitespace-nowrap rounded-full border border-white/15 bg-neutral-900/90 px-3 py-1.5 text-xs font-medium text-white opacity-0 shadow-lg backdrop-blur-xl transition group-hover/item:opacity-100 group-focus-visible/item:opacity-100">{language === 'id' ? t('railLangActiveId') : t('railLangInactiveEn')}</span>
        </button>
        <button type="button" role="switch" aria-checked={nameMode === 'title'} onClick={onNameModeToggle} className={`group/item relative flex h-9 w-9 items-center justify-center rounded-full border transition ${nameMode === 'title' ? 'border-[#a3e635]/40 bg-[#a3e635]/15 text-[#a3e635] hover:bg-[#a3e635]/20' : 'border-white/10 bg-white/5 text-white/70 hover:bg-white/12 hover:text-white'} ${focus}`} aria-label={`${t('nameMode')}: ${nameMode === 'title' ? t('titleNames') : t('globalNames')}`}>
          <Type size={16} aria-hidden="true" />
          <span className="pointer-events-none absolute left-[74px] z-50 whitespace-nowrap rounded-full border border-white/15 bg-neutral-900/90 px-3 py-1.5 text-xs font-medium text-white opacity-0 shadow-lg backdrop-blur-xl transition group-hover/item:opacity-100 group-focus-visible/item:opacity-100">{nameMode === 'title' ? t('titleNames') : t('globalNames')}</span>
        </button>
        <button type="button" onClick={() => setIsExpanded(true)} className={`relative mt-1 flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-[10px] font-bold text-white transition hover:bg-white/20 ${focus}`} aria-label={`${t('railMetaStatus')}: ${t('railLiveSnapshot')}`} title={t('railLiveSnapshot')}>HK<span className="absolute bottom-0 right-0 h-2 w-2 rounded-full bg-[#a3e635]" /></button>
      </>}</div>
    </div>
    {drilldownView && isExpanded && <div ref={drilldownRef} onKeyDown={event => { if (event.key === 'Escape') setDrilldownView(null); }} className="absolute inset-0 z-20 flex flex-col overflow-hidden rounded-[28px] bg-neutral-950/95 p-4 backdrop-blur-2xl"><div className="flex items-center gap-2.5"><button type="button" onClick={() => setDrilldownView(null)} className={`flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 ${focus}`} aria-label={t('railBack')}><ChevronLeft size={16} aria-hidden="true" /></button><strong className="text-sm font-semibold text-white">{drilldownView === 'presets' ? t('railSavedPresets') : t('railScrimInbox')}</strong></div>{drilldownView === 'presets' ? <div className="mt-4 min-h-0 flex-1 space-y-1.5 overflow-y-auto scrollbar-none">{presets.length === 0 ? <p className="px-2 py-4 text-xs text-white/45">{t('analyticsNoPresets')}</p> : presets.map(preset => <button key={preset.id} type="button" onClick={() => loadPreset(preset.id)} className={`flex min-h-10 w-full items-center gap-2 rounded-xl px-3 text-left text-xs text-white/75 transition hover:bg-white/10 hover:text-white ${focus}`}><Bookmark size={14} aria-hidden="true" /><span className="truncate">{preset.name}</span></button>)}</div> : <div className="mt-4 min-h-0 flex-1 overflow-y-auto scrollbar-none"><p className="px-2 py-4 text-xs text-white/45">{t('railNoScrimNotes')}</p></div>}<button type="button" onClick={() => { onSavePreset?.(); setDrilldownView(null); }} className={`mt-3 w-full shrink-0 rounded-full bg-[#a3e635] py-2.5 text-xs font-semibold text-neutral-950 transition hover:bg-[#bef264] ${focus}`}>+ {t('railSaveDraft')}</button></div>}
  </nav>;
}
export default IconRail;
