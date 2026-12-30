type Activity = { id: string; date: string; title: string; status: string; minutes?: number; category?: string; kind: 'fitness'|'skills'|'languages'|'discoveries' };
const read = <T,>(key: string, fallback: T): T => { try { return JSON.parse(localStorage.getItem(key) || 'null') ?? fallback; } catch { return fallback; } };
export function readMissionActivities(): Activity[] {
  const training = read<{acts:{id:string;name:string}[];logs:{id:string;act:string;date:string;minutes:number;rest?:boolean}[]}|null>('mission-training-v1', null);
  const body = read<{quests?:{id:string;title:string;done?:string}[]}|null>('mission-body-v1', null);
  const quests = (body?.quests || []).filter(q => q.done).map(q => ({ id: 'quest:' + q.id, date: q.done as string, title: q.title, status: 'Completed', minutes: 0, category: 'Physical quest', kind: 'fitness' as const }));
  const fitness0 = training ? training.logs.map(l => { const n = training.acts.find(a => a.id === l.act)?.name || 'Movement'; return { id: l.id, date: l.date, title: l.rest ? 'Rest day' : n, status: l.rest ? 'Recovery' : 'Completed', minutes: l.minutes, category: l.rest ? 'Recovery' : n, kind: 'fitness' as const }; }) : read<any[]>('mission-hub-fitness', []).map(e => ({ ...e, kind: 'fitness' as const }));
  const fitness = [...fitness0, ...quests];
  const langBook = read<{id:string;name:string;days:Record<string,number>;words?:{id:string;term:string;added:string}[]}[] | null>('mission-languagebook-v1', null);
  const languages = langBook ? langBook.flatMap(l => [...Object.entries(l.days || {}).map(([date, minutes]) => ({ id: l.id + ':' + date, date, title: l.name + ' practice', status: 'Practising', minutes, category: l.name, kind: 'languages' as const })), ...(l.words || []).filter(w => w.added).map(w => ({ id: w.id, date: w.added, title: w.term, status: 'Practising', minutes: 0, category: l.name, kind: 'languages' as const }))]) : read<any[]>('mission-hub-languages', []).map(e => ({ ...e, kind: 'languages' as const }));
  const skillbook = read<{id:string;name:string;projects:{id:string;title:string;date:string;planned?:boolean}[]}[]>('mission-skillbook-v1', []);
  const skills = skillbook.flatMap(skill => skill.projects.map(project => ({ id: project.id, date: project.date, title: project.title, status: project.planned ? 'Planned' : 'Completed', category: skill.name, kind: 'skills' as const, minutes: 0 })));
  const beyond = read<Record<string, {id:string;date:string;text:string;type:string}[]>>('mission-beyond-canvas-v1', {});
  const discoveries = Object.entries(beyond).flatMap(([section, items]) => (items || []).map(item => ({ id: item.id, date: item.date, title: item.text || item.type || section, status: 'Saved', category: section, kind: 'discoveries' as const, minutes: 0 })));
  return [...fitness, ...languages, ...skills, ...discoveries];
}
