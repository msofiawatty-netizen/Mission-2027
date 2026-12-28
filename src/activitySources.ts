type Activity = { id: string; date: string; title: string; status: string; minutes?: number; category?: string; kind: 'fitness'|'skills'|'languages'|'discoveries' };
const read = <T,>(key: string, fallback: T): T => { try { return JSON.parse(localStorage.getItem(key) || 'null') ?? fallback; } catch { return fallback; } };
export function readMissionActivities(): Activity[] {
  const fitness = read<any[]>('mission-hub-fitness', []).map(e => ({ ...e, kind: 'fitness' as const }));
  const languages = read<any[]>('mission-hub-languages', []).map(e => ({ ...e, kind: 'languages' as const }));
  const skillbook = read<{id:string;name:string;projects:{id:string;title:string;date:string;planned?:boolean}[]}[]>('mission-skillbook-v1', []);
  const skills = skillbook.flatMap(skill => skill.projects.map(project => ({ id: project.id, date: project.date, title: project.title, status: project.planned ? 'Planned' : 'Completed', category: skill.name, kind: 'skills' as const, minutes: 0 })));
  const beyond = read<Record<string, {id:string;date:string;text:string;type:string}[]>>('mission-beyond-canvas-v1', {});
  const discoveries = Object.entries(beyond).flatMap(([section, items]) => (items || []).map(item => ({ id: item.id, date: item.date, title: item.text || item.type || section, status: 'Saved', category: section, kind: 'discoveries' as const, minutes: 0 })));
  return [...fitness, ...languages, ...skills, ...discoveries];
}
