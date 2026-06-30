// Pixel Tag Generator — core renderer v3 (high quality mode)
// Smooth/anti-aliased rendering: native canvas text, soft blurred shadows with
// transparency, smooth rounded-rect boxes and outlines. Bitmap5x5 font and
// preset icons remain true pixel art (hand-drawn at low res) but are now
// scaled with smoothing rather than forced into a boolean mask everywhere else.

const canvas = document.getElementById('previewCanvas');
const ctx = canvas.getContext('2d');

const LETTER_SPACING_BITMAP = 1; // px between glyphs, bitmap mode only, at native 5px scale

let uploadedIconImage = null; // HTMLImageElement, set when user uploads a file
let selectedSymbol = '★'; // current symbol chosen via the symbol picker grid

function getControls() {
  return {
    text: document.getElementById('textInput').value || '',
    fontFamily: document.getElementById('fontFamily').value,
    glyphSize: parseInt(document.getElementById('glyphSize').value, 10) || 12,

    iconSource: document.getElementById('iconSource').value,
    iconPreset: document.getElementById('iconPreset').value,
    iconEmoji: document.getElementById('iconInput').value || '',
    iconSpacing: parseInt(document.getElementById('iconSpacing').value, 10) || 0,

    textColor1: document.getElementById('textColor1').value,
    useGradient: document.getElementById('gradientToggle').checked,
    textColor2: document.getElementById('textColor2').value,
    gradientDirection: document.getElementById('gradientDirection').value,

    shadowEnabled: document.getElementById('shadowToggle').checked,
    shadowPosition: document.getElementById('shadowPosition').value,
    shadowColor: document.getElementById('shadowColor').value,
    shadowOpacity: parseInt(document.getElementById('shadowOpacity').value, 10),
    shadowBlur: parseInt(document.getElementById('shadowBlur').value, 10) || 0,

    outlineEnabled: document.getElementById('outlineToggle').checked,
    outlineColor: document.getElementById('outlineColor').value,
    outlineThickness: parseFloat(document.getElementById('outlineThickness').value) || 1,
    outlineShadowEnabled: document.getElementById('outlineShadowToggle').checked,
    outlineShadowPosition: document.getElementById('outlineShadowPosition').value,
    outlineShadowColor: document.getElementById('outlineShadowColor').value,
    outlineShadowBlur: parseInt(document.getElementById('outlineShadowBlur').value, 10) || 0,
    outlineShadowOpacity: parseInt(document.getElementById('outlineShadowOpacity').value, 10),
    iconOutlineEnabled: document.getElementById('iconOutlineToggle').checked,

    bgEnabled: document.getElementById('bgToggle').checked,
    bgTransparent: document.getElementById('bgTransparent').checked,
    bgColor: document.getElementById('bgColor').value,
    bgPadding: parseInt(document.getElementById('bgPadding').value, 10) || 0,
    bgPaddingH: parseInt(document.getElementById('bgPaddingH').value, 10) || 0,
    rounded: document.getElementById('roundedToggle').checked,
    cornerRadius: parseInt(document.getElementById('cornerRadius').value, 10) || 0,

    separateBoxes: document.getElementById('separateBoxesToggle').checked,
    boxGap: parseInt(document.getElementById('boxGap').value, 10) || 1,
    iconBgTransparent: document.getElementById('iconBgTransparent').checked,
    iconBgColor: document.getElementById('iconBgColor').value,

    zoom: parseInt(document.getElementById('zoomRange').value, 10) || 8,
    maxSize: parseInt(document.getElementById('maxSize').value, 10) || 256,
  };
}

// ============ COLOR HELPERS ============

function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  return {
    r: parseInt(clean.substring(0, 2), 16),
    g: parseInt(clean.substring(2, 4), 16),
    b: parseInt(clean.substring(4, 6), 16),
  };
}

function rgba(hex, alphaPercent) {
  const { r, g, b } = hexToRgb(hex);
  const a = Math.max(0, Math.min(100, alphaPercent)) / 100;
  return `rgba(${r},${g},${b},${a})`;
}

