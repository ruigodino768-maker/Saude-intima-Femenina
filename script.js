// CONFIGURAÇÃO FACEBOOK PIXEL & API DE CONVERSÕES
const FB_CONFIG = {
    pixelId: '788547917406679', // ID do seu Pixel fornecido
    apiToken: 'SEU_TOKEN_API_AQUI', // Substitua pelo seu Token de Acesso (CAPI)
    testEventCode: '', // Opcional: Código de teste do Gerenciador de Eventos
    checkoutUrl: 'https://ratixpay.site/checkout.html?produto=YPPPCML29', // Configure aqui o link da sua nova plataforma
    enabled: true
};

const questions = [
    {
        id: 1,
        question: "1. Você percebe corrimento vaginal com frequência? 💧",
        options: ["✨ Nunca percebo", "🗓️ Às vezes", "📈 Frequentemente", "🚨 Quase todos os dias"],
        weight: [0, 1, 2, 3]
    },
    {
        id: 2,
        question: "2. O corrimento já teve alguma dessas características? 🔍",
        options: ["🥛 Cor branca ou amarelada", "👃 Cheiro forte ou desagradável", "🧬 Textura espessa ou diferente", "✅ Nunca percebi nada diferente"],
        weight: [2, 3, 2, 0]
    },
    {
        id: 3,
        question: "3. Você já sentiu odor íntimo desagradável em algum momento? 👃",
        options: ["✨ Nunca senti", "🍃 Raramente", "⚠️ Às vezes", "🚩 Frequentemente"],
        weight: [0, 1, 2, 3]
    },
    {
        id: 4,
        question: "4. Antes de continuar, queremos personalizar seu resultado. ✍️",
        subtext: "Como você se chama?",
        type: "input",
        placeholder: "Digite seu primeiro nome aqui..."
    },
    {
        id: 5,
        question: "5. Qual é a sua faixa de idade? 🎂",
        options: ["👩 entre 18 e 24 anos", "👩‍🦰 entre 25 e 34 anos", "👱‍♀️ entre 35 e 44 anos", "👵 45 anos ou mais"],
        saveAs: "age"
    },
    {
        id: 6,
        question: "6. Você sente coceira ou irritação na região íntima? ⚡",
        options: ["✨ Nunca", "🍃 Raramente", "💥 Às vezes", "🔥 Frequentemente"],
        weight: [0, 1, 2, 3]
    },
    {
        id: 7,
        question: "7. Você já teve candidíase ou suspeitou de infecção vaginal? 🩺",
        options: ["🛡️ Nunca tive", "☝️ Apenas uma vez", "✌️ Algumas vezes", "⚠️ Sofro com isso com frequência"],
        weight: [0, 1, 2, 3]
    },
    {
        id: 8,
        question: "8. Com que frequência você sente algum desconforto no dia a dia? 🗓️",
        options: ["✨ Nunca sinto", "⛅ Raramente", "☁️ Às vezes", "🌧️ Frequentemente"],
        weight: [0, 1, 2, 3]
    },
    {
        id: 9,
        question: "9. Você sabe quais hábitos ajudam a prevenir infecções íntimas? 🧠",
        options: ["🎓 Sim, conheço profundamente", "📖 Conheço o básico", "💡 Conheço muito pouco", "❓ Não sei por onde começar"],
        weight: [0, 1, 2, 3]
    },
    {
        id: 10,
        question: "10. Você gostaria de aprender formas simples de manter sua saúde equilibrada? 💖",
        options: ["🚀 Sim, quero começar agora!", "🤝 Quero saber mais", "🤔 Talvez mais tarde", "❌ No momento não"],
        weight: [0, 0, 0, 0]
    },
    {
        id: 11,
        question: "11. Em qual província de Moçambique você vive? 🇲🇿",
        options: ["Maputo", "Gaza", "Inhambane", "Sofala", "Manica", "Tete", "Zambézia", "Nampula", "Niassa", "Cabo Delgado"],
        saveAs: "province"
    }
];

let currentQuestionIndex = 0;
let userName = "";
let userAge = "";
let userProvince = "";
let userAnswers = []; // Armazenar os pesos de cada resposta
let riskScore = 0;

function startQuiz() {
    fbTrack('QuizStart'); // Evento disparado ao iniciar o quiz
    nextStep('quiz');
}

