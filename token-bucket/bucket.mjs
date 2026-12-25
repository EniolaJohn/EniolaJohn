// The model, on its own: a bucket of whole tokens, refilled at a steady rate.
export const CAPACITY = 8;
export const RATES = [0.5, 1, 2];
export const ARRIVALS = 2.5;

export const newBucket = (tokens = CAPACITY) => ({ tokens, allowed: 0, rejected: 0, spilled: 0 });

// One refill tick. A full bucket can't take the token, so it spills.
export function refill(bucket) {
  if (bucket.tokens < CAPACITY) { bucket.tokens += 1; return true; }
  bucket.spilled += 1;
  return false;
}

// One request. It spends a token or it is turned away; it never waits.
export function take(bucket) {
  if (bucket.tokens < 1) { bucket.rejected += 1; return false; }
  bucket.tokens -= 1;
  bucket.allowed += 1;
  return true;
}
