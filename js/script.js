function renderizarSlides(filmes) {
    const indicadores = document.getElementById('carrosselIndicadores');
    const inner = document.getElementById('carrosselInner');
    const destaques = filmes.filter(f => f.destaque);

    destaques.forEach(function (filme, index) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.setAttribute('data-bs-target', '#heroCarrossel');
        btn.setAttribute('data-bs-slide-to', index);
        if (index === 0) btn.classList.add('active');
        indicadores.appendChild(btn);

        const item = document.createElement('div');
        item.className = 'carousel-item h-100' + (index === 0 ? ' active' : '');
        item.innerHTML = `
            <img src="${filme.imagemCarrossel}" class="hero-img" alt="${filme.titulo}"/>
            <div class="carousel-caption d-none d-md-block hero-caption">
                <a href="detalhes.html?id=${filme.id}" class="slide-link"
                   onclick="localStorage.setItem('hp_filme_id',${filme.id})">
                    <h2>${filme.titulo}</h2>
                    <p>${filme.sinopse.substring(0, 120)}...</p>
                </a>
            </div>
        `;
        inner.appendChild(item);
    });

    const carouselEl = document.getElementById('heroCarrossel');
    if (carouselEl) {
        new bootstrap.Carousel(carouselEl, { interval: 4000, ride: true, wrap: true, touch: true }).cycle();
    }
}

function renderizarFilmes(filmes) {
    const lista = document.getElementById('listaFilmes');
    lista.innerHTML = '';

    if (filmes.length === 0) {
        lista.innerHTML = `<div class="col-12 text-center py-5">
            <p style="color:#c9a227; font-size:1.1rem;">⚡ Nenhum filme encontrado para essa busca.</p>
        </div>`;
        return;
    }

    const usuarioLogado = getUsuarioLogado();

    filmes.forEach(function (filme, index) {
        const favorito = usuarioLogado && isFavorito(filme.id);
        const coracao = usuarioLogado
            ? `<button class="btn-coracao ${favorito ? 'ativo' : ''}"
                       onclick="clicarCoracao(event, ${filme.id}, this)"
                       title="${favorito ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}">
                   ${favorito ? '♥' : '♡'}
               </button>`
            : '';

        const col = document.createElement('div');
        col.className = 'col-6 col-md-3';
        col.innerHTML = `
            <div class="filme-card-wrapper">
                <a href="detalhes.html?id=${filme.id}" class="filme-card filme-card-animar"
                   onclick="localStorage.setItem('hp_filme_id',${filme.id})">
                    <img src="${filme.imagem}" alt="${filme.titulo}"
                         onerror="this.style.background='#1a1a2e'; this.removeAttribute('src');"/>
                    <p>${filme.titulo}</p>
                </a>
                ${coracao}
            </div>
        `;
        col.querySelector('.filme-card').style.animationDelay = (index * 80) + 'ms';
        lista.appendChild(col);
    });
}

function clicarCoracao(event, filmeId, btn) {
    event.preventDefault();
    event.stopPropagation();
    const adicionado = toggleFavorito(filmeId);
    btn.textContent = adicionado ? '♥' : '♡';
    btn.classList.toggle('ativo', adicionado);
    btn.title = adicionado ? 'Remover dos favoritos' : 'Adicionar aos favoritos';
}

function ativarPesquisa(filmes) {
    const input = document.querySelector("input[type='search']");
    if (!input) return;
    input.addEventListener('input', function () {
        const termo = input.value.toLowerCase().trim();
        let filtrados = filmes.filter(f =>
            f.titulo.toLowerCase().includes(termo) ||
            f.diretor.toLowerCase().includes(termo) ||
            String(f.ano).includes(termo)
        );
        filtrados = ordenar(filtrados, document.getElementById('ordenacao').value);
        renderizarFilmes(filtrados);
        if (termo.length > 0) document.getElementById('filmes').scrollIntoView({ behavior: 'smooth' });
    });
}

function ordenar(filmes, criterio) {
    const c = [...filmes];
    if (criterio === 'ano-asc')  c.sort((a, b) => a.ano - b.ano);
    else if (criterio === 'ano-desc') c.sort((a, b) => b.ano - a.ano);
    else if (criterio === 'az')  c.sort((a, b) => a.titulo.localeCompare(b.titulo));
    else if (criterio === 'za')  c.sort((a, b) => b.titulo.localeCompare(a.titulo));
    return c;
}

function ativarOrdenacao(filmes) {
    const select = document.getElementById('ordenacao');
    if (!select) return;
    select.addEventListener('change', function () {
        const termo = document.querySelector("input[type='search']").value.toLowerCase().trim();
        let filtrados = filmes.filter(f =>
            f.titulo.toLowerCase().includes(termo) ||
            f.diretor.toLowerCase().includes(termo) ||
            String(f.ano).includes(termo)
        );
        renderizarFilmes(ordenar(filtrados, select.value));
    });
}

function renderizarGrafico(filmes) {
    const canvas = document.getElementById('graficoFilmes');
    if (!canvas || typeof Chart === 'undefined') return;

    const labels = filmes.map(f => f.titulo.replace('Harry Potter e as ', '').replace('Harry Potter e ', ''));
    const duracoes = filmes.map(f => parseInt(f.duracao));

    new Chart(canvas, {
        type: 'bar',
        data: {
            labels,
            datasets: [{
                label: 'Duração (min)',
                data: duracoes,
                backgroundColor: 'rgba(201,162,39,0.35)',
                borderColor: '#c9a227',
                borderWidth: 2,
                borderRadius: 4,
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            onClick: function (evt, elements) {
                if (elements.length > 0) {
                    const filme = filmes[elements[0].index];
                    localStorage.setItem('hp_filme_id', filme.id);
                    window.location.href = 'detalhes.html?id=' + filme.id;
                }
            },
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        title: (items) => filmes[items[0].dataIndex].titulo,
                        label: (item) => ['⏱️ ' + item.raw + ' min', '📅 ' + filmes[item.dataIndex].ano]
                    },
                    backgroundColor: 'rgba(10,5,20,0.92)',
                    titleColor: '#c9a227',
                    bodyColor: '#f4ecd8',
                    borderColor: '#c9a227',
                    borderWidth: 1,
                }
            },
            scales: {
                x: { ticks: { color: '#c9a227', font: { size: 10 }, maxRotation: 35 }, grid: { color: 'rgba(201,162,39,0.08)' } },
                y: {
                    ticks: { color: '#c9a227' }, grid: { color: 'rgba(201,162,39,0.12)' },
                    min: 120,
                    title: { display: true, text: 'Duração (min)', color: '#c9a227', font: { size: 11 } }
                }
            }
        }
    });
}

function ativarVoltarAoTopo() {
    const btn = document.getElementById('btnTopo');
    if (!btn) return;
    window.addEventListener('scroll', () => btn.classList.toggle('visivel', window.scrollY > 400));
    btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

function renderizarFooter(autora) {
    const el = document.getElementById('footerAutora');
    if (el) el.textContent = autora.nome + ' — ' + autora.curso;
}

document.addEventListener('DOMContentLoaded', function () {
    atualizarMenu();
    const filmes = getFilmes();
    renderizarSlides(filmes);
    renderizarFilmes(filmes);
    renderizarFooter(dados.autora);
    renderizarGrafico(filmes);
    ativarPesquisa(filmes);
    ativarOrdenacao(filmes);
    ativarVoltarAoTopo();
});
