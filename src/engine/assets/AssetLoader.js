export class AssetLoader {
  static cache = new Map();
  
  static loadAssets = async (manifest, onProgress) => {
    const handleProgress = (() => {
      if (!onProgress) {
        return null;
      }

      let loaded = 0;
      let total = 0;

      if (manifest.images) {
        total += Object.keys(manifest.images).length;
      }

      if (manifest.shaders) {
        total += Object.keys(manifest.shaders).length * 2;
      }

      return () => {
        loaded += 1;

        onProgress({ loaded, total });
      };
    })();

    const images = manifest.images
      ? await AssetLoader.loadImages(manifest.images, handleProgress)
      : {};
  
    const shaders = {};
  
    if (manifest.shaders) {
      const entries = await Promise.all(
        Object.entries(manifest.shaders).map(async ([name, shader]) => {
          const sources = await AssetLoader.loadShaderSources(
            shader.vertex,
            shader.fragment,
            handleProgress,
          );
  
          return [name, sources];
        }),
      );
  
      Object.assign(shaders, Object.fromEntries(entries));
    }
  
    return {
      images,
      shaders,
    };
  };

  static loadImage = async (url) => {
    if (AssetLoader.cache.has(url)) {
      return AssetLoader.cache.get(url);
    }

    const image = new Image();

    const promise = new Promise((resolve, reject) => {
      image.onload = () => {
        resolve(image);
      };

      image.onerror = () => {
        reject(new Error(`Failed to load image asset: ${url}`));
      };
    });

    image.src = url;

    AssetLoader.cache.set(url, promise);

    return promise;
  };

  static loadImages = async (imageUrls, onProgress) => {
    const entries = await Promise.all(
      Object.entries(imageUrls).map(async ([name, url]) => {
        const image = await AssetLoader.loadImage(url);
  
        if (onProgress) {
          onProgress();
        }
  
        return [name, image];
      }),
    );
  
    return Object.fromEntries(entries);
  };

  static loadJson = async (url) => {
    if (AssetLoader.cache.has(url)) {
      return AssetLoader.cache.get(url);
    }
  
    const response = await fetch(url);
  
    if (!response.ok) {
      throw new Error(`Failed to load JSON asset: ${url}`);
    }
  
    try {
      const json = await response.json();
  
      AssetLoader.cache.set(url, json);
  
      return json;
    } catch (error) {
      throw new Error(`Failed to parse JSON asset: ${url}`);
    }
  };

  static loadShaderSources = async (vertexUrl, fragmentUrl, onProgress) => {
    const [
      vertexSource,
      fragmentSource,
    ] = await Promise.all([
      AssetLoader.loadText(vertexUrl, onProgress),
      AssetLoader.loadText(fragmentUrl, onProgress),
    ]);

    return {
      fragmentSource,
      vertexSource,
    };
  };

  static loadText = async (url, onProgress) => {
    if (AssetLoader.cache.has(url)) {
      return AssetLoader.cache.get(url);
    }

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`Failed to load text asset: ${url}`);
    }

    const text = await response.text();

    AssetLoader.cache.set(url, text);

    if (onProgress) {
      onProgress();
    }

    return text;
  };
}