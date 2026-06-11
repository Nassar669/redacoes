import { db } from "./firebase.js";
import { carregarRedacoes } from "./listar.js";

import {
    collection,
    addDoc
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

// Função para extrair o tema do nome do arquivo HTML
function getTemaFromURL() {
    const path = window.location.pathname;
    const page = path.split("/").pop();
    const match = page.match(/tema(\d+)\.html/i);
    
    if (match) {
        return parseInt(match[1]);
    }
    return 1; // Tema padrão (1) se não encontrar
}

const form = document.getElementById("formRedacao");
const modal = document.getElementById("modalRedacao");

form.addEventListener("submit", async (e) => {

    e.preventDefault();

    // Pegar os valores dos campos
    const autor = document.getElementById("autor").value;
    const email = document.getElementById("email").value;
    const titulo = document.getElementById("titulo").value;
    const texto = document.getElementById("texto").value;
    const temaAtual = getTemaFromURL(); // Pega o tema atual

    // Validar se todos os campos estão preenchidos
    if (!autor || !email || !titulo || !texto) {
        alert("Por favor, preencha todos os campos!");
        return;
    }

    try {
        // Mostrar botão como "Enviando..." (feedback visual)
        const btnSubmit = form.querySelector('button[type="submit"]');
        const textoOriginal = btnSubmit.textContent;
        btnSubmit.textContent = "Enviando...";
        btnSubmit.disabled = true;

        // Salvar no Firebase com o tema correto
        await addDoc(
            collection(db, "redacoes"),
            {
                autor: autor,
                email: email,
                titulo: titulo,
                texto: texto,
                tema: temaAtual, // Salva o tema atual
                curtidas: 0,
                data: new Date().toISOString()
            }
        );

        alert("✅ Redação enviada com sucesso!");

        // Resetar o formulário
        form.reset();

        // Fechar o modal
        modal.style.display = "none";

        // Recarregar a lista de redações
        await carregarRedacoes();

        // Restaurar botão
        btnSubmit.textContent = textoOriginal;
        btnSubmit.disabled = false;

    } catch (error) {
        console.error("Erro ao salvar redação:", error);
        alert("❌ Erro ao enviar redação. Tente novamente!");
        
        // Restaurar botão em caso de erro
        const btnSubmit = form.querySelector('button[type="submit"]');
        btnSubmit.textContent = "Enviar Redação";
        btnSubmit.disabled = false;
    }

});