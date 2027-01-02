import type { ReactNode } from 'react';

export type EditTool = { label: string; icon: ReactNode; onClick?: () => void; onFile?: (file?: File) => void; active?: boolean; danger?: boolean; disabled?: boolean };

// One toolbar for the vision board and the scrapbook: large labelled buttons, with one options tray above them.
export default function EditBar({ title, tools, tray }: { title: string; tools: EditTool[]; tray?: ReactNode }) {
  return <div className="eb">
    {tray && <div className="eb-tray">{tray}</div>}
    <span className="eb-title">{title}</span>
    <div className="eb-row">{tools.map(t => {
      const cls = 'eb-btn' + (t.active ? ' on' : '') + (t.danger ? ' danger' : '');
      return t.onFile
        ? <label key={t.label} className={cls}>{t.icon}<small>{t.label}</small><input type="file" accept="image/*" onChange={e => { t.onFile!(e.target.files?.[0]); e.target.value = ''; }} /></label>
        : <button key={t.label} type="button" className={cls} onClick={t.onClick} disabled={t.disabled} aria-pressed={t.active}>{t.icon}<small>{t.label}</small></button>;
    })}</div>
  </div>;
}

// The everyday actions, kept beside the board or page itself.
export function SideRail({ tools }: { tools: EditTool[] }) {
  return <div className="eb-rail">{tools.map(t => <button key={t.label} type="button" className={'eb-btn' + (t.danger ? ' danger' : '')} onClick={t.onClick} disabled={t.disabled}>{t.icon}<small>{t.label}</small></button>)}</div>;
}
