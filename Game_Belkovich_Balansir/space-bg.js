(() => {
    const canvas = document.createElement('canvas');
    canvas.id = 'space-bg';
    document.body.prepend(canvas);

    const ctx = canvas.getContext('2d');
    let w = 0, h = 0, dpr = 1;
    let mouseX = 0, mouseY = 0, targetMX = 0, targetMY = 0;

    function resize() {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        w = window.innerWidth;
        h = window.innerHeight;
        canvas.width = w * dpr;
        canvas.height = h * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', e => {
        targetMX = (e.clientX / (w || 1) - 0.5) * 2;
        targetMY = (e.clientY / (h || 1) - 0.5) * 2;
    });
    resize();

    // Предварительно рисуем мягкую туманность в отдельный canvas для 60 FPS
    function makeNebulaSprite(size, r, g, b) {
        const c = document.createElement('canvas');
        c.width = c.height = size;
        const gctx = c.getContext('2d');
        const half = size / 2;
        const grad = gctx.createRadialGradient(half, half, 0, half, half, half);
        grad.addColorStop(0, `rgba(${r},${g},${b},0.16)`);
        grad.addColorStop(0.45, `rgba(${r},${g},${b},0.06)`);
        grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
        gctx.fillStyle = grad;
        gctx.fillRect(0, 0, size, size);
        return c;
    }

    // Генерируем спрайт спиральной галактики с ядром и рукавами
    function makeGalaxySprite(size, coreColor, armRgb1, armRgb2) {
        const c = document.createElement('canvas');
        c.width = c.height = size;
        const gctx = c.getContext('2d');
        const cx = size / 2, cy = size / 2, maxR = size * 0.44;

        // Общее мягкое свечение гало
        const halo = gctx.createRadialGradient(cx, cy, 0, cx, cy, maxR);
        halo.addColorStop(0, coreColor);
        halo.addColorStop(0.18, `rgba(${armRgb1},0.35)`);
        halo.addColorStop(0.55, `rgba(${armRgb2},0.09)`);
        halo.addColorStop(1, 'rgba(0,0,0,0)');
        gctx.fillStyle = halo;
        gctx.fillRect(0, 0, size, size);

        // Звёздные частицы вдоль 2 логарифмических рукавов
        const arms = 2, count = 420;
        for (let i = 0; i < count; i++) {
            const t = Math.pow(Math.random(), 1.35);
            const r = t * maxR;
            const armOffset = (i % arms) * ((Math.PI * 2) / arms);
            const twist = t * 4.6;
            const spread = (Math.random() - 0.5) * (0.35 + t * 0.65);
            const angle = armOffset + twist + spread;

            const px = cx + Math.cos(angle) * r;
            const py = cy + Math.sin(angle) * r;
            const starSize = (1 - t * 0.65) * (0.8 + Math.random() * 1.4);
            const alpha = (1 - t * 0.8) * (0.35 + Math.random() * 0.6);

            gctx.fillStyle = t < 0.22
                ? `rgba(255,248,225,${alpha})`
                : Math.random() < 0.55
                    ? `rgba(${armRgb1},${alpha})`
                    : `rgba(${armRgb2},${alpha})`;
            gctx.beginPath();
            gctx.arc(px, py, starSize, 0, Math.PI * 2);
            gctx.fill();
        }

        // Яркое плотное ядро в центре
        const core = gctx.createRadialGradient(cx, cy, 0, cx, cy, size * 0.09);
        core.addColorStop(0, 'rgba(255,255,255,0.95)');
        core.addColorStop(0.5, coreColor);
        core.addColorStop(1, 'rgba(0,0,0,0)');
        gctx.fillStyle = core;
        gctx.beginPath();
        gctx.arc(cx, cy, size * 0.09, 0, Math.PI * 2);
        gctx.fill();

        return c;
    }

    const starPalette = ['#ffffff', '#e0f2fe', '#dbeafe', '#fef9c3', '#fde68a', '#fed7aa'];
    const stars = Array.from({ length: 210 }, () => {
        const layer = Math.random() < 0.55 ? 0 : Math.random() < 0.72 ? 1 : 2;
        return {
            x: Math.random() * (w || 1400),
            y: Math.random() * (h || 900),
            layer,
            r: layer === 0 ? 0.6 + Math.random() * 0.6 : layer === 1 ? 1.0 + Math.random() * 0.7 : 1.4 + Math.random() * 1.1,
            color: starPalette[Math.floor(Math.random() * starPalette.length)],
            vx: -(6 + layer * 10 + Math.random() * 6),
            vy: 2 + layer * 4 + Math.random() * 3,
            phase: Math.random() * Math.PI * 2,
            twinkle: 1.4 + Math.random() * 3.2,
            baseAlpha: 0.45 + layer * 0.2
        };
    });

    const nebulae = [
        { sprite: makeNebulaSprite(460, 79, 70, 229), x: w * 0.2, y: h * 0.35, vx: 7, vy: -3, size: 460 },
        { sprite: makeNebulaSprite(420, 14, 165, 233), x: w * 0.78, y: h * 0.22, vx: -6, vy: 4, size: 420 },
        { sprite: makeNebulaSprite(500, 168, 85, 247), x: w * 0.55, y: h * 0.78, vx: -5, vy: -4, size: 500 }
    ];

    const galaxies = [
        {
            sprite: makeGalaxySprite(260, 'rgba(254,240,138,0.85)', '96,165,250', '168,85,247'),
            x: (w || 1200) * 0.22,
            y: (h || 800) * 0.28,
            vx: 22,
            vy: 9,
            size: 230,
            tilt: 0.54,
            tiltAngle: -0.45,
            spin: 0,
            spinSpeed: 0.14
        },
        {
            sprite: makeGalaxySprite(190, 'rgba(254,215,170,0.8)', '56,189,248', '217,70,239'),
            x: (w || 1200) * 0.82,
            y: (h || 800) * 0.72,
            vx: -16,
            vy: -7,
            size: 155,
            tilt: 0.48,
            tiltAngle: 0.55,
            spin: 1.2,
            spinSpeed: -0.18
        }
    ];

    const meteors = [];
    let meteorTimer = 0.8;

    function spawnMeteor() {
        const fromTop = Math.random() < 0.6;
        const startX = fromTop ? Math.random() * w * 0.9 + w * 0.1 : w + 40;
        const startY = fromTop ? -30 : Math.random() * h * 0.55;
        const speed = 720 + Math.random() * 420;
        const angle = Math.PI * (0.72 + Math.random() * 0.14); // летит вниз-влево
        meteors.push({
            x: startX,
            y: startY,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            len: 90 + Math.random() * 75,
            life: 0,
            maxLife: 0.75 + Math.random() * 0.45
        });
    }

    let last = performance.now();
    function frame(now) {
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        const t = now / 1000;

        mouseX += (targetMX - mouseX) * 0.05;
        mouseY += (targetMY - mouseY) * 0.05;

        ctx.clearRect(0, 0, w, h);

        // 1. Туманности
        nebulae.forEach(n => {
            n.x += n.vx * dt;
            n.y += n.vy * dt;
            const half = n.size / 2;
            if (n.x < -half) n.x = w + half;
            if (n.x > w + half) n.x = -half;
            if (n.y < -half) n.y = h + half;
            if (n.y > h + half) n.y = -half;
            ctx.drawImage(n.sprite, n.x - half + mouseX * 8, n.y - half + mouseY * 8);
        });

        // 2. Спиральные галактики (пролетают и плавно вращаются)
        galaxies.forEach(g => {
            g.x += g.vx * dt;
            g.y += g.vy * dt;
            g.spin += g.spinSpeed * dt;
            const pad = g.size;
            if (g.x > w + pad) { g.x = -pad; g.y = Math.random() * h; }
            if (g.x < -pad) { g.x = w + pad; g.y = Math.random() * h; }
            if (g.y > h + pad) { g.y = -pad; g.x = Math.random() * w; }
            if (g.y < -pad) { g.y = h + pad; g.x = Math.random() * w; }

            ctx.save();
            ctx.translate(g.x + mouseX * 14, g.y + mouseY * 14);
            ctx.rotate(g.tiltAngle);
            ctx.scale(1, g.tilt);
            ctx.rotate(g.spin);
            ctx.globalAlpha = 0.78;
            ctx.drawImage(g.sprite, -g.size / 2, -g.size / 2, g.size, g.size);
            ctx.restore();
        });

        // 3. Мерцающие звёзды в 3 слоях глубины
        stars.forEach(s => {
            s.x += s.vx * dt;
            s.y += s.vy * dt;
            if (s.x < -4) s.x = w + 4;
            if (s.x > w + 4) s.x = -4;
            if (s.y < -4) s.y = h + 4;
            if (s.y > h + 4) s.y = -4;

            const px = s.x + mouseX * (4 + s.layer * 7);
            const py = s.y + mouseY * (4 + s.layer * 7);
            const pulse = 0.5 + 0.5 * Math.sin(t * s.twinkle + s.phase);
            const alpha = Math.min(1, s.baseAlpha * (0.4 + 0.65 * pulse));

            ctx.fillStyle = s.color;
            ctx.globalAlpha = alpha;
            ctx.beginPath();
            ctx.arc(px, py, s.r, 0, Math.PI * 2);
            ctx.fill();

            // Искрящиеся лучики у крупных ближних звёзд на пике мерцания
            if (s.layer === 2 && pulse > 0.65) {
                const ray = s.r * (2.6 + pulse * 1.8);
                ctx.strokeStyle = s.color;
                ctx.lineWidth = 0.7;
                ctx.globalAlpha = alpha * 0.55;
                ctx.beginPath();
                ctx.moveTo(px - ray, py);
                ctx.lineTo(px + ray, py);
                ctx.moveTo(px, py - ray);
                ctx.lineTo(px, py + ray);
                ctx.stroke();
            }
        });

        // 4. Падающие метеоры
        meteorTimer -= dt;
        if (meteorTimer <= 0) {
            spawnMeteor();
            meteorTimer = 1.8 + Math.random() * 3.0;
        }
        for (let i = meteors.length - 1; i >= 0; i--) {
            const m = meteors[i];
            m.x += m.vx * dt;
            m.y += m.vy * dt;
            m.life += dt;
            const k = 1 - m.life / m.maxLife;
            if (k <= 0) { meteors.splice(i, 1); continue; }

            const norm = Math.hypot(m.vx, m.vy) || 1;
            const tailX = m.x - (m.vx / norm) * m.len;
            const tailY = m.y - (m.vy / norm) * m.len;

            const grad = ctx.createLinearGradient(tailX, tailY, m.x, m.y);
            grad.addColorStop(0, 'rgba(56,189,248,0)');
            grad.addColorStop(0.65, `rgba(147,197,253,${0.45 * k})`);
            grad.addColorStop(1, `rgba(255,255,255,${0.95 * k})`);

            ctx.globalAlpha = 1;
            ctx.strokeStyle = grad;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(tailX, tailY);
            ctx.lineTo(m.x, m.y);
            ctx.stroke();

            ctx.fillStyle = `rgba(255,255,255,${k})`;
            ctx.beginPath();
            ctx.arc(m.x, m.y, 1.8, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.globalAlpha = 1;
        requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
})();
