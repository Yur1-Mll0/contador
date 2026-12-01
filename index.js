// VALORES DAS NOTAS
const notas = [
    { valor: 200, nome: "R$ 200,00" },
    { valor: 100, nome: "R$ 100,00" },
    { valor: 50, nome: "R$ 50,00" },
    { valor: 20, nome: "R$ 20,00" },
    { valor: 10, nome: "R$ 10,00" },
    { valor: 5, nome: "R$ 5,00" },
    { valor: 2, nome: "R$ 2,00" }
];

// VALORES DAS MOEDAS
const moedas = [
    { valor: 1, nome: "R$ 1,00" },
    { valor: 0.50, nome: "R$ 0,50" },
    { valor: 0.25, nome: "R$ 0,25" },
    { valor: 0.10, nome: "R$ 0,10" },
    { valor: 0.05, nome: "R$ 0,05" }
];

// FORMATAÇÃO DE DINHEIRO
function formatar(valor) {
    return valor.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

// CRIAR CARTÕES DE DINHEIRO
function criarCartoes(lista, elemento) {

    const area = document.getElementById(elemento);

    lista.forEach((dinheiro) => {

        const id = "valor-" + dinheiro.valor.toString().replace(".", "-");

        const cartao = document.createElement("div");

        cartao.className = "money-card";

        cartao.innerHTML = `
            <h3>${dinheiro.nome}</h3>

            <input
                type="number"
                id="${id}"
                min="0"
                step="1"
                value="0"
                inputmode="numeric"
                aria-label="Quantidade de ${dinheiro.nome}"
            >

            <div class="subtotal" id="subtotal-${id}">
                = R$ 0,00
            </div>
        `;

        area.appendChild(cartao);

        const input = cartao.querySelector("input");

        input.addEventListener("input", calcularTotal);
    });
}

// CRIAR NOTAS E MOEDAS
criarCartoes(notas, "notas");
criarCartoes(moedas, "moedas");

// CALCULAR O TOTAL
function calcularTotal() {

    let total = 0;

    const todos = [...notas, ...moedas];

    todos.forEach((dinheiro) => {

        const id = "valor-" + dinheiro.valor.toString().replace(".", "-");

        const input = document.getElementById(id);

        let quantidade = Math.floor(Number(input.value));

        if (!Number.isFinite(quantidade) || quantidade < 0) {
            quantidade = 0;
        }

        input.value = quantidade;

        const subtotal = quantidade * dinheiro.valor;

        total += subtotal;

        document.getElementById("subtotal-" + id).textContent =
            "= " + formatar(subtotal);
    });

    // MOSTRAR TOTAL NA TELA
    document.getElementById("total").textContent =
        formatar(total);

    // ATUALIZAR HORÁRIO
    document.getElementById("atualizacao").textContent =
        "Atualizado às " +
        new Date().toLocaleTimeString("pt-BR", {
            hour: "2-digit",
            minute: "2-digit"
        });

    // SALVAR CONTAGEM ATUAL AUTOMATICAMENTE
    localStorage.setItem("contagemAtual", JSON.stringify(obterContagem()));

    return total;
}

// PEGAR AS QUANTIDADES
function obterContagem() {

    const contagem = {};

    [...notas, ...moedas].forEach((dinheiro) => {

        const id = "valor-" + dinheiro.valor.toString().replace(".", "-");

        contagem[id] = Number(document.getElementById(id).value) || 0;

    });

    return contagem;
}

// RESTAURAR CONTAGEM
function restaurarContagem() {

    const dados = JSON.parse(
        localStorage.getItem("contagemAtual") || "{}"
    );

    Object.entries(dados).forEach(([id, quantidade]) => {

        const input = document.getElementById(id);

        if (input) {
            input.value = quantidade;
        }

    });

    calcularTotal();
}

// SALVAR CONTAGEM NO HISTÓRICO
document.getElementById("salvar").addEventListener("click", () => {

    const total = calcularTotal();

    const historico = JSON.parse(
        localStorage.getItem("historico") || "[]"
    );

    const registro = {
        data: new Date().toLocaleString("pt-BR"),
        total: total,
        valores: obterContagem()
    };

    historico.unshift(registro);

    localStorage.setItem("historico", JSON.stringify(historico));

    alert("Contagem salva com sucesso!");

    mostrarHistorico();
});

// MOSTRAR HISTÓRICO
function mostrarHistorico() {

    const area = document.getElementById("historico-area");
    const lista = document.getElementById("lista-historico");

    const historico = JSON.parse(
        localStorage.getItem("historico") || "[]"
    );

    area.classList.remove("hidden");

    lista.innerHTML = "";

    if (historico.length === 0) {
        lista.textContent = "Nenhuma contagem salva ainda.";
        return;
    }

    historico.forEach((registro) => {

        const item = document.createElement("div");

        item.className = "history-item";

        const titulo = document.createElement("strong");
        titulo.textContent = formatar(registro.total);

        const data = document.createElement("small");
        data.textContent = registro.data;

        item.appendChild(titulo);
        item.appendChild(data);

        lista.appendChild(item);

    });
}

// BOTÃO HISTÓRICO
document.getElementById("historico").addEventListener("click", () => {

    mostrarHistorico();

    document.getElementById("historico-area").scrollIntoView({
        behavior: "smooth"
    });

});

// IMPRIMIR RELATÓRIO
document.getElementById("imprimir").addEventListener("click", () => {

    window.print();

});

// ZERAR CONTAGEM
document.getElementById("zerar").addEventListener("click", () => {

    const confirmar = confirm(
        "Tem certeza que deseja zerar a contagem atual?"
    );

    if (!confirmar) return;

    [...notas, ...moedas].forEach((dinheiro) => {

        const id = "valor-" + dinheiro.valor.toString().replace(".", "-");

        document.getElementById(id).value = 0;

    });

    calcularTotal();

});

// INICIAR O PROGRAMA
restaurarContagem();