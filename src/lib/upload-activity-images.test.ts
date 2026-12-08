import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/features/auth/lib/auth-token-store', () => ({
  getAuthToken: vi.fn(),
}));

vi.mock('@/lib/uploadthing', () => ({
  uploadFiles: vi.fn(),
}));

import { getAuthToken } from '@/features/auth/lib/auth-token-store';
import {
  ACTIVITY_PHOTO_LIMIT_ERROR,
  ACTIVITY_PHOTO_MAX_BYTES,
  ACTIVITY_PHOTO_TYPE_ERROR,
  ActivityImageUploadError,
  isAcceptedActivityPhoto,
  selectActivityPhotos,
  uploadActivityImages,
  uploadedActivityFileUrl,
} from '@/lib/upload-activity-images';
import { uploadFiles } from '@/lib/uploadthing';

const getAuthTokenMock = vi.mocked(getAuthToken);
const uploadFilesMock = vi.mocked(uploadFiles);

function photo(name: string, type: string, size: number) {
  return new File([new Uint8Array(size)], name, { type });
}

describe('isAcceptedActivityPhoto', () => {
  it('accepts jpeg/png/webp under 8 MB', () => {
    expect(isAcceptedActivityPhoto(photo('a.jpg', 'image/jpeg', 1024))).toBe(true);
    expect(isAcceptedActivityPhoto(photo('a.png', 'image/png', ACTIVITY_PHOTO_MAX_BYTES))).toBe(
      true,
    );
    expect(isAcceptedActivityPhoto(photo('a.webp', 'image/webp', 10))).toBe(true);
  });

  it('rejects unsupported types and oversized files', () => {
    expect(isAcceptedActivityPhoto(photo('a.gif', 'image/gif', 10))).toBe(false);
    expect(
      isAcceptedActivityPhoto(photo('a.jpg', 'image/jpeg', ACTIVITY_PHOTO_MAX_BYTES + 1)),
    ).toBe(false);
  });
});

describe('selectActivityPhotos', () => {
  it('keeps valid files and reports type rejections', () => {
    const result = selectActivityPhotos(
      [photo('ok.jpg', 'image/jpeg', 10), photo('bad.gif', 'image/gif', 10)],
      0,
    );
    expect(result.accepted).toHaveLength(1);
    expect(result.accepted[0]?.name).toBe('ok.jpg');
    expect(result.rejected).toBe(true);
    expect(result.error).toBe(ACTIVITY_PHOTO_TYPE_ERROR);
  });

  it('stops when the remaining photo slots are full', () => {
    const result = selectActivityPhotos(
      [
        photo('1.jpg', 'image/jpeg', 10),
        photo('2.jpg', 'image/jpeg', 10),
        photo('3.jpg', 'image/jpeg', 10),
      ],
      7,
    );
    expect(result.accepted).toHaveLength(1);
    expect(result.overLimit).toBe(true);
    expect(result.error).toBe(ACTIVITY_PHOTO_LIMIT_ERROR);
  });

  it('accepts a full valid batch with no error', () => {
    const result = selectActivityPhotos([photo('1.jpg', 'image/jpeg', 10)], 0);
    expect(result.accepted).toHaveLength(1);
    expect(result.error).toBeNull();
  });
});

describe('uploadedActivityFileUrl', () => {
  it('prefers ufsUrl and falls back to url', () => {
    expect(uploadedActivityFileUrl({ ufsUrl: ' https://cdn/a ', url: 'https://cdn/b' })).toBe(
      'https://cdn/a',
    );
    expect(uploadedActivityFileUrl({ ufsUrl: '  ', url: ' https://cdn/b ' })).toBe('https://cdn/b');
    expect(uploadedActivityFileUrl({ ufsUrl: null, url: null })).toBe('');
  });
});

describe('uploadActivityImages', () => {
  beforeEach(() => {
    getAuthTokenMock.mockReset();
    uploadFilesMock.mockReset();
  });

  it('returns an empty list when there are no files', async () => {
    await expect(uploadActivityImages('plantationImage', [])).resolves.toEqual([]);
    expect(uploadFilesMock).not.toHaveBeenCalled();
  });

  it('throws signed-out when there is no auth token', async () => {
    getAuthTokenMock.mockReturnValue(null);
    await expect(
      uploadActivityImages('plantationImage', [photo('a.jpg', 'image/jpeg', 10)]),
    ).rejects.toMatchObject({
      name: 'ActivityImageUploadError',
      reason: 'signed-out',
    } satisfies Partial<ActivityImageUploadError>);
  });

  it('uploads with a bearer token and returns urls', async () => {
    getAuthTokenMock.mockReturnValue('token-1');
    uploadFilesMock.mockResolvedValue([
      { ufsUrl: 'https://cdn/a.jpg', url: 'https://legacy/a.jpg' },
      { ufsUrl: null, url: 'https://cdn/b.jpg' },
    ] as never);

    const files = [photo('a.jpg', 'image/jpeg', 10), photo('b.jpg', 'image/jpeg', 10)];
    await expect(uploadActivityImages('fieldVisitImage', files)).resolves.toEqual([
      'https://cdn/a.jpg',
      'https://cdn/b.jpg',
    ]);
    expect(uploadFilesMock).toHaveBeenCalledWith('fieldVisitImage', {
      files,
      headers: { Authorization: 'Bearer token-1' },
    });
  });

  it('throws incomplete when UploadThing returns fewer urls', async () => {
    getAuthTokenMock.mockReturnValue('token-1');
    uploadFilesMock.mockResolvedValue([{ ufsUrl: 'https://cdn/a.jpg' }] as never);

    await expect(
      uploadActivityImages('irrigationImage', [
        photo('a.jpg', 'image/jpeg', 10),
        photo('b.jpg', 'image/jpeg', 10),
      ]),
    ).rejects.toMatchObject({ reason: 'incomplete' });
  });

  it('throws incomplete when a returned url is blank', async () => {
    getAuthTokenMock.mockReturnValue('token-1');
    uploadFilesMock.mockResolvedValue([{ ufsUrl: '  ', url: '' }] as never);

    await expect(
      uploadActivityImages('rougingImage', [photo('a.jpg', 'image/jpeg', 10)]),
    ).rejects.toMatchObject({ reason: 'incomplete' });
  });
});
