declare module 'virtual:texture-manifest' {
  export interface TextureFile {
    name: string;
    url: string;
  }

  export const textures: TextureFile[];
}