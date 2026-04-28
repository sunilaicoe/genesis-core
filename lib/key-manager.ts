import fs from 'fs';
import path from 'path';

// Constants
const KEYS_FILE = path.join(process.cwd(), 'Ultravoxapikeys.txt');
const LESS_CREDITS_FILE = path.join(process.cwd(), 'lesscredits.txt');

// MINIMUM REQUIRED: 6 minutes (5 min call + 1 min buffer for safety)
// Keys with less than this will be moved to lesscredits.txt
const MIN_CREDITS_THRESHOLD_MINUTES = 6;

// CACHE: Store validation results to avoid repeated API calls
// TTL: 5 minutes - credits won't change much in this window
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

interface CachedValidation {
  isValid: boolean;
  remainingMinutes: number;
  hasSubscription: boolean;
  timestamp: number;
  error?: string;
}

// In-memory cache for validation results
const validationCache = new Map<string, CachedValidation>();

// Helper to parse duration string (e.g., "30m", "1h 30m") to minutes
export function parseDurationToMinutes(duration: string): number {
  if (!duration) return 0;
  
  // Handle ISO 8601 duration (e.g., PT30M, PT1H30M) which APIs sometimes return
  if (duration.startsWith('P')) {
    const matches = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+(\.\d+)?)S)?/);
    if (matches) {
      const hours = parseInt(matches[1] || '0', 10);
      const minutes = parseInt(matches[2] || '0', 10);
      const seconds = parseFloat(matches[3] || '0');
      return (hours * 60) + minutes + (seconds / 60);
    }
  }

  // Handle "Xm Ys" or "Xm" format
  let minutes = 0;
  
  // Extract hours
  const hoursMatch = duration.match(/(\d+)\s*h/i);
  if (hoursMatch) minutes += parseInt(hoursMatch[1], 10) * 60;
  
  // Extract minutes
  const minutesMatch = duration.match(/(\d+)\s*m/i);
  if (minutesMatch) minutes += parseInt(minutesMatch[1], 10);
  
  // Extract seconds
  const secondsMatch = duration.match(/(\d+)\s*s/i);
  if (secondsMatch) minutes += parseInt(secondsMatch[1], 10) / 60;
  
  return minutes;
}

// Read keys from file
export function readKeys(): string[] {
  try {
    if (!fs.existsSync(KEYS_FILE)) {
      console.warn(`Keys file not found at ${KEYS_FILE}`);
      return [];
    }
    const content = fs.readFileSync(KEYS_FILE, 'utf-8');
    return content
      .split('\n')
      .map(k => k.trim())
      .filter(k => k.length > 0 && !k.startsWith('#'));
  } catch (error) {
    console.error('Error reading keys file:', error);
    return [];
  }
}

// Write active keys to file
export function writeKeys(keys: string[]): void {
  try {
    fs.writeFileSync(KEYS_FILE, keys.join('\n'), 'utf-8');
  } catch (error) {
    console.error('Error writing keys file:', error);
  }
}

// Append invalid/low-credit keys to lesscredits.txt
export function appendToLessCredits(keys: string[]): void {
  try {
    if (keys.length === 0) return;
    
    let existingContent = '';
    if (fs.existsSync(LESS_CREDITS_FILE)) {
      existingContent = fs.readFileSync(LESS_CREDITS_FILE, 'utf-8');
    }
    
    // Check if we need to add a newline before appending
    const separator = existingContent.trim().length > 0 ? '\n' : '';
    const newContent = keys.join('\n');
    
    fs.appendFileSync(LESS_CREDITS_FILE, separator + newContent, 'utf-8');
    console.log(`[KeyManager] Moved ${keys.length} key(s) to lesscredits.txt`);
  } catch (error) {
    console.error('Error appending to less credits file:', error);
  }
}

/**
 * Check if cached validation is still valid
 */
