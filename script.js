(() => {
  'use strict';

  const AMAZON_URL = 'https://www.amazon.com/dp/B0HRYDTSRN?plpRedirect=mhFallback';

  const CHARACTERS = [
    {
      id: 'Bear',
      name: 'Cuddly Bear',
      file: 'Bear.jpg',
      tip: 'Try warm honey brown, buttercream muzzle, and soft strawberry-pink ears!'
    },
    {
      id: 'Bunny',
      name: 'Little Bunny',
      file: 'Bunny.jpg',
      tip: 'Soft cream fur with pastel lavender or peach inner ears looks extra adorable!'
    },
    {
      id: 'Elephant',
      name: 'Baby Elephant',
      file: 'Elephant.jpg',
      tip: 'Mix sky blue and soft silver-grey with rosy pink cheeks!'
    },
    {
      id: 'Fox',
      name: 'Playful Fox',
      file: 'Fox.jpg',
      tip: 'Bright tangerine orange with a snowy white tail tip makes this fox pop!'
    },
    {
      id: 'Giraffe',
      name: 'Tiny Giraffe',
      file: 'Giraffe.jpg',
      tip: 'Sunny butter yellow with rainbow or cocoa spots — any colour is a good colour!'
    },
    {
      id: 'Kitten',
      name: 'Smiling Kitten',
      file: 'Kitten.jpg',
      tip: 'Create a ginger tabby, mint fantasy kitty, or classic tuxedo kitten!'
    },
    {
      id: 'Owl',
      name: 'Cute Owl',
      file: 'Owl.jpg',
      tip: 'Pattern each scalloped belly feather in alternating berry and sunshine hues!'
    },
    {
      id: 'Penguins',
      name: 'Happy Penguin',
      file: 'Penguins.jpg',
      tip: 'Cool glacier blue, midnight navy, and bright tangerine beak & flippers!'
    },
    {
      id: 'Puppy',
      name: 'Happy Puppy',
      file: 'Puppy.jpg',
      tip: 'Golden caramel ears with a coral tongue and rosy blush cheeks!'
    }
  ];

  const PALETTE = [
    { name: 'Strawberry Pink', hex: '#FF6B9E' },
    { name: 'Blush Rose', hex: '#FFB3C6' },
    { name: 'Lavender Pop', hex: '#9B6DFF' },
    { name: 'Lilac Mist', hex: '#C79BFF' },
    { name: 'Buttercup', hex: '#FFD84D' },
    { name: 'Lemon Cream', hex: '#FFF099' },
    { name: 'Sky Blue', hex: '#6FD2FF' },
    { name: 'Aqua Cloud', hex: '#A5E8FF' },
    { name: 'Mint Meadow', hex: '#7BE08A' },
    { name: 'Peach Sorbet', hex: '#FF9F68' },
    { name: 'Honey Caramel', hex: '#D99B66' },
    { name: 'Cocoa Bear', hex: '#9E7B6B' },
    { name: 'Midnight Ink', hex: '#3D344F' },
    { name: 'Snow White', hex: '#FFFFFF' }
  ];

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const isMotionAllowed = () =>
    !reducedMotionQuery.matches && document.documentElement.dataset.motion !== 'paused';

  /* --------------------------------------------------------------------------
     1. Accessible Pause / Play Motion Control & Design Theme Switcher
     -------------------------------------------------------------------------- */
  const motionToggleBtn = document.getElementById('motion-toggle');
  if (motionToggleBtn) {
    motionToggleBtn.addEventListener('click', () => {
      const paused = document.documentElement.dataset.motion === 'paused';
      if (paused) {
        delete document.documentElement.dataset.motion;
        motionToggleBtn.textContent = 'Pause Motion';
      } else {
        document.documentElement.dataset.motion = 'paused';
        motionToggleBtn.textContent = 'Play Motion';
      }
    });
  }

  const themeChips = Array.from(document.querySelectorAll('.theme-chip'));
  themeChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const theme = chip.dataset.theme || 'pastel';
      if (theme === 'pastel') {
        delete document.documentElement.dataset.theme;
      } else {
        document.documentElement.dataset.theme = theme;
      }
      themeChips.forEach((c) => c.classList.toggle('is-active', c === chip));
    });
  });

  /* --------------------------------------------------------------------------
     2. 3D Book Cover Pointer Tilt (CSS Custom Properties)
     -------------------------------------------------------------------------- */
  const tiltCard = document.getElementById('book-tilt-card');
  if (tiltCard) {
    tiltCard.addEventListener('pointermove', (e) => {
      if (!isMotionAllowed()) return;
      const rect = tiltCard.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      const rx = (0.5 - py) * 14;
      const ry = (px - 0.5) * 16;
      tiltCard.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
      tiltCard.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
      tiltCard.style.setProperty('--glare-x', `${(px * 100).toFixed(1)}%`);
      tiltCard.style.setProperty('--glare-y', `${(py * 100).toFixed(1)}%`);
    });

    tiltCard.addEventListener('pointerleave', () => {
      tiltCard.style.setProperty('--rx', '2deg');
      tiltCard.style.setProperty('--ry', '-6deg');
      tiltCard.style.setProperty('--glare-x', '30%');
      tiltCard.style.setProperty('--glare-y', '25%');
    });
  }

  /* --------------------------------------------------------------------------
     3. Interactive "Peek Inside the Book" Flipbook
     -------------------------------------------------------------------------- */
  const openBook = document.getElementById('open-book');
  const spreadLeft = document.getElementById('spread-left');
  const spreadRight = document.getElementById('spread-right');
  const flipPrev = document.getElementById('flip-prev');
  const flipNext = document.getElementById('flip-next');
  const flipDots = Array.from(document.querySelectorAll('.flip-dot'));
  const readerNameInput = document.getElementById('reader-name-input');

  let currentSpread = 0;
  let readerName = 'Your Name Here';

  const makeEl = (tag, className, text) => {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  };

  function renderSpread(index, animate = true) {
    if (!spreadLeft || !spreadRight) return;
    currentSpread = (index + 5) % 5;

    spreadLeft.replaceChildren();
    spreadRight.replaceChildren();

    flipDots.forEach((dot, i) => {
      const active = i === currentSpread;
      dot.classList.toggle('is-active', active);
      dot.setAttribute('aria-selected', String(active));
    });

    if (currentSpread === 0) {
      spreadLeft.append(
        makeEl('span', 'kawaii-badge badge-pink', 'Page 1 · Title Page'),
        makeEl('h3', '', 'KAWAII WORLD'),
        makeEl('p', '', 'Cute Little Things to Colour — An Adorable Cartoon Drawing & Colouring Adventure for Kids.'),
        makeEl('p', '', 'by Rahul · DoodleNest — "Imagination Starts Here."')
      );
      const logoImg = document.createElement('img');
      logoImg.src = 'DoodleNest_logo_main.png';
      logoImg.alt = 'DoodleNest Panda Mascot';
      logoImg.className = 'spread-art-img';
      logoImg.width = 190;
      logoImg.height = 190;
      spreadRight.append(
        makeEl('span', 'kawaii-badge badge-lavender', 'Page 3 · Copyright & Imprint'),
        logoImg,
        makeEl('p', '', 'First Edition: 2026 · Copyright © 2026 Rahul'),
        makeEl('p', '', 'ISBN: 9798142498854 · Printed by Amazon KDP')
      );
    } else if (currentSpread === 1) {
      spreadLeft.append(
        makeEl('span', 'kawaii-badge badge-butter', 'Page 5 · Personalize'),
        makeEl('h3', '', 'This Book Belongs To'),
        makeEl('div', 'hand-nameplate', readerName),
        makeEl('p', '', 'Type any name in the box below to preview your custom nameplate!')
      );
      const bearImg = document.createElement('img');
      bearImg.src = 'Bear.jpg';
      bearImg.alt = 'Cuddly Bear illustration';
      bearImg.className = 'spread-art-img';
      bearImg.width = 190;
      bearImg.height = 190;
      spreadRight.append(
        makeEl('span', 'kawaii-badge badge-pink', 'Blank Reverse Protection'),
        bearImg,
        makeEl('p', '', 'Every art page is followed by a clean blank reverse page so crayons and markers stay neat.')
      );
    } else if (currentSpread === 2) {
      spreadLeft.append(
        makeEl('span', 'kawaii-badge badge-lavender', 'Page 7 · Creative Guide'),
        makeEl('h3', '', 'How to Use This Book')
      );
      const ul = makeEl('ul', 'how-list');
      const steps = [
        'Colour the pictures with your favourite crayons, pencils or markers.',
        'Look out for fun activities: find, count, match and draw!',
        'Colour on a soft pad of paper if you use markers.',
        'Every picture is on its own page. Take your time.',
        'There are no rules. Any colour is a good colour!'
      ];
      steps.forEach((stepText, idx) => {
        const li = document.createElement('li');
        li.append(makeEl('span', 'how-num', String(idx + 1)), document.createTextNode(stepText));
        ul.append(li);
      });
      spreadLeft.append(ul);

      const bunnyImg = document.createElement('img');
      bunnyImg.src = 'Bunny.jpg';
      bunnyImg.alt = 'Little Bunny illustration';
      bunnyImg.className = 'spread-art-img';
      bunnyImg.width = 190;
      bunnyImg.height = 190;
      spreadRight.append(
        makeEl('span', 'kawaii-badge badge-butter', 'Kid-Friendly Bold Lines'),
        bunnyImg,
        makeEl('h3', '', 'Little Bunny'),
        makeEl('p', '', 'Large 8.5 × 11 in pages with thick outlines built for stress-free colouring.')
      );
    } else if (currentSpread === 3) {
      const kittenImg = document.createElement('img');
      kittenImg.src = 'Kitten.jpg';
      kittenImg.alt = 'Smiling Kitten illustration';
      kittenImg.className = 'spread-art-img';
      kittenImg.width = 190;
      kittenImg.height = 190;
      spreadLeft.append(
        makeEl('span', 'kawaii-badge badge-pink', 'Interior Character'),
        kittenImg,
        makeEl('h3', '', 'Smiling Kitten'),
        makeEl('p', '', 'Original kawaii character art designed by Rahul.')
      );

      const giraffeImg = document.createElement('img');
      giraffeImg.src = 'Giraffe.jpg';
      giraffeImg.alt = 'Tiny Giraffe illustration';
      giraffeImg.className = 'spread-art-img';
      giraffeImg.width = 190;
      giraffeImg.height = 190;
      spreadRight.append(
        makeEl('span', 'kawaii-badge badge-lavender', 'Interior Character'),
        giraffeImg,
        makeEl('h3', '', 'Tiny Giraffe'),
        makeEl('p', '', 'Ready for pastel spots or wild rainbow imagination!')
      );
    } else {
      const coverImg = document.createElement('img');
      coverImg.src = 'Cover Page.png';
      coverImg.alt = 'Kawaii World Cover';
      coverImg.className = 'spread-art-img';
      coverImg.width = 190;
      coverImg.height = 190;
      spreadLeft.append(
        makeEl('span', 'kawaii-badge badge-butter', 'Published Edition'),
        coverImg,
        makeEl('h3', '', 'Thank You for Colouring!')
      );

      spreadRight.append(
        makeEl('span', 'kawaii-badge badge-pink', 'Order Paperback'),
        makeEl('h3', '', 'Get the Full Printed Book'),
        makeEl('p', '', 'Bring home the physical 8.5 × 11 inch edition on Amazon KDP — perfect for gifts, rainy days, and young artists.'),
        (() => {
          const link = makeEl('a', 'btn-primary-pop', 'Buy on Amazon ↗');
          link.href = AMAZON_URL;
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
          return link;
        })()
      );
    }

    if (animate && openBook && isMotionAllowed()) {
      openBook.classList.remove('is-turning');
      void openBook.offsetWidth;
      openBook.classList.add('is-turning');
    }
  }

  if (flipPrev) flipPrev.addEventListener('click', () => renderSpread(currentSpread - 1));
  if (flipNext) flipNext.addEventListener('click', () => renderSpread(currentSpread + 1));
  flipDots.forEach((dot) => {
    dot.addEventListener('click', () => {
      const target = Number(dot.dataset.spread || 0);
      renderSpread(target);
    });
  });

  if (readerNameInput) {
    readerNameInput.addEventListener('input', () => {
      const val = readerNameInput.value.trim();
      readerName = val || 'Your Name Here';
      if (currentSpread !== 1) {
        renderSpread(1, false);
      } else {
        const nameplate = spreadLeft.querySelector('.hand-nameplate');
        if (nameplate) nameplate.textContent = readerName;
      }
    });
  }

  renderSpread(0, false);

  /* --------------------------------------------------------------------------
     4. Character Gallery Filter & Native Modal <dialog>
     -------------------------------------------------------------------------- */
  const filterChips = Array.from(document.querySelectorAll('.filter-chip'));
  const charCards = Array.from(document.querySelectorAll('.char-card'));

  filterChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const filter = chip.dataset.filter || 'all';
      filterChips.forEach((c) => c.classList.toggle('is-active', c === chip));
      charCards.forEach((card) => {
        const show = filter === 'all' || card.dataset.category === filter;
        card.hidden = !show;
      });
    });
  });

  const charModal = document.getElementById('char-modal');
  const modalTitle = document.getElementById('modal-char-title');
  const modalImg = document.getElementById('modal-char-img');
  const modalDesc = document.getElementById('modal-char-desc');
  const modalColourBtn = document.getElementById('modal-colour-btn');
  let modalActiveCharId = 'Bear';

  if (charModal) {
    // Fallback for browsers without HTMLDialogElement closedby="any"
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const outside = (e, dialog) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      let pressedOutside = false;
      charModal.addEventListener('pointerdown', (e) => {
        pressedOutside = outside(e, charModal);
      });
      charModal.addEventListener('pointerup', (e) => {
        if (pressedOutside && outside(e, charModal)) charModal.close();
      });
    }

    charModal.addEventListener('close', () => {
      charModal.returnValue = '';
    });
  }

  document.querySelectorAll('[data-zoom-char]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const charId = btn.dataset.zoomChar;
      const item = CHARACTERS.find((c) => c.id === charId);
      if (!item || !charModal) return;
      modalActiveCharId = item.id;
      modalTitle.textContent = item.name;
      modalImg.src = item.file;
      modalImg.alt = `${item.name} colouring page`;
      modalDesc.textContent = item.tip;
      charModal.showModal();
    });
  });

  /* --------------------------------------------------------------------------
     5. Live Kawaii Colouring Studio (<canvas> + crisp multiply overlay)
     -------------------------------------------------------------------------- */
  const studioPicker = document.getElementById('studio-char-picker');
  const paletteGrid = document.getElementById('palette-grid');
  const canvas = document.getElementById('colour-canvas');
  const lineartImg = document.getElementById('studio-lineart');
  const studioStatus = document.getElementById('studio-status');
  const brushSizeInput = document.getElementById('brush-size');
  const brushSizeLabel = document.getElementById('brush-size-label');
  const toolBtns = Array.from(document.querySelectorAll('.tool-btn'));
  const toolFillBtn = document.getElementById('tool-fill-btn');
  const undoBtn = document.getElementById('studio-undo');
  const clearBtn = document.getElementById('studio-clear');
  const saveBtn = document.getElementById('studio-save');

  let activeChar = CHARACTERS[0];
  let activeTool = 'crayon';
  let activeColor = PALETTE[0].hex;
  let brushSize = 18;
  let rainbowHue = 0;
  let isDrawing = false;

  // Store stroke & fill actions in memory so Undo/Reset work offline (file://) without CORS tainting
  let actions = [];
  let currentStroke = null;
  let maskReady = false;
  let maskPixels = null;
  const MASK_SIZE = 760;

  const ctx = canvas ? canvas.getContext('2d') : null;

  function setStatus(msg) {
    if (studioStatus) studioStatus.textContent = msg;
  }

  function loadMaskForChar(charObj) {
    maskReady = false;
    maskPixels = null;
    if (window.location.protocol === 'file:') {
      if (toolFillBtn) toolFillBtn.title = 'Magic Fill works over HTTP / GitHub Pages; Crayon & Rainbow work everywhere!';
      return;
    }

    const probe = new Image();
    probe.onload = () => {
      try {
        const off = document.createElement('canvas');
        off.width = MASK_SIZE;
        off.height = MASK_SIZE;
        const octx = off.getContext('2d', { willReadFrequently: true });
        octx.fillStyle = '#FFFFFF';
        octx.fillRect(0, 0, MASK_SIZE, MASK_SIZE);
        const pad = 18;
        const box = MASK_SIZE - pad * 2;
        const scale = Math.min(box / probe.width, box / probe.height);
        const w = probe.width * scale;
        const h = probe.height * scale;
        octx.drawImage(probe, (MASK_SIZE - w) / 2, (MASK_SIZE - h) / 2, w, h);
        maskPixels = octx.getImageData(0, 0, MASK_SIZE, MASK_SIZE).data;
        maskReady = true;
      } catch {
        maskReady = false;
      }
    };
    probe.src = charObj.file;
  }

  function hexToRgba(hex) {
    const clean = hex.replace('#', '');
    return [
      parseInt(clean.slice(0, 2), 16),
      parseInt(clean.slice(2, 4), 16),
      parseInt(clean.slice(4, 6), 16),
      255
    ];
  }

  function drawFillAction(action) {
    if (!ctx || !maskReady || !maskPixels) return;
    const imgData = ctx.getImageData(0, 0, MASK_SIZE, MASK_SIZE);
    const data = imgData.data;
    const startX = Math.max(0, Math.min(MASK_SIZE - 1, Math.round(action.x)));
    const startY = Math.max(0, Math.min(MASK_SIZE - 1, Math.round(action.y)));
    const startIdx = (startY * MASK_SIZE + startX) * 4;

    const isInk = (idx) =>
      maskPixels[idx] < 135 && maskPixels[idx + 1] < 135 && maskPixels[idx + 2] < 135;

    if (isInk(startIdx)) return;

    const [tr, tg, tb, ta] = hexToRgba(action.color);
    const sr = data[startIdx];
    const sg = data[startIdx + 1];
    const sb = data[startIdx + 2];
    if (sr === tr && sg === tg && sb === tb) return;

    const visited = new Uint8Array(MASK_SIZE * MASK_SIZE);
    const stack = [startX, startY];
    const tol = 36;

    while (stack.length > 0) {
      const y = stack.pop();
      const x = stack.pop();
      const p = y * MASK_SIZE + x;
      if (visited[p]) continue;
      visited[p] = 1;

      const idx = p * 4;
      if (isInk(idx)) continue;
      if (
        Math.abs(data[idx] - sr) > tol ||
        Math.abs(data[idx + 1] - sg) > tol ||
        Math.abs(data[idx + 2] - sb) > tol
      ) {
        continue;
      }

      data[idx] = tr;
      data[idx + 1] = tg;
      data[idx + 2] = tb;
      data[idx + 3] = ta;

      if (x > 0) stack.push(x - 1, y);
      if (x < MASK_SIZE - 1) stack.push(x + 1, y);
      if (y > 0) stack.push(x, y - 1);
      if (y < MASK_SIZE - 1) stack.push(x, y + 1);
    }

    ctx.putImageData(imgData, 0, 0);
  }

  function redrawCanvas() {
    if (!ctx) return;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, MASK_SIZE, MASK_SIZE);

    for (const act of actions) {
      if (act.type === 'fill') {
        drawFillAction(act);
      } else if (act.type === 'stroke' && act.points.length > 0) {
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.lineWidth = act.size;

        if (act.points.length === 1) {
          ctx.fillStyle = act.points[0].color;
          ctx.beginPath();
          ctx.arc(act.points[0].x, act.points[0].y, act.size / 2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          for (let i = 1; i < act.points.length; i += 1) {
            const p0 = act.points[i - 1];
            const p1 = act.points[i];
            ctx.strokeStyle = p1.color;
            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.stroke();
          }
        }
      }
    }
  }

  function selectCharacter(charId, scrollToStudio = false) {
    const found = CHARACTERS.find((c) => c.id === charId);
    if (!found) return;
    activeChar = found;
    actions = [];
    if (lineartImg) {
      lineartImg.src = found.file;
      lineartImg.alt = `${found.name} colouring page`;
    }
    if (studioPicker) {
      studioPicker.querySelectorAll('.studio-char-btn').forEach((btn) => {
        btn.classList.toggle('is-active', btn.dataset.charId === found.id);
      });
    }
    loadMaskForChar(found);
    redrawCanvas();
    setStatus(`Loaded ${found.name}! ${found.tip}`);

    if (scrollToStudio) {
      const studioEl = document.getElementById('studio');
      if (studioEl) studioEl.scrollIntoView({ behavior: isMotionAllowed() ? 'smooth' : 'auto' });
    }
  }

  // Build character picker & palette
  if (studioPicker) {
    CHARACTERS.forEach((c) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'studio-char-btn';
      btn.dataset.charId = c.id;
      const img = document.createElement('img');
      img.src = c.file;
      img.alt = '';
      img.width = 44;
      img.height = 44;
      img.loading = 'lazy';
      btn.append(img, document.createTextNode(c.id));
      btn.addEventListener('click', () => selectCharacter(c.id));
      studioPicker.append(btn);
    });
  }

  if (paletteGrid) {
    PALETTE.forEach((swatch, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'swatch-btn';
      if (idx === 0) btn.classList.add('is-active');
      btn.style.setProperty('--swatch-color', swatch.hex);
      btn.setAttribute('aria-label', swatch.name);
      btn.addEventListener('click', () => {
        activeColor = swatch.hex;
        paletteGrid.querySelectorAll('.swatch-btn').forEach((s) => s.classList.remove('is-active'));
        btn.classList.add('is-active');
        if (activeTool === 'eraser' || activeTool === 'rainbow') {
          setActiveTool('crayon');
        }
        setStatus(`Selected ${swatch.name}!`);
      });
      paletteGrid.append(btn);
    });
  }

  function setActiveTool(tool) {
    activeTool = tool;
    toolBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.tool === tool));
  }

  toolBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const tool = btn.dataset.tool || 'crayon';
      if (tool === 'fill' && !maskReady) {
        setStatus('Magic Fill activates on HTTP / GitHub Pages. Use Crayon Brush or Rainbow Magic right here!');
        return;
      }
      setActiveTool(tool);
      if (tool === 'rainbow') setStatus('Rainbow Magic Brush active! Drag to paint shifting pastel hues.');
      else if (tool === 'fill') setStatus('Magic Fill active! Tap inside any region to fill it.');
      else if (tool === 'eraser') setStatus('Eraser active.');
      else setStatus('Crayon Brush active!');
    });
  });

  if (brushSizeInput && brushSizeLabel) {
    brushSizeInput.addEventListener('input', () => {
      brushSize = Number(brushSizeInput.value);
      brushSizeLabel.textContent = `${brushSize}px`;
    });
  }

  function getCanvasPos(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * MASK_SIZE,
      y: ((e.clientY - rect.top) / rect.height) * MASK_SIZE
    };
  }

  function nextStrokeColor() {
    if (activeTool === 'eraser') return '#FFFFFF';
    if (activeTool === 'rainbow') {
      rainbowHue = (rainbowHue + 7) % 360;
      return `hsl(${rainbowHue}, 90%, 70%)`;
    }
    return activeColor;
  }

  if (canvas && ctx) {
    canvas.addEventListener('pointerdown', (e) => {
      const pos = getCanvasPos(e);
      if (activeTool === 'fill') {
        if (maskReady) {
          const fillAct = { type: 'fill', x: pos.x, y: pos.y, color: activeColor };
          actions.push(fillAct);
          drawFillAction(fillAct);
        } else {
          setStatus('Magic Fill needs HTTP / GitHub Pages — try Crayon or Rainbow Brush!');
        }
        return;
      }

      isDrawing = true;
      canvas.setPointerCapture(e.pointerId);
      const color = nextStrokeColor();
      currentStroke = {
        type: 'stroke',
        size: brushSize,
        points: [{ x: pos.x, y: pos.y, color }]
      };
      actions.push(currentStroke);

      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, brushSize / 2, 0, Math.PI * 2);
      ctx.fill();
    });

    canvas.addEventListener('pointermove', (e) => {
      if (!isDrawing || !currentStroke) return;
      const pos = getCanvasPos(e);
      const prev = currentStroke.points[currentStroke.points.length - 1];
      const color = nextStrokeColor();
      currentStroke.points.push({ x: pos.x, y: pos.y, color });

      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = currentStroke.size;
      ctx.strokeStyle = color;
      ctx.beginPath();
      ctx.moveTo(prev.x, prev.y);
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();
    });

    const stopDrawing = () => {
      isDrawing = false;
      currentStroke = null;
    };
    canvas.addEventListener('pointerup', stopDrawing);
    canvas.addEventListener('pointercancel', stopDrawing);
  }

  if (undoBtn) {
    undoBtn.addEventListener('click', () => {
      if (actions.length === 0) return;
      actions.pop();
      redrawCanvas();
      setStatus('Undid last stroke!');
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      actions = [];
      redrawCanvas();
      setStatus(`Canvas cleared for ${activeChar.name}!`);
    });
  }

  // Wire gallery "Colour Now" & modal "Colour This Page" buttons
  document.querySelectorAll('[data-colour-char]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectCharacter(btn.dataset.colourChar, true);
    });
  });

  if (modalColourBtn && charModal) {
    modalColourBtn.addEventListener('click', () => {
      charModal.close();
      selectCharacter(modalActiveCharId, true);
    });
  }

  selectCharacter('Bear', false);

  /* --------------------------------------------------------------------------
     6. Confetti Celebration & Export Artwork
     -------------------------------------------------------------------------- */
  const confettiCanvas = document.getElementById('confetti-canvas');
  let confettiPieces = [];
  let confettiRaf = null;

  function launchConfetti() {
    if (!confettiCanvas || !isMotionAllowed()) return;
    const cctx = confettiCanvas.getContext('2d');
    if (!cctx) return;

    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;

    const colors = ['#FF6B9E', '#FFD84D', '#9B6DFF', '#6FD2FF', '#7BE08A'];
    confettiPieces = Array.from({ length: 75 }, () => ({
      x: Math.random() * confettiCanvas.width,
      y: -20 - Math.random() * 140,
      vx: (Math.random() - 0.5) * 4,
      vy: 3 + Math.random() * 4.5,
      size: 7 + Math.random() * 7,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.2,
      color: colors[Math.floor(Math.random() * colors.length)]
    }));

    const tick = () => {
      cctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
      if (!isMotionAllowed()) {
        confettiPieces = [];
        return;
      }
      confettiPieces = confettiPieces.filter((p) => p.y < confettiCanvas.height + 30);
      for (const p of confettiPieces) {
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;
        cctx.save();
        cctx.translate(p.x, p.y);
        cctx.rotate(p.rot);
        cctx.fillStyle = p.color;
        cctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
        cctx.restore();
      }
      if (confettiPieces.length > 0) {
        confettiRaf = requestAnimationFrame(tick);
      } else {
        cctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
      }
    };

    if (confettiRaf) cancelAnimationFrame(confettiRaf);
    tick();
  }

  if (saveBtn) {
    saveBtn.addEventListener('click', () => {
      launchConfetti();
      if (window.location.protocol === 'file:') {
        setStatus('Yay! Your artwork looks amazing! (PNG file download activates when opened via GitHub Pages or localhost.)');
        return;
      }
      const out = document.createElement('canvas');
      out.width = MASK_SIZE;
      out.height = MASK_SIZE;
      const octx = out.getContext('2d');
      octx.drawImage(canvas, 0, 0);

      const overlay = new Image();
      overlay.onload = () => {
        try {
          octx.globalCompositeOperation = 'multiply';
          const pad = 18;
          const box = MASK_SIZE - pad * 2;
          const scale = Math.min(box / overlay.width, box / overlay.height);
          const w = overlay.width * scale;
          const h = overlay.height * scale;
          octx.drawImage(overlay, (MASK_SIZE - w) / 2, (MASK_SIZE - h) / 2, w, h);
          const a = document.createElement('a');
          a.download = `KawaiiWorld-${activeChar.id}.png`;
          a.href = out.toDataURL('image/png');
          a.click();
          setStatus(`Saved KawaiiWorld-${activeChar.id}.png!`);
        } catch {
          setStatus('Celebration! Open via GitHub Pages or localhost to export a merged PNG.');
        }
      };
      overlay.src = activeChar.file;
    });
  }

  /* --------------------------------------------------------------------------
     7. Copy Amazon Link Button
     -------------------------------------------------------------------------- */
  const copyBtn = document.getElementById('copy-amazon-link');
  const copyFeedback = document.getElementById('copy-feedback');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(AMAZON_URL);
        if (copyFeedback) copyFeedback.textContent = 'Copied Amazon link to clipboard!';
      } catch {
        if (copyFeedback) copyFeedback.textContent = 'Select and copy the Amazon link above.';
      }
    });
  }

  /* --------------------------------------------------------------------------
     8. Scroll-Driven Animation Fallback (IntersectionObserver)
     -------------------------------------------------------------------------- */
  if (
    !CSS.supports('(animation-timeline: view()) and (animation-range: entry)') &&
    window.matchMedia('(prefers-reduced-motion: no-preference)').matches
  ) {
    const revealEls = document.querySelectorAll('.reveal-item');
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translate3d(0, 0, 0)';
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12 }
    );

    revealEls.forEach((el) => {
      el.style.opacity = '0.2';
      el.style.transform = 'translate3d(0, 20px, 0)';
      el.style.transition = 'opacity 0.55s ease, transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)';
      observer.observe(el);
    });
  }
})();
