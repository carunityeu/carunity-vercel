import { supabase } from '@/api/supabaseClient';

/** Public bucket for listing photos, banners, logos, avatars and attachments (see migration 20261202000006). */
export const MEDIA_BUCKET = 'media';
const MAX_BYTES = 15 * 1024 * 1024;

const extOf = (file) => {
  const fromName = /\.([a-z0-9]{2,5})$/i.exec(file?.name || '')?.[1];
  if (fromName) return fromName.toLowerCase();
  const fromType = (file?.type || '').split('/')[1];
  return fromType ? fromType.replace('jpeg', 'jpg').replace(/\+.*$/, '') : 'bin';
};

/**
 * Uploads a file to Supabase Storage and returns `{ file_url }` (same shape as the old Base44 UploadFile).
 * Files go to `<user id>/<folder>/<random>.<ext>`: storage rules only let a user write into their own folder.
 */
export async function uploadFile({ file, folder = 'uploads' }) {
  if (!file) throw new Error('No file');
  if (file.size > MAX_BYTES) throw new Error('File is larger than 15 MB');
  const { data: { session } } = await supabase.auth.getSession();
  const uid = session?.user?.id;
  if (!uid) throw new Error('Sign in to upload files');
  const id = typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const path = `${uid}/${folder}/${id}.${extOf(file)}`;
  const { error } = await supabase.storage.from(MEDIA_BUCKET).upload(path, file, {
    cacheControl: '31536000',
    contentType: file.type || undefined,
    upsert: false,
  });
  if (error) throw error;
  const { data } = supabase.storage.from(MEDIA_BUCKET).getPublicUrl(path);
  return { file_url: data.publicUrl };
}
