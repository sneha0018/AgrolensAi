/**
 * High-performance, zero-dependency in-memory LRU Cache with TTL support.
 * Designed to drastically reduce external API calls (Open-Meteo, Gemini API).
 */

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

export class MemoryCache<T = any> {
  private maxEntries: number;
  private defaultTtlMs: number;
  private store: Map<string, CacheEntry<T>> = new Map();
  private hits: number = 0;
  private misses: number = 0;

  constructor(options: { maxEntries?: number; defaultTtlMs?: number } = {}) {
    this.maxEntries = options.maxEntries || 500;
    this.defaultTtlMs = options.defaultTtlMs || 10 * 60 * 1000; // 10 minutes default
  }

  get(key: string): T | null {
    const entry = this.store.get(key);
    if (!entry) {
      this.misses++;
      return null;
    }

    if (Date.now() > entry.expiresAt) {
      this.store.delete(key);
      this.misses++;
      return null;
    }

    // Refresh LRU order (delete & re-set at the end)
    this.store.delete(key);
    this.store.set(key, entry);
    this.hits++;
    return entry.value;
  }

  set(key: string, value: T, ttlMs?: number): void {
    const ttl = ttlMs !== undefined ? ttlMs : this.defaultTtlMs;
    
    // Evict oldest entry if at capacity
    if (this.store.size >= this.maxEntries && !this.store.has(key)) {
      const oldestKey = this.store.keys().next().value;
      if (oldestKey !== undefined) {
        this.store.delete(oldestKey);
      }
    }

    this.store.set(key, {
      value,
      expiresAt: Date.now() + ttl,
    });
  }

  has(key: string): boolean {
    const entry = this.store.get(key);
    if (!entry) return false;
    if (Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return false;
    }
    return true;
  }

  delete(key: string): boolean {
    return this.store.delete(key);
  }

  clear(): void {
    this.store.clear();
  }

  getStats() {
    const total = this.hits + this.misses;
    return {
      size: this.store.size,
      maxEntries: this.maxEntries,
      hits: this.hits,
      misses: this.misses,
      hitRatio: total > 0 ? (this.hits / total).toFixed(3) : '0.000',
    };
  }
}

/** Pre-configured cache instances for AgroLens subsystems */

// Weather cache: 30 minutes TTL (~1km rounded coordinates)
export const weatherCache = new MemoryCache({ maxEntries: 200, defaultTtlMs: 30 * 60 * 1000 });

// Market price forecast cache: 6 hours TTL
export const marketCache = new MemoryCache({ maxEntries: 100, defaultTtlMs: 6 * 60 * 60 * 1000 });

// Daily dashboard & farming tips cache: 12 hours TTL
export const tipsCache = new MemoryCache({ maxEntries: 100, defaultTtlMs: 12 * 60 * 60 * 1000 });

// General AI query cache: 2 hours TTL
export const aiCache = new MemoryCache({ maxEntries: 300, defaultTtlMs: 2 * 60 * 60 * 1000 });

// Elevation mesh cache: 24 hours TTL
export const elevationCache = new MemoryCache<number[]>({ maxEntries: 300, defaultTtlMs: 24 * 60 * 60 * 1000 });

