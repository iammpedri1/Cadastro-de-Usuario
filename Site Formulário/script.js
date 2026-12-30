const CHAVE_STORAGE = 'formulario_crud';
let usuarios = [];
let codigoAtual = '';

document.addEventListener('DOMContentLoaded', () => {
    carregarDados();
    atualizarTabela();
    gerarCodigo();

    document.getElementById('formCadastro').addEventListener('submit', salvarCadastro);
    document.getElementById('btnLimpar').addEventListener('click', limparFormulario);
    document.getElementById('btnNovoCodigo').addEventListener('click', gerarCodigo);
    document.getElementById('user-list').addEventListener('click', tratarAcaoTabela);
    document.getElementById('busca').addEventListener('input', atualizarTabela);

    document.getElementById('cpf').addEventListener('input', event => formatarCPF(event.target));
    document.getElementById('rg').addEventListener('input', event => formatarRG(event.target));
    document.getElementById('telefoneFixo').addEventListener('input', event => formatarTelefone(event.target, 10));
    document.getElementById('celular').addEventListener('input', event => formatarTelefone(event.target, 11));
    document.getElementById('cep').addEventListener('input', event => formatarCEP(event.target));
});

function carregarDados() {
    try {
        const dados = JSON.parse(localStorage.getItem(CHAVE_STORAGE) || '[]');
        usuarios = Array.isArray(dados)
            ? dados.filter(item => item && typeof item === 'object' && item.id).map(item => ({ ...item, id: String(item.id) }))
            : [];
    } catch {
        usuarios = [];
    }
}

function salvarStorage() {
    try {
        localStorage.setItem(CHAVE_STORAGE, JSON.stringify(usuarios));
        return true;
    } catch {
        return false;
    }
}

function atualizarTabela() {
    const tbody = document.getElementById('user-list');
    const contador = document.getElementById('record-count');
    const termo = document.getElementById('busca').value.trim().toLowerCase();
    const visiveis = usuarios.filter(usuario => !termo || [usuario.nome, usuario.cpf, usuario.email].some(valor => String(valor ?? '').toLowerCase().includes(termo)));
    contador.textContent = termo
        ? `${visiveis.length} de ${usuarios.length} registros`
        : `${usuarios.length} ${usuarios.length === 1 ? 'registro' : 'registros'}`;
    tbody.replaceChildren();

    if (!visiveis.length) {
        const linha = document.createElement('tr');
        linha.innerHTML = `<td colspan="5" class="empty-msg">${termo ? 'Nenhum usuário encontrado para essa busca.' : 'Nenhum registro encontrado.'}</td>`;
        tbody.appendChild(linha);
        return;
    }

    visiveis.forEach(usuario => {
        const linha = document.createElement('tr');
        linha.innerHTML = `<td>${escaparHTML(usuario.nome)}</td><td>${escaparHTML(usuario.cpf)}</td><td>${escaparHTML(usuario.rg)}</td><td>${escaparHTML(usuario.email)}</td><td><button type="button" class="btn-edit" data-action="edit" data-id="${escaparHTML(usuario.id)}">Editar</button><button type="button" class="btn-delete" data-action="delete" data-id="${escaparHTML(usuario.id)}">Excluir</button></td>`;
        tbody.appendChild(linha);
    });
}

function tratarAcaoTabela(event) {
    const botao = event.target.closest('button[data-action]');
    if (!botao) return;
    if (botao.dataset.action === 'edit') editarUsuario(botao.dataset.id);
    else excluirUsuario(botao.dataset.id);
}

