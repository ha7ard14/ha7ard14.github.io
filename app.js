(function () {
    'use strict';

    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---------- hero node field ---------- */

    function nodeField() {
        var canvas = document.getElementById('net');
        if (!canvas || !canvas.getContext) return;
        var ctx = canvas.getContext('2d');
        var dpr = Math.min(2, window.devicePixelRatio || 1);
        var width = 0;
        var height = 0;
        var raf = 0;
        var nodes = [];

        function seed() {
            nodes = [];
            var count = Math.max(22, Math.min(64, Math.round(width / 18)));
            for (var i = 0; i < count; i += 1) {
                nodes.push({
                    x: Math.random() * width,
                    y: Math.random() * height,
                    vx: (Math.random() - 0.5) * 0.14,
                    vy: (Math.random() - 0.5) * 0.14,
                    r: 0.8 + Math.random() * 1.5
                });
            }
        }

        function paint() {
            ctx.clearRect(0, 0, width, height);
            var reach = 175;
            for (var i = 0; i < nodes.length; i += 1) {
                for (var j = i + 1; j < nodes.length; j += 1) {
                    var dx = nodes[i].x - nodes[j].x;
                    var dy = nodes[i].y - nodes[j].y;
                    var dist = Math.sqrt(dx * dx + dy * dy);
                    if (dist < reach) {
                        ctx.strokeStyle = 'rgba(34, 211, 238, ' + ((1 - dist / reach) * 0.3).toFixed(3) + ')';
                        ctx.lineWidth = 1;
                        ctx.beginPath();
                        ctx.moveTo(nodes[i].x, nodes[i].y);
                        ctx.lineTo(nodes[j].x, nodes[j].y);
                        ctx.stroke();
                    }
                }
            }
            for (var k = 0; k < nodes.length; k += 1) {
                var node = nodes[k];
                ctx.fillStyle = 'rgba(168, 240, 252, 0.85)';
                ctx.beginPath();
                ctx.arc(node.x, node.y, node.r, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        function measure() {
            var box = canvas.getBoundingClientRect();
            width = Math.max(1, Math.round(box.width));
            height = Math.max(1, Math.round(box.height));
            canvas.width = Math.round(width * dpr);
            canvas.height = Math.round(height * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            seed();
            paint();
        }

        function step() {
            for (var i = 0; i < nodes.length; i += 1) {
                var node = nodes[i];
                node.x += node.vx;
                node.y += node.vy;
                if (node.x < 0 || node.x > width) node.vx *= -1;
                if (node.y < 0 || node.y > height) node.vy *= -1;
            }
            paint();
            raf = window.requestAnimationFrame(step);
        }

        measure();

        if (typeof ResizeObserver === 'function') {
            var observer = new ResizeObserver(measure);
            observer.observe(canvas);
        } else {
            window.addEventListener('resize', measure);
        }

        if (!reduce) raf = window.requestAnimationFrame(step);

        document.addEventListener('visibilitychange', function () {
            window.cancelAnimationFrame(raf);
            if (!reduce && !document.hidden) raf = window.requestAnimationFrame(step);
        });
    }

    /* ---------- terminal line ---------- */

    function terminal() {
        var typed = document.getElementById('term-typed');
        var out = document.getElementById('term-out');
        var caret = document.getElementById('term-caret');
        if (!typed || !out) return;
        var cmd = 'whoami';

        if (reduce) {
            if (caret) caret.remove();
            return;
        }

        typed.textContent = '';
        out.textContent = '\u00a0';
        var index = 0;

        function tick() {
            index += 1;
            typed.textContent = cmd.slice(0, index);
            if (index < cmd.length) {
                window.setTimeout(tick, 90);
            } else {
                window.setTimeout(function () {
                    out.textContent = 'penetration tester · bug bounty hunter';
                    if (caret) caret.remove();
                }, 260);
            }
        }

        window.setTimeout(tick, 520);
    }

    /* ---------- reveal on scroll ---------- */

    function reveal() {
        var targets = [];

        var heroCopy = document.querySelector('.hero-copy');
        var portrait = document.querySelector('.portrait');
        if (heroCopy) targets.push(heroCopy);
        if (portrait) targets.push(portrait);

        var sections = Array.prototype.slice.call(document.querySelectorAll('.sec'));
        sections.forEach(function (section) {
            targets.push(section);
            Array.prototype.slice.call(section.children).forEach(function (child) {
                if (child.classList.contains('sec-h')) return;
                targets.push(child);
            });
        });

        var foot = document.querySelector('.foot');
        var closing = document.querySelector('.closing');
        if (foot) targets.push(foot);
        if (closing) targets.push(closing);

        if (reduce || !('IntersectionObserver' in window)) {
            targets.forEach(function (node) { node.classList.add('in'); });
            return;
        }

        targets.forEach(function (node, index) {
            node.classList.add('rv');
            node.style.transitionDelay = Math.min(index, 6) * 45 + 'ms';
        });

        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('in');
                    io.unobserve(entry.target);
                }
            });
        }, { rootMargin: '0px 0px -6% 0px', threshold: 0.04 });

        targets.forEach(function (node) { io.observe(node); });

    }

    /* ---------- nav state ---------- */

    function navState() {
        var nav = document.getElementById('nav');
        if (!nav) return;
        var links = Array.prototype.slice.call(nav.querySelectorAll('a'));
        var sections = links.map(function (link) {
            return document.getElementById(link.getAttribute('href').slice(1));
        });

        var onScroll = function () {
            if (nav.getBoundingClientRect().top <= 0) nav.classList.add('is-stuck');
            else nav.classList.remove('is-stuck');
        };

        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();

        if (!('IntersectionObserver' in window)) return;

        var visible = {};
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                visible[entry.target.id] = entry.isIntersecting;
            });
            var current = '';
            for (var i = 0; i < sections.length; i += 1) {
                var section = sections[i];
                if (section && visible[section.id]) current = section.id;
            }
            links.forEach(function (link) {
                if (link.getAttribute('href') === '#' + current) link.setAttribute('aria-current', 'true');
                else link.removeAttribute('aria-current');
            });
        }, { rootMargin: '-56px 0px -62% 0px', threshold: 0 });

        sections.forEach(function (section) { if (section) io.observe(section); });
    }

    function start() {
        nodeField();
        terminal();
        reveal();
        navState();
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
    else start();
})();
