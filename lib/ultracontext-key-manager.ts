import fs from 'fs';
import path from 'path';

// Constants
const KEYS_FILE = path.join(process.cwd(), 'UltraContextApiKeys.txt');
let currentKeyIndex = 0;
let cachedKeys: string[] | null = null;

// Read keys from file
export function readKeys(): string[] {
  try {
    // Return cached keys if available
    if (cachedKeys && cachedKeys.length > 0) {
      return cachedKeys;
    }

    if (!fs.existsSync(KEYS_FILE)) {
      console.warn(`UltraContext keys file not found at ${KEYS_FILE}`);
      // Fallback to environment variable if file is missing (backward compatibility)
      const envKey = process.env.ULTRACONTEXT_API_KEY;
      return envKey ? [envKey] : [];
    }

    const content = fs.readFileSync(KEYS_FILE, 'utf-8');
    const keys = content
      .split('\n')
      .map(k => k.trim())
      .filter(k => k.length > 0 && !k.startsWith('#')); // Filter empty lines and comments
    
    // Cache the keys
    cachedKeys = keys;
    return keys;
  } catch (error) {
    console.error('Error reading UltraContext keys file:', error);
    return [];
  }
}

// Get the next key using Round Robin rotation
export function getNextKey(): string | null {
  const keys = readKeys();
  
  if (keys.length === 0) {
    return null;
  }

  // Simple Round Robin
  const key = keys[currentKeyIndex];
  
  // Update index for next call
  currentKeyIndex = (currentKeyIndex + 1) % keys.length;
  
  return key;
}

// Helper to invalidate cache (e.g., if we implement a reload mechanism later)
export function reloadKeys() {
  cachedKeys = null;
  currentKeyIndex = 0;
}
