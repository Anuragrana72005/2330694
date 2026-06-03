import NodeCache from "node-cache";

// stdTTL of 60 seconds for notifications, check every 10 seconds
const cache = new NodeCache({ stdTTL: 60, checkperiod: 10 });

/**
 * Get item from cache (L1)
 */
export const getCache = (key) => {
  return cache.get(key);
};

/**
 * Set item in cache with standard TTL (L1)
 */
export const setCache = (key, value, ttl = 60) => {
  return cache.set(key, value, ttl);
};

/**
 * Delete a specific key
 */
export const deleteCache = (key) => {
  return cache.del(key);
};

/**
 * Get unread count counter (L2)
 */
export const getCounter = (key) => {
  const val = cache.get(key);
  return val !== undefined ? Number(val) : null;
};

/**
 * Set unread count counter (L2)
 */
export const setCounter = (key, value) => {
  return cache.set(key, Number(value), 0); // stdTTL 0 means keep forever (real-time)
};

/**
 * Increment counter (L2)
 */
export const incrementCounter = (key, amount = 1) => {
  const val = cache.get(key);
  const current = val !== undefined ? Number(val) : 0;
  const newVal = current + amount;
  cache.set(key, newVal, 0);
  return newVal;
};

/**
 * Decrement counter (L2)
 */
export const decrementCounter = (key, amount = 1) => {
  const val = cache.get(key);
  const current = val !== undefined ? Number(val) : 0;
  const newVal = Math.max(0, current - amount);
  cache.set(key, newVal, 0);
  return newVal;
};

/**
 * Invalidate multiple keys by pattern
 */
export const invalidatePattern = (pattern) => {
  const keys = cache.keys();
  const matchedKeys = keys.filter(key => key.includes(pattern));
  if (matchedKeys.length > 0) {
    cache.del(matchedKeys);
  }
};

/**
 * Invalidate all caches
 */
export const flushAll = () => {
  cache.flushAll();
};