function getShadowOffset(position, distance) {
  switch (position) {
    case 'right': return { dx: distance, dy: 0 };
    case 'below': return { dx: 0, dy: distance };
    case 'below-right': return { dx: distance, dy: distance };
    default: return { dx: 0, dy: 0 };
  }
}

function makeGradient(ctx2d, color1, color2, direction, x, y, w, h) {
  const grad = direction === 'vertical'
    ? ctx2d.createLinearGradient(x, y, x, y + h)
    : ctx2d.createLinearGradient(x, y, x + w, y);
  grad.addColorStop(0, color1);
  grad.addColorStop(1, color2);
  return grad;
}

// ============ ROUNDED RECT (native, smooth) ============

function pathRoundedRect(ctx2d, x, y, w, h, r) {
  const radius = Math.max(0, Math.min(r, Math.min(w, h) / 2));
  ctx2d.beginPath();
  if (ctx2d.roundRect) {
    ctx2d.roundRect(x, y, w, h, radius);
  } else {
    // fallback manual path for older browsers without roundRect support
    ctx2d.moveTo(x + radius, y);
    ctx2d.arcTo(x + w, y, x + w, y + h, radius);
    ctx2d.arcTo(x + w, y + h, x, y + h, radius);
    ctx2d.arcTo(x, y + h, x, y, radius);
    ctx2d.arcTo(x, y, x + w, y, radius);
    ctx2d.closePath();
  }
}

// ============ TEXT / ICON MEASUREMENT ============

// Measures rendered width/height of the tag's text content, all in
// "zoomed" logical units (i.e. already multiplied by zoom) so every
// downstream layout calculation works in one consistent unit space.
function measureBitmapText(text, zoom) {
  const chars = text.length ? text.split('') : [' '];
  const totalWidthPx = chars.length * 5 + (chars.length - 1) * LETTER_SPACING_BITMAP;
  return { width: totalWidthPx * zoom, height: 5 * zoom, isBitmap: true, chars, pxSize: zoom };
}

function measureRealFont(text, fontFamily, glyphSize, zoom) {
  const fontSize = glyphSize * zoom / 4; // /4 keeps "glyph size" presets visually similar in scale to bitmap mode
  ctx.font = `${fontSize}px "${fontFamily}"`;
  const t = text || ' ';
  const m = ctx.measureText(t);
  const ascent = m.actualBoundingBoxAscent !== undefined && m.actualBoundingBoxAscent > 0 ? m.actualBoundingBoxAscent : fontSize * 0.8;
  const descent = m.actualBoundingBoxDescent !== undefined ? m.actualBoundingBoxDescent : fontSize * 0.2;
  return { width: m.width, height: ascent + descent, ascent, descent, isBitmap: false, fontSize };
}

function measureIcon(c, targetHeightPx) {
  if (c.iconSource === 'none') return null;
  if (c.iconSource === 'preset') {
    const preset = buildPresetIconGrid(c.iconPreset);
    if (!preset) return null;
    const scale = targetHeightPx / preset.height;
    return { kind: 'bitmap', data: preset, width: preset.width * scale, height: targetHeightPx, scale };
  }
  if (c.iconSource === 'upload') {
    if (!uploadedIconImage) return null;
    const scale = targetHeightPx / uploadedIconImage.height;
    return { kind: 'image', img: uploadedIconImage, width: uploadedIconImage.width * scale, height: targetHeightPx };
  }
  // emoji or symbolPicker — both are drawn as native text glyphs (smooth)
  const symbol = c.iconSource === 'symbolPicker' ? selectedSymbol : c.iconEmoji.trim().slice(0, 2);
  if (!symbol) return null;
  return { kind: 'text', symbol, height: targetHeightPx };
}

// ============ MAIN RENDER ============

