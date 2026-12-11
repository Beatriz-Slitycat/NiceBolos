const APIURL = "http://localhost:8080"
let tipo = "Salgados"
let comanda = {}
let json

async function obterCardapio() {
    let response = await fetch(APIURL + "/obter-cardapio")
    if (!response.ok) throw new Error("Falha ao obter cardápio: " + response.status)
    json = await response.json()
    console.log("Cardapio obtido na API.")
    console.log(json);
}

function renderizaTipo() {
    for (let v of Object.keys(json.Cardapio[tipo])) {
        let produto = document.createElement("div")
        produto.setAttribute("class", "produto")
        let thumb = document.createElement("img")
        thumb.setAttribute("src", APIURL + "/thumbs/" + json.Cardapio[tipo][v]["thumb"])
        let h1 = document.createElement("h1")
        h1.textContent = v
        let h2 = document.createElement("h2")
        h2.textContent = "Preço:" + json.Cardapio[tipo][v]["preco"] + "R$"
        let qtdade = document.createElement("div")
        qtdade.setAttribute("class", "qtdade")
        let menos = document.createElement("input")
        let mais = document.createElement("input")
        menos.setAttribute("type", "button")
        mais.setAttribute("type", "button")
        menos.setAttribute("value", "-")
        mais.setAttribute("value", "+")
        menos.addEventListener("click", removeUnidadePedido)
        mais.addEventListener("click", addUnidadePedido)
        let text = document.createElement("input")
        text.setAttribute("type", "text")
        text.setAttribute("value", "0");
        text.addEventListener("input", quantidadeAlterada)
        qtdade.append(menos, text, mais)
        produto.append(thumb)
        produto.appendChild(h1)
        produto.appendChild(h2)
        produto.appendChild(qtdade)

        const categoria = tipo;
        const nome = v;
        const dadosProduto = json.Cardapio[categoria][nome];
        const item = {
            id: `${categoria}:${nome}`,
            nome: nome,
            preco: Number(dadosProduto.preco),
            quantidade: 1
        }

        const botao = document.createElement("button");
        botao.type = "button";
        botao.textContent = "Adicionar ao carrinho";
        botao.addEventListener("click", () => {
            const quantidade = Number.parseInt(text.value, 10) || 0;
            if (quantidade > 0) {
                addCarrinho({ ...item, quantidade });
            }
        });

        produto.appendChild(botao);

        function addCarrinho(produto) {
            const itemExistente = carrinho.find(item => item.id === produto.id);
            if (itemExistente) {
                itemExistente.quantidade += produto.quantidade;
            } else {
                carrinho.push({ ...produto });
            }
            renderizarCarrinho();
        }
        botao.setAttribute("class", "adicionar-carrinho");

        document.getElementById(tipo.toLowerCase()).appendChild(produto)
    }
    console.log("Produtos renderizados")
}
function tipoClick(element) {
    if (element.currentTarget.value == tipo) return
    document.getElementById(tipo.toLowerCase()).setAttribute("class", "produtosNone")
    console.log(element.currentTarget)
    tipo = element.currentTarget.getAttribute("value")
    document.getElementById(tipo.toLowerCase()).setAttribute("class", "produtos")
    if (!document.getElementById(tipo.toLowerCase()).hasChildNodes()) {
        renderizaTipo()
    }
}

function addUnidadePedido(event) {
    let parent = event.currentTarget.parentNode
    let num = parent.querySelector("input[type=\"text\"]")
    num.value = Number.parseInt(num.value) + 1
    if (!Object.hasOwn(comanda, tipo)) comanda[tipo] = {}
    comanda[tipo][parent.parentElement.getElementsByTagName("h1")[0].textContent] = num.value
    console.log(JSON.stringify(comanda))
}

function removeUnidadePedido(event) {
    let parent = event.currentTarget.parentNode
    let num = parent.querySelector("input[type=\"text\"]")
    let unidades = Number.parseInt(num.value)
    if (unidades != 0) {
        num.value = Number.parseInt(num.value) - 1
        comanda[tipo][parent.parentElement.getElementsByTagName("h1")[0].textContent] = num.value
        console.log(JSON.stringify(comanda))
    }
}
function quantidadeAlterada(event) {
    let target = event.currentTarget
    if (!Object.hasOwn(comanda, tipo)) comanda[tipo] = {}
    comanda[tipo][target.parentElement.parentElement.getElementsByTagName("h1")[0].textContent] = target.value
    console.log(JSON.stringify(comanda))
}


document.querySelectorAll("#tipo input").forEach(botao => {
    botao.addEventListener("click", tipoClick)
})

obterCardapio().then(renderizaTipo).catch(error => console.error("Não foi possível carregar o cardápio.", error))

//fiquei com preguiça de colocar tudo no local certo então vou deixar assim mesmo, mas é só pra renderizar o carrinho
const cartContainer = document.getElementById('lista-carrinho');
const valorTotal = document.getElementById('valor');
const bntFinalizar = document.getElementById('finalizar');
const cardmessage = document.getElementById('card-message');

let carrinho = [];

function quantityTotal() {
    return carrinho.reduce((total, item) => total + item.quantidade, 0);
}

function renderizarCarrinho() {
    cartContainer.innerHTML = '';
    if (quantityTotal() === 0) {
        cardmessage.style.display = 'block';
        bntFinalizar.disabled = true;
    } else {
        cardmessage.style.display = 'none';
        bntFinalizar.disabled = false;

        carrinho.forEach(item => {
            const itemDiv = document.createElement('div');
            itemDiv.className = 'flex justify-between items-center mb-2';
            itemDiv.innerHTML = `
                <div> 
                    <p>${item.nome}</p>
                    <p>R$ ${item.preco} x ${item.quantidade}</p>
                </div>
                <div class="flex items-center space-x-2">
                    <span>R$ ${(item.preco * item.quantidade).toFixed(2)}</span>
                </div>
            `;
            const botaoRemover = document.createElement('button');
            botaoRemover.textContent = '×';
            botaoRemover.className = 'bg-red-500 text-white px-2 py-1 rounded';
            botaoRemover.addEventListener('click', () => removerDoCarrinho(item.id));
            itemDiv.lastElementChild.appendChild(botaoRemover);
            cartContainer.appendChild(itemDiv);
        });
    }

    const total = carrinho.reduce((acc, item) => acc + (item.preco * item.quantidade), 0);
    valorTotal.textContent = ` Total: R$ ${total.toFixed(2)}`
}


function removerDoCarrinho(produtoId) {
    const itemIndex = carrinho.findIndex(item => item.id === produtoId);
    if (itemIndex > -1) {
        const item = carrinho[itemIndex];
        if(item.quantidade > 1){
            item.quantidade--;
        }else{
            carrinho.splice(itemIndex, 1);
        }
    }


    renderizarCarrinho();
}