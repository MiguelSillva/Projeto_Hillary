document.addEventListener('DOMContentLoaded', () => {
    // --- CONFIGURAÇÕES INICIAIS ---
    const horariosDeTrabalho = [
        "09:00", "10:00", "11:00", "12:00",
        "14:00", "15:00", "16:00", "17:00", "18:00"
    ];

    // --- SELEÇÃO DE ELEMENTOS DO DOM ---
    const secaoCadastro = document.getElementById('secao-cadastro');
    const secaoAgendamento = document.getElementById('secao-agendamento');
    const secaoConfirmacao = document.getElementById('secao-confirmacao');

    const formCadastro = document.getElementById('form-cadastro');
    const formAgendamento = document.getElementById('form-agendamento');

    const inputNome = document.getElementById('nome');
    const inputTelefone = document.getElementById('telefone');
    const inputData = document.getElementById('data');

    const mensagemBoasVindas = document.getElementById('mensagem-boas-vindas');
    const horariosContainer = document.getElementById('horarios-container');
    const horariosPlaceholder = document.getElementById('horarios-placeholder');
    const btnConfirmarAgendamento = document.getElementById('btn-confirmar-agendamento');
    
    const corpoTabela = document.getElementById('corpo-tabela');
    const btnExportarCSV = document.getElementById('btn-exportar-csv');
    const resumoAgendamento = document.getElementById('resumo-agendamento');

    // --- ESTADO DA APLICAÇÃO ---
    let agendamentos = JSON.parse(localStorage.getItem('agendamentos')) || [];
    let dadosUsuarioAtual = {};
    let horarioSelecionado = null;

    // --- INICIALIZAÇÃO ---
    const hoje = new Date();
    hoje.setDate(hoje.getDate()); // Garante que a data mínima é hoje
    inputData.setAttribute('min', hoje.toISOString().split('T')[0]);

    // --- FUNÇÕES PRINCIPAIS ---

    // Passo 1: Lidar com o cadastro do cliente
    formCadastro.addEventListener('submit', (e) => {
        e.preventDefault();
        dadosUsuarioAtual = {
            nome: inputNome.value,
            telefone: inputTelefone.value
        };
        mensagemBoasVindas.textContent = `Olá, ${dadosUsuarioAtual.nome}! Agora escolha a melhor data e hora para você.`;
        secaoCadastro.classList.add('hidden');
        secaoAgendamento.classList.remove('hidden');
    });

    // Passo 2.1: Gerar horários quando uma data é selecionada
    inputData.addEventListener('change', () => {
        const dataEscolhida = inputData.value;
        if (!dataEscolhida) {
            horariosContainer.innerHTML = `<p id="horarios-placeholder">Por favor, selecione uma data para ver os horários.</p>`;
            return;
        }
        gerarHorariosDisponiveis(dataEscolhida);
    });

    function gerarHorariosDisponiveis(data) {
        horariosContainer.innerHTML = ''; // Limpa os horários anteriores
        horarioSelecionado = null;
        btnConfirmarAgendamento.disabled = true;

        const agendamentosNestaData = agendamentos.filter(ag => ag.data === data).map(ag => ag.hora);

        horariosDeTrabalho.forEach(horario => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.textContent = horario;
            btn.classList.add('horario-btn');

            if (agendamentosNestaData.includes(horario)) {
                btn.classList.add('ocupado');
                btn.disabled = true;
            } else {
                btn.addEventListener('click', () => {
                    // Remove a seleção de qualquer outro botão
                    document.querySelectorAll('.horario-btn.selecionado').forEach(b => b.classList.remove('selecionado'));
                    
                    // Adiciona a seleção ao botão clicado
                    btn.classList.add('selecionado');
                    horarioSelecionado = horario;
                    btnConfirmarAgendamento.disabled = false;
                });
            }
            horariosContainer.appendChild(btn);
        });
    }

    // Passo 2.2: Lidar com o envio do formulário de agendamento
    formAgendamento.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!inputData.value || !horarioSelecionado) {
            alert("Por favor, selecione uma data e um horário.");
            return;
        }

        const agendamentoCompleto = {
            ...dadosUsuarioAtual,
            data: inputData.value,
            hora: horarioSelecionado,
            id: Date.now()
        };
        
        agendamentos.push(agendamentoCompleto);
        localStorage.setItem('agendamentos', JSON.stringify(agendamentos));
        
        const dataFormatada = new Date(agendamentoCompleto.data + 'T00:00:00').toLocaleDateString('pt-BR');
        resumoAgendamento.textContent = `Seu horário foi confirmado para ${dataFormatada} às ${agendamentoCompleto.hora}.`;

        secaoAgendamento.classList.add('hidden');
        secaoConfirmacao.classList.remove('hidden');

        renderizarTabela();

        setTimeout(resetarFluxo, 8000);
    });
    
    // --- FUNÇÕES AUXILIARES ---

    function resetarFluxo() {
        secaoConfirmacao.classList.add('hidden');
        secaoCadastro.classList.remove('hidden');
        formCadastro.reset();
        formAgendamento.reset();
        horariosContainer.innerHTML = `<p id="horarios-placeholder">Por favor, selecione uma data para ver os horários.</p>`;
        btnConfirmarAgendamento.disabled = true;
        dadosUsuarioAtual = {};
        horarioSelecionado = null;
    }

    function renderizarTabela() {
        corpoTabela.innerHTML = '';
        if (agendamentos.length === 0) {
            corpoTabela.innerHTML = '<tr><td colspan="4">Nenhum agendamento encontrado.</td></tr>';
            return;
        }
        
        // Ordena os agendamentos por data e hora antes de renderizar
        const agendamentosOrdenados = [...agendamentos].sort((a, b) => {
            const dataHoraA = new Date(`${a.data}T${a.hora}`);
            const dataHoraB = new Date(`${b.data}T${b.hora}`);
            return dataHoraA - dataHoraB;
        });

        agendamentosOrdenados.forEach(ag => {
            const tr = document.createElement('tr');
            const dataObj = new Date(ag.data + 'T00:00:00');
            const dataFormatada = dataObj.toLocaleDateString('pt-BR');
            tr.innerHTML = `
                <td>${ag.nome}</td>
                <td>${ag.telefone}</td>
                <td>${dataFormatada}</td>
                <td>${ag.hora}</td>
            `;
            corpoTabela.appendChild(tr);
        });
    }

    btnExportarCSV.addEventListener('click', () => {
        if (agendamentos.length === 0) {
            alert("Não há agendamentos para exportar.");
            return;
        }

        const headers = 'Nome;Telefone;Data;Hora\n';
        const csvContent = agendamentos.map(ag => {
            const dataObj = new Date(ag.data + 'T00:00:00');
            const dataFormatada = dataObj.toLocaleDateString('pt-BR');
            return `"${ag.nome}";"${ag.telefone}";"${dataFormatada}";"${ag.hora}"`;
        }).join('\n');

        const BOM = '\uFEFF';
        const csvFinal = BOM + headers + csvContent;

        const blob = new Blob([csvFinal], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', 'agendamentos_nail_designer.csv');
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    });

    // Máscara para telefone
    inputTelefone.addEventListener('input', (e) => {
        let value = e.target.value.replace(/\D/g, '');
        value = value.replace(/^(\d{2})(\d)/g, '($1) $2');
        value = value.replace(/(\d{5})(\d)/, '$1-$2');
        e.target.value = value.slice(0, 15);
    });

    // Renderiza a tabela inicial
    renderizarTabela();
});