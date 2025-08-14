document.addEventListener('DOMContentLoaded', () => {
    // =====================================================================
    // COLE AQUI O SEU CÓDIGO de configuração do Firebase que você copiou
    // =====================================================================
    const firebaseConfig = {
        apiKey: "AIzaSyC1WGDe6rAc38K9kW0hpzDAmIC5beUdBso",
        authDomain: "hillary-projeto.firebaseapp.com",
        projectId: "hillary-projeto",
        storageBucket: "hillary-projeto.firebasestorage.app",
        messagingSenderId: "937444059910",
        appId: "1:937444059910:web:4f4dacfaceca384467cc87",
        measurementId: "G-DQFM2M8VYE"
    };
    // =====================================================================

    // Inicializa o Firebase
    firebase.initializeApp(firebaseConfig);
    const db = firebase.firestore();

    const horariosDeTrabalho = ["09:00", "10:00", "11:00", "12:00", "14:00", "15:00", "16:00", "17:00", "18:00"];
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
    const btnConfirmarAgendamento = document.getElementById('btn-confirmar-agendamento');
    const resumoAgendamento = document.getElementById('resumo-agendamento');

    let dadosUsuarioAtual = {};
    let horarioSelecionado = null;

    const hoje = new Date();
    hoje.setDate(hoje.getDate());
    inputData.setAttribute('min', hoje.toISOString().split('T')[0]);

    formCadastro.addEventListener('submit', (e) => {
        e.preventDefault();
        dadosUsuarioAtual = { nome: inputNome.value, telefone: inputTelefone.value };
        mensagemBoasVindas.textContent = `Olá, ${dadosUsuarioAtual.nome}! Agora escolha a melhor data e hora para você.`;
        secaoCadastro.classList.add('hidden');
        secaoAgendamento.classList.remove('hidden');
    });

    inputData.addEventListener('change', () => {
        const dataEscolhida = inputData.value;
        if (dataEscolhida) {
            gerarHorariosDisponiveis(dataEscolhida);
        }
    });

    async function gerarHorariosDisponiveis(data) {
        horariosContainer.innerHTML = 'Carregando horários...';
        horarioSelecionado = null;
        btnConfirmarAgendamento.disabled = true;

        // Busca no Firebase os agendamentos para a data escolhida
        const agendamentosSnapshot = await db.collection('agendamentos').where('data', '==', data).get();
        const agendamentosNestaData = agendamentosSnapshot.docs.map(doc => doc.data().hora);

        horariosContainer.innerHTML = '';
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
                    document.querySelectorAll('.horario-btn.selecionado').forEach(b => b.classList.remove('selecionado'));
                    btn.classList.add('selecionado');
                    horarioSelecionado = horario;
                    btnConfirmarAgendamento.disabled = false;
                });
            }
            horariosContainer.appendChild(btn);
        });
         if (horariosContainer.innerHTML === '') {
            horariosContainer.innerHTML = '<p>Não há horários disponíveis para este dia.</p>';
        }
    }

    formAgendamento.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!inputData.value || !horarioSelecionado) {
            alert("Por favor, selecione uma data e um horário.");
            return;
        }

        const agendamentoCompleto = { ...dadosUsuarioAtual, data: inputData.value, hora: horarioSelecionado };
        
        try {
            // Salva o agendamento no Firebase
            await db.collection('agendamentos').add(agendamentoCompleto);
            
            const dataFormatada = new Date(agendamentoCompleto.data + 'T00:00:00').toLocaleDateString('pt-BR');
            resumoAgendamento.textContent = `Seu horário foi confirmado para ${dataFormatada} às ${agendamentoCompleto.hora}.`;

            secaoAgendamento.classList.add('hidden');
            secaoConfirmacao.classList.remove('hidden');

            setTimeout(() => window.location.reload(), 10000); // Recarrega a página para um novo agendamento
        } catch (error) {
            console.error("Erro ao salvar agendamento: ", error);
            alert("Ocorreu um erro ao tentar agendar. Por favor, tente novamente.");
        }
    });

    inputTelefone.addEventListener('input', (e) => {
        let value = e.target.value.replace(/\D/g, '');
        value = value.replace(/^(\d{2})(\d)/g, '($1) $2');
        value = value.replace(/(\d{5})(\d)/, '$1-$2');
        e.target.value = value.slice(0, 15);
    });
});