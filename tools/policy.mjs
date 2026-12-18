// The security policy of the built site. The player page comes from the Engine and writes two small
// scripts in the page (an import map and the build flag); they are allowed by their hash, computed
// here from the page actually built, so the policy never needs 'unsafe-inline' for scripts.
import {createHash} from 'node:crypto';

export function inlineScriptHashes(html){
 return [...html.matchAll(/<script(?![^>]*\ssrc=)[^>]*>([^]*?)<\/script>/g)].map(([,body])=>`'sha256-${createHash('sha256').update(body).digest('base64')}'`);
}

// 'wasm-unsafe-eval' lets the physics engine (Rapier, WebAssembly) compile; it does not allow eval().
export function contentSecurityPolicy(html){
 const scripts=["'self'","'wasm-unsafe-eval'",...new Set(inlineScriptHashes(html))].join(' ');
 return `default-src 'self'; script-src ${scripts}; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob: data:; font-src 'self' data:; connect-src 'self' blob: data:; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self'`;
}

export function headersFile(html){
 return `# Écrit par tools/build.mjs — ne pas modifier à la main.\n/*\n  Content-Security-Policy: ${contentSecurityPolicy(html)}\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: no-referrer\n`;
}
