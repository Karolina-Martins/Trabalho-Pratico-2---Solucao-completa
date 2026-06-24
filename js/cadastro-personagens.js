// ===== RENDERIZAR TABELA =====
function renderizarTabela() {
    const tbody = document.getElementById('tabelaPersonagens');
    const personagens = getPersonagens();
    tbody.innerHTML = '';
    personagens.forEach(function (p) {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td style="font-size:0.75rem; color:#888;">${p.id}</td>
            <td><strong style="color:#e8e0d0">${p.nome}</strong></td>
            <td>${p.ator || '—'}</td>
            <td><span class="casa-badge casa-${slugCasa(p.casa)}">${p.casa || '—'}</span></td>
            <td style="font-size:0.82rem">${p.filme || '—'}</td>
            <td>
                <button class="btn-tabela-editar" onclick="carregarEdicao('${p.id}')">✏️ Editar</button>
                <a href="detalhes-personagem.html?id=${p.id}" class="btn-tabela-editar" style="text-decoration:none; margin-left:4px">👁️ Ver</a>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function slugCasa(casa) {
    if (!casa) return '';
    return casa.toLowerCase().replace(/[^a-z]/g, '');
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
    document.getElementById('personagemIdEdicao').value = '';
    document.getElementById('inputNome').value = '';
    document.getElementById('inputAtor').value = '';
    document.getElementById('inputCasa').value = '';
    document.getElementById('inputFilme').value = '';
    document.getElementById('inputVarinha').value = '';
    document.getElementById('inputDescricao').value = '';
    document.getElementById('inputImagem').value = '';
}

function gerarId() {
    return 'p' + Date.now();
}

// ===== INSERIR =====
function salvarPersonagem() {
    const nome      = document.getElementById('inputNome').value.trim();
    const ator      = document.getElementById('inputAtor').value.trim();
    const casa      = document.getElementById('inputCasa').value;
    const filme     = document.getElementById('inputFilme').value.trim();
    const varinha   = document.getElementById('inputVarinha').value.trim();
    const descricao = document.getElementById('inputDescricao').value.trim();
    const imagem    = document.getElementById('inputImagem').value.trim();

    if (!nome || !descricao) {
        mostrarFeedback('Nome e Descrição são obrigatórios!', 'erro');
        return;
    }

    const personagens = getPersonagens();
    personagens.push({ id: gerarId(), nome, ator, casa, filme, varinha, descricao, imagem });
    salvarPersonagens(personagens);
    mostrarFeedback('Personagem inserido com sucesso!', 'sucesso');
    limparFormulario();
    renderizarTabela();
}

// ===== CARREGAR PARA EDIÇÃO =====
function carregarEdicao(id) {
    const p = getPersonagens().find(p => p.id === id);
    if (!p) return;
    document.getElementById('personagemIdEdicao').value = p.id;
    document.getElementById('inputNome').value      = p.nome || '';
    document.getElementById('inputAtor').value      = p.ator || '';
    document.getElementById('inputCasa').value      = p.casa || '';
    document.getElementById('inputFilme').value     = p.filme || '';
    document.getElementById('inputVarinha').value   = p.varinha || '';
    document.getElementById('inputDescricao').value = p.descricao || '';
    document.getElementById('inputImagem').value    = p.imagem || '';
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ===== ALTERAR =====
function alterarPersonagem() {
    const id = document.getElementById('personagemIdEdicao').value;
    if (!id) { mostrarFeedback('Selecione um personagem para alterar (clique em Editar na tabela).', 'erro'); return; }

    const nome      = document.getElementById('inputNome').value.trim();
    const ator      = document.getElementById('inputAtor').value.trim();
    const casa      = document.getElementById('inputCasa').value;
    const filme     = document.getElementById('inputFilme').value.trim();
    const varinha   = document.getElementById('inputVarinha').value.trim();
    const descricao = document.getElementById('inputDescricao').value.trim();
    const imagem    = document.getElementById('inputImagem').value.trim();

    if (!nome || !descricao) {
        mostrarFeedback('Nome e Descrição são obrigatórios!', 'erro');
        return;
    }

    const personagens = getPersonagens();
    const idx = personagens.findIndex(p => p.id === id);
    if (idx === -1) { mostrarFeedback('Personagem não encontrado.', 'erro'); return; }
    personagens[idx] = { ...personagens[idx], nome, ator, casa, filme, varinha, descricao, imagem };
    salvarPersonagens(personagens);
    mostrarFeedback('Personagem alterado com sucesso!', 'sucesso');
    limparFormulario();
    renderizarTabela();
}

// ===== EXCLUIR =====
function excluirPersonagem() {
    const id = document.getElementById('personagemIdEdicao').value;
    if (!id) { mostrarFeedback('Selecione um personagem para excluir (clique em Editar na tabela).', 'erro'); return; }
    if (!confirm('Tem certeza que deseja excluir este personagem?')) return;
    let personagens = getPersonagens();
    personagens = personagens.filter(p => p.id !== id);
    salvarPersonagens(personagens);
    mostrarFeedback('Personagem excluído com sucesso!', 'sucesso');
    limparFormulario();
    renderizarTabela();
}

// ===== INIT =====
document.addEventListener('DOMContentLoaded', function () {
    exigirLogin();

    // Menu extra para admins (personagens)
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

    atualizarMenuAdmin();
    renderizarTabela();
});

function atualizarMenuAdmin() {
    atualizarMenu();
    const linkAdminP = document.getElementById('linkAdminPersonagens');
    if (linkAdminP) linkAdminP.style.display = 'inline';
}