/**
 * Sandbox Proxy API Route
 *
 * Proxies requests to CodeSandbox URLs and strips security headers
 * that prevent embedding in iframes (X-Frame-Options, CSP).
 *
 * This allows CodeSandbox previews to be embedded in iframes.
 */

import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * GET - Proxy the CodeSandbox URL
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const sandboxUrl = searchParams.get('url');

    if (!sandboxUrl) {
      return NextResponse.json(
        { error: 'Missing URL parameter' },
        { status: 400 }
      );
    }

    // Validate URL to prevent SSRF attacks
    let targetUrl: URL;
    try {
      targetUrl = new URL(sandboxUrl);
      // Only allow csb.app and e2b.dev domains
      const isValidDomain =
        targetUrl.hostname.endsWith('.csb.app') ||
        targetUrl.hostname.includes('csb.app') ||
        targetUrl.hostname.endsWith('.e2b.dev') ||
        targetUrl.hostname.includes('e2b.dev');

      if (!isValidDomain) {
        return NextResponse.json(
          { error: 'Invalid URL - only csb.app and e2b.dev URLs are allowed' },
          { status: 403 }
        );
      }
    } catch {
      return NextResponse.json(
        { error: 'Invalid URL format' },
        { status: 400 }
      );
    }

    console.log('[Sandbox Proxy] Fetching:', sandboxUrl);

    // Forward all headers from the original request except host
    const headers = new Headers();
    request.headers.forEach((value, key) => {
      if (key !== 'host') {
        headers.set(key, value);
      }
    });

    // Fetch from the CodeSandbox or E2B sandbox
    const response = await fetch(sandboxUrl, {
      method: 'GET',
      headers,
      // @ts-ignore - redirect option exists
      redirect: 'follow',
    });

    console.log('[Sandbox Proxy] Response status:', response.status, response.statusText);
    console.log('[Sandbox Proxy] Response headers:', Object.fromEntries(response.headers.entries()));

    if (!response.ok) {
      console.error('[Sandbox Proxy] Sandbox returned error:', response.status, response.statusText);
      // Try to get error text for debugging
      let errorText = 'Unknown error';
      try {
        errorText = await response.text();
        console.error('[Sandbox Proxy] Error response body:', errorText.substring(0, 500));
      } catch (e) {
        // Ignore error text parsing errors
      }

      // Return a helpful HTML page with the error and a link to open directly
      return new NextResponse(
        `<!DOCTYPE html>
        <html>
        <head>
          <title>Sandbox Error</title>
          <style>
            body {
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
              display: flex;
              align-items: center;
              justify-content: center;
              height: 100vh;
              margin: 0;
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            }
            .error-container {
              text-align: center;
              padding: 40px;
              background: white;
              border-radius: 12px;
              box-shadow: 0 10px 40px rgba(0,0,0,0.2);
              max-width: 500px;
            }
            h1 { color: #e53e3e; margin: 0 0 10px; font-size: 24px; }
            p { color: #666; margin: 10px 0; line-height: 1.5; }
            .status { background: #fed7d7; color: #c53030; padding: 8px 16px; border-radius: 6px; display: inline-block; margin: 15px 0; }
            .url { background: #edf2f7; padding: 12px; border-radius: 6px; word-break: break-all; font-family: monospace; font-size: 12px; margin: 15px 0; }
            .btn {
              display: inline-block;
              padding: 12px 24px;
              background: #4299e1;
              color: white;
              text-decoration: none;
              border-radius: 6px;
              margin-top: 15px;
              font-weight: 500;
            }
            .btn:hover { background: #3182ce; }
          </style>
        </head>
        <body>
          <div class="error-container">
            <h1>🚫 Sandbox Connection Error</h1>
            <p>The preview server could not be reached. This might be because:</p>
            <ul style="text-align: left; color: #666;">
              <li>The server is still starting up (wait 10-20 seconds)</li>
              <li>The sandbox has expired</li>
              <li>Network connectivity issues</li>
            </ul>
            <div class="status">${response.status} ${response.statusText}</div>
            <p><strong>Sandbox URL:</strong></p>
            <div class="url">${sandboxUrl}</div>
            <a href="${sandboxUrl}" target="_blank" class="btn">Open Sandbox in New Tab →</a>
          </div>
        </body>
        </html>`,
        {
          status: 200, // Return 200 so iframe shows our error page
          headers: { 'Content-Type': 'text/html; charset=utf-8' },
        }
      );
    }

    // Get the content type
    const contentType = response.headers.get('content-type') || 'text/html';
    console.log('[Sandbox Proxy] Content-Type:', contentType);

    // Handle different content types
    if (contentType.includes('text/html')) {
      const content = await response.text();

      // Inject base tag for relative URLs
      const baseTag = `<base href="${sandboxUrl}/">`;

      // Inject script to handle navigation and proxy resources
      const injectedScript = `
        <script>
          (function() {
            const proxyBase = window.location.origin + '/api/sandbox-proxy';
            const sandboxBase = '${sandboxUrl}';

            // Intercept fetch to proxy requests
            const originalFetch = window.fetch;
            window.fetch = async function(...args) {
              let url = args[0];
              if (typeof url === 'string') {
                if (url.startsWith('/')) {
                  // Relative URL - proxy through sandbox base
                  url = proxyBase + '?url=' + encodeURIComponent(sandboxBase + url);
                  return originalFetch(url, args[1]);
                }
              }
              return originalFetch(...args);
            };

            // Intercept XMLHttpRequest to proxy requests
            const originalOpen = XMLHttpRequest.prototype.open;
            XMLHttpRequest.prototype.open = function(method, url, ...rest) {
              if (typeof url === 'string' && url.startsWith('/')) {
                arguments[1] = proxyBase + '?url=' + encodeURIComponent(sandboxBase + url);
              }
              return originalOpen.call(this, method, ...rest);
            };

            // Proxy images, stylesheets, scripts
            document.addEventListener('DOMContentLoaded', function() {
              // Proxy images
              document.querySelectorAll('img[src]').forEach(img => {
                if (img.src.startsWith(sandboxBase) || img.src.startsWith('/')) {
                  const src = img.getAttribute('src');
                  if (src.startsWith('/')) {
                    img.src = proxyBase + '?url=' + encodeURIComponent(sandboxBase + src);
                  }
                }
              });

              // Proxy stylesheets
              document.querySelectorAll('link[rel="stylesheet"]').forEach(link => {
                const href = link.getAttribute('href');
                if (href && href.startsWith('/')) {
                  link.href = proxyBase + '?url=' + encodeURIComponent(sandboxBase + href);
                }
              });

              // Proxy scripts
              document.querySelectorAll('script[src]').forEach(script => {
                const src = script.getAttribute('src');
                if (src && src.startsWith('/')) {
                  script.src = proxyBase + '?url=' + encodeURIComponent(sandboxBase + src);
                }
              });
            });
          })();
        </script>
      `;

      // Inject base tag and script into HTML
      let processedContent = content;

      // Inject base tag after <head> or <html>
      if (content.includes('<head>')) {
        processedContent = content.replace(/<head>/i, `<head>${baseTag}`);
      } else if (content.includes('<html>')) {
        processedContent = content.replace(/<html>/i, `<html><head>${baseTag}</head>`);
      } else {
        processedContent = baseTag + processedContent;
      }

      // Inject script before closing body tag
      if (processedContent.includes('</body>')) {
        processedContent = processedContent.replace(
          /<\/body>/i,
          `${injectedScript}</body>`
        );
      } else if (processedContent.includes('</html>')) {
        processedContent = processedContent.replace(
          /<\/html>/i,
          `${injectedScript}</html>`
        );
      } else {
        processedContent += injectedScript;
      }

      // Create response with permissive headers for iframe embedding
      return new NextResponse(processedContent, {
        status: 200,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'public, max-age=30',
          // Allow embedding in iframes from same origin
          'X-Frame-Options': 'SAMEORIGIN',
          'Content-Security-Policy': "frame-ancestors 'self' http://localhost:* ws://localhost:* https://*.csb.app;",
        },
      });
    } else {
      // For non-HTML content, just proxy it through
      const content = await response.arrayBuffer();
      return new NextResponse(content, {
        status: response.status,
        headers: {
          'Content-Type': contentType,
          'Cache-Control': 'public, max-age=3600',
        },
      });
    }
  } catch (error) {
    console.error('[Sandbox Proxy] Error:', error);
    return NextResponse.json(
      {
        error: 'Proxy error',
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}
