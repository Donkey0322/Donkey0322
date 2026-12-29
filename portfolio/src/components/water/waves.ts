// A square-cell height field. Store surface gradients in RG for the water shader.
export class Waves {
  private current: Float32Array;
  private previous: Float32Array;
  private next: Float32Array;
  readonly pixels: Uint8Array;
  readonly width: number;
  readonly height: number;

  constructor(aspect: number) {
    this.width = Math.max(16, Math.round(256 * Math.min(1, aspect)));
    this.height = Math.max(16, Math.round(256 * Math.min(1, 1 / aspect)));
    const count = this.width * this.height;
    this.current = new Float32Array(count);
    this.previous = new Float32Array(count);
    this.next = new Float32Array(count);
    this.pixels = new Uint8Array(count * 4).fill(128);
  }

  drop(x: number, y: number, strength: number) {
    const cx = x * this.width;
    const cy = y * this.height;
    for (
      let j = Math.max(1, Math.floor(cy - 8));
      j < Math.min(this.height - 1, cy + 8);
      j++
    ) {
      for (
        let i = Math.max(1, Math.floor(cx - 8));
        i < Math.min(this.width - 1, cx + 8);
        i++
      ) {
        const distance2 = (i - cx) ** 2 + (j - cy) ** 2;
        this.current[j * this.width + i] +=
          strength * Math.exp(-distance2 * 0.106);
      }
    }
  }

  step() {
    const { current, previous, next, width: w, height: h } = this;
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const i = y * w + x;
        const laplacian =
          current[i - 1] +
          current[i + 1] +
          current[i - w] +
          current[i + w] -
          4 * current[i];
        // Absorb waves near the boundary instead of bouncing them back.
        const edge = Math.min(x, y, w - x - 1, h - y - 1, 14);
        next[i] =
          (2 * current[i] - previous[i] + 0.44 * laplacian) *
          (0.94 + 0.004 * edge);
      }
    }
    this.previous = current;
    this.current = next;
    this.next = previous;
  }

  normals() {
    const { current, pixels, width: w, height: h } = this;
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const i = y * w + x;
        pixels[i * 4] = Math.max(
          0,
          Math.min(255, 128 + (current[i + 1] - current[i - 1]) * 90)
        );
        pixels[i * 4 + 1] = Math.max(
          0,
          Math.min(255, 128 + (current[i + w] - current[i - w]) * 90)
        );
      }
    }
    return pixels;
  }
}
