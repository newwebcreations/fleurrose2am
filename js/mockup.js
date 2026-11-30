class RoomSimulator {
  constructor(containerId, options = {}) {
    this.container = document.getElementById(containerId);
    if (!this.container) return;
    this.artworkImg = this.container.querySelector('.mockup-artwork-img');
    this.frameEl = this.container.querySelector('.mockup-frame');
    this.isFramed = options.framed !== undefined ? options.framed : true;
    this.currentWidthCm = options.widthCm || 45;
    this.currentRatio = options.ratio || (16 / 9);
    this.currentTitle = options.title || '';
    this.render();
  }

  setArtwork(src, title, widthCm = 45, ratio = 16 / 9) {
    if (this.artworkImg) {
      this.artworkImg.src = src;
      this.artworkImg.alt = title;
    }
    this.currentTitle = title;
    this.currentWidthCm = widthCm;
    this.currentRatio = ratio;
    this.render();
  }

  setWallColor(hex) {
    if (this.container) {
      this.container.style.background = hex;
    }
  }

  toggleFramed() {
    this.isFramed = !this.isFramed;
    this.render();
  }

  render() {
    if (!this.frameEl) return;
    const isPortrait = this.currentRatio < 1;
    const effectiveWidthCm = isPortrait ? (this.currentWidthCm * this.currentRatio) : this.currentWidthCm;
    const wallWidthCm = 238;
    const widthPercent = Math.min(54, Math.max(13, (effectiveWidthCm / wallWidthCm) * 100));
    this.frameEl.style.width = `${widthPercent.toFixed(2)}%`;
    this.frameEl.style.aspectRatio = `${this.currentRatio}`;

    if (this.isFramed) {
      this.frameEl.classList.add('framed');
      const wallPx = this.container.clientWidth || 800;
      const artPx = (widthPercent / 100) * wallPx;
      const borderPx = Math.max(1.5, Math.min(5, artPx * 0.022));
      const matPx = Math.max(3, Math.min(10, artPx * 0.048));
      this.frameEl.style.borderWidth = `${borderPx.toFixed(1)}px`;
      this.frameEl.style.padding = `${matPx.toFixed(1)}px`;
    } else {
      this.frameEl.classList.remove('framed');
      this.frameEl.style.borderWidth = '0px';
      this.frameEl.style.padding = '0px';
    }
  }
}

window.RoomSimulator = RoomSimulator;
