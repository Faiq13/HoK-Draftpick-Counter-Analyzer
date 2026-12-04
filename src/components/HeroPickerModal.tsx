import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { displayHeroName } from '../lib/hero';
import { useModalDialog } from '../lib/useModalDialog';
import type { DraftHero, DraftSlot } from '../types/draft';

interface HeroPickerModalProps { slot: DraftSlot; heroes: DraftHero[]; usedIds: Set<number>; nameMode: 'global' | 'title'; onClose: () => void; onSelect: (hero: DraftHero) => void; }

export function HeroPickerModal({ slot, heroes, usedIds, nameMode, onClose, onSelect }: HeroPickerModalProps) {
  const { t } = useTranslation();
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('all');
  const [lane, setLane] = useState('all');
  const dialogRef = useModalDialog();
  const roles = useMemo(() => [...new Set(heroes.flatMap(hero => String(hero.roles || '').split(',').map(value => value.trim()).filter(Boolean)))].sort(), [heroes]);
  const lanes = useMemo(() => [...new Set(heroes.map(hero => hero.recommended_lane).filter(Boolean))].sort(), [heroes]);
  const filtered = useMemo(() => heroes.filter(hero => !usedIds.has(hero.id) && `${hero.chinese_hero_name} ${hero.english_hero_name || hero.chinese_hero_name}`.toLowerCase().includes(search.toLowerCase()) && (role === 'all' || (Array.isArray(hero.roles) ? hero.roles : (hero.roles ?? '').split(',')).includes(role)) && (lane === 'all' || hero.recommended_lane === lane)), [heroes, usedIds, search, role, lane]);

  return <dialog ref={dialogRef} className="workspace-modal" aria-labelledby="picker-title" onCancel={event => { event.preventDefault(); onClose(); }} onClick={event => event.target === event.currentTarget && onClose()}>
    <section className="modal-panel hero-picker-panel">
      <div className="modal-heading"><div><p>{slot.team === 'blue' ? t('blueTeam') : t('redTeam')} · {slot.phase === 'pick' ? t('pickPhase') : t('banPhase')} · {String(slot.index + 1).padStart(2, '0')}</p><h2 id="picker-title">{t('chooseHero')}</h2></div><button type="button" onClick={onClose} aria-label={t('close')} className="modal-close">×</button></div>
      <div className="picker-filters"><label htmlFor="hero-picker-search">{t('searchHero')}<input id="hero-picker-search" autoFocus value={search} onChange={event => setSearch(event.target.value)} placeholder={t('searchHero')} /></label><label htmlFor="hero-picker-role">{t('role')}<select id="hero-picker-role" value={role} onChange={event => setRole(event.target.value)}><option value="all">{t('allRoles')}</option>{roles.map(value => <option key={value} value={value}>{t(`roles.${value}`, { defaultValue: value })}</option>)}</select></label><label htmlFor="hero-picker-lane">{t('lane')}<select id="hero-picker-lane" value={lane} onChange={event => setLane(event.target.value)}><option value="all">{t('allLanes')}</option>{lanes.map(value => <option key={value} value={value}>{t(`lanes.${value}`, { defaultValue: value })}</option>)}</select></label></div>
      <div className="picker-results"><div className="picker-grid">{filtered.map(hero => <button type="button" key={hero.id} onClick={() => onSelect(hero)} className="picker-hero"><img src={hero.image_url} alt="" width="128" height="128" /><strong>{displayHeroName(hero, nameMode)}</strong><span>{hero.win_rate} {t('win')}</span></button>)}</div>{filtered.length === 0 && <p className="no-results" role="status">{t('noHeroes')}</p>}</div>
    </section>
  </dialog>;
}
