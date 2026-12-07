import { Paciente } from './Paciente.js';

export class PacienteConvenio extends Paciente {
    #nomeConvenio;

    constructor(nome, altura, peso, cep, endereco, nomeConvenio) {
        super(nome, altura, peso, cep, endereco);
        this.#nomeConvenio = nomeConvenio;
    }

    getNomeConvenio() {
        return this.#nomeConvenio;
    }


    gerarResumoAtendimento() {
        return `[Convênio: ${this.#nomeConvenio}] ${this.getNome()} — IMC: ${this.calcularIMC()} (${this.definirClassificacao()})`;
    }
}