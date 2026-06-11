const modal = document.getElementById("modalRedacao");

const btnAbrir =
    document.getElementById("btnNovaRedacao");

const btnFechar =
    document.getElementById("fecharModal");

btnAbrir.addEventListener("click", () => {

    modal.style.display = "flex";

});

btnFechar.addEventListener("click", () => {

    modal.style.display = "none";

});

window.addEventListener("click", (e) => {

    if(e.target === modal){

        modal.style.display = "none";

    }

});