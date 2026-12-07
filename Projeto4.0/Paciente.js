export class Paciente {
    #nome;
    #altura;
    #peso;
    #cep;
    #endereco;

    constructor(nome, altura, peso, cep = '', endereco = '') {
        this.#nome = nome;
        this.#altura = Number(altura);
        this.#peso = Number(peso);
        this.#cep = cep;
        this.#endereco = endereco;
    }

    getNome() { return this.#nome; }
    getAltura() { return this.#altura; }
    getPeso() { return this.#peso; }
    getCep() { return this.#cep; }
    getEndereco() { return this.#endereco; }

    calcularIMC() {
        if (this.#altura <= 0) return 0;
        const imc = this.#peso / (this.#altura * this.#altura);
        return Number(imc.toFixed(2));
    }


    definirClassificacao() {
        const imc = this.calcularIMC();
        switch (true) {
            case (imc < 18.5):
                return 'Abaixo do Peso';
            case (imc >= 18.5 && imc <= 24.9):
                return 'Peso Normal';
            case (imc >= 25 && imc <= 29.9):
                return 'Sobrepeso';
            case (imc >= 30 && imc <= 34.9):
                return 'Obesidade Grau I';
            case (imc >= 35 && imc <= 39.9):
                return 'Obesidade Grau II';
            default:
                return 'Obesidade Grau III';
        }
    }


    gerarResumoAtendimento() {
        return `Paciente: ${this.#nome} | IMC: ${this.calcularIMC()} (${this.definirClassificacao()})`;
    }
}