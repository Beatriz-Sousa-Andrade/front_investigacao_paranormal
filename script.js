
const API_URL = "https://api-investigacao-paranormal.vercel.app/investigar"; 

// Captura dos elementos do DOM
const formInvestigacao = document.getElementById('form-investigacao');
const spinner = document.getElementById('loading-spinner');
const btnEnviar = document.getElementById('btn-enviar');
const resultadoContainer = document.getElementById('resultado-container');
const errorContainer = document.getElementById('error-message');
const relatoTextarea = document.getElementById('relato');
const charCount = document.getElementById('char-count');


        // Função auxiliar para gerenciar os estados adicionais de visibilidade do HTML (como o placeholder de espera)
        const placeholderContainer = document.getElementById('placeholder-container');
        const resultadoContainerElement = document.getElementById('resultado-container');
        const originalProcessar = processarInvestigacao;

        // Sobrescreve levemente a execução do fetch original para ocultar o placeholder quando o resultado for exibido
        processarInvestigacao = async function(event) {
            placeholderContainer.classList.add('hidden');
            await originalProcessar(event);
            
            // Caso o processamento tenha falhado e o resultado permaneça oculto, reativa o placeholder
            if (resultadoContainerElement.classList.contains('hidden')) {
                placeholderContainer.classList.remove('hidden');
            }
        };

        // Função de reinicialização estendida para lidar com o placeholder e reset de campos
        function reiniciarFormularioEDom() {
            reiniciarFormulario();
            placeholderContainer.classList.remove('hidden');
        }

        // Garante que o evento submit seja escutado mesmo se não estiver anexado no script original
        const formEl = document.getElementById('form-investigacao');
        if (formEl) {
            formEl.addEventListener('submit', processarInvestigacao);
        }


// Contador de caracteres para o Relato Opcional
if (relatoTextarea && charCount) {
    relatoTextarea.addEventListener('input', () => {
        charCount.textContent = `${relatoTextarea.value.length}/500`;
    });
}

// Chamar a API e Processar a Investigação
async function processarInvestigacao(event) {
    event.preventDefault();
    
    // Captura dos valores dos inputs do formulário
    const pistasRaw = document.getElementById('pistas-input').value;
    const localizacao = document.getElementById('localizacao-input').value.trim();
    const relato = relatoTextarea ? relatoTextarea.value.trim() : "";
    
    // Tratamento das pistas: divide por vírgula e limpa espaços vazios
    const listaPistas = pistasRaw.split(',')
                                 .map(p => p.trim())
                                 .filter(p => p !== "");
    
    // Validação de segurança idêntica ao seu código original
    if (listaPistas.length < 2) {
        mostrarErro("A Ordo Realitas precisa de no mínimo 2 pistas para cruzar dados na base de dados do Outro Lado.");
        return;
    }
    if (!localizacao) {
        mostrarErro("Defina a localização do incidente para mapeamento de lendas regionais.");
        return;
    }
    
    // Reset visual de estados antes do Fetch
    errorContainer.classList.add('hidden');
    resultadoContainer.classList.add('hidden');
    spinner.classList.remove('hidden');
    btnEnviar.disabled = true;
    btnEnviar.classList.add('opacity-70', 'cursor-not-allowed');
    
    // Montagem do Payload estruturado que seu novo backend espera
    const payload = {
        pistas: listaPistas,
        localizacao: localizacao,
        relato_adicional: relato || "Nenhum relato fornecido pelo civil."
    };
    
    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        
        const data = await response.json();
        
        if (data.status === "success") {
            exibirDossieParanormal(data.dados_entidade);
        } else {
            // Tratamento caso a IA retorne o ERRO_CASO_REJEITADO_PELO_VERISSIMO
            if (data.message && data.message.includes("ERRO_CASO_REJEITADO")) {
                mostrarErro("⚠️ [CASO ARQUIVADO]: Dados corrompidos, ofensivos ou fora do escopo de atuação da Ordo Realitas.");
            } else {
                mostrarErro(data.message || "Falha na resposta do Terminal da Ordem. Tente refinar as pistas.");
            }
        }
    } catch (error) {
        console.error(error);
        mostrarErro("Não foi possível conectar ao Servidor Central da Ordem. Verifique sua conexão com a Membrana.");
    } finally {
        spinner.classList.add('hidden');
        btnEnviar.disabled = false;
        btnEnviar.classList.remove('opacity-70', 'cursor-not-allowed');
    }
}