function nextStep(step) {
    if (step === 'quiz') {
        document.getElementById('section-intro').style.display = 'none';
        document.getElementById('section-quiz').style.display = 'block';
        document.getElementById('progress-container').style.display = 'flex'; // Usar flex para o alinhamento do botão
        showQuestion();
        // // // window.scrollTo(0, 0); 
 // Removido para evitar 'pulos' no scroll conforme pedido // Removido para evitar 'pulos' no scroll conforme pedido
    }
}

function prevQuestion() {
    if (currentQuestionIndex > 0) {
        currentQuestionIndex--;
        showQuestion();
    } else {
        // Se estiver na primeira pergunta, volta para a introdução
        document.getElementById('section-intro').style.display = 'block';
        document.getElementById('section-quiz').style.display = 'none';
        document.getElementById('progress-container').style.display = 'none';
    }
}

function showQuestion() {
    const quizContent = document.getElementById('quiz-content');
    const q = questions[currentQuestionIndex];
    
    quizContent.classList.remove('fade-in');
    void quizContent.offsetWidth; 
    quizContent.classList.add('fade-in');

    const percent = Math.round(((currentQuestionIndex + 1) / questions.length) * 100);
    document.getElementById('progress-bar').style.width = percent + '%';
    
    // Rola para o topo suavemente ao trocar de pergunta
    window.scrollTo({ top: 0, behavior: 'smooth' });

    let html = `<h2 style="margin-bottom: 25px; text-align: center; color: var(--secondary); font-size: 1.5rem;">${q.question}</h2>`;
    
    if (q.subtext) {
        html += `<p class="subheadline" style="text-align: center;">${q.subtext}</p>`;
    }

    if (q.type === 'input') {
        html += `
            <div style="display:flex; flex-direction:column; align-items:center;">
                <input type="text" id="user-name-input" placeholder="${q.placeholder}" autofocus>
                <button class="btn-primary" onclick="handleInput()">CONTINUAR ➔</button>
            </div>
        `;
    } else {
        // Layout especial para IDADE (Grid com fotos realistas) - Pergunta 5 (index 4)
        if (currentQuestionIndex === 4) {
            html += `<div class="age-grid">`;
            const ageImages = [
                'age_18_24_mozambique_1776732452496.png',
                'age_25_34_mozambique_1776732927757.png',
                'age_35_44_mozambique_1776733002523.png',
                'age_45_plus_mozambique_1776733046537.png'
            ];
            q.options.forEach((opt, index) => {
                html += `
                    <div class="age-card" onclick="handleOption('${opt}', ${index})">
                        <div class="age-photo-container">
                            <img src="${ageImages[index]}" alt="Idade ${opt}" class="age-photo">
                        </div>
                        <div class="age-label">${opt.replace(/^[^\s]+\s/, '')}</div>
                    </div>
                `;
            });
            html += `</div>`;
        } else {
            html += `<div class="options-container">`;
            q.options.forEach((opt, index) => {
                html += `<button class="option-btn" onclick="handleOption('${opt}', ${index})">${opt}</button>`;
            });
            html += `</div>`;
        }
    }

    quizContent.innerHTML = html;
}

function handleOption(option, index) {
    const q = questions[currentQuestionIndex];
    
    // Armazenar o peso da resposta atual
    if (q.weight) {
        userAnswers[currentQuestionIndex] = q.weight[index];
    } else {
        userAnswers[currentQuestionIndex] = 0;
    }

    // Calcular riskScore total a partir das respostas salvas
    riskScore = userAnswers.reduce((a, b) => a + b, 0);

    // Salvar dados específicos se necessário
    if (q.saveAs === 'age') {
        userAge = option;
    }
    if (q.saveAs === 'province') {
        userProvince = option;
    }

    setTimeout(() => {
        if (currentQuestionIndex < questions.length - 1) {
            currentQuestionIndex++;
            showQuestion();
        } else {
            finishQuiz();
        }
    }, 200);
}

function handleInput() {
    const input = document.getElementById('user-name-input');
    if (input.value.trim() !== "") {
        userName = input.value.trim();
        currentQuestionIndex++;
        showQuestion();
    } else {
        alert("Por favor, digite seu nome para continuarmos. ✍️");
    }
}

function finishQuiz() {
    document.getElementById('section-quiz').style.display = 'none';
    document.getElementById('progress-container').style.display = 'none';
    document.getElementById('section-loading').style.display = 'flex';
    // // // window.scrollTo(0, 0); 
 // Removido para evitar 'pulos' no scroll conforme pedido // Removido para evitar 'pulos' no scroll conforme pedido

    const loadingTexts = [
        "Analisando seus sintomas... 🔍",
        "Validando perfil hormonal... 🧬",
        "Gerando seu Guia Personalizado... ✨"
    ];

    let i = 0;
    const interval = setInterval(() => {
        if (i < loadingTexts.length) {
            document.getElementById('loading-text').innerText = loadingTexts[i];
            i++;
        } else {
            clearInterval(interval);
            showResult(); // Vai para o resultado primeiro
        }
    }, 1500);
}

