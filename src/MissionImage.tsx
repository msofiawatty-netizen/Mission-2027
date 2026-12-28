import { useEffect, useState, type ImgHTMLAttributes } from 'react';
import { supabase } from './lib/supabase';
import { isMissionMediaReference, missionMediaPath } from './media';
type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> & { src?: string };
export default function MissionImage({ src, ...props }: Props) {
  const [resolved, setResolved] = useState(src || '');
  useEffect(() => {
    let active = true;
    let objectUrl = '';
    if (!src || !isMissionMediaReference(src)) { setResolved(src || ''); return () => { active = false; }; }
    setResolved('');
    supabase.storage.from('mission-media').download(missionMediaPath(src)).then(({ data, error }) => {
      if (error || !data) throw error || new Error('Image unavailable');
      if (!active) return;
      objectUrl = URL.createObjectURL(data);
      setResolved(objectUrl);
    }).catch(error => { console.error('Could not load Mission image', error); });
    return () => { active = false; if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [src]);
  return <img {...props} src={resolved || undefined} />;
}
