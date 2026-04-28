import { NextResponse, NextRequest } from 'next/server';
import { CallConfig } from '@/lib/types';
import { getNextValidKey, markKeyAsInvalid } from '@/lib/key-manager';

export async function POST(request: NextRequest) {
  try {
    const body: CallConfig = await request.json();
    
    // Retry logic for 402/403 errors (invalid/depleted keys)
    let attempts = 0;
    const maxAttempts = 2; // Try current key, then one more if that fails

    while (attempts < maxAttempts) {
      attempts++;
      
      // Get a key with proactive validation (checks for >= 6 min remaining)
      const apiKey = await getNextValidKey();
      
      if (!apiKey) {
        return NextResponse.json(
          { error: 'No available Ultravox API keys. Please check system status.' },
          { status: 503 }
        );
      }
          
      const response = await fetch('https://api.ultravox.ai/api/calls', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': apiKey,
        },
        body: JSON.stringify({ ...body }),
      });

      // Success
      if (response.ok) {
        const data = await response.json();
        return NextResponse.json(data);
      }

      const errorText = await response.text();
      console.error(`Ultravox API error (Attempt ${attempts}):`, response.status, errorText);
      
      // Handle key issues (402 Payment Required / 401 Unauthorized / 403 Forbidden)
      if (response.status === 402 || response.status === 401 || response.status === 403) {
        console.warn(`Key ${apiKey.slice(0, 8)}... failed with ${response.status}. Rotating...`);
        
        // Mark key as invalid/depleted so getNextValidKey() returns a different one next time
        await markKeyAsInvalid(apiKey);
        
        // If we have attempts left, loop will continue and pick next key
        if (attempts < maxAttempts) {
          continue;
        }
        
        // If out of attempts, return specific error
        return NextResponse.json(
          { error: 'Please connect to AICOE dev team', details: 'Subscription or credits issue' },
          { status: 402 }
        );
      }
      
      // Other errors (500, 400, etc) - throw immediately
      throw new Error(`Ultravox API error: ${response.status}, ${errorText}`);
    }
    
    throw new Error('Failed to create call after retries');

  } catch (error) {
    console.error('Error in API route:', error);
    if (error instanceof Error) {
      return NextResponse.json(
        { error: 'Error calling Ultravox API', details: error.message },
        { status: 500 }
      );
    } else {
      return NextResponse.json(
        { error: 'An unknown error occurred.' },
        { status: 500 }
      );
    }
  }
}