function formatarCPF(campo) { campo.value = campo.value.replace(/\D/g, '').slice(0, 11).replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2'); }
function formatarRG(campo) { campo.value = campo.value.replace(/\D/g, '').slice(0, 9).replace(/(\d{2})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2'); }
function formatarTelefone(campo, maximoDigitos) { const valor = campo.value.replace(/\D/g, '').slice(0, maximoDigitos); campo.value = valor.replace(/(\d{2})(\d)/, '($1) $2').replace(/(\d{4,5})(\d{4})$/, '$1-$2'); }
function formatarCEP(campo) { campo.value = campo.value.replace(/\D/g, '').slice(0, 8).replace(/(\d{5})(\d)/, '$1-$2'); }

function salvarCadastro(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const status = document.getElementById('form-status');
    status.className = 'form-status';
    status.textContent = '';

    if (!form.checkValidity()) { form.reportValidity(); return; }
    const incompleto = [['cpf', 14], ['rg', 12], ['telefoneFixo', 14], ['celular', 15], ['cep', 9]]
        .find(([campo, tamanho]) => document.getElementById(campo).value.length < tamanho);
    if (incompleto) {
        status.textContent = 'Confira CPF, RG, telefones e CEP: algum campo está incompleto.';
        status.classList.add('error');
        document.getElementById(incompleto[0]).focus();
        return;
    }
    if (document.getElementById('senha').value !== document.getElementById('confirmaSenha').value) {
        status.textContent = 'As senhas não coincidem. Confira os campos e tente novamente.';
        status.classList.add('error');
        document.getElementById('confirmaSenha').focus();
        return;
    }

    if (!document.getElementById('userId').value && document.getElementById('captchaInput').value.trim().toUpperCase() !== codigoAtual) {
        status.textContent = 'Código de verificação incorreto. Confira o código e tente novamente.';
        status.classList.add('error');
        gerarCodigo();
        document.getElementById('captchaInput').focus();
        return;
    }

    const usuario = Object.fromEntries(['nome', 'cpf', 'rg', 'orgaoExpedidor', 'telefoneFixo', 'celular', 'endereco', 'complemento', 'bairro', 'estado', 'cidade', 'cep', 'email'].map(campo => [campo, document.getElementById(campo).value.trim()]));
    usuario.id = document.getElementById('userId').value || Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    const duplicado = usuarios.some(item => item.id !== usuario.id && (item.cpf === usuario.cpf || String(item.email ?? '').toLowerCase() === usuario.email.toLowerCase()));
    if (duplicado) {
        status.textContent = 'Já existe um cadastro com esse CPF ou e-mail.';
        status.classList.add('error');
        return;
    }
    const indice = usuarios.findIndex(item => item.id === usuario.id);
    const anterior = indice >= 0 ? usuarios[indice] : null;
    if (indice >= 0) usuarios.splice(indice, 1, usuario);
    else usuarios.push(usuario);
    if (!salvarStorage()) {
        if (anterior) usuarios[indice] = anterior;
        else usuarios.pop();
        status.textContent = 'Não foi possível salvar no navegador. Tente novamente.';
        status.classList.add('error');
        return;
    }
    document.getElementById('busca').value = '';
    atualizarTabela();
    status.textContent = indice >= 0 ? 'Cadastro atualizado com sucesso.' : 'Cadastro salvo com sucesso.';
    limparFormulario(false);
}

function editarUsuario(id) {
    const usuario = usuarios.find(item => item.id === id);
    if (!usuario) return;
    Object.entries(usuario).forEach(([campo, valor]) => {
        const elemento = document.getElementById(campo);
        if (elemento) elemento.value = valor;
    });
    document.getElementById('userId').value = usuario.id;
    ['senha', 'confirmaSenha', 'captchaInput'].forEach(id => document.getElementById(id).value = '');
    const status = document.getElementById('form-status');
    status.className = 'form-status';
    status.textContent = '';
    definirModoEdicao(true);
    document.getElementById('btnSubmit').textContent = 'Atualizar';
    document.getElementById('nome').focus();
}

function excluirUsuario(id) {
    if (!usuarios.some(usuario => usuario.id === id)) return;
    if (!window.confirm('Deseja realmente excluir este usuário?')) return;
    const anteriores = usuarios;
    usuarios = usuarios.filter(usuario => usuario.id !== id);
    const status = document.getElementById('form-status');
    status.className = 'form-status';
    if (!salvarStorage()) {
        usuarios = anteriores;
        status.textContent = 'Não foi possível excluir no navegador. Tente novamente.';
        status.classList.add('error');
        return;
    }
    if (document.getElementById('userId').value === id) limparFormulario(false);
    atualizarTabela();
    status.textContent = 'Cadastro excluído.';
}

function limparFormulario(mostrarMensagem = true) {
    document.getElementById('formCadastro').reset();
    document.getElementById('userId').value = '';
    definirModoEdicao(false);
    document.getElementById('btnSubmit').textContent = 'Enviar';
    const status = document.getElementById('form-status');
    status.className = 'form-status';
    if (mostrarMensagem) status.textContent = 'Formulário limpo.';
    gerarCodigo();
}

function gerarCodigo() {
    const caracteres = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    codigoAtual = Array.from({ length: 5 }, () => caracteres[Math.floor(Math.random() * caracteres.length)]).join('');
    document.getElementById('codigoVerificacao').textContent = codigoAtual;
    document.getElementById('captchaInput').value = '';
}

function definirModoEdicao(estaEditando) {
    // A senha não é guardada, então não dá para alterá-la na edição.
    ['senha', 'confirmaSenha'].forEach(id => {
        const campo = document.getElementById(id);
        campo.disabled = estaEditando;
        campo.required = !estaEditando;
    });
    document.getElementById('captchaInput').required = !estaEditando;
}

function escaparHTML(valor) { return String(valor ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;'); }
