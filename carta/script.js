// Carta Digital - Puente de Zardaín
// Mejora progresiva: sin JavaScript la carta se lee entera

const recomendaciones = {
    raciones: [
        { nombre: 'Huevos rotos con jamón o morcilla', precio: '10,00 €', descripcion: 'Patatas caseras' },
        { nombre: 'Patatas CheeseBacon', precio: '9,00 €', descripcion: 'Con queso fundido y bacon' },
        { nombre: 'Croquetas de jamón', precio: '9,00 €', descripcion: '8 unidades' }
    ],
    hamburguesas: [
        { nombre: 'Hamburguesa Chispón', precio: '9,50 €', descripcion: 'Mismos ingredientes que la chispa pero con 220 gramos de carne' },
        { nombre: 'Hamburguesa Zardaín', precio: '7,50 €', descripcion: 'Carne, rulo de cabra, bacon, lechuga, tomate y mahonesa' },
        { nombre: 'Hamburguesa especial', precio: '6,50 €', descripcion: 'Carne, queso, bacon, huevo, lechuga, tomate y mahonesa' }
    ],
    bocadillos: [
        { nombre: 'Pepito de ternera', precio: '6,00 €', descripcion: 'Bocadillo' },
        { nombre: 'Jamón ibérico', precio: '5,00 € / 6,50 €', descripcion: 'Montado / Bocadillo' },
        { nombre: 'Serranito andaluz', precio: '8,00 €', descripcion: 'Bocadillo' }
    ],
    tostas: [
        { nombre: 'Jamón ibérico y salmorejo', precio: '7,00 €', descripcion: 'Pan tostado crujiente' },
        { nombre: 'Salmón, philadelphia y pepinillos', precio: '7,00 €', descripcion: 'Fresca y cremosa' },
        { nombre: 'Gulas, gambas y ali‑oli', precio: '7,00 €', descripcion: 'Mar y montaña' }
    ],
    sandwiches: [
        { nombre: 'Sándwich Zardaín de pollo', precio: '7,00 €', descripcion: 'Pollo, queso, bacon, lechuga, tomate y mayonesa' },
        { nombre: 'Sándwich Zardaín de salmón', precio: '8,00 €', descripcion: 'Salmón, queso, bacon, huevo, lechuga, tomate y mayonesa' },
        { nombre: 'Sándwich mixto con huevo', precio: '4,50 €', descripcion: 'Jamón york, queso y huevo' }
    ],
    ensaladas: [
        { nombre: 'Rulo de cabra y bacon crujiente', precio: '10,00 €', descripcion: 'Bacon super crujiente' },
        { nombre: 'Ventresca con pimientos asados', precio: '10,00 €', descripcion: 'Ventresca de bonito' },
        { nombre: 'Manzana y nueces con miel y mostaza', precio: '10,00 €', descripcion: 'Vinagreta de mostaza' }
    ],
    bebidas: [
        { nombre: 'Cerveza doble', precio: '2,70 €', descripcion: 'Amstel' },
        { nombre: 'Vino tinto', precio: '2,50 €', descripcion: 'Rioja, Ribera' },
        { nombre: 'Zumo natural', precio: '3,00 €', descripcion: 'Naranja, limón o tomate' }
    ],
    combinados: [
        { nombre: 'Huevo a la plancha', precio: '', descripcion: 'Base' },
        { nombre: 'Pollo', precio: '', descripcion: 'Principal' },
        { nombre: 'Patatas fritas', precio: '8,00 €', descripcion: 'Acompañamiento' }
    ]
};

