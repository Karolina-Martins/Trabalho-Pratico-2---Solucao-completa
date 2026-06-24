function obterIdDaURL() {
    const params = new URLSearchParams(window.location.search);
    const idParam = params.get('id');
    if (idParam) {
        localStorage.setItem('hp_filme_id', idParam);
        return parseInt(idParam);
    }
    const idLocal = localStorage.getItem('hp_filme_id');
    return idLocal ? parseInt(idLocal) : null;
}

function renderizarInfoGeral(filme) {
    document.title = filme.titulo + ' · Harry Potter';
    document.getElementById('detalheImagem').src = filme.imagem;
    document.getElementById('detalheImagem').alt = filme.titulo;
    document.getElementById('detalheAno').textContent = filme.ano;
    document.getElementById('detalheTitulo').textContent = filme.titulo;
    document.getElementById('detalheDiretor').textContent = filme.diretor;
    document.getElementById('detalheDuracao').textContent = filme.duracao;
    document.getElementById('detalheAnoDup').textContent = filme.ano;
    document.getElementById('detalheParte').textContent = 'Parte ' + filme.id;
    document.getElementById('detalheSinopse').textContent = filme.sinopse;
}

function renderizarFotos(filme) {
    const lista = document.getElementById('listaFotos');
    if (!filme.fotos || filme.fotos.length === 0) {
        lista.innerHTML = '<p class="text-muted">Nenhuma foto disponível.</p>';
        return;
    }
    filme.fotos.forEach(function (foto) {
        const col = document.createElement('div');
        col.className = 'col-6 col-md-3';
        col.innerHTML = `
            <div class="foto-card">
                <img src="${foto.src}" alt="${foto.titulo}"
                    onerror="this.style.background='#1a1a2e'; this.removeAttribute('src');"/>
                <p>${foto.titulo}</p>
            </div>
        `;
        lista.appendChild(col);
    });
}

function configurarBotaoFavorito(filmeId) {
    const btn = document.getElementById('btnFavoritoDetalhe');
    if (!btn) return;
    const usuario = getUsuarioLogado();
    if (!usuario) { btn.style.display = 'none'; return; }

    btn.style.display = 'inline-block';
    const atualizar = () => {
        const fav = isFavorito(filmeId);
        btn.textContent = fav ? '♥' : '♡';
        btn.classList.toggle('ativo', fav);
        btn.title = fav ? 'Remover dos favoritos' : 'Adicionar aos favoritos';
    };
    atualizar();
    btn.addEventListener('click', function () {
        toggleFavorito(filmeId);
        atualizar();
    });
}

document.addEventListener('DOMContentLoaded', function () {
    atualizarMenu();
    const id = obterIdDaURL();
    if (!id) { window.location.href = 'index.html'; return; }
    const filme = getFilmes().find(f => f.id === id);
    if (!filme) { window.location.href = 'index.html'; return; }
    renderizarInfoGeral(filme);
    renderizarFotos(filme);
    configurarBotaoFavorito(filme.id);
});