function render() {
  const c = getControls();
  const zoom = c.zoom;

  // --- measure text (all results already scaled by zoom) ---
  const textMetrics = c.fontFamily === 'bitmap5x5'
    ? measureBitmapText(c.text, zoom)
    : measureRealFont(c.text, c.fontFamily, c.glyphSize, zoom);

  // --- measure icon (sized relative to text height) ---
  const iconInfo = c.iconSource !== 'none' ? measureIcon(c, textMetrics.height) : null;

  const padV = c.bgEnabled ? c.bgPadding : 0;
  const padH = c.bgEnabled ? (c.bgPadding + c.bgPaddingH) : 0;
  const borderExtra = c.outlineEnabled ? c.outlineThickness : 0;
  const shadowDistance = Math.max(1, Math.round(zoom / 6));
  const shadowOff = c.shadowEnabled ? getShadowOffset(c.shadowPosition, shadowDistance) : { dx: 0, dy: 0 };
  const shadowMargin = c.shadowEnabled ? c.shadowBlur + shadowDistance + 2 : 0;
  const outlineShadowMargin = (c.outlineEnabled && c.outlineShadowEnabled) ? c.outlineShadowBlur + shadowDistance + 2 : 0;

  const useSeparateBoxes = c.separateBoxes && iconInfo;

  let artW, artH, layout;

  if (useSeparateBoxes) {
    const iconBoxW = iconInfo.width + padH * 2 + borderExtra * 2;
    const iconBoxH = iconInfo.height + padV * 2 + borderExtra * 2;
    const textBoxW = textMetrics.width + padH * 2 + borderExtra * 2;
    const textBoxH = textMetrics.height + padV * 2 + borderExtra * 2;

    const boxHeight = Math.max(iconBoxH, textBoxH);
    const extraMargin = Math.max(shadowMargin, outlineShadowMargin);
    artW = iconBoxW + c.boxGap + textBoxW + extraMargin * 2;
    artH = boxHeight + extraMargin * 2;

    layout = {
      margin: extraMargin,
      iconBox: { x: extraMargin, y: extraMargin, w: iconBoxW, h: boxHeight },
      textBox: { x: extraMargin + iconBoxW + c.boxGap, y: extraMargin, w: textBoxW, h: boxHeight },
    };
  } else {
    let contentWidth = textMetrics.width;
    let iconGap = 0;
    if (iconInfo) {
      iconGap = c.iconSpacing;
      contentWidth = iconInfo.width + iconGap + textMetrics.width;
    }
    const contentHeight = Math.max(textMetrics.height, iconInfo ? iconInfo.height : 0);

    const extraMargin = Math.max(shadowMargin, outlineShadowMargin);
    artW = contentWidth + padH * 2 + borderExtra * 2 + extraMargin * 2;
    artH = contentHeight + padV * 2 + borderExtra * 2 + extraMargin * 2;

    layout = {
      margin: extraMargin,
      singleBox: { x: extraMargin, y: extraMargin, w: artW - extraMargin * 2, h: artH - extraMargin * 2 },
      iconGap,
    };
  }

  // cap final pixel dimensions to maxSize
  let scaleDown = 1;
  const maxDim = Math.max(artW, artH);
  if (maxDim > c.maxSize) {
    scaleDown = c.maxSize / maxDim;
  }

  canvas.width = Math.round(artW * scaleDown);
  canvas.height = Math.round(artH * scaleDown);

  const sizeReadout = document.getElementById('sizeReadout');
  if (sizeReadout) {
    sizeReadout.textContent = `Output: ${canvas.width} × ${canvas.height}px`;
  }

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.save();
  ctx.scale(scaleDown, scaleDown);

  const radius = c.rounded ? c.cornerRadius : 0;

  function drawBoxBg(box, color, transparent) {
    if (transparent) return;
    ctx.save();
    pathRoundedRect(ctx, box.x, box.y, box.w, box.h, radius);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.restore();
  }

  function drawBoxOutline(box) {
    if (!c.outlineEnabled) return;
    ctx.save();
    if (c.outlineShadowEnabled) {
      const outlineShadowDist = Math.max(1, Math.round(zoom / 6));
      const outlineShadowOff = getShadowOffset(c.outlineShadowPosition, outlineShadowDist);
      ctx.shadowColor = rgba(c.outlineShadowColor, c.outlineShadowOpacity);
      ctx.shadowBlur = c.outlineShadowBlur;
      ctx.shadowOffsetX = outlineShadowOff.dx;
      ctx.shadowOffsetY = outlineShadowOff.dy;
    }
    pathRoundedRect(ctx, box.x + borderExtra / 2, box.y + borderExtra / 2, box.w - borderExtra, box.h - borderExtra, Math.max(0, radius - borderExtra / 2));
    ctx.lineWidth = borderExtra;
    ctx.strokeStyle = c.outlineColor;
    ctx.stroke();
    ctx.restore();
  }

  if (useSeparateBoxes) {
    if (c.bgEnabled) {
      drawBoxBg(layout.iconBox, c.iconBgColor, c.iconBgTransparent);
      drawBoxBg(layout.textBox, c.bgColor, c.bgTransparent);
    }
    drawBoxOutline(layout.iconBox);
    drawBoxOutline(layout.textBox);

    // icon centered in its box
    const iconX = layout.iconBox.x + layout.iconBox.w / 2;
    const iconY = layout.iconBox.y + layout.iconBox.h / 2;
    drawIcon(iconInfo, iconX, iconY, c, true);

    // text centered in its box
    const textX = layout.textBox.x + layout.textBox.w / 2;
    const textY = layout.textBox.y + layout.textBox.h / 2;
    drawText(c, textMetrics, textX, textY, shadowOff);

  } else {
    if (c.bgEnabled) {
      drawBoxBg(layout.singleBox, c.bgColor, c.bgTransparent);
    }
    drawBoxOutline(layout.singleBox);

    const contentH = Math.max(textMetrics.height, iconInfo ? iconInfo.height : 0);
    const contentTotalW = (iconInfo ? iconInfo.width + layout.iconGap : 0) + textMetrics.width;
    const startX = layout.singleBox.x + (layout.singleBox.w - contentTotalW) / 2;
    const centerY = layout.singleBox.y + layout.singleBox.h / 2;

    let cursorX = startX;
    if (iconInfo) {
      drawIcon(iconInfo, cursorX + iconInfo.width / 2, centerY, c, false);
      cursorX += iconInfo.width + layout.iconGap;
    }
    drawText(c, textMetrics, cursorX + textMetrics.width / 2, centerY, shadowOff);
  }

  ctx.restore();
}

