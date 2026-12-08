import { getAuthToken } from '@/features/auth/lib/auth-token-store';
import { uploadFiles } from '@/lib/uploadthing';

export type ActivityImageSlug =
  | 'plantationImage'
  | 'irrigationImage'
  | 'rougingImage'
  | 'stripTestImage'
  | 'dehaulmingImage'
  | 'fieldVisitImage';

export const ACTIVITY_PHOTO_MAX_BYTES = 8 * 1024 * 1024;
export const ACTIVITY_PHOTO_MAX_COUNT = 8;
export const ACTIVITY_PHOTO_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

export const ACTIVITY_PHOTO_TYPE_ERROR = 'Only JPEG, PNG, or WebP files up to 8 MB are allowed.';
export const ACTIVITY_PHOTO_LIMIT_ERROR = 'You can add up to 8 photos.';

type UploadedActivityFile = {
  ufsUrl?: string | null;
  url?: string | null;
};

export class ActivityImageUploadError extends Error {
  readonly reason: 'signed-out' | 'incomplete';

  constructor(reason: 'signed-out' | 'incomplete') {
    super(reason);
    this.name = 'ActivityImageUploadError';
    this.reason = reason;
  }
}

export function isAcceptedActivityPhoto(file: Pick<File, 'type' | 'size'>) {
  return ACTIVITY_PHOTO_TYPES.has(file.type) && file.size <= ACTIVITY_PHOTO_MAX_BYTES;
}

export function selectActivityPhotos(
  fileList: Iterable<File>,
  currentCount: number,
  maxCount = ACTIVITY_PHOTO_MAX_COUNT,
) {
  const room = Math.max(0, maxCount - currentCount);
  const accepted: File[] = [];
  let rejected = false;
  let overLimit = false;

  for (const file of fileList) {
    if (accepted.length >= room) {
      overLimit = true;
      break;
    }
    if (!isAcceptedActivityPhoto(file)) {
      rejected = true;
      continue;
    }
    accepted.push(file);
  }

  const error = rejected
    ? ACTIVITY_PHOTO_TYPE_ERROR
    : overLimit
      ? ACTIVITY_PHOTO_LIMIT_ERROR
      : null;

  return { accepted, rejected, overLimit, error };
}

export function uploadedActivityFileUrl(file: UploadedActivityFile) {
  const preferred = file.ufsUrl?.trim() ?? '';
  if (preferred.length > 0) return preferred;
  return file.url?.trim() ?? '';
}

export async function uploadActivityImages(slug: ActivityImageSlug, files: File[]) {
  if (files.length === 0) return [];

  const token = getAuthToken();
  if (!token) throw new ActivityImageUploadError('signed-out');

  const uploaded = await uploadFiles(slug, {
    files,
    headers: { Authorization: `Bearer ${token}` },
  });
  const urls = uploaded.map((file) => uploadedActivityFileUrl(file));
  if (urls.length !== files.length || urls.some((url) => url.length === 0)) {
    throw new ActivityImageUploadError('incomplete');
  }

  return urls;
}
