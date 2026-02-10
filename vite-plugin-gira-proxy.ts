import type { Plugin } from 'vite';
import https from 'https';
import type { IncomingMessage, ServerResponse } from 'http';

/**
 * Vite Plugin für dynamischen Gira X1 Proxy
 * Umgeht SSL-Zertifikat-Probleme. Leitet Request-Body explizit weiter (vermeidet 400 Bad Request).
 */
export function giraProxyPlugin(): Plugin {
  return {
    name: 'gira-proxy',
    configureServer(server) {
      // Register middleware - must be done synchronously in configureServer
      const proxyHandler = (req: IncomingMessage, res: ServerResponse, next?: () => void) => {
        // Vite/Connect strips the middleware path prefix, so req.url is e.g. /192.168.10.61/api/v2/clients
        const fullUrl = req.url || '';
        const urlMatch = fullUrl.match(/^\/([\d.]+)(\/api\/.*)$/);

        if (!urlMatch || !urlMatch[1]) {
          console.error('[Gira Proxy] Invalid path:', fullUrl);
          res.writeHead(400, { 'Content-Type': 'text/plain' });
          res.end('Invalid proxy path. Expected: /gira-proxy/{ip}/api/...');
          return;
        }

        const targetIp = urlMatch[1];
        const apiPath = urlMatch[2];

        const collectBody = (): Promise<Buffer> => {
          return new Promise((resolve, reject) => {
            // Check if body was already read (e.g. by body-parser middleware)
            if ((req as any).body) {
              // Body was already parsed, stringify it
              const bodyStr = typeof (req as any).body === 'string' 
                ? (req as any).body 
                : JSON.stringify((req as any).body);
              resolve(Buffer.from(bodyStr, 'utf8'));
              return;
            }

            // Read body from stream
            const chunks: Buffer[] = [];
            let hasData = false;
            
            req.on('data', (chunk: Buffer) => {
              hasData = true;
              chunks.push(chunk);
            });
            
            req.on('end', () => {
              const body = hasData ? Buffer.concat(chunks) : Buffer.alloc(0);
              resolve(body);
            });
            
            req.on('error', reject);
            
            // If request is already ended (no body), resolve immediately
            if (req.readableEnded) {
              resolve(Buffer.alloc(0));
            }
          });
        };

        const forwardRequest = (body: Buffer) => {
          const headers: Record<string, string> = {
            host: targetIp,
          };
          
          // Copy all relevant headers from original request
          if (req.headers['content-type']) {
            headers['content-type'] = req.headers['content-type'] as string;
          }
          if (req.headers['authorization']) {
            headers['authorization'] = req.headers['authorization'] as string;
          }
          if (req.headers['accept']) {
            headers['accept'] = req.headers['accept'] as string;
          }
          if (req.headers['user-agent']) {
            headers['user-agent'] = req.headers['user-agent'] as string;
          }
          
          // Set Content-Length based on actual body size
          if (body.length > 0) {
            headers['content-length'] = String(body.length);
          }

          const options: https.RequestOptions = {
            hostname: targetIp,
            port: 443,
            path: apiPath,
            method: req.method,
            headers,
            rejectUnauthorized: false,
          };

          const proxyReq = https.request(options, (proxyRes) => {
            // Copy response headers
            const responseHeaders: Record<string, string | string[]> = {};
            Object.keys(proxyRes.headers).forEach((key) => {
              const value = proxyRes.headers[key];
              if (value !== undefined) {
                responseHeaders[key] = value;
              }
            });
            
            res.writeHead(proxyRes.statusCode || 500, responseHeaders);
            proxyRes.pipe(res);
          });

          proxyReq.on('error', (err) => {
            console.error('[Gira Proxy Error]', targetIp, err.message);
            if (!res.headersSent) {
              res.writeHead(500, { 'Content-Type': 'text/plain' });
              res.end('Proxy error: ' + err.message);
            }
          });

          // Write body if present
          if (body.length > 0) {
            proxyReq.write(body);
          }
          proxyReq.end();
        };

        // Handle the request
        collectBody()
          .then((body) => {
            forwardRequest(body);
          })
          .catch((err) => {
            console.error('[Gira Proxy] Body read error:', err);
            if (!res.headersSent) {
              res.writeHead(500, { 'Content-Type': 'text/plain' });
              res.end('Proxy error: ' + (err instanceof Error ? err.message : 'Unknown error'));
            }
          });
      };
      
      // Register the middleware
      server.middlewares.use('/gira-proxy', proxyHandler);
    },
  };
}