(function () {
    const root = document.documentElement;
    const $ = (selector, context = document) => context.querySelector(selector);
    const $$ = (selector, context = document) => Array.from(context.querySelectorAll(selector));

    const bar = $('.menu-bar');
    const barAnchor = $('.bar-anchor');
    const tablist = $('.categories');
    const tabs = $$('.category-btn');
    const indicator = $('.tab-indicator');
    const sections = $$('.category-section');
    const picks = $('.most-ordered');
    const main = $('main');
    const searchToggle = $('.search-toggle');
    const searchPanel = $('.search-panel');
    const searchInput = $('#dish-search');
    const searchStatus = $('.search-status');
    const searchEmpty = $('.search-empty');
    const progress = $('.scroll-progress');
    const toTop = $('.to-top');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const canReveal = 'IntersectionObserver' in window;

    const ids = tabs.map(tab => tab.dataset.category);
    let current = null;

    const scrollBehavior = () => (reducedMotion.matches ? 'auto' : 'smooth');
    const updateMotion = () => root.classList.toggle('motion', canReveal && !reducedMotion.matches);

    /* ---------- Entrada escalonada ---------- */
    let observer = null;
    if (canReveal) {
        observer = new IntersectionObserver(entries => {
            entries.filter(entry => entry.isIntersecting).forEach((entry, index) => {
                entry.target.style.setProperty('--d', `${Math.min(index, 8) * 70}ms`);
                entry.target.classList.add('in');
                observer.unobserve(entry.target);
            });
        }, { rootMargin: '0px 0px -4% 0px', threshold: 0.05 });
    }

    function reveal(elements) {
        if (!observer) return;
        elements.forEach(element => {
            element.classList.add('reveal');
            element.classList.remove('in');
            observer.unobserve(element);
            observer.observe(element);
        });
    }

    const revealables = section => $$('.menu-item, .note, .combinado-bloque', section);

    /* ---------- Cabecera ilustrada de cada categoría ---------- */
    sections.forEach(section => {
        const tab = tabs.find(item => item.dataset.category === section.id);
        const icon = $('.tab-icon', tab).textContent;
        const art = document.createElement('span');
        art.className = 'category-art';
        art.setAttribute('aria-hidden', 'true');
        art.innerHTML = `<i>${icon}</i><i>${icon}</i><i>${icon}</i>`;
        $('.category-title', section).appendChild(art);
    });

    /* ---------- Selección de la casa ---------- */
    const track = document.createElement('div');
    track.className = 'picks-track';
    const dots = document.createElement('div');
    dots.className = 'picks-dots';
    dots.setAttribute('aria-hidden', 'true');
    picks.innerHTML = '<h2 class="most-ordered-title"><span class="title-star" aria-hidden="true">★</span> Selección de la casa</h2>';
    picks.append(track, dots);

    function actualizarRecomendaciones(categoria) {
        const platos = recomendaciones[categoria];
        picks.hidden = !platos;
        if (!platos) return;

        const icon = $('.tab-icon', tabs[ids.indexOf(categoria)]).textContent;
        track.innerHTML = platos.map((plato, index) => `
            <article class="pick" style="--i:${index}">
                <span class="pick-art" aria-hidden="true">${icon}</span>
                <h3 class="item-name">${plato.nombre}</h3>
                <p class="item-description">${plato.descripcion}</p>
                <p class="item-price">${plato.precio}</p>
            </article>
        `).join('');
        dots.innerHTML = platos.map(() => '<span></span>').join('');
        track.scrollLeft = 0;
        updateDots();
    }

    function updateDots() {
        const cards = track.children;
        if (!cards.length) return;
        const max = track.scrollWidth - track.clientWidth;
        const ratio = max > 0 ? track.scrollLeft / max : 0;
        const active = Math.round(ratio * (cards.length - 1));
        Array.from(dots.children).forEach((dot, index) => dot.classList.toggle('on', index === active));
    }

    track.addEventListener('scroll', updateDots, { passive: true });

    // Con teclado se puede desplazar la selección
    track.tabIndex = 0;
    track.setAttribute('role', 'group');
    track.setAttribute('aria-label', 'Selección de la casa');

    /* ---------- Pestañas ---------- */
    function moveIndicator(centre) {
        const tab = tabs[ids.indexOf(current)];
        if (!tab) return;
        indicator.style.width = `${tab.offsetWidth}px`;
        indicator.style.transform = `translateX(${tab.offsetLeft}px)`;
        if (centre) {
            tablist.scrollTo({
                left: tab.offsetLeft - (tablist.clientWidth - tab.offsetWidth) / 2,
                behavior: scrollBehavior()
            });
        }
    }

    function showCategory(categoryId, options = {}) {
        if (!ids.includes(categoryId)) return;
        const direction = current === null ? 0 : ids.indexOf(categoryId) - ids.indexOf(current);
        current = categoryId;

        tabs.forEach(tab => {
            const selected = tab.dataset.category === categoryId;
            tab.classList.toggle('active', selected);
            tab.setAttribute('aria-selected', String(selected));
            tab.tabIndex = selected ? 0 : -1;
        });

        sections.forEach(section => {
            const selected = section.id === categoryId;
            section.classList.remove('from-left', 'from-right');
            section.classList.toggle('active', selected);
            if (selected) {
                if (direction) section.classList.add(direction > 0 ? 'from-right' : 'from-left');
                reveal(revealables(section));
            }
        });

        actualizarRecomendaciones(categoryId);
        moveIndicator(true);

        // Si la barra está fija, volver al principio de la categoría
        if (options.scroll && barAnchor.getBoundingClientRect().top < 0) {
            window.scrollTo({
                top: window.scrollY + barAnchor.getBoundingClientRect().top,
                behavior: scrollBehavior()
            });
        }
    }

    function selectByUser(categoryId) {
        if (root.classList.contains('searching')) closeSearch();
        if (categoryId === current) return;
        showCategory(categoryId, { scroll: true });
        history.replaceState(null, '', `#${categoryId}`);
    }

    tablist.setAttribute('role', 'tablist');
    tabs.forEach(tab => {
        const id = tab.dataset.category;
        tab.id = `tab-${id}`;
        tab.setAttribute('role', 'tab');
        const panel = document.getElementById(id);
        panel.setAttribute('role', 'tabpanel');
        panel.setAttribute('aria-labelledby', tab.id);
        tab.addEventListener('click', event => {
            event.preventDefault();
            selectByUser(id);
        });
    });

    tablist.addEventListener('keydown', event => {
        const index = tabs.indexOf(event.target);
        if (index < 0) return;
        let next = null;
        if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
        else if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
        else if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = tabs.length - 1;
        else if (event.key === ' ') next = index;
        if (next === null) return;
        event.preventDefault();
        tabs[next].focus({ preventScroll: true });
        selectByUser(ids[next]);
    });

    /* ---------- Deslizar entre categorías ---------- */
    let start = null;
    main.addEventListener('touchstart', event => {
        const touch = event.touches[0];
        // Se respeta el gesto "atrás" del sistema en los bordes
        const nearEdge = touch.clientX < 24 || touch.clientX > window.innerWidth - 24;
        start = event.touches.length === 1 && !nearEdge
            ? { x: touch.clientX, y: touch.clientY, time: Date.now() }
            : null;
    }, { passive: true });

    main.addEventListener('touchend', event => {
        if (!start || root.classList.contains('searching')) return;
        const touch = event.changedTouches[0];
        const dx = touch.clientX - start.x;
        const dy = touch.clientY - start.y;
        const quick = Date.now() - start.time < 600;
        start = null;
        if (!quick || Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 1.8) return;
        const next = ids[ids.indexOf(current) + (dx < 0 ? 1 : -1)];
        if (next) selectByUser(next);
    }, { passive: true });

    /* ---------- Buscador ---------- */
    // Sin tildes, sin mayúsculas y sin guiones: "alioli" encuentra "ali-oli"
    const normalize = text => text
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        .replace(/[-‐-―]/g, '')
        .toLowerCase();

    function runSearch() {
        const words = normalize(searchInput.value).split(/\s+/).filter(Boolean);
        const searching = words.length > 0;
        const wasSearching = root.classList.contains('searching');
        root.classList.toggle('searching', searching);

        const matches = text => words.every(word => text.includes(word));
        let total = 0;

        sections.forEach(section => {
            const label = normalize($('.tab-label', tabs[ids.indexOf(section.id)]).textContent);
            const whole = searching && matches(label);
            // Los combinados se muestran completos: sus opciones forman un solo plato
            const combined = section.id === 'combinados';
            const combinedHit = combined && searching && (whole || matches(normalize(section.textContent)));
            let found = 0;

            $$('.menu-item', section).forEach(item => {
                const text = normalize(`${$('.item-name', item).textContent} ${$('.item-description', item).textContent}`);
                const hit = !searching || whole || combinedHit || (!combined && matches(text));
                item.classList.toggle('filtered-out', !hit);
                if (hit) {
                    found += 1;
                    item.classList.add('in');
                }
            });

            $$('.note, .combinado-bloque', section).forEach(element => element.classList.add('in'));
            section.classList.toggle('has-results', searching && found > 0);
            if (searching) total += found;
        });

        searchEmpty.hidden = !searching || total > 0;
        searchStatus.textContent = searching
            ? `${total} ${total === 1 ? 'resultado' : 'resultados'}`
            : '';

        if (searching && !wasSearching && barAnchor.getBoundingClientRect().top < 0) {
            window.scrollTo({ top: window.scrollY + barAnchor.getBoundingClientRect().top });
        }
        onScroll();
    }

    function openSearch() {
        searchPanel.hidden = false;
        searchToggle.setAttribute('aria-expanded', 'true');
        searchInput.focus({ preventScroll: true });
    }

    function closeSearch() {
        searchInput.value = '';
        runSearch();
        searchPanel.hidden = true;
        searchToggle.setAttribute('aria-expanded', 'false');
        moveIndicator(true);
    }

    searchToggle.hidden = false;
    searchToggle.addEventListener('click', () => {
        if (searchPanel.hidden) openSearch();
        else closeSearch();
    });
    $('.search-close').addEventListener('click', () => {
        closeSearch();
        searchToggle.focus({ preventScroll: true });
    });
    searchInput.addEventListener('input', runSearch);
    searchInput.addEventListener('keydown', event => {
        if (event.key === 'Enter') searchInput.blur();
        if (event.key === 'Escape') {
            event.preventDefault();
            closeSearch();
            searchToggle.focus({ preventScroll: true });
        }
    });

    /* ---------- Progreso y volver arriba ---------- */
    let ticking = false;
    function paintScroll() {
        ticking = false;
        const max = root.scrollHeight - window.innerHeight;
        progress.style.transform = `scaleX(${max > 0 ? Math.min(window.scrollY / max, 1) : 0})`;
        toTop.classList.toggle('visible', window.scrollY > 500);
        bar.classList.toggle('stuck', barAnchor.getBoundingClientRect().top < 0);
    }
    function onScroll() {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(paintScroll);
    }

    toTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: scrollBehavior() });
        tabs[ids.indexOf(current)].focus({ preventScroll: true });
    });

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', () => {
        moveIndicator(false);
        updateDots();
        onScroll();
    });
    window.addEventListener('load', () => moveIndicator(false));
    window.addEventListener('hashchange', () => showCategory(location.hash.slice(1), { scroll: true }));
    reducedMotion.addEventListener?.('change', updateMotion);

    /* ---------- Arranque ---------- */
    root.classList.add('js');
    updateMotion();
    const initial = location.hash.slice(1);
    showCategory(ids.includes(initial) ? initial : 'raciones');
    paintScroll();
})();
