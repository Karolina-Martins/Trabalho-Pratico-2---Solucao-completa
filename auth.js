function getUsuarios() {
    return JSON.parse(localStorage.getItem('hp_usuarios')) || [];
}

function salvarUsuarios(usuarios) {
    localStorage.setItem('hp_usuarios', JSON.stringify(usuarios));
}

// NOVO: Inicializa o administrador padrão caso o sistema esteja vazio
function inicializarAdminPadrao() {
    const usuarios = getUsuarios();
    if (usuarios.length === 0) {
        usuarios.push({
            id: "187cb7e5-e097-4224-8bc7-b610c855e2b1",
            login: "admin",
            senha: "123",
            nome: "Administrador do Sistema",
            email: "admin@abc.com",
            admin: true
        });
        salvarUsuarios(usuarios);
    }
}

function cadastrarUsuario(login, nome, email, senha) {
    const usuarios = getUsuarios();
    if (usuarios.find(u => u.login === login)) {
        return { sucesso: false, mensagem: 'Usuário já cadastrado!' };
    }
    usuarios.push({ login, nome, email, senha, admin: false });
    salvarUsuarios(usuarios);
    return { sucesso: true };
}

function fazerLogin(login, senha) {
    const usuarios = getUsuarios();
    const usuario = usuarios.find(u => u.login === login && u.senha === senha);
    if (!usuario) return { sucesso: false, mensagem: 'Login ou senha incorretos!' };
    sessionStorage.setItem('hp_usuario_logado', JSON.stringify(usuario));
    return { sucesso: true, usuario };
}

function getUsuarioLogado() {
    return JSON.parse(sessionStorage.getItem('hp_usuario_logado'));
}

function fazerLogout() {
    sessionStorage.removeItem('hp_usuario_logado');
    window.location.href = 'index.html';
}

function exigirLogin() {
    if (!getUsuarioLogado()) {
        window.location.href = 'login.html';
    }
}

function atualizarMenu() {
    const usuario = getUsuarioLogado();
    const linkLogin     = document.getElementById('linkLogin');
    const linkCadastroU = document.getElementById('linkCadastroU');
    const linkFavoritos = document.getElementById('linkFavoritos');
    const linkLogout    = document.getElementById('linkLogout');
    const nomeUsuario   = document.getElementById('nomeUsuario');
    const linkAdmin     = document.getElementById('linkAdmin');
    // ADICIONADO: Mapeia o novo link do menu de personagens
    const linkAdminPersonagens = document.getElementById('linkAdminPersonagens');

    if (usuario) {
        if (linkLogin)     linkLogin.style.display     = 'none';
        if (linkCadastroU) linkCadastroU.style.display = 'none';
        if (linkFavoritos) linkFavoritos.style.display = 'inline';
        if (linkLogout)    linkLogout.style.display    = 'inline';
        if (nomeUsuario)   nomeUsuario.textContent     = '⚡ ' + usuario.nome;
        
        // Controle de exibição dos menus de Admin
        const statusAdmin = usuario.admin ? 'inline' : 'none';
        if (linkAdmin)             linkAdmin.style.display = statusAdmin;
        if (linkAdminPersonagens)  linkAdminPersonagens.style.display = statusAdmin;
    } else {
        if (linkLogin)     linkLogin.style.display     = 'inline';
        if (linkCadastroU) linkCadastroU.style.display = 'inline';
        if (linkFavoritos) linkFavoritos.style.display = 'none';
        if (linkLogout)    linkLogout.style.display    = 'none';
        if (nomeUsuario)   nomeUsuario.textContent     = '';
        if (linkAdmin)     linkAdmin.style.display     = 'none';
        // ADICIONADO: Garante que o menu suma se o usuário deslogar
        if (linkAdminPersonagens)  linkAdminPersonagens.style.display = 'none';
    }
}

function getFavoritosDoUsuario() {
    const usuario = getUsuarioLogado();
    if (!usuario) return [];
    return JSON.parse(localStorage.getItem('hp_fav_' + usuario.login)) || [];
}

function getPersonagens() {
    return JSON.parse(localStorage.getItem('hp_personagens')) || [];
}

function salvarPersonagens(personagens) {
    localStorage.setItem('hp_personagens', JSON.stringify(personagens));
}

function isFavorito(filmeId) {
    const favoritos = getFavoritosDoUsuario();
    return favoritos.includes(filmeId);
}

function toggleFavorito(filmeId) {
    const usuario = getUsuarioLogado();
    if (!usuario) return false;
    let favoritos = getFavoritosDoUsuario();
    const idx = favoritos.indexOf(filmeId);
    if (idx === -1) {
        favoritos.push(filmeId);
        localStorage.setItem('hp_fav_' + usuario.login, JSON.stringify(favoritos));
        return true;
    } else {
        favoritos.splice(idx, 1);
        localStorage.setItem('hp_fav_' + usuario.login, JSON.stringify(favoritos));
        return false;
    }
}

function getFilmes() {
    const salvos = localStorage.getItem('hp_filmes');
    return salvos ? JSON.parse(salvos) : JSON.parse(JSON.stringify(dados.filmes));
}

function salvarFilmes(filmes) {
    localStorage.setItem('hp_filmes', JSON.stringify(filmes));
}
