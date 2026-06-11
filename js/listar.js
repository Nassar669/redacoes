// listar.js - VERSÃO SEM ORDERBY (funciona imediatamente)
import { db } from "./firebase.js";

import {
    collection,
    getDocs,
    query,
    where
    // orderBy removido temporariamente
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

const listaRedacoes = document.getElementById('listaRedacoes');

// Função para extrair o tema do nome do arquivo HTML
function getTemaFromURL() {
    const path = window.location.pathname;
    const page = path.split("/").pop();
    const match = page.match(/tema(\d+)\.html/i);
    
    if (match) {
        return parseInt(match[1]);
    }
    
    const urlParams = new URLSearchParams(window.location.search);
    const temaParam = urlParams.get('tema');
    if (temaParam) {
        return parseInt(temaParam);
    }
    
    console.warn('Tema não identificado na URL');
    return null;
}

// Função para formatar data
function formatarData(dataISO) {
    const data = new Date(dataISO);
    return data.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Função para pegar preview do texto
function getPreview(texto, maxLength = 120) {
    if (!texto) return '';
    if (texto.length <= maxLength) return texto;
    return texto.substring(0, maxLength) + '...';
}

// Função para escapar HTML (segurança)
function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Função para ordenar as redações por data (manual)
function ordenarPorData(redacoesArray) {
    return redacoesArray.sort((a, b) => {
        return new Date(b.data) - new Date(a.data);
    });
}

// Função para abrir modal de leitura
function abrirModalLeitura(redacao) {
    const modalLeitura = document.getElementById('modalLeitura');
    const tituloRedacao = document.getElementById('tituloRedacao');
    const textoRedacao = document.getElementById('textoRedacao');
    const autorRedacao = document.getElementById('autorRedacao');
    
    tituloRedacao.textContent = redacao.titulo || 'Sem título';
    textoRedacao.textContent = redacao.texto || 'Sem conteúdo';
    
    autorRedacao.innerHTML = `<strong>Autor: </strong> <strong>${escapeHtml(redacao.autor || 'Anônimo')}</strong>`;
    
    modalLeitura.style.display = 'flex';
}

// Função principal para carregar redações por tema
async function carregarRedacoes() {
    try {
        // Mostrar loading
        listaRedacoes.innerHTML = '<div class="loading"></div>';
        
        // Identificar o tema atual
        const temaAtual = getTemaFromURL();
        
        if (temaAtual === null) {
            listaRedacoes.innerHTML = `
                <div class="empty-state">
                    <span class="empty-icon">⚠️</span>
                    <p>Tema não identificado na URL</p>
                    <button class="botao" onclick="location.reload()">Tentar novamente</button>
                </div>
            `;
            return;
        }
        
        // Atualizar o título da página com o tema
        const headerTitle = document.querySelector('header h1');
        const headerSubtitle = document.querySelector('header p');
        
        if (headerTitle) headerTitle.textContent = `Tema ${temaAtual}`;
        if (headerSubtitle) headerSubtitle.textContent = `Redações do tema ${temaAtual}`;
        
        // Criar query filtrando SOMENTE pelo tema (sem orderBy)
        const q = query(
            collection(db, "redacoes"), 
            where("tema", "==", temaAtual)
        );
        
        const querySnapshot = await getDocs(q);
        
        // Limpar lista
        listaRedacoes.innerHTML = '';
        
        // Verificar se tem redações
        if (querySnapshot.empty) {
            listaRedacoes.innerHTML = `
                <div class="empty-state">
                    <span class="empty-icon">📝</span>
                    <p>Nenhuma redação publicada para o Tema ${temaAtual} ainda</p>
                    <button class="botao" id="btnEmptyAdd">Escrever Primeira Redação</button>
                </div>
            `;
            
            const btnEmpty = document.getElementById('btnEmptyAdd');
            if (btnEmpty) {
                btnEmpty.addEventListener('click', () => {
                    const btnNova = document.getElementById('btnNovaRedacao');
                    if (btnNova) btnNova.click();
                });
            }
            return;
        }
        
        // Converter para array e ordenar manualmente por data
        const redacoesArray = [];
        querySnapshot.forEach((doc) => {
            redacoesArray.push({
                id: doc.id,
                ...doc.data()
            });
        });
        
        // Ordenar por data (mais recente primeiro)
        const redacoesOrdenadas = ordenarPorData(redacoesArray);
        
        // Criar cards para cada redação
        redacoesOrdenadas.forEach((redacao) => {
            const card = document.createElement('div');
            card.className = 'card-redacao';
            card.setAttribute('data-id', redacao.id);
            
            card.innerHTML = `
                <h3>${escapeHtml(redacao.titulo || 'Sem título')}</h3>
                <div class="card-autor">${escapeHtml(redacao.autor || 'Anônimo')}</div>
                <div class="card-preview">${escapeHtml(getPreview(redacao.texto))}</div>
                <div class="card-data">${formatarData(redacao.data)}</div>
                <button class="btn-ler" data-id="${redacao.id}">
                    📖 Ler redação completa →
                </button>
            `;
            
            const btnLer = card.querySelector('.btn-ler');
            btnLer.addEventListener('click', (e) => {
                e.stopPropagation();
                abrirModalLeitura(redacao);
            });
            
            card.addEventListener('click', () => {
                abrirModalLeitura(redacao);
            });
            
            listaRedacoes.appendChild(card);
        });
        
        // Adicionar contador
        const totalRedacoes = redacoesOrdenadas.length;
        const contadorHtml = `<div class="contador-redacoes">📚 Total: ${totalRedacoes} redação${totalRedacoes !== 1 ? 'ões' : ''}</div>`;
        listaRedacoes.insertAdjacentHTML('beforebegin', contadorHtml);
        
    } catch (error) {
        console.error('Erro ao carregar redações:', error);
        
        if (error.message.includes('index')) {
            listaRedacoes.innerHTML = `
                <div class="empty-state">
                    <span class="empty-icon">🔧</span>
                    <p>É necessário criar um índice no Firebase Console</p>
                    <button class="botao" onclick="window.open('${error.message.match(/https:\/\/console\.firebase\.google\.com[^\s]+/)}', '_blank')">
                        Clique aqui para criar o índice
                    </button>
                    <button class="botao" onclick="location.reload()" style="margin-top: 10px;">
                        Recarregar após criar
                    </button>
                </div>
            `;
        } else {
            listaRedacoes.innerHTML = `
                <div class="empty-state">
                    <span class="empty-icon">⚠️</span>
                    <p>Erro ao carregar redações: ${error.message}</p>
                    <button class="botao" onclick="location.reload()">Tentar novamente</button>
                </div>
            `;
        }
    }
}

// Configurar fechamento do modal de leitura
const fecharLeitura = document.getElementById('fecharLeitura');
const modalLeitura = document.getElementById('modalLeitura');

if (fecharLeitura) {
    fecharLeitura.addEventListener('click', () => {
        modalLeitura.style.display = 'none';
    });
}

window.addEventListener('click', (e) => {
    if (e.target === modalLeitura) {
        modalLeitura.style.display = 'none';
    }
});

// Carregar redações ao iniciar
carregarRedacoes();

// Exportar função para ser usada no salvar.js
export { carregarRedacoes };