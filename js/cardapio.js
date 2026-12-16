const APIURL = "http://nicebolos.mateusrocha.dpdns.org"
let tipo = "Salgados"
let comanda = {}
let carrinho = [];
let cardapio

async function obterCardapio() {
    let response = await fetch(APIURL + "/obter-cardapio")
    if (!response.ok) throw new Error("Falha ao obter cardápio: " + response.status)
    cardapio = await response.json()
    console.log("Cardapio obtido na API.")
    console.log(cardapio);
}

function renderizaTipo() {
    for (let v of Object.keys(cardapio.Cardapio[tipo])) {
        let produto = document.createElement("div")
        produto.setAttribute("class", "produto")
        let thumb = document.createElement("img")
        thumb.setAttribute("src", APIURL + "/thumbs/" + cardapio.Cardapio[tipo][v]["thumb"])
        let h1 = document.createElement("h1")
        h1.textContent = v
        let h2 = document.createElement("h2")
        h2.textContent = "Preço:" + cardapio.Cardapio[tipo][v]["preco"] + "R$"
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

function addCarrinho(produto,quantidade) {
    const itemExistente = carrinho.find(item => item.id === produto.id);
    if (itemExistente) {
        itemExistente.quantidade += quantidade;
    } else {
        carrinho.push({ ...produto });
    }
    renderizarCarrinho();
}

function addUnidadePedido(event) {
    let parent = event.currentTarget.parentNode
    let nome = parent.parentElement.getElementsByTagName("h1")[0].textContent
    let preco = cardapio.Cardapio[tipo][nome].preco
    let num = parent.querySelector("input[type=\"text\"]")
    if(num.value == "") num.value = 0
    num.value = Number.parseInt(num.value) + 1
    if (!Object.hasOwn(comanda, tipo)) comanda[tipo] = {}
    comanda[tipo][nome] = num.value
    let produto = {id:tipo + ":" + nome,nome:nome,preco:preco,quantidade:Number(num.value)}
    addCarrinho(produto,1)
    console.log(JSON.stringify(comanda))   
}

function removeCarrinho(produto,quantidade) {
    const itemExistenteIndex = carrinho.findIndex(item => item.id === produto.id);
    const itemExistente = carrinho[itemExistenteIndex]
    if (produto.quantidade) {
        itemExistente.quantidade -= quantidade;
    } else {
        carrinho.splice(itemExistenteIndex,1);
    }
    renderizarCarrinho();
}

function removeUnidadePedido(event) {
    let parent = event.currentTarget.parentNode
    let nome = parent.parentElement.getElementsByTagName("h1")[0].textContent
    let num = parent.querySelector("input[type=\"text\"]")
    let unidades = Number.parseInt(num.value)
    if (unidades != 0) {
        console.log(unidades)
        num.value = Number.parseInt(num.value) - 1
        comanda[tipo][nome] = num.value
        let produto = {id:tipo + ":" + nome,quantidade:Number(num.value)}
        removeCarrinho(produto,1)
        if(unidades == 1){
            delete comanda[tipo][nome]
        }
        console.log(JSON.stringify(comanda))
    }
}
function quantidadeAlterada(event) {
    let target = event.currentTarget
    let parent = target.parentElement
    let nome = parent.parentElement.getElementsByTagName("h1")[0].textContent
    let preco = cardapio.Cardapio[tipo][nome].preco
    let quantidadeAntiga = Object.hasOwn(comanda,tipo) && Object.hasOwn(comanda[tipo],nome)? Number(comanda[tipo][nome]):0
    let quantidade
    comanda[tipo][nome] = target.value
    if(target.value === ""){
        if(Object.hasOwn(comanda,tipo) && Object.hasOwn(comanda[tipo],nome)){
            delete comanda[tipo][nome]
        }
        quantidade = 0
    }else quantidade = Number(target.value)
    console.log(quantidade)
    if (!Object.hasOwn(comanda, tipo)) comanda[tipo] = {}
    let produto = {id:tipo + ":" + nome,nome:nome,preco:preco,quantidade:quantidade}
    let diferenca = quantidade - quantidadeAntiga
    if(diferenca > 0){
        addCarrinho(produto,diferenca)
    }else removeCarrinho(produto,diferenca * -1)
    console.log(JSON.stringify(comanda))
}

function renderizarCarrinho() {
    const cartContainer = document.getElementById('lista-carrinho');
    const valorTotal = document.getElementById('valor');
    const bntFinalizar = document.getElementById('finalizar');
    const cardmessage = document.getElementById('card-message');
    let quantityTotal = carrinho.reduce((total, item) => total + item.quantidade, 0);
    cartContainer.innerHTML = '';
    if (quantityTotal === 0) {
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
            cartContainer.appendChild(itemDiv);
        });
    }

    const total = carrinho.reduce((acc, item) => acc + (item.preco * item.quantidade), 0);
    valorTotal.textContent = ` Total: R$ ${total.toFixed(2)}`
}

document.querySelectorAll("#tipo input").forEach(botao => {
    botao.addEventListener("click", tipoClick)
})

obterCardapio().then(renderizaTipo).catch(error => console.error("Não foi possível carregar o cardápio.", error))