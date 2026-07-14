// Seleção de elementos do DOM
const slides = document.querySelectorAll('.slide');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const sliderContainer = document.getElementById('sliderContainer');

let currentIndex = 0; // Controla qual slide está ativo (0 a 7)
let slideInterval;    // Guarda o identificador do timer

// Função que altera o slide ativo baseado no índice informado
function showSlide(index) {
    // Remove a classe 'active' de todos os slides
    slides.forEach(slide => slide.classList.remove('active'));
    
    // Atualiza o índice do slide atual de forma circular (volta ao início ou fim)
    currentIndex = (index + slides.length) % slides.length;
    
    // Adiciona a classe ativa apenas no slide correspondente
    slides[currentIndex].classList.add('active');
}

// Passa para o próximo slide
function nextSlide() {
    showSlide(currentIndex + 1);
}

// Retorna ao slide anterior
function prevSlide() {
    showSlide(currentIndex - 1);
}

// Inicia o intervalo de rotação automática do slider (a cada 3 segundos / 3000ms)
function startAutoPlay() {
    slideInterval = setInterval(nextSlide, 3000);
}

// Para a reprodução automática (limpa o timer ativo)
function stopAutoPlay() {
    clearInterval(slideInterval);
}

// --- Ouvintes de Eventos (Event Listeners) ---

// Botões manuais de navegação
nextBtn.addEventListener('click', () => {
    nextSlide();
});

prevBtn.addEventListener('click', () => {
    prevSlide();
});

// Evento: pausa o slider quando o mouse entra no container
sliderContainer.addEventListener('mouseenter', () => {
    stopAutoPlay();
});

// Evento: retoma o slider quando o mouse sai do container
sliderContainer.addEventListener('mouseleave', () => {
    startAutoPlay();
});

// Evento simples para simular ação do menu hambúrguer
document.getElementById('menuToggle').addEventListener('click', () => {
    alert('Menu lateral em desenvolvimento!');
});

// Inicializa a reprodução automática ao carregar a página
startAutoPlay();
const themeToggle = document.getElementById('themeToggle');
const themeIcon = document.getElementById('themeIcon');

themeToggle.addEventListener('click', () => {
    // Alterna a classe dark-mode no body
    document.body.classList.toggle('dark-mode');
    
    // Altera o ícone de acordo com o modo
    if (document.body.classList.contains('dark-mode')) {
        themeIcon.classList.remove('fa-moon');
        themeIcon.classList.add('fa-sun');
    } else {
        themeIcon.classList.remove('fa-sun');
        themeIcon.classList.add('fa-moon');
    }
});
// --- Lógica de Leitura de Tela (TTS) ---
const ttsToggle = document.getElementById('ttsToggle');
const ttsMenu = document.getElementById('ttsMenu');
const ttsIcon = document.getElementById('ttsIcon');
const ttsOptions = document.querySelectorAll('.tts-option');

let currentVoiceType = 'off'; // 'off', 'female', 'male'
let synth = window.speechSynthesis;
let currentUtterance = null;

// Abre/fecha o menu de vozes
ttsToggle.addEventListener('click', (e) => {
    e.stopPropagation();
    ttsMenu.classList.toggle('show');
});

// Fecha o menu se clicar fora dele
document.addEventListener('click', () => {
    ttsMenu.classList.remove('show');
});

// Alterna o tipo de voz
ttsOptions.forEach(option => {
    option.addEventListener('click', (e) => {
        currentVoiceType = e.target.getAttribute('data-voice');
        ttsMenu.classList.remove('show');
        
        // Altera o ícone do botão
        if (currentVoiceType === 'off') {
            ttsIcon.className = 'fa-solid fa-volume-xmark';
            if (synth) synth.cancel(); // Para qualquer leitura em andamento
        } else {
            ttsIcon.className = 'fa-solid fa-volume-high';
        }
    });
});

// Função para buscar a voz ideal com base na preferência (Masculina/Feminina)
function getSelectedVoice(gender) {
    if (!synth) return null;
    const voices = synth.getVoices();
    // Filtra apenas vozes em Português
    const ptVoices = voices.filter(voice => voice.lang.startsWith('pt'));

    if (ptVoices.length === 0) return null;

    // Tentativa heurística de separar feminina de masculina por nomes padrão no SO
    if (gender === 'female') {
        // Ex: Maria, Luciana, Heloisa, Francisca, etc.
        const femaleVoice = ptVoices.find(v => 
            v.name.toLowerCase().includes('maria') || 
            v.name.toLowerCase().includes('luciana') || 
            v.name.toLowerCase().includes('google') || // Google PT-BR costuma ser feminina
            v.name.toLowerCase().includes('zira') || 
            v.name.toLowerCase().includes('heloisa')
        );
        return femaleVoice || ptVoices[0]; // Retorna a primeira se não achar específica
    } else if (gender === 'male') {
        // Ex: Daniel, Ricardo, Antonio, etc.
        const maleVoice = ptVoices.find(v => 
            v.name.toLowerCase().includes('daniel') || 
            v.name.toLowerCase().includes('ricardo') || 
            v.name.toLowerCase().includes('antonio')
        );
        return maleVoice || ptVoices[Math.min(1, ptVoices.length - 1)]; // Retorna a segunda se possível
    }
    return null;
}

// Inicializa vozes (necessário em navegadores como o Chrome que carregam assincronamente)
if (synth && synth.onvoiceschanged !== undefined) {
    synth.onvoiceschanged = () => getSelectedVoice(currentVoiceType);
}

// Função de Leitura
function speak(text) {
    if (!synth || currentVoiceType === 'off' || !text.trim()) return;

    // Cancela leituras anteriores para não embolar o áudio
    synth.cancel();

    currentUtterance = new SpeechSynthesisUtterance(text);
    const selectedVoice = getSelectedVoice(currentVoiceType);
    
    if (selectedVoice) {
        currentUtterance.voice = selectedVoice;
    }
    
    currentUtterance.lang = 'pt-BR';
    synth.speak(currentUtterance);
}

// Eventos de leitura ao passar o mouse ou focar com teclado nos cards e textos
document.body.addEventListener('mouseover', (e) => {
    if (currentVoiceType === 'off') return;

    // Verifica se o elemento tem texto relevante (títulos, parágrafos, etc.)
    const target = e.target;
    if (['H1', 'H2', 'H3', 'P', 'SPAN', 'A'].includes(target.tagName)) {
        // Evita ler novamente se já estiver lendo o mesmo texto
        if (synth.speaking && currentUtterance && currentUtterance.text === target.innerText) {
            return;
        }
        speak(target.innerText);
    }
});

// Para de ler se o mouse sair da tela ou do elemento principal
document.body.addEventListener('mouseout', (e) => {
    if (currentVoiceType !== 'off' && synth) {
        // Opcional: Descomente a linha abaixo se quiser que a leitura pare IMEDIATAMENTE ao tirar o mouse do elemento.
        // synth.cancel();
    }
});