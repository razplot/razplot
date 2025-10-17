import { storageClient } from './storage-client';

describe('storageClient', () => {
  it('should work', () => {
    expect(storageClient()).toEqual('storage-client');
  });
});
