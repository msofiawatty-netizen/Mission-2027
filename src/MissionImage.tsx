import { useEffect, useState, type ImgHTMLAttributes } from 'react';
import { supabase } from './lib/supabase';
import { isMissionMediaReference, missionMediaPath } from './media';
type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> & { src?: string };
function useMissionSrc(src?: string) {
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
  return resolved;
}

export default function MissionImage({ src, ...props }: Props) {
  const resolved = useMissionSrc(src);
  return <img {...props} src={resolved || undefined} />;
}

// For pictures drawn as a background: cloud photos have to be downloaded before CSS can show them.
export function MissionPhoto({ image, color }: { image?: string; color: string }) {
  const resolved = useMissionSrc(image);
  return <div className="photo" style={{ background: resolved ? `center/cover url("${resolved}")` : color }} />;
}
