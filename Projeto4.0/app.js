import { PacienteConvenio } from './PacienteConvenio.js';
import { PacienteParticular } from './PacienteParticular.js';

class PainelApp {
    #pacientes = [];
    #form;
    #tabelaCorpo;
    #chaveIndividual;

    #identificadorAluno = "SP3201937";

    constructor() {
        this.#form = document.getElementById('form-paciente');
        this.#tabelaCorpo = document.getElementById('tabela-paciente-corpo');
    }

    iniciar() {
        this.#aplicarRegraIndividual();
        this.#configurarEventos();
    }

    
    #aplicarRegraIndividual() {
        let soma = 0;
        const digitos = this.#identificadorAluno.replace(/\D/g, '');

        for (let i = 0; i < digitos.length; i++) {
            soma += Number(digitos[i]);
        }

        this.#chaveIndividual = soma % 9;
        const isPar = this.#chaveIndividual % 2 === 0;
        const nomeTema = isPar ? 'Tema Escuro' : 'Tema Claro';

        const textoIdentificacao = `Identificador: ${this.#identificadorAluno} | Soma dos dígitos: ${soma} | Chave (soma % 9): ${this.#chaveIndividual} (${nomeTema})`;

        document.getElementById('cabecalho-prontuario').textContent = `PRONTUÁRIO CLÍNICO — ${textoIdentificacao}`;
        document.getElementById('rodape-prontuario').textContent = `Sistema de Gestão de Pacientes — ${textoIdentificacao}`;

        if (isPar) {
            document.body.classList.add('tema-escuro');
            document.body.classList.remove('tema-claro');
        } else {
            document.body.classList.add('tema-claro');
            document.body.classList.remove('tema-escuro');
        }
    }

    
    #configurarEventos() {
        this.#form.addEventListener('submit', (evento) => this.#cadastrarPaciente(evento));

        const cepInput = document.getElementById('cep');
        cepInput.addEventListener('blur', () => this.#buscarViaCEP(cepInput.value));

        const tipoSelect = document.getElementById('tipo-atendimento');
        const infoExtraInput = document.getElementById('info-extra');

        const atualizarCampoExtra = () => {
            if (tipoSelect.value === 'particular') {
                infoExtraInput.type = 'number';
                infoExtraInput.step = '0.01';
                infoExtraInput.placeholder = 'Valor da Consulta (R$)';
            } else {
                infoExtraInput.type = 'text';
                infoExtraInput.removeAttribute('step');
                infoExtraInput.placeholder = 'Nome do Convênio (ex: Unimed)';
            }
            infoExtraInput.value = '';
        };

        tipoSelect.addEventListener('change', atualizarCampoExtra);
        atualizarCampoExtra();
    }


    async #buscarViaCEP(cep) {
        const cepLimpo = cep.replace(/\D/g, '');
        const enderecoInput = document.getElementById('endereco');

        if (cepLimpo.length !== 8) {
            enderecoInput.value = '';
            return;
        }

        try {
            enderecoInput.value = 'Consultando ViaCEP...';
            const resposta = await fetch(`https://viacep.com.br/ws/${cepLimpo}/json/`);

            if (!resposta.ok) throw new Error('Falha na comunicação com ViaCEP');

            const dados = await resposta.json();

            if (dados.erro) {
                alert('CEP não encontrado.');
                enderecoInput.value = '';
            } else {
                enderecoInput.value = `${dados.logradouro}, ${dados.bairro} - ${dados.localidade}/${dados.uf}`;
            }
        } catch (erro) {
            console.error('Erro ViaCEP:', erro);
            alert('Erro ao buscar o CEP. Verifique sua conexão.');
            enderecoInput.value = '';
        }
    }


    async #cadastrarPaciente(evento) {
        evento.preventDefault();

        const nome = document.getElementById('nome').value.trim();
        const altura = document.getElementById('altura').value;
        const peso = document.getElementById('peso').value;
        const cep = document.getElementById('cep').value.trim();
        let endereco = document.getElementById('endereco').value.trim();
        const tipo = document.getElementById('tipo-atendimento').value;
        const infoExtra = document.getElementById('info-extra').value.trim();

        if (cep.replace(/\D/g, '').length === 8 && (!endereco || endereco === 'Consultando ViaCEP...')) {
            await this.#buscarViaCEP(cep);
            endereco = document.getElementById('endereco').value.trim();
        }

        let novoPaciente;
        if (tipo === 'particular') {
            novoPaciente = new PacienteParticular(nome, altura, peso, cep, endereco, infoExtra);
        } else {
            novoPaciente = new PacienteConvenio(nome, altura, peso, cep, endereco, infoExtra);
        }

        this.#pacientes.push(novoPaciente);
        this.#renderizarTabela();
        this.#atualizarEstatisticas();

        this.#form.reset();
        document.getElementById('tipo-atendimento').dispatchEvent(new Event('change'));
        document.getElementById('nome').focus();
    }


    #renderizarTabela() {
        this.#tabelaCorpo.innerHTML = '';

        this.#pacientes.forEach((paciente) => {
            const linha = document.createElement('tr');
            linha.innerHTML = `
                <td>${paciente.getNome()}</td>
                <td>${paciente.getAltura().toFixed(2)} m</td>
                <td>${paciente.getPeso().toFixed(2)} kg</td>
                <td>${paciente.calcularIMC()}</td>
                <td>${paciente.definirClassificacao()}</td>
                <td>${paciente.getCep()} - ${paciente.getEndereco()}</td>
                <td>${paciente.gerarResumoAtendimento()}</td>
            `;
            this.#tabelaCorpo.appendChild(linha);
        });
    }


    #atualizarEstatisticas() {
        const painel = document.getElementById('estatisticas-painel');
        const total = this.#pacientes.length;

        if (total === 0) {
            painel.innerHTML = 'Nenhum paciente cadastrado ainda.';
            return;
        }

        let somaIMC = 0;
        let somaPeso = 0;
        let qtdConvenio = 0;
        let qtdParticular = 0;
        let receitaParticular = 0;
        let acimaDoPeso = 0;

        for (let i = 0; i < total; i++) {
            const p = this.#pacientes[i];
            const imc = p.calcularIMC();

            somaIMC += imc;
            somaPeso += p.getPeso();

            if (imc >= 25) {
                acimaDoPeso++;
            }

            if (p instanceof PacienteParticular) {
                qtdParticular++;
                receitaParticular += p.getValorConsulta();
            } else if (p instanceof PacienteConvenio) {
                qtdConvenio++;
            }
        }

        const mediaIMC = (somaIMC / total).toFixed(2);
        const mediaPeso = (somaPeso / total).toFixed(2);

        painel.innerHTML = `
            <h3>Estatísticas do Prontuário</h3>
            <ul>
                <li><strong>Total de Pacientes:</strong> ${total} (${qtdConvenio} Convênio / ${qtdParticular} Particular)</li>
                <li><strong>Média de IMC:</strong> ${mediaIMC}</li>
                <li><strong>Média de Peso:</strong> ${mediaPeso} kg</li>
                <li><strong>Pacientes com Sobrepeso ou Obesidade:</strong> ${acimaDoPeso}</li>
                <li><strong>Faturamento Total (Particulares):</strong> R$ ${receitaParticular.toFixed(2)}</li>
            </ul>
        `;
    }
}

const app = new PainelApp();
app.iniciar();