import { stripeClient } from './stripe-client';

describe('stripeClient', () => {
  it('should work', () => {
    expect(stripeClient()).toEqual('stripe-client');
  });
});