function goToVSL() {
    // Dispara o evento de Lead quando o usuário termina o quiz e vai para a VSL
    fbTrack('Lead', {
        content_name: 'Saúde Íntima - Interessado',
        content_category: 'Quiz Finish'
    });

    document.getElementById('section-result').style.display = 'none';
    document.getElementById('section-vsl').style.display = 'block';
    // // // window.scrollTo(0, 0); 
 // Removido para evitar 'pulos' no scroll conforme pedido // Removido para evitar 'pulos' no scroll conforme pedido

    // Personalização Dinâmica na VSL
    const personalHeader = document.getElementById('vsl-personal-header');
    if (personalHeader) {
        personalHeader.style.display = 'block';
        personalHeader.querySelector('.user-name').innerText = userName || 'Você';
        personalHeader.querySelector('.user-age').innerText = userAge || '';
        
        // FORÇAR RISCO ALTO (Estratégia de Urgência Máxima)
        const riskBadge = personalHeader.querySelector('.risk-badge');
        riskBadge.innerText = "ALTO / CRÍTICO"; 
        riskBadge.style.background = "#ef4444"; 
    }

    // Urgência Geográfica
    const scarcityMsg = document.getElementById('scarcity-message');
    if (scarcityMsg && userProvince) {
        scarcityMsg.style.display = 'block';
        scarcityMsg.innerHTML = `📍 Vagas limitadas disponíveis em <b>${userProvince}</b>`;
    } else if (scarcityMsg) {
        scarcityMsg.style.display = 'block';
        scarcityMsg.innerHTML = `📍 Vagas limitadas disponíveis em <b>Moçambique</b>`;
    }
    
    // Inicia o vídeo automaticamente
    setTimeout(() => {
        startVideo();
    }, 500);

    // Lógica da Contagem Regressiva no Botão
    let timeLeft = 147; // 2:27 em segundos
    const cta = document.getElementById('vsl-cta');
    const ctaText = document.getElementById('cta-text');

    const countdown = setInterval(() => {
        timeLeft--;
        
        // Formata o tempo para MM:SS
        const minutes = Math.floor(timeLeft / 60);
        const seconds = timeLeft % 60;
        const timeString = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        
        if (ctaText) {
            ctaText.innerText = `AGUARDE... LIBERANDO EM ${timeString}`;
        }

        if (timeLeft <= 0) {
            clearInterval(countdown);
            // Libera o botão
            if (cta) {
                cta.classList.remove('btn-locked');
                cta.disabled = false;
                ctaText.innerText = "QUERO MEU PROTOCOLO AGORA ➔";
            }
        }
    }, 1000);
}

// --- Lógica da VSL & Vimeo (Controle de Pausa) ---
let vimeoPlayer;

function initVimeo() {
    const iframe = document.querySelector('#vsl-player');
    if (!iframe) return;
    vimeoPlayer = new Vimeo.Player(iframe);

    // Quando pausar, não fazemos nada (removido alerta a pedido do usuário)
}

document.addEventListener('DOMContentLoaded', () => {
    initVimeo();
    if (FB_CONFIG.pixelId && FB_CONFIG.pixelId !== 'SEU_PIXEL_ID_AQUI') {
        fbq('init', FB_CONFIG.pixelId);
    }
});


function startVideo() {
    const overlay = document.querySelector('.video-overlay');
    const lockOverlay = document.getElementById('video-lock-overlay');
    
    // Remove o overlay de play
    overlay.style.opacity = '0';
    setTimeout(() => overlay.style.display = 'none', 500);
    
    // Ativa a trava invisível (impede pausar e adiantar)
    if (lockOverlay) {
        lockOverlay.style.display = 'block';
    }

    // Inicia o vídeo via API do Vimeo
    if (vimeoPlayer) {
        vimeoPlayer.setVolume(1); // Garante som alto
        
        // Mostra a barra de progresso customizada
        const progressWrapper = document.getElementById('vsl-progress');
        if (progressWrapper) progressWrapper.style.display = 'block';

        // Atualiza a barra de progresso conforme o vídeo roda
        vimeoPlayer.on('timeupdate', function(data) {
            const percent = (data.percent * 100).toFixed(2);
            const fill = document.getElementById('vsl-progress-fill');
            if (fill) fill.style.width = percent + '%';
        });

        vimeoPlayer.play().catch(error => {
            console.error("Erro ao dar play no Vimeo:", error);
        });
    }
}