function isCacheValid(cached: CachedValidation): boolean {
  const now = Date.now();
  const age = now - cached.timestamp;
  return age < CACHE_TTL_MS;
}

/**
 * Validate a single key against Ultravox API (with caching)
 */
export async function validateKey(apiKey: string, forceRefresh = false): Promise<{ 
  isValid: boolean; 
  remainingMinutes: number; 
  hasSubscription: boolean;
  error?: string;
  fromCache: boolean;
}> {
  const keyPreview = apiKey.slice(0, 8) + '...';
  
  // Check cache first (unless force refresh)
  if (!forceRefresh) {
    const cached = validationCache.get(apiKey);
    if (cached && isCacheValid(cached)) {
      console.log(`[KeyManager] Cache HIT for key ${keyPreview} (${Math.round((Date.now() - cached.timestamp) / 1000)}s old)`);
      return {
        isValid: cached.isValid,
        remainingMinutes: cached.remainingMinutes,
        hasSubscription: cached.hasSubscription,
        error: cached.error,
        fromCache: true,
      };
    }
  }
  
  console.log(`[KeyManager] Cache MISS for key ${keyPreview} - calling API`);
  
  try {
    const response = await fetch('https://api.ultravox.ai/api/accounts/me', {
      method: 'GET',
      headers: {
        'X-API-Key': apiKey,
        'Content-Type': 'application/json'
      }
    });

    if (response.status === 401 || response.status === 403) {
      const result = { 
        isValid: false, 
        remainingMinutes: 0, 
        hasSubscription: false,
        error: 'Unauthorized/Invalid Key',
        fromCache: false,
      };
      validationCache.set(apiKey, { ...result, timestamp: Date.now() });
      return result;
    }

    if (!response.ok) {
      const result = { 
        isValid: false, 
        remainingMinutes: 0, 
        hasSubscription: false,
        error: `API Error: ${response.status}`,
        fromCache: false,
      };
      validationCache.set(apiKey, { ...result, timestamp: Date.now() });
      return result;
    }

    const data = await response.json();
    
    // Check for subscription status first
    if (data.hasActiveSubscription === true) {
      const result = {
        isValid: true,
        remainingMinutes: 999999, // unlimited/paid
        hasSubscription: true,
        fromCache: false,
      };
      validationCache.set(apiKey, { ...result, timestamp: Date.now() });
      return result;
    }

    // Check for freeTimeRemaining field
    const freeTimeRemaining = data.freeTimeRemaining || '0s';
    const minutes = parseDurationToMinutes(freeTimeRemaining);
    
    const result = {
      isValid: minutes >= MIN_CREDITS_THRESHOLD_MINUTES,
      remainingMinutes: minutes,
      hasSubscription: false,
      fromCache: false,
    };
    
    validationCache.set(apiKey, { ...result, timestamp: Date.now() });
    return result;
  } catch (error) {
    const result = { 
      isValid: false, 
      remainingMinutes: 0, 
      hasSubscription: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      fromCache: false,
    };
    validationCache.set(apiKey, { ...result, timestamp: Date.now() });
    return result;
  }
}

/**
 * PROACTIVE KEY VALIDATION WITH CACHING
 * 
 * Simple approach: Check top key, if insufficient → move immediately, check next
 * 
 * Performance characteristics:
 * - First call: ~300-500ms per low-credit key, then ~0ms (cache hit for valid key)
 * - Subsequent calls: ~0ms if valid key is cached
 * - Cache TTL: 5 minutes
 */