// ---- drawing ----

// Draws text centered at (cx, cy) in logical (pre-zoom-scale canvas) coords.
// `zoom` is folded into the bitmap pixel size; real fonts are drawn directly
// at their natural size scaled by zoom via ctx transform already applied by
// the caller's ctx.scale, EXCEPT bitmap mode draws its own discrete pixels
// which must be scaled by `zoom` manually since it's not vector text.
function drawText(c, metrics, cx, cy, shadowOff) {
  const zoom = c.zoom;

  if (metrics.isBitmap) {
    // bitmap mode: draw discrete filled rects per "on" pixel of the 5x5 font.
    // metrics.width/height are already final zoomed pixel dimensions.
    const px = metrics.pxSize; // size of one bitmap pixel in canvas units (== zoom)
    const totalW = metrics.width;
    const totalH = metrics.height;
    const originX = cx - totalW / 2;
    const originY = cy - totalH / 2;

    const colorFn = c.useGradient
      ? (() => makeGradient(ctx, c.textColor1, c.textColor2, c.gradientDirection, originX, originY, totalW, totalH))()
      : c.textColor1;

    function plotChars(offsetX, offsetY, fillStyle) {
      let xCursor = offsetX;
      metrics.chars.forEach(ch => {
        const glyph = getGlyph5x5(ch);
        for (let row = 0; row < 5; row++) {
          for (let col = 0; col < 5; col++) {
            if (glyph[row][col] === '1') {
              ctx.fillStyle = fillStyle;
              ctx.fillRect(xCursor + col * px, offsetY + row * px, px, px);
            }
          }
        }
        xCursor += (5 + LETTER_SPACING_BITMAP) * px;
      });
    }

    if (c.shadowEnabled) {
      plotChars(originX + shadowOff.dx * px, originY + shadowOff.dy * px, rgba(c.shadowColor, c.shadowOpacity));
    }
    plotChars(originX, originY, colorFn);
    return;
  }

  // real font mode: smooth native text rendering
  ctx.save();
  ctx.font = `${metrics.fontSize}px "${c.fontFamily}"`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (c.shadowEnabled) {
    ctx.save();
    ctx.shadowColor = rgba(c.shadowColor, c.shadowOpacity);
    ctx.shadowBlur = c.shadowBlur;
    ctx.shadowOffsetX = shadowOff.dx;
    ctx.shadowOffsetY = shadowOff.dy;
    // draw shadow-only pass with transparent-ish fill (shadow shows regardless of fill alpha,
    // but we draw the real fill afterward without shadow so it stays crisp)
    ctx.fillStyle = c.textColor1;
    ctx.fillText(c.text || ' ', cx, cy);
    ctx.restore();
  }

  ctx.fillStyle = c.useGradient
    ? makeGradient(ctx, c.textColor1, c.textColor2, c.gradientDirection, cx - metrics.width / 2, cy - metrics.height / 2, metrics.width, metrics.height)
    : c.textColor1;
  ctx.fillText(c.text || ' ', cx, cy);
  ctx.restore();
}

