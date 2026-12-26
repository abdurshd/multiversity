import { develop } from './develop';

self.onmessage = async ({ data: name }: MessageEvent<string>) => {
    const data = await develop(name);
    self.postMessage({ name, data }, { transfer: data ? [data.buffer] : [] });
};
