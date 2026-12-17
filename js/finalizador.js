let telefone,chave
document.getElementById("finalizar").addEventListener("click",ativarFinalizar)
function ativarFinalizar(){
    if(document.cookie.includes("chave")){
        document.getElementById("telaCardapio").style.display = "none"
        document.getElementById("home").style.display = "none"
        enviar()
        document.getElementById("dados").style.display = "none"
    }
    document.getElementsByClassName("carrinho")[0].style.display = "none"
    document.getElementById("finalizarDiv").removeAttribute("style") 
}

document.getElementById("cooldown").getElementsByTagName("input")[0].addEventListener("click",enviarCodigo)
document.getElementById("numeroForm").addEventListener("submit",enviarCodigo)
async function enviarCodigo(event){
    event.preventDefault()
    let formData = new FormData(document.getElementById("numeroForm"))
    telefone = formData.get("telefone").replace("+","")
    telefone = telefone.replace("(","")
    telefone = telefone.replace(")","")
    telefone = telefone.replace("-","")
    telefone = telefone.replaceAll(" ", "")
    console.log(telefone)
    console.log(JSON.stringify(comanda))
    document.getElementById("engrenagemDados").removeAttribute("style")
    let response = await fetch(APIURL + "/enviar-codigo?telefone=" + telefone,{
        "body":JSON.stringify(comanda),
        "method":"POST"
    })
    console.log("Status code:"+response.status)
    let texto = await response.text()
    document.getElementById("engrenagemDados").style.display = "none"
    if(response.status == 201){
        document.getElementById("dados").style.display = "none"
        document.getElementById("verificacao").removeAttribute("style")
        codigoCooldown()
    }else if(response.status == 400){
        let textJson = JSON.parse(texto)
        document.getElementById("feedbackDados").style.display = "block"
        document.getElementById("feedbackDados").getElementsByTagName("h1")[0].textContent =
            "Erro!Código: " + textJson.codigoErro
        document.getElementById("feedbackDados").getElementsByTagName("h2")[0].textContent =
            textJson.mensagem
    }else if(response.status == 500){
        document.getElementById("feedbackDados").style.display = "block"
        document.getElementById("feedbackDados").getElementsByTagName("h1")[0].textContent = "Erro";
        document.getElementById("feedbackDados").getElementsByTagName("h2")[0].textContent =
            "Problema interno na API(Http 500)"
    }
}
async function codigoCooldown(){
    const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
    let cooldownDiv = document.getElementById("cooldown")
    let segundosSpan = cooldownDiv.getElementsByTagName("span")[0]
    segundosSpan.textContent = "60"
    cooldownDiv.getElementsByTagName("input")[0].toggleAttribute("disabled",true)
    while(segundosSpan.textContent != "0"){
        await sleep(1000);
        segundosSpan.textContent = String(Number(segundosSpan.textContent) - 1)
    }
    cooldownDiv.getElementsByTagName("input")[0].removeAttribute("disabled")
}

document.getElementById("codigoForm").addEventListener("submit",verificarCodigo)
async function verificarCodigo(event){
    event.preventDefault()
    let formData = new FormData(document.getElementById("codigoForm"))
    console.log(formData.get("otp"))
    document.getElementById("engrenagemCodigo").removeAttribute("style")
    let response = await fetch(APIURL + "/verificar-codigo?telefone=" +
        telefone + "&codigo=" + formData.get("otp"))
    console.log("Status code:"+response.status)
    let texto = await response.text()
    chave = JSON.parse(texto).chave
    console.log(chave)
    document.getElementById("engrenagemCodigo").style.display = "none"
    if(chave != null){
        document.cookie = "chave=" + chave + ";"
        document.cookie = "telefone=" + telefone + ";"
        console.log(document.cookie)
        enviar()
        document.getElementById("verificacao").style.display = "none"
    }else{
        console.log("Codigo errado")
        document.getElementById("erro").style.display = "block"
    }
}

