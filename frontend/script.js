const residuos = [
    // ORGÂNICOS
    { nome: "Casca de Banana", arquivo: "casca_de_banana.jpg", categoria: "organico" },
    { nome: "Casca de Maçã", arquivo: "Casca de Maçã.jpg", categoria: "organico" },
    { nome: "Borra de Café", arquivo: "borra de café.jpg", categoria: "organico" },
    { nome: "Casca de Ovo", arquivo: "Casca de Ovo.jpg", categoria: "organico" },
    { nome: "Folhas Secas", arquivo: "folhas_secas.jpg", categoria: "organico" },
    { nome: "Resto de Almoço", arquivo: "resto_de_almoço.jpg", categoria: "organico" },
    { nome: "Frutas Estragadas", arquivo: "frutas_estragadasa.jpg", categoria: "organico" },

    // RECICLÁVEIS
    { nome: "Garrafa PET", arquivo: "garrafa_pet.jpg", categoria: "reciclavel" },
    { nome: "Lata de Alumínio", arquivo: "lata_de_aluminio.jpg", categoria: "reciclavel" },
    { nome: "Papelão", arquivo: "papelão.jpg", categoria: "reciclavel" },
    { nome: "Jornal", arquivo: "jornal.jpg", categoria: "reciclavel" },
    { nome: "Revista", arquivo: "revista.jpg", categoria: "reciclavel" },
    { nome: "Pote de Vidro", arquivo: "pote_de_vidro.jpg", categoria: "reciclavel" },
    { nome: "Caixa de Leite", arquivo: "caixa_de_leite.jpg", categoria: "reciclavel" },
    { nome: "Lata de Refrigerante", arquivo: "Lata de Refrigerante.jpg", categoria: "reciclavel" },

    // REJEITOS
    { nome: "Fralda Descartável", arquivo: "fralda_descartável.jpg", categoria: "rejeito" },
    { nome: "Papel Higiênico", arquivo: "papel_higiênico.jpg", categoria: "rejeito" },
    { nome: "Bituca de Cigarro", arquivo: "bituca_de_cigarro.jpg", categoria: "rejeito" },
    { nome: "Máscara Descartável", arquivo: "mascara_descartavel.jpg", categoria: "rejeito" },
    { nome: "Esponja de Cozinha", arquivo: "esponja_de_cozinha.jpg", categoria: "rejeito" },
    { nome: "Cerâmica Quebrada", arquivo: "cerâmica_quebrada.jpg", categoria: "rejeito" }
];

let pontos = 0;
let nivel = 1;
let tempo = 60;
let acertos = 0;
let total = 0;

let jogoAtivo = false;
let timer;
let residuoAtual;
let nomeJogador = "";

// Pegamos o recorde local por enquanto
let recorde = localStorage.getItem("recorde") || 0;

document.getElementById("recorde").textContent = recorde;
const txtResiduo = document.getElementById("residuo");
const txtResultado = document.getElementById("resultado");
const imgResiduo = document.getElementById("imagemResiduo");

imgResiduo.onerror = function () {
    imgResiduo.src = "https://picsum.photos/200/150?random=1"; 
};

// Carrega o ranking vindo do Servidor assim que a página abre
atualizarRanking();

function novoResiduo() {
    const indice = Math.floor(Math.random() * residuos.length);
    residuoAtual = residuos[indice];
    txtResiduo.textContent = residuoAtual.nome;

    let caminhoImagem = `imagens/${residuoAtual.arquivo}`;
    imgResiduo.src = caminhoImagem;

    imgResiduo.onerror = function () {
        imgResiduo.src = "https://picsum.photos/200/150?random=" + Math.random();
    };
}

function iniciarJogo() {
    nomeJogador = document.getElementById("nomeJogador").value;

    if (nomeJogador.trim() === "") {
        alert("Digite seu nome para jogar!");
        return;
    }

    pontos = 0;
    nivel = 1;
    tempo = 60;
    acertos = 0;
    total = 0;
    jogoAtivo = true;

    document.getElementById("pontos").textContent = pontos;
    document.getElementById("nivel").textContent = nivel;
    document.getElementById("tempo").textContent = tempo;
    txtResultado.innerHTML = "";

    novoResiduo();
    clearInterval(timer);

    timer = setInterval(() => {
        tempo--;
        document.getElementById("tempo").textContent = tempo;

        if (tempo <= 0) {
            finalizarJogo();
        }
    }, 1000);
}