function drawIcon(iconInfo, cx, cy, c, isSeparateBox) {
  if (!iconInfo) return;

  if (iconInfo.kind === 'bitmap') {
    const px = iconInfo.scale;
    const totalW = iconInfo.data.width * px;
    const totalH = iconInfo.data.height * px;
    const originX = cx - totalW / 2;
    const originY = cy - totalH / 2;

    const drawGrid = (offsetX, offsetY, fillStyle) => {
      for (let y = 0; y < iconInfo.data.height; y++) {
        for (let x = 0; x < iconInfo.data.width; x++) {
          if (iconInfo.data.grid[y][x]) {
            ctx.fillStyle = fillStyle;
            ctx.fillRect(offsetX + x * px, offsetY + y * px, px, px);
          }
        }
      }
    };

    const useShapeOutline = c.outlineEnabled && c.iconOutlineEnabled && isSeparateBox && c.iconBgTransparent;
    if (useShapeOutline) {
      const off = 1;
      [[-off,0],[off,0],[0,-off],[0,off]].forEach(([dx, dy]) => {
        drawGrid(originX + dx, originY + dy, c.outlineColor);
      });
    }
    drawGrid(originX, originY, c.textColor1);
    return;
  }

  if (iconInfo.kind === 'image') {
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    if (c.shadowEnabled) {
      ctx.shadowColor = rgba(c.shadowColor, c.shadowOpacity);
      ctx.shadowBlur = c.shadowBlur;
    }
    ctx.drawImage(iconInfo.img, cx - iconInfo.width / 2, cy - iconInfo.height / 2, iconInfo.width, iconInfo.height);
    ctx.restore();
    return;
  }

  if (iconInfo.kind === 'text') {
    ctx.save();
    ctx.font = `${iconInfo.height}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (c.shadowEnabled) {
      ctx.shadowColor = rgba(c.shadowColor, c.shadowOpacity);
      ctx.shadowBlur = c.shadowBlur;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 0;
    }
    ctx.fillText(iconInfo.symbol, cx, cy + iconInfo.height * 0.03);
    ctx.restore();
  }
}

// ============ SYMBOL PICKER ============

function initSymbolPicker() {
  const categorySelect = document.getElementById('symbolCategory');
  Object.keys(SYMBOL_GROUPS).forEach(category => {
    const opt = document.createElement('option');
    opt.value = category;
    opt.textContent = category;
    categorySelect.appendChild(opt);
  });
  categorySelect.addEventListener('change', renderSymbolGrid);
  renderSymbolGrid();
}

function renderSymbolGrid() {
  const category = document.getElementById('symbolCategory').value;
  const symbols = SYMBOL_GROUPS[category] || [];
  const grid = document.getElementById('symbolGrid');
  grid.innerHTML = '';

  symbols.forEach(sym => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'symbol-btn';
    btn.textContent = sym;
    if (sym === selectedSymbol) btn.classList.add('selected');
    btn.addEventListener('click', () => {
      selectedSymbol = sym;
      document.getElementById('symbolSelectedPreview').textContent = sym;
      grid.querySelectorAll('.symbol-btn').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      render();
    });
    grid.appendChild(btn);
  });
}

// ============ UI WIRING ============

function updateVisibility() {
  const fontFamily = document.getElementById('fontFamily').value;
  const glyphSizeSelect = document.getElementById('glyphSize');
  glyphSizeSelect.disabled = (fontFamily === 'bitmap5x5');

  const iconSource = document.getElementById('iconSource').value;
  document.getElementById('iconPresetWrap').classList.toggle('hidden', iconSource !== 'preset');
  document.getElementById('symbolPickerWrap').classList.toggle('hidden', iconSource !== 'symbolPicker');
  document.getElementById('iconEmojiWrap').classList.toggle('hidden', iconSource !== 'emoji');
  document.getElementById('iconUploadWrap').classList.toggle('hidden', iconSource !== 'upload');
  document.getElementById('iconSpacingWrap').classList.toggle('hidden', iconSource === 'none');

  document.getElementById('gradientColor2Wrap').classList.toggle('hidden', !document.getElementById('gradientToggle').checked);

  const shadowOn = document.getElementById('shadowToggle').checked;
  document.getElementById('shadowOptions').classList.toggle('hidden', !shadowOn);

  const outlineOn = document.getElementById('outlineToggle').checked;
  document.getElementById('outlineOptions').classList.toggle('hidden', !outlineOn);
  const outlineShadowOn = document.getElementById('outlineShadowToggle').checked;
  document.getElementById('outlineShadowOptions').classList.toggle('hidden', !outlineOn || !outlineShadowOn);

  document.getElementById('bgOptions').classList.toggle('hidden', !document.getElementById('bgToggle').checked);
  document.getElementById('roundedOptions').classList.toggle('hidden', !document.getElementById('roundedToggle').checked);

  const bgTransparent = document.getElementById('bgTransparent').checked;
  document.getElementById('bgColorWrap').classList.toggle('hidden', bgTransparent);

  const separateBoxesToggle = document.getElementById('separateBoxesToggle');
  separateBoxesToggle.disabled = (iconSource === 'none');
  document.getElementById('separateBoxesOptions').classList.toggle('hidden', !separateBoxesToggle.checked || iconSource === 'none');

  const iconBgTransparent = document.getElementById('iconBgTransparent').checked;
  document.getElementById('iconBgColorWrap').classList.toggle('hidden', iconBgTransparent);

  const iconOutlineRow = document.getElementById('iconOutlineToggle').closest('.checkbox-row');
  const iconOutlineRelevant = separateBoxesToggle.checked && iconBgTransparent && iconSource !== 'none' && outlineOn;
  if (iconOutlineRow) iconOutlineRow.classList.toggle('hidden', !iconOutlineRelevant);
}

function handleControlChange() {
  updateVisibility();
  render();
}

const allInputs = document.querySelectorAll('input, select');
allInputs.forEach(el => {
  if (el.id === 'iconUpload' || el.id === 'symbolCategory') return;
  el.addEventListener('input', handleControlChange);
});

initSymbolPicker();

document.getElementById('iconUpload').addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const img = new Image();
  img.onload = () => {
    uploadedIconImage = img;
    render();
  };
  img.src = URL.createObjectURL(file);
});

document.getElementById('saveBtn').addEventListener('click', () => {
  const text = document.getElementById('textInput').value || 'tag';
  const filename = `${text.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-tag-${Date.now()}.png`;
  const link = document.createElement('a');
  link.download = filename;
  link.href = canvas.toDataURL('image/png');
  link.click();
});

document.getElementById('copyBtn').addEventListener('click', async () => {
  try {
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
  } catch (err) {
    alert('Copy failed — your browser may not support clipboard image copy. Try Save PNG instead.');
  }
});

if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(handleControlChange);
} else {
  handleControlChange();
}