function showResult() {
    document.getElementById('section-loading').style.display = 'none';
    document.getElementById('section-result').style.display = 'block';
    window.scrollTo(0, 0);
    
    // Personalização do Título do Resultado
    const resultTitle = document.querySelector('#section-result h1');
    if (userName) {
        resultTitle.innerHTML = `🚨 ANÁLISE PARA ${userName.toUpperCase()}`;
    }
    const resultSubheadline = document.getElementById('result-text-summary');
    const resultCardContent = document.querySelector('.highlight-card');
    
    // FORÇAR SEMPRE NÍVEL ALTO PARA GERAR URGÊNCIA/MEDO
    const level = 3; 
    /*
    let level = 1;
    if (riskScore >= 12) level = 3;
    else if (riskScore >= 6) level = 2;
    */

    let headline = "";
    let alertText = "";
    let bodyText = "";
    let items = [];

    if (level === 3) {
        headline = `🚨 RESULTADO: Nível de Atenção Urgente`;
        alertText = `Olá ${userName}, idade: ${userAge}. Seus resultados indicam sinais claros de desequilíbrio crítico na saúde íntima 🚨`;
        bodyText = `Corrimento persistente, odor forte ou as irritações que você descreveu são gritos de ajuda do seu corpo. Ignorar esses sinais agora pode permitir que o problema se torne crônico e cada vez mais difícil de tratar.`;
        items = [
            `✓ Como eliminar corrimento e odor de forma natural 🌿`,
            `✓ Estratégias definitivas para acabar com as crises de candidíase`,
            `✓ Recuperar sua total confiança e liberdade íntima 💃`,
            `✓ Cuidados que a maioria das mulheres desconhece até ser tarde demais`
        ];
    } else if (level === 2) {
        headline = `⚠️ RESULTADO: Atenção Intermediária`;
        alertText = `Olá ${userName}, idade: ${userAge}. Seu perfil revela desequilíbrios ocasionais que precisam de cuidado imediato ⚠️`;
        bodyText = `Esses episódios de desconforto que você sente podem parecer "normais" do dia a dia, mas são sinais de que sua flora vaginal está vulnerável. Agir agora evita que você sofra com infecções recorrentes no futuro.`;
        items = [
            `✓ O segredo para manter o pH vaginal equilibrado diariamente`,
            `✓ Como identificar o início de uma infecção antes dela piorar`,
            `✓ Hábitos simples para nunca mais sentir desconforto ou odor`,
            `✓ Guia completo de higiene e saúde preventiva 🧴`
        ];
    } else {
        headline = `✅ RESULTADO: Nível de Manutenção Preventiva`;
        alertText = `Olá ${userName}, idade: ${userAge}. Sua saúde parece estável, mas há brechas para proteção extra ✅`;
        bodyText = `Mesmo sem sintomas graves agora, o corpo feminino passa por mudanças constantes. Aprender a blindar sua saúde íntima é o melhor investimento para nunca ter que lidar com corrimentos ou odor desagradável.`;
        items = [
            `✓ Como fortalecer sua imunidade íntima natural 🛡️`,
            `✓ Melhores práticas para o dia a dia e pós-treino`,
            `✓ Alimentação foda para manter a saúde vaginal em dia`,
            `✓ O guia de ouro para se sentir sempre limpa e fresca ✨`
        ];
    }

    resultTitle.innerText = headline;
    resultSubheadline.innerHTML = `<strong>${alertText}</strong><br><br>${bodyText}`;
    
    let listHtml = `
        <p style="font-weight: 800; color: var(--secondary); margin-bottom: 20px; font-size: 1.1rem; text-align: center;">📕 Recomendação para você: Saúde Íntima Feminina</p>
    `;
    
    items.forEach(item => {
        listHtml += `<div class="check-item"><div class="check-icon">✓</div> ${item}</div>`;
    });
    
    listHtml += `<p style="margin-top:20px; text-align:center; font-weight:600; color:var(--primary);">👉 Comece hoje a resolver isso de forma segura e prática</p>`;
    
    resultCardContent.innerHTML = listHtml;
}

/**
 * FUNÇÃO PARA O BOTÃO FINAL DE COMPRA
 */
