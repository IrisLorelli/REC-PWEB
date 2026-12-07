import { Paciente } from './Paciente.js';

export class PacienteParticular extends Paciente {
    #valorConsulta;

    constructor(nome, altura, peso, cep, endereco, valorConsulta) {
        super(nome, altura, peso, cep, endereco);
        this.#valorConsulta = Number(valorConsulta);
    }

    getValorConsulta() {
        return this.#valorConsulta;
    }

    
    gerarResumoAtendimento() {
        return `[Particular: R$ ${this.#valorConsulta.toFixed(2)}] ${this.getNome()} — IMC: ${this.calcularIMC()} (${this.definirClassificacao()})`;
    }
}