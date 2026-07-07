export class BufferLayout {
  constructor(elements) {
    this.elements = elements;
    this.stride = 0;

    this.calculateLayout();
  }

  calculateLayout = () => {
    let offset = 0;

    this.elements.forEach((element) => {
      element.offset = offset;
      element.normalized = element.normalized ?? false;

      const sizeInBytes = this.getElementSizeInBytes(element);

      offset += sizeInBytes;
      this.stride += sizeInBytes;
    });
  };

  getElementSizeInBytes = (element) => {
    return element.size * this.getTypeSizeInBytes(element.type);
  };

  getTypeSizeInBytes = (type) => {
    if (type === WebGL2RenderingContext.FLOAT) {
      return Float32Array.BYTES_PER_ELEMENT;
    }

    if (type === WebGL2RenderingContext.UNSIGNED_BYTE) {
      return Uint8Array.BYTES_PER_ELEMENT;
    }

    if (type === WebGL2RenderingContext.UNSIGNED_SHORT) {
      return Uint16Array.BYTES_PER_ELEMENT;
    }

    if (type === WebGL2RenderingContext.UNSIGNED_INT) {
      return Uint32Array.BYTES_PER_ELEMENT;
    }

    throw new Error("Unsupported buffer layout type.");
  };
}