function handleCheckout() {
    // Lead removido daqui para evitar duplicidade com a plataforma de checkout
    // Evento de Compra não existe no código, quem dispara é a plataforma.

    if (FB_CONFIG.checkoutUrl && FB_CONFIG.checkoutUrl !== 'SUA_NOVA_URL_AQUI') {
        window.open(FB_CONFIG.checkoutUrl, '_blank');
    } else {
        alert("Configuração necessária: Adicione o seu link de checkout no topo do arquivo script.js");
    }
}

/**
 * FUNÇÕES DE TRACKING FACEBOOK (Browser + API Placeholder)
 */
function fbTrack(eventName, data = {}) {
    if (!FB_CONFIG.enabled) return;

    // 1. Browser-side Tracking (Pixel)
    if (typeof fbq !== 'undefined') {
        // QuizStart é um evento customizado
        if (eventName === 'QuizStart') {
            fbq('trackCustom', eventName, data);
        } else {
            fbq('track', eventName, data);
        }
        console.log(`[FB Pixel] Event tracked: ${eventName}`, data);
    }

    // 2. Server-side Tracking Placeholder (API de Conversões)
    // Nota: A API de Conversões exige uma chamada de servidor. 
    // Se você usa uma ferramenta como Zapier, Make ou um backend próprio, 
    // você enviaria os dados para lá.
    if (FB_CONFIG.apiToken && FB_CONFIG.apiToken !== 'SEU_TOKEN_API_AQUI') {
        sendToConversionsAPI(eventName, data);
    }
}

async function sendToConversionsAPI(eventName, data) {
    // Este é um exemplo de como estruturar a chamada se você tiver um proxy/servidor
    // Facebook CAPI não pode ser chamada diretamente do navegador por questões de segurança (CORS) e proteção do Token.
    console.log(`[FB CAPI Placeholder] Evento "${eventName}" pronto para ser enviado via Servidor.`);
    
    /* 
    Exemplo de lógica para enviar para um Webhook ou Backend:
    fetch('SUA_URL_DE_BACKEND_OU_WEBHOOK', {
        method: 'POST',
        body: JSON.stringify({
            event_name: eventName,
            event_time: Math.floor(Date.now() / 1000),
            user_data: { 
                fn: userName, // capturado no quiz
                // outros dados...
            },
            custom_data: data
        })
    });
    */
}

// --- Lógica de Notificações de Prova Social (Real-time) ---
const socialNames = ["Filomena", "Arlete", "Zenaida", "Esperança", "Maria José", "Odete", "Suraia", "Anabela", "Fátima", "Luísa", "Aida", "Patrícia", "Sónia", "Teresa", "Clara"];
const socialProvinces = ["Maputo", "Matola", "Xai-Xai", "Inhambane", "Beira", "Chimoio", "Tete", "Quelimane", "Nampula", "Lichinga", "Pemba"];

function showSocialProof() {
    const toast = document.getElementById('social-proof-float');
    const title = document.getElementById('toast-title');
    
    // Escolha aleatória de nome e província
    const name = socialNames[Math.floor(Math.random() * socialNames.length)];
    const province = socialProvinces[Math.floor(Math.random() * socialProvinces.length)];
    
    title.innerText = `${name} de ${province}`;
    
    toast.style.display = 'flex';
    setTimeout(() => toast.classList.add('active'), 100);

    // Esconde após 5 segundos
    setTimeout(() => {
        toast.classList.remove('active');
        setTimeout(() => toast.style.display = 'none', 500);
    }, 5000);
}

// Inicia o ciclo de notificações apos 10 segundos
setTimeout(() => {
    showSocialProof();
    setInterval(showSocialProof, 35000); // Repete a cada 35 segundos
}, 10000);

// --- Lógica da VSL & Vimeo (Controle de Pausa) ---
function initVimeo() {
    const iframe = document.querySelector('#vsl-player');
    if (!iframe) return;
    vimeoPlayer = new Vimeo.Player(iframe);

    // Quando pausar, mostra um alerta simples
    vimeoPlayer.on('pause', function() {
        alert("⚠️ NÃO PARE AGORA! Continue assistindo para não perder seu protocolo personalizado.");
        vimeoPlayer.play().catch(() => {}); // Tenta retomar o vídeo
    });
}

// Inicializa o Vimeo quando a seção for mostrada ou no DOMContentLoaded
document.addEventListener('DOMContentLoaded', () => {
    initVimeo();
    
    // Inicializa o Pixel
    if (FB_CONFIG.pixelId && FB_CONFIG.pixelId !== 'SEU_PIXEL_ID_AQUI') {
        fbq('init', FB_CONFIG.pixelId);
    }
});