async function enviar(){
    console.log(JSON.stringify(comanda))
    let headers = new Headers()
    headers.append("telefone",telefone)
    headers.append("chave",chave)
    let response = await fetch(APIURL + "/enviar-comanda",{
        "body":JSON.stringify(comanda),
        "headers":headers,
        "method":"POST"
    })
    console.log("Status code:"+response.status)
    let texto = await response.text()
    console.log("Response text:"+ texto)
    if(response.status==201){
        document.getElementById("feedback").getElementsByTagName("h1")[0].textContent ="Sucesso!"
        document.getElementById("feedback").getElementsByTagName("h2")[0].textContent =
            "Pedido enviado no seu WhatsApp, continue por la!"
    } else if(response.status == 400){
        let textJson = JSON.parse(texto)
        document.getElementById("feedback").getElementsByTagName("h1")[0].textContent =
            "Erro!Código: " + textJson.codigoErro
        document.getElementById("feedback").getElementsByTagName("h2")[0].textContent =
            textJson.mensagem
    } else if(response.status == 500){
        document.getElementById("feedback").getElementsByTagName("h1")[0].textContent = "Erro";
        document.getElementById("feedback").getElementsByTagName("h2")[0].textContent =
            "Problema interno na API(Http 500)"
    }
    document.getElementById("feedback").style.display = "block"
    return response
}

document.getElementById("sair").addEventListener("click",sair)
function sair(){
    document.getElementById("logado").style.display = "none"
    document.cookie = "chave=" + "1; path=/; SameSite=None; expires=Thu, 01 Jan 1970 00:00:01 GMT"
}


document.getElementById("telefone").addEventListener("input", mascaraTelefone);
function mascaraTelefone(e) {
    const input = e.target;
    let value = input.value;

    // Remove o "+55" fixo (ou fragmentos dele, caso o usuário tente apagar o prefixo)
    if (value.startsWith("+55")) {
        value = value.slice(3);
    } else if (/^\+5?\s*/.test(value)) {
        value = value.replace(/^\+5?\s*/, "");
    } else if (/^55\s*\(/.test(value)) {
        value = value.replace(/^55\s*/, "");
    }

    // Mantém apenas os números
    let digits = value.replace(/\D/g, "");

    // Se o usuário colar um número que já venha com o DDI 55 (12 ou 13 dígitos), remove o 55 extra
    if ((digits.length === 12 || digits.length === 13) && digits.startsWith("55")) {
        digits = digits.slice(2);
    }

    // Limita a 11 dígitos (2 do DDD + 9 do celular)
    digits = digits.slice(0, 11);

    // Monta o valor formatado com +55 fixo
    let formatted = "+55";

    if (digits.length > 0) {
        formatted += " (" + digits.slice(0, 2);
    }
    if (digits.length >= 3) {
        formatted += ") ";
        if (digits.length <= 6) {
            formatted += digits.slice(2);
        } else {
            // Formato celular (9 dígitos): (XX) XXXXX-XXXX
            formatted += digits.slice(2, 7) + "-" + digits.slice(7, 11);
        }
    }

    input.value = formatted;
}

function formatarTelefoneExibicao(valor) {
    const digitos = valor.replace(/\D/g, "")
    const numero = digitos.startsWith("55") && (digitos.length === 12 || digitos.length === 13)
        ? digitos.slice(2)
        : digitos

    if (numero.length === 11) {
        return `+55 (${numero.slice(0, 2)}) ${numero.slice(2, 7)}-${numero.slice(7)}`
    }

    if (numero.length === 10) {
        return `+55 (${numero.slice(0, 2)}) ${numero.slice(2, 6)}-${numero.slice(6)}`
    }

    return valor
}

const cookies = document.cookie.split(";").map(cookie => cookie.trim())
const telefoneCookie = cookies.find(cookie => cookie.startsWith("telefone="))
const chaveCookie = cookies.find(cookie => cookie.startsWith("chave="))

if (chaveCookie) {
    const logado = document.getElementById("logado")
    logado.removeAttribute("style")

    if (telefoneCookie) {
        telefone = telefoneCookie.slice("telefone=".length)
        logado.querySelector("h2").textContent =
            `Telefone: ${formatarTelefoneExibicao(telefone)}`
    }

    chave = chaveCookie.slice("chave=".length)
    console.log(telefone)
    console.log(chave)
}