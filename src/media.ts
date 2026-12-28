import { supabase } from './lib/supabase';
const BUCKET = 'mission-media';
const PREFIX = 'mission-media://';
async function compressImage(file: Blob): Promise<Blob> {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext('2d');
    if (!context) return file;
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const output = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/webp', 0.82));
    return output || file;
  } catch { return file; }
}
async function uploadBlob(blob: Blob, userId: string): Promise<string> {
  const path = userId + '/images/' + crypto.randomUUID() + '.webp';
  const { error } = await supabase.storage.from(BUCKET).upload(path, blob, { contentType: blob.type || 'image/webp', upsert: false, cacheControl: '31536000' });
  if (error) throw error;
  return PREFIX + path;
}
function dataUrlBlob(value: string): Blob {
  const match = value.match(/^data:(image\/[\w.+-]+);base64,([\s\S]+)$/);
  if (!match) throw new Error('Unsupported image data.');
  const binary = atob(match[2]);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return new Blob([bytes], { type: match[1] });
}
export async function uploadExistingImageData(value: string, userId: string): Promise<string> {
  if (!value.startsWith('data:image/')) return value;
  const compressed = await compressImage(dataUrlBlob(value));
  return uploadBlob(compressed, userId);
}
export async function storeMissionImage(file: File): Promise<string> {
  const compressed = await compressImage(file);
  const { data } = await supabase.auth.getSession();
  if (data.session?.user?.id) {
    try { return await uploadBlob(compressed, data.session.user.id); }
    catch (error) { console.error('Mission image upload failed; keeping a local compressed copy.', error); }
  }
  return await new Promise(resolve => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => resolve('');
    reader.readAsDataURL(compressed);
  });
}
export function isMissionMediaReference(value: string): boolean { return value.startsWith(PREFIX); }
export function missionMediaPath(value: string): string { return value.slice(PREFIX.length); }
