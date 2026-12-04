import { getAuthToken } from '@/features/auth/lib/auth-token-store';
import { env } from '@/lib/env';
import { uploadFiles } from '@/lib/uploadthing';

export type ActivityImageSlug =
  | 'plantationImage'
  | 'irrigationImage'
  | 'rougingImage'
  | 'stripTestImage'
  | 'dehaulmingImage'
  | 'fieldVisitImage';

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

function uploadedFileUrl(file: UploadedActivityFile) {
  const preferred = file.ufsUrl?.trim() ?? '';
  if (preferred.length > 0) return preferred;
  return file.url?.trim() ?? '';
}

export async function uploadActivityImages(slug: ActivityImageSlug, files: File[]) {
  if (files.length === 0) return [];

  const token = getAuthToken();
  // #region agent log
  fetch('http://127.0.0.1:7759/ingest/13b93d01-f7c6-4834-a452-38f96a73de4b',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'074174'},body:JSON.stringify({sessionId:'074174',runId:'run1',hypothesisId:'A,B,C',location:'upload-activity-images.ts:36',message:'uploadActivityImages entry',data:{slug,fileCount:files.length,fileTypes:files.map((f)=>f.type),fileSizes:files.map((f)=>f.size),hasToken:Boolean(token),endpoint:`${env.apiBaseUrl}/api/uploadthing`},timestamp:Date.now()})}).catch(()=>{});
  // #endregion
  if (!token) throw new ActivityImageUploadError('signed-out');

  let uploaded;
  try {
    uploaded = await uploadFiles(slug, {
      files,
      headers: { Authorization: `Bearer ${token}` },
    });
  } catch (err) {
    // #region agent log
    const errObj = err as Record<string, unknown> | null;
    fetch('http://127.0.0.1:7759/ingest/13b93d01-f7c6-4834-a452-38f96a73de4b',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'074174'},body:JSON.stringify({sessionId:'074174',runId:'run1',hypothesisId:'A,B,C,D',location:'upload-activity-images.ts:52',message:'uploadFiles threw error',data:{slug,name:err instanceof Error?err.name:typeof err,message:err instanceof Error?err.message:String(err),code:errObj?.code??null,status:errObj?.status??null,cause:err instanceof Error && err.cause?String(err.cause):null},timestamp:Date.now()})}).catch(()=>{});
    // #endregion
    throw err;
  }
  const urls = uploaded.map((file) => uploadedFileUrl(file));
  // #region agent log
  fetch('http://127.0.0.1:7759/ingest/13b93d01-f7c6-4834-a452-38f96a73de4b',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'074174'},body:JSON.stringify({sessionId:'074174',runId:'run1',hypothesisId:'D',location:'upload-activity-images.ts:60',message:'uploadFiles succeeded',data:{slug,uploadedCount:uploaded.length,urlsCount:urls.length,hasEmptyUrl:urls.some((u)=>u.length===0)},timestamp:Date.now()})}).catch(()=>{});
  // #endregion
  if (urls.length !== files.length || urls.some((url) => url.length === 0)) {
    throw new ActivityImageUploadError('incomplete');
  }

  return urls;
}
