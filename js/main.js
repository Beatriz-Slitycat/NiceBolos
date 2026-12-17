let pagina = "HOME"
let carrinhoVisivel = false

document.getElementById("paginaSeletor").addEventListener("click",mudarPagina)
function mudarPagina(event){
    if(!carrinhoVisivel){
        switch(pagina){
            case "HOME":
                document.getElementById("home").style.display = "none"
                document.getElementById("telaCardapio").style.display = "contents"
                document.getElementById("paginaSeletor").value = "HOME"
                document.body.style.overflow = "hidden"
                pagina = "CARDAPIO"
                break
            case "CARDAPIO":
                document.getElementById("home").style.display = "contents"
                document.getElementById("telaCardapio").style.display = "none"
                document.getElementById("paginaSeletor").value = "CARDÁPIO"
                document.body.removeAttribute("style")
                pagina = "HOME"
                break
        }
    }
}
document.getElementById("carrinhoBotao").addEventListener("click",alternarCarrinho)
function alternarCarrinho(){
    let carrinhoDiv = document.getElementsByClassName("carrinho")[0]
    if(!carrinhoVisivel){
        document.getElementById("telaCardapio").style.display = "none"
        document.getElementById("home").style.display = "none"
        carrinhoDiv.style.display = "block"
        document.body.style.height = "auto"
        document.body.style.overflowY = "auto"
        document.body.style.overflowX = "hidden"
        carrinhoVisivel = true
    }else{
        if(pagina === "CARDAPIO") document.getElementById("telaCardapio").style.display = "contents"
        else document.getElementById("home").style.display = "contents"
        carrinhoDiv.style.display = "none"
        carrinhoVisivel = false
        if(pagina === "CARDAPIO"){
            document.body.style.height = "100vh"
            document.body.style.overflow = "hidden"
        }else{
            document.body.removeAttribute("style")
        }
        document.getElementById("dados").removeAttribute("display")
        document.getElementById("finalizarDiv").style.display = "none"
        document.getElementById("feedback").style.display = "none"
        document.getElementById("feedbackDados").style.display = "none"
    }
}