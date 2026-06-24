

function gerarId(filmes) {
    return filmes.length === 0 ? 1 : Math.max(...filmes.map(f => f.id)) + 1;
}

// ===== RENDERIZAR TABELA =====
function renderizarTabela() {
    const tbody = document.getElementById('tabelaFilmes');
    const filmes = getFilmes();
    tbody.innerHTML = '';
    filmes.forEach(function (filme) {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${filme.id}</td>
            <td>${filme.titulo}</td>
            <td>${filme.diretor}</td>
            <td>${filme.ano}</td>
            <td>${filme.duracao}</td>
            <td style="text-align:center">${filme.destaque ? '⭐' : '—'}</td>
            <td><button class="btn-tabela-editar" onclick="carregarEdicao(${filme.id})">✏️ Editar</button></td>
        `;
        tbody.appendChild(tr);
    });
}

// ===== FEEDBACK =====
function mostrarFeedback(mensagem, tipo) {
    const el = document.getElementById('msgFeedback');
    el.className = tipo === 'sucesso' ? 'msg-sucesso' : 'msg-erro';
    el.textContent = mensagem;
    el.style.display = 'block';
    setTimeout(() => el.style.display = 'none', 3000);
}

// ===== LIMPAR =====
function limparFormulario() {
    document.getElementById('filmeIdEdicao').value = '';
    document.getElementById('inputTitulo').value = '';
    document.getElementById('inputAno').value = '';
    document.getElementById('inputDiretor').value = '';
    document.getElementById('inputDuracao').value = '';
    document.getElementById('inputSinopse').value = '';
    document.getElementById('inputImagem').value = '';
    document.getElementById('inputImagemCarrossel').value = '';
    document.getElementById('inputDestaque').checked = false;
}

// ===== INSERIR =====
function salvarFilme() {
    const titulo = document.getElementById('inputTitulo').value.trim();
    const ano = parseInt(document.getElementById('inputAno').value);
    const diretor = document.getElementById('inputDiretor').value.trim();
    const duracao = document.getElementById('inputDuracao').value.trim();
    const sinopse = document.getElementById('inputSinopse').value.trim();
    const imagem = document.getElementById('inputImagem').value.trim();
    const imagemCarrossel = document.getElementById('inputImagemCarrossel').value.trim() || imagem;
    const destaque = document.getElementById('inputDestaque').checked;

    if (!titulo || !ano || !diretor || !duracao || !sinopse || !imagem) {
        mostrarFeedback('Preencha todos os campos obrigatórios!', 'erro');
        return;
    }

    const filmes = getFilmes();
    filmes.push({ id: gerarId(filmes), titulo, ano, diretor, duracao, sinopse, imagem, imagemCarrossel, destaque, fotos: [] });
    salvarFilmes(filmes);
    mostrarFeedback('Filme inserido com sucesso!', 'sucesso');
    limparFormulario();
    renderizarTabela();
}

// ===== CARREGAR PARA EDIÇÃO =====
function carregarEdicao(id) {
    const filme = getFilmes().find(f => f.id === id);
    if (!filme) return;
    document.getElementById('filmeIdEdicao').value = filme.id;
    document.getElementById('inputTitulo').value = filme.titulo;
    document.getElementById('inputAno').value = filme.ano;
    document.getElementById('inputDiretor').value = filme.diretor;
    document.getElementById('inputDuracao').value = filme.duracao;
    document.getElementById('inputSinopse').value = filme.sinopse;
    document.getElementById('inputImagem').value = filme.imagem;
    document.getElementById('inputImagemCarrossel').value = filme.imagemCarrossel || '';
    document.getElementById('inputDestaque').checked = !!filme.destaque;
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ===== ALTERAR =====
function alterarFilme() {
    const idStr = document.getElementById('filmeIdEdicao').value;
    if (!idStr) { mostrarFeedback('Selecione um filme para alterar (clique em Editar na tabela).', 'erro'); return; }
    const id = parseInt(idStr);
    const titulo = document.getElementById('inputTitulo').value.trim();
    const ano = parseInt(document.getElementById('inputAno').value);
    const diretor = document.getElementById('inputDiretor').value.trim();
    const duracao = document.getElementById('inputDuracao').value.trim();
    const sinopse = document.getElementById('inputSinopse').value.trim();
    const imagem = document.getElementById('inputImagem').value.trim();
    const imagemCarrossel = document.getElementById('inputImagemCarrossel').value.trim() || imagem;
    const destaque = document.getElementById('inputDestaque').checked;

    if (!titulo || !ano || !diretor || !duracao || !sinopse || !imagem) {
        mostrarFeedback('Preencha todos os campos obrigatórios!', 'erro');
        return;
    }

    const filmes = getFilmes();
    const idx = filmes.findIndex(f => f.id === id);
    if (idx === -1) { mostrarFeedback('Filme não encontrado.', 'erro'); return; }
    filmes[idx] = { ...filmes[idx], titulo, ano, diretor, duracao, sinopse, imagem, imagemCarrossel, destaque };
    salvarFilmes(filmes);
    mostrarFeedback('Filme alterado com sucesso!', 'sucesso');
    limparFormulario();
    renderizarTabela();
}

// ===== EXCLUIR =====
function excluirFilme() {
    const idStr = document.getElementById('filmeIdEdicao').value;
    if (!idStr) { mostrarFeedback('Selecione um filme para excluir (clique em Editar na tabela).', 'erro'); return; }
    const id = parseInt(idStr);
    if (!confirm('Tem certeza que deseja excluir este filme?')) return;
    let filmes = getFilmes();
    filmes = filmes.filter(f => f.id !== id);
    salvarFilmes(filmes);
    mostrarFeedback('Filme excluído com sucesso!', 'sucesso');
    limparFormulario();
    renderizarTabela();
}

// ===== INIT =====
document.addEventListener('DOMContentLoaded', function () {
    exigirLogin();
    atualizarMenu();

    // Bloqueia acesso se não for admin
    const usuario = getUsuarioLogado();
    if (!usuario || !usuario.admin) {
        document.querySelector('main').innerHTML = `
            <div class="container py-5 text-center">
                <p style="color:#e88; font-size:1.1rem; margin-top:60px;">
                    🚫 Acesso restrito a administradores.
                </p>
                <a href="index.html" style="color:#c9a227;">← Voltar para o início</a>
            </div>`;
        return;
    }

    renderizarTabela();
});
