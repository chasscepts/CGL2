export class Texture2D {
  constructor(gl, options = {}) {
    this.gl = gl;
    this.height = options.height ?? 1;
    this.texture = gl.createTexture();
    this.width = options.width ?? 1;
    this.destroyed = false;

    this.bind();
    this.uploadPixel(options.pixel ?? [255, 255, 255, 255]);
    this.setDefaultParameters();
  }

  static createWhite = (gl) => {
    return new Texture2D(gl, {
      pixel: [255, 255, 255, 255],
    });
  };

  static fromImage = (gl, image, options) => {
    const texture = new Texture2D(gl, {
      height: image.height,
      width: image.width,
    });

    texture.uploadImage(image);
    if (options) {
      texture.setParameters(options);
    }
    texture.generateMipmap();

    return texture;
  };

  bind = (unit = 0) => {
    if (this.destroyed || !this.texture) {
      throw new Error("Cannot bind a destroyed Texture2D.");
    }
  
    const gl = this.gl;
  
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, this.texture);
  };

  destroy = () => {
    if (this.destroyed || !this.texture) {
      return;
    }
  
    this.gl.deleteTexture(this.texture);
    
    this.destroyed = true;
    this.texture = null;
  };

  generateMipmap = () => {
    this.bind();
    this.gl.generateMipmap(this.gl.TEXTURE_2D);
  };

  setDefaultParameters = () => {
    const gl = this.gl;

    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
  };

  setParameters = (options = {}) => {
    const gl = this.gl;
    const magFilter = options.magFilter ?? gl.LINEAR;
    const minFilter = options.minFilter ?? gl.LINEAR_MIPMAP_LINEAR;
    const wrapS = options.wrapS ?? gl.REPEAT;
    const wrapT = options.wrapT ?? gl.REPEAT;
  
    this.bind();
  
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, magFilter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, minFilter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrapS);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrapT);
  };

  unbind = () => {
    this.gl.bindTexture(this.gl.TEXTURE_2D, null);
  };

  uploadImage = (image) => {
    const gl = this.gl;

    this.height = image.height;
    this.width = image.width;

    this.bind();

    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);

    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      image,
    );
  };

  uploadPixel = (pixel) => {
    const gl = this.gl;
    const data = new Uint8Array(pixel);

    this.bind();

    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      this.width,
      this.height,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      data,
    );
  };
}