export async function getNextValidKey(): Promise<string | null> {
  const keys = readKeys();
  
  if (keys.length === 0) {
    console.error('[KeyManager] No keys available in Ultravoxapikeys.txt');
    return null;
  }

  console.log(`[KeyManager] Have ${keys.length} keys. Checking top key for >= ${MIN_CREDITS_THRESHOLD_MINUTES} min credits...`);
  
  // Take the TOP key and check it
  const key = keys[0];
  const keyPreview = key.slice(0, 8) + '...';
  
  const validation = await validateKey(key);
  
  // Case 1: Key has active subscription - always valid
  if (validation.hasSubscription) {
    console.log(`[KeyManager] Key ${keyPreview} has active subscription - VALID ${validation.fromCache ? '(cached)' : ''}`);
    return key;
  }
  
  // Case 2: Key has sufficient credits - valid
  if (validation.isValid) {
    console.log(`[KeyManager] Key ${keyPreview} has ${validation.remainingMinutes.toFixed(1)} min remaining - VALID ${validation.fromCache ? '(cached)' : ''}`);
    return key;
  }
  
  // Case 3: Key has insufficient credits - MOVE IMMEDIATELY and try next key
  console.log(`[KeyManager] Key ${keyPreview} has only ${validation.remainingMinutes.toFixed(1)} min - INSUFFICIENT, moving to lesscredits.txt`);
  
  // Remove this key from active list
  const remainingKeys = keys.slice(1); // Remove first element
  writeKeys(remainingKeys);
  
  // Clear from cache
  validationCache.delete(key);
  
  // Move to lesscredits.txt
  appendToLessCredits([key]);
  
  // Now recursively check the next key (which is now first in the list)
  console.log(`[KeyManager] Trying next key... (${remainingKeys.length} keys remaining)`);
  return getNextValidKey();
}

/**
 * Clear the validation cache (useful for testing or force refresh)
 */
export function clearValidationCache(): void {
  validationCache.clear();
  console.log('[KeyManager] Validation cache cleared');
}

/**
 * Get cache statistics (useful for monitoring)
 */
export function getCacheStats(): { size: number; keys: string[] } {
  return {
    size: validationCache.size,
    keys: Array.from(validationCache.keys()).map(k => k.slice(0, 8) + '...'),
  };
}

/**
 * LEGACY: Mark a key as invalid/depleted and rotate it out
 * Used as fallback when API call fails with 402/401/403
 */
export async function markKeyAsInvalid(invalidKey: string): Promise<void> {
  // Clear from cache
  validationCache.delete(invalidKey);
  
  const keys = readKeys();
  if (keys.includes(invalidKey)) {
    console.warn(`[KeyManager] Marking key ${invalidKey.slice(0, 8)}... as depleted/invalid.`);
    
    // Remove from active list
    const updatedKeys = keys.filter(k => k !== invalidKey);
    writeKeys(updatedKeys);
    
    // Add to depleted list
    appendToLessCredits([invalidKey]);
  }
}

/**
 * UTILITY: Check all keys and report status
 * Useful for debugging and monitoring
 */
export async function checkAllKeysStatus(): Promise<{
  total: number;
  valid: number;
  lowCredit: number;
  invalid: number;
  cached: number;
  details: Array<{ key: string; status: string; minutes: number; cached: boolean }>;
}> {
  const keys = readKeys();
  const details: Array<{ key: string; status: string; minutes: number; cached: boolean }> = [];
  
  let valid = 0;
  let lowCredit = 0;
  let invalid = 0;
  let cached = 0;
  
  for (const key of keys) {
    const validation = await validateKey(key);
    const keyPreview = key.slice(0, 8) + '...';
    
    if (validation.fromCache) cached++;
    
    let status: string;
    if (validation.hasSubscription) {
      status = 'subscription';
      valid++;
    } else if (validation.isValid) {
      status = 'valid';
      valid++;
    } else if (validation.remainingMinutes > 0) {
      status = 'low_credit';
      lowCredit++;
    } else {
      status = 'invalid';
      invalid++;
    }
    
    details.push({
      key: keyPreview,
      status,
      minutes: validation.remainingMinutes,
      cached: validation.fromCache,
    });
  }
  
  return {
    total: keys.length,
    valid,
    lowCredit,
    invalid,
    cached,
    details,
  };
}
