import { expect, it, vi, afterEach } from 'vitest';
import { downloadCanvas, downloadBlob } from '@/lib/download';
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
it('rejects a failed download inside the asynchronous canvas callback', async () => {
  const canvas = document.createElement('canvas');
  let encoded: BlobCallback = () => {};
  vi.spyOn(canvas, 'toBlob').mockImplementation((fn) => {
    encoded = fn;
  });
  vi.stubGlobal('URL', {
    createObjectURL() {
      throw Error('denied');
    },
  });
  const result = downloadCanvas(canvas, 'print.png');
  const check = expect(result).rejects.toThrow('denied');
  encoded(new Blob());
  await check;
});
it('releases the blob URL even if the click throws', () => {
  const revoke = vi.fn();
  vi.stubGlobal('URL', { createObjectURL: () => 'blob:example', revokeObjectURL: revoke });
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {
    throw Error('denied');
  });
  expect(() => downloadBlob(new Blob(), 'draft')).toThrow('denied');
  expect(revoke).toHaveBeenCalledWith('blob:example');
});