function verificarResposta(resposta) {
    if (!jogoAtivo) return;

    total++;

    if (resposta === residuoAtual.categoria) {
        pontos += 10;
        acertos++;
        txtResultado.innerHTML = "✅ Correto!";
    } else {
        txtResultado.innerHTML = "❌ Incorreto!";
    }

    if (pontos >= 200) nivel = 5;
    else if (pontos >= 150) nivel = 4;
    else if (pontos >= 100) nivel = 3;
    else if (pontos >= 50) nivel = 2;
    else nivel = 1;

    document.getElementById("pontos").textContent = pontos;
    document.getElementById("nivel").textContent = nivel;

    novoResiduo();
}

// FUNÇÃO CONECTADA AO BACKEND - ENVIA OS DADOS VIA POST
async function finalizarJogo() {
    jogoAtivo = false;
    clearInterval(timer);

    if (pontos > recorde) {
        recorde = pontos;
        localStorage.setItem("recorde", recorde);
        document.getElementById("recorde").textContent = recorde;
    }

    // MANDAR PARA O BACKEND DO ECOEDUCA
    try {
        await fetch('http://localhost:3000/ranking', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                nome: nomeJogador,
                acertos: acertos // O teu backend avalia o ranking pela quantidade de acertos!
            })
        });
        
        // Atualiza a lista na tela buscando do servidor
        await atualizarRanking();
    } catch (error) {
        console.error("Erro ao salvar pontuação no backend:", error);
    }

    const percentual = ((acertos / total) * 100 || 0).toFixed(1);
    let medalha = "";
    let desempenho = "";

    if (percentual >= 90) {
        medalha = "🥇";
        desempenho = "Excelente!";
    } else if (percentual >= 70) {
        medalha = "🥈";
        desempenho = "Muito Bom!";
    } else if (percentual >= 50) {
        medalha = "🥉";
        desempenho = "Bom!";
    } else {
        medalha = "📚";
        desempenho = "Continue treinando!";
    }

    txtResiduo.innerHTML = "🏁 Fim de Jogo";
    txtResultado.innerHTML = `
        <h2>${medalha} Resultado Final</h2>
        <p><strong>Jogador:</strong> ${nomeJogador}</p>
        <p><strong>Pontuação:</strong> ${pontos}</p>
        <p><strong>Acertos:</strong> ${acertos}/${total}</p>
        <p><strong>Aproveitamento:</strong> ${percentual}%</p>
        <h3>${desempenho}</h3>
    `;
}

// CORRIGIDO: Agora renderiza as linhas da tabela moderna (<td>) na coluna esquerda
async function atualizarRanking() {
    const lista = document.getElementById("listaRanking");
    if (!lista) return;
    lista.innerHTML = ""; // Limpa a tabela antes de carregar os novos dados

    try {
        const resposta = await fetch('http://localhost:3000/ranking');
        const rankingDoServidor = await resposta.json();

        // Mostra o top 10 com as posições organizadas em formato de tabela
        rankingDoServidor.slice(0, 10).forEach((jogador) => {
            const linha = document.createElement("tr");

            // Exibe a medalha correspondente dependendo do que veio do backend
            let medalhaDisplay = "";
            if (jogador.posicao === 1) medalhaDisplay = "🥇";
            else if (jogador.posicao === 2) medalhaDisplay = "🥈";
            else if (jogador.posicao === 3) medalhaDisplay = "🥉";

            linha.innerHTML = `
                <td><strong>${jogador.posicao}º</strong> ${medalhaDisplay}</td>
                <td>${jogador.nome}</td>
                <td>${jogador.acertos} acertos</td>
            `;
            
            lista.appendChild(linha);
        });
    } catch (error) {
        console.error("Erro ao buscar ranking do servidor:", error);
        lista.innerHTML = "<tr><td colspan='3' style='text-align:center; color:red;'>Não foi possível carregar o ranking.</td></tr>";
    }
}

// Eventos vinculados aos IDs corretos do seu HTML
document.getElementById("startButton").addEventListener("click", iniciarJogo);

document.getElementById("brownButton").addEventListener("click", () => {
    verificarResposta("organico");
});

document.getElementById("greenButton").addEventListener("click", () => {
    verificarResposta("reciclavel");
});

document.getElementById("blueButton").addEventListener("click", () => {
    verificarResposta("rejeito");
});