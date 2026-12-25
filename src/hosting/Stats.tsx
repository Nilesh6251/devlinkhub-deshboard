import type { ComponentType } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

export type StatTone = 'purple' | 'green' | 'amber' | 'blue';
export type StatItem = { label: string; value: number | string; caption?: string; icon: ComponentType<{ className?: string }>; tone?: StatTone; progress?: number; to?: string; onClick?: () => void };

export function StatCard({ item }: { item: StatItem }) {
  const content = <><span className={`stat-card-icon ${item.tone || 'purple'}`}><item.icon /></span><span className="stat-card-label">{item.label}</span><strong>{item.value}</strong>{item.progress !== undefined && <span className="stat-card-progress"><i style={{ width: `${Math.max(0, Math.min(100, item.progress))}%` }} /></span>}<span className="stat-card-caption">{item.caption || ''}</span></>;
  if (item.to) return <Link className="stat-card" to={item.to}>{content}<ArrowUpRight className="stat-card-arrow" /></Link>;
  return <button type="button" className="stat-card" onClick={item.onClick}>{content}</button>;
}

export function StatsGrid({ items, className = '' }: { items: StatItem[]; className?: string }) { return <div className={`stats-grid stats-grid-premium ${className}`}>{items.map((item) => <StatCard item={item} key={item.label} />)}</div>; }
