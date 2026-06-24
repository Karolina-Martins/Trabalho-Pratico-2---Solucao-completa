function obterIdDaURL() {
    const params = new URLSearchParams(window.location.search);
    return params.get('id') || null;
}

function corDaCasa(casa) {
    const mapa = {
        'Grifinória': '#ae0001',
        'Sonserina': '#1a472a',
        'Lufa-Lufa': '#ecb939',
        'Corvinal': '#0e1a40',
        'Sem casa': '#555'
    };
    return mapa[casa] || '#555';
}

function renderizarPersonagem(p) {
    document.title = p.nome + ' · Harry Potter';

    const img = document.getElementById('personagemImagem');
    if (p.imagem) {
        img.src = p.imagem;
        img.alt = p.nome;
    } else {
        img.style.display = 'none';
    }

    document.getElementById('personagemNome').textContent = p.nome;
    document.getElementById('personagemAtor').textContent  = p.ator    || '—';
    document.getElementById('personagemCasa').textContent  = p.casa    || '—';
    document.getElementById('personagemFilme').textContent = p.filme   || '—';
    document.getElementById('personagemVarinha').textContent = p.varinha || '—';
    document.getElementById('personagemDescricao').textContent = p.descricao || '';

    const badge = document.getElementById('personagemCasaBadge');
    if (p.casa) {
        badge.textContent = p.casa;
        badge.style.background = corDaCasa(p.casa);
    }
}

// Favoritos de personagens (chave separada)
function getFavoritosPersonagens() {
    const usuario = getUsuarioLogado();
    if (!usuario) return [];
    return JSON.parse(localStorage.getItem('hp_fav_p_' + usuario.login)) || [];
}

function salvarFavoritosPersonagens(favs) {
    const usuario = getUsuarioLogado();
    if (!usuario) return;
    localStorage.setItem('hp_fav_p_' + usuario.login, JSON.stringify(favs));
}

function isFavoritoPersonagem(id) {
    return getFavoritosPersonagens().includes(id);
}

function toggleFavoritoPersonagem(id) {
    if (!getUsuarioLogado()) { window.location.href = 'login.html'; return false; }
    const favs = getFavoritosPersonagens();
    const idx = favs.indexOf(id);
    if (idx === -1) favs.push(id);
    else favs.splice(idx, 1);
    salvarFavoritosPersonagens(favs);
    return idx === -1;
}

function configurarBotaoFavorito(personagemId) {
    const btn   = document.getElementById('btnFavoritoPersonagem');
    const label = document.getElementById('favoritoLabel');
    const usuario = getUsuarioLogado();

    if (!usuario) {
        btn.style.display   = 'none';
        label.style.display = 'none';
        return;
    }

    btn.style.display   = 'inline-block';
    label.style.display = 'inline';

    const atualizar = () => {
        const fav = isFavoritoPersonagem(personagemId);
        btn.textContent = fav ? '♥' : '♡';
        btn.classList.toggle('ativo', fav);
        btn.title = fav ? 'Remover dos favoritos' : 'Adicionar aos favoritos';
        label.textContent = fav ? 'Nos favoritos' : 'Adicionar aos favoritos';
    };

    atualizar();
    btn.addEventListener('click', function () {
        toggleFavoritoPersonagem(personagemId);
        atualizar();
    });
}

document.addEventListener('DOMContentLoaded', function () {
    atualizarMenu();

    // Mostra link admin de personagens se for admin
    const usuario = getUsuarioLogado();
    if (usuario && usuario.admin) {
        const linkAdminP = document.getElementById('linkAdminPersonagens');
        if (linkAdminP) linkAdminP.style.display = 'inline';
    }

    const id = obterIdDaURL();
    if (!id) { window.location.href = 'index.html'; return; }

    const personagens = getPersonagens();
    const p = personagens.find(p => p.id === id);
    if (!p) {
        document.getElementById('secaoPersonagem').innerHTML = `
            <div class="text-center py-5">
                <p style="color:#e88;">Personagem não encontrado.</p>
                <a href="index.html" style="color:#c9a227;">← Voltar</a>
            </div>`;
        return;
    }

    renderizarPersonagem(p);
    configurarBotaoFavorito(p.id);
});