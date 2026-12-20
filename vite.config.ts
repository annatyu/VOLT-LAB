
import { readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import type { Plugin } from 'vite';
import { defineConfig } from 'vite';

const virtualId = 'virtual:texture-manifest';
const resolvedVirtualId = `\0${virtualId}`;

function textureManifest(): Plugin {
  const textureDirectory = resolve(process.cwd(), 'public/textures');
  const readTextures = () => {
    try {
      return readdirSync(textureDirectory)
        .filter((name) => /\.(jpe?g|png|webp)$/i.test(name))
        .sort((a, b) => a.localeCompare(b))
        .map((name) => ({ name, url: `/textures/${encodeURIComponent(name)}` }));
    } catch {
      return [];
    }
  };

  return {
    name: 'texture-manifest',
    resolveId(id) {
      return id === virtualId ? resolvedVirtualId : null;
    },
    load(id) {
      if (id !== resolvedVirtualId) return null;
      return `export const textures = ${JSON.stringify(readTextures())};`;
    },
    handleHotUpdate({ file, server }) {
      if (file.replaceAll('\\', '/').includes('/public/textures/')) {
        server.ws.send({ type: 'full-reload' });
      }
    },
  };
}

export default defineConfig({ plugins: [textureManifest()] });