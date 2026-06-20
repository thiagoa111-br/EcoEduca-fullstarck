import express, { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import cors from 'cors'; // ADICIONADO: Importação do pacote CORS

const app = express();
const port: number = 3000;
const arquivoBanco = path.join(__dirname, 'ranking.json');

app.use(cors()); // ADICIONADO: Ativação do CORS para liberar o acesso do frontend
app.use(express.json());

// Estrutura do Jogador
interface Jogador {
    id: number;
    nome: string;
    acertos: number;
    posicao?: number;
    medalha?: string;
}

// Função para ler os dados salvos no arquivo
function lerBanco(): Jogador[] {
    try {
        if (!fs.existsSync(arquivoBanco)) {
            return [];
        }
        const dados = fs.readFileSync(arquivoBanco, 'utf-8');
        return JSON.parse(dados);
    } catch (error) {
        return [];
    }
}

// Função para salvar os dados no arquivo permanente
function salvarBanco(jogadores: Jogador[]) {
    // Ordena por acertos antes de salvar
    jogadores.sort((a, b) => b.acertos - a.acertos);

    // Distribui as posições e medalhas
    jogadores.forEach((jogador, index) => {
        const posicao = index + 1;
        jogador.posicao = posicao;

        if (posicao === 1) jogador.medalha = "🥇 Ouro";
        else if (posicao === 2) jogador.medalha = "🥈 Prata";
        else if (posicao === 3) jogador.medalha = "🥉 Bronze";
        else jogador.medalha = "Nenhuma";
    });

    fs.writeFileSync(arquivoBanco, JSON.stringify(jogadores, null, 2), 'utf-8');
}

// [CREATE] - Salvar pontuação do jogador
app.post('/ranking', (req: Request, res: Response) => {
    const { nome, acertos } = req.body;

    if (!nome || acertos === undefined) {
        res.status(400).json({ erro: "Nome e quantidade de acertos são obrigatórios!" });
        return;
    }

    const jogadores = lerBanco();
    
    const novoJogador: Jogador = {
        id: jogadores.length + 1,
        nome: String(nome),
        acertos: Number(acertos)
    };

    jogadores.push(novoJogador);
    salvarBanco(jogadores); // Salva no arquivo para sempre

    res.status(201).json({ 
        mensagem: "Pontuação salva com sucesso de forma permanente!", 
        jogador: novoJogador 
    });
});

// [READ] - Ver o ranking atualizado
app.get('/ranking', (req: Request, res: Response) => {
    const jogadores = lerBanco();
    res.status(200).json(jogadores);
});

// Rota inicial
app.get('/', (req: Request, res: Response) => {
    res.send('Servidor do EcoEduca rodando com armazenamento permanente e estável! 🚀');
});

app.listen(port, () => {
    console.log(`Servidor rodando perfeitamente em http://localhost:${port}`);
});