// Injeta os dados retornados pelo SCHEMA da IA nas tags correspondentes do HTML
function exibirDossieParanormal(entidade) {
    document.getElementById('ent-nome').innerText = entidade.nome_da_entidade || "Ameaça Desconhecida";
    document.getElementById('ent-origem').innerText = entidade.origem_cultural || "Não catalogada";
    document.getElementById('ent-elemento').innerText = entidade.elemento_paranormal || "Medo";
    document.getElementById('ent-membrana').innerText = entidade.status_da_membrana || "Instável";
    document.getElementById('ent-analise').innerText = entidade.analise_do_relato || "";
    document.getElementById('ent-fraqueza').innerText = entidade.fraqueza_ritualistica || "Desconhecida";
    
    // Renderiza a lista de Diretrizes de Sobrevivência (Equivalente ao seu modo de preparo)
    const ol = document.getElementById('ent-diretrizes');
    ol.innerHTML = "";
    
    if (entidade.diretriz_da_ordem && Array.isArray(entidade.diretriz_da_ordem)) {
        entidade.diretriz_da_ordem.forEach((passo, idx) => {
            const li = document.createElement('li');
            li.className = "text-zinc-300 pl-1 pb-3 border-b border-zinc-900 last:border-0 font-sans text-sm leading-relaxed";
            li.innerHTML = `<span class="font-bold font-mono text-amber-500 mr-2">[${idx+1}]</span> ${passo}`;
            ol.appendChild(li);
        });
    } else {
        ol.innerHTML = "<li class='text-red-500 italic font-mono'>Nenhuma diretriz de evacuação foi gerada para este cenário. Fuja.</li>";
    }
    
    // Exibe o container e faz a rolagem suave idêntica à sua
    resultadoContainer.classList.remove('hidden');
    setTimeout(() => {
        resultadoContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 120);
}

// Exibe caixas de alerta na tela
function mostrarErro(mensagem) {
    const errorTextSpan = document.getElementById('error-text');
    errorTextSpan.innerText = mensagem;  
    errorContainer.classList.remove('hidden');
    errorContainer.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

// Reseta o formulário
function reiniciarFormulario() {
    document.getElementById('pistas-input').value = "";
    document.getElementById('localizacao-input').value = "";
    if (relatoTextarea) {
        relatoTextarea.value = "";
        charCount.textContent = "0/500";
    }
    resultadoContainer.classList.add('hidden');
    errorContainer.classList.add('hidden');
}

// ========== FUNÇÕES UTILITÁRIAS DO SEU SCRIPT ADAPTADAS ==========
function imprimirDossie() {
    const contentHTML = document.getElementById('recipe-content').cloneNode(true);
    const titulo = document.getElementById('ent-nome').innerText;
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Ordo Realitas - ${titulo}</title>
            <script src="https://cdn.tailwindcss.com"><\/script>
            <style>
                body { background: #09090b; padding: 2rem; }
                @media print { body { background: white; padding: 0; } }
            </style>
        </head>
        <body>
            <div class="max-w-3xl mx-auto bg-ordem-card text-zinc-200 p-6 rounded-lg">
                ${contentHTML.outerHTML}
            </div>
        </body>
        </html>
    `);
    printWindow.document.close();
    printWindow.onload = () => printWindow.print();
}

function baixarPDFDossie() {
    // 1. Clona o elemento que contém todo o dossiê (igual à receita)
    const element = document.getElementById('recipe-content').cloneNode(true);
    
    // 2. Adiciona um cabeçalho estilizado (opcional, igual ao da receita)
    const header = document.createElement('div');
    header.className = 'text-center mb-6 border-b border-ordem-border pb-4';
    header.innerHTML = `
        <h2 class="font-mono text-2xl text-ordem-amber">[ ORDO REALITAS ]</h2>
        <p class="text-xs text-zinc-500 font-mono">Relatório Tático de Triagem Paranormal · IA Nex</p>
    `;
    element.prepend(header);
    
    // 3. Garante que o fundo escuro seja mantido no PDF
    element.style.backgroundColor = '#141416';
    element.style.color = '#e4e4e7';
    element.style.padding = '24px';
    element.style.borderRadius = '8px';
    
    // 4. Configuração idêntica à da receita (mas com cores mantidas)
    const nomeArquivo = `dossie_${document.getElementById('ent-nome').innerText.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.pdf`;
    const opt = {
        margin:        [0.5, 0.5, 0.5, 0.5],
        filename:      nomeArquivo,
        image:         { type: 'jpeg', quality: 0.98 },
        html2canvas:   { 
            scale: 2, 
            letterRendering: true, 
            backgroundColor: '#141416',  // força o fundo escuro
            logging: false 
        },
        jsPDF:         { unit: 'in', format: 'a4', orientation: 'portrait' }
    };
    
    // 5. Gera o PDF (mesmo comando da receita)
    html2pdf().set(opt).from(element).save();
}



function compartilharCaso() {
    const titulo = document.getElementById('ent-nome').innerText;
    const elemento = document.getElementById('ent-elemento').innerText;
    const texto = `🚨 *Aviso de Incidente Paranormal (Ordo Realitas)*\n\nIdentificação: *${titulo}*\nElemento Relacionado: ${elemento}\n\nFique seguro. A membrana está instável.`;
    
    if (navigator.share) {
        navigator.share({ title: `Caso: ${titulo}`, text: texto, url: window.location.href });
    } else {
        navigator.clipboard.writeText(texto).then(() => {
            alert('📋 Sumário de caso copiado para a área de transferência!');
        });
    }
}