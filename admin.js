document.addEventListener('DOMContentLoaded', () => {
    // =====================================================================
    // COLE AQUI O MESMO CÓDIGO de configuração do Firebase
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

    const corpoTabela = document.getElementById('corpo-tabela');
    const btnExportarCSV = document.getElementById('btn-exportar-csv');
    let agendamentosCache = []; // Guarda os agendamentos para exportação

    async function renderizarTabela() {
        corpoTabela.innerHTML = '<tr><td colspan="4">Carregando agendamentos...</td></tr>';
        
        // Lê os agendamentos do Firebase, ordenando por data
        const snapshot = await db.collection('agendamentos').orderBy('data', 'asc').orderBy('hora', 'asc').get();
        
        if (snapshot.empty) {
            corpoTabela.innerHTML = '<tr><td colspan="4">Nenhum agendamento encontrado.</td></tr>';
            return;
        }

        corpoTabela.innerHTML = '';
        agendamentosCache = []; // Limpa o cache

        snapshot.forEach(doc => {
            const ag = doc.data();
            agendamentosCache.push(ag); // Salva no cache para o CSV

            const tr = document.createElement('tr');
            const dataObj = new Date(ag.data + 'T00:00:00');
            const dataFormatada = dataObj.toLocaleDateString('pt-BR');
            tr.innerHTML = `
                <td>${ag.nome}</td>
                <td>${ag.telefone}</td>
                <td>${ag.dataFormatada}</td>
                <td>${ag.hora}</td>
            `;
            corpoTabela.appendChild(tr);
        });
    }

    btnExportarCSV.addEventListener('click', () => {
        if (agendamentosCache.length === 0) {
            alert("Não há agendamentos para exportar.");
            return;
        }

        const headers = 'Nome;Telefone;Data;Hora\n';
        const csvContent = agendamentosCache.map(ag => {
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

    // Renderiza a tabela assim que a página de admin é carregada
    renderizarTabela();
});