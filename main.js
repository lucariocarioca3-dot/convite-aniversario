/**
 * main.js - JavaScript da Página Inicial
 * 
 * Este arquivo cuida de:
 * 1. Contador regressivo para o aniversário
 * 2. Animações ao rolar a página (scroll animations)
 * 3. Efeitos visuais na página
 * 
 * Ele é carregado APENAS na página inicial (index.html)
 */

// ==========================================
// CONTADOR REGRESSIVO
// ==========================================

/**
 * Configurar a data alvo do countdown
 * IMPORTANTE: Mude aqui para a data real do aniversário!
 * Formato: "Mês Dia, Ano Hora:Minuto:Segundo"
 */
const DATA_ALVO = new Date('2027-04-24T20:00:00-03:00');

/**
 * Função que atualiza o contador a cada segundo
 * 
 * Como funciona:
 * 1. Pega a data/hora atual
 * 2. Calcula a diferença entre a data alvo e agora
 * 3. Converte essa diferença em dias, horas, minutos e segundos
 * 4. Atualiza os números na tela
 */
function atualizarContador() {
    const agora = new Date(); // Data e hora atual
    const diferenca = DATA_ALVO - agora; // Diferença em milissegundos

    // Se a data já passou, mostrar zeros
    if (diferenca <= 0) {
        document.getElementById('dias').textContent = '00';
        document.getElementById('horas').textContent = '00';
        document.getElementById('minutos').textContent = '00';
        document.getElementById('segundos').textContent = '00';
        return;
    }

    // Calcular cada unidade de tempo
    const dias = Math.floor(diferenca / (1000 * 60 * 60 * 24));
    const horas = Math.floor((diferenca % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutos = Math.floor((diferenca % (1000 * 60 * 60)) / (1000 * 60));
    const segundos = Math.floor((diferenca % (1000 * 60)) / 1000);

    // Atualizar os elementos na tela
    // .toString().padStart(2, '0') garante que tenha 2 dígitos (ex: 05 ao invés de 5)
    document.getElementById('dias').textContent = dias.toString().padStart(2, '0');
    document.getElementById('horas').textContent = horas.toString().padStart(2, '0');
    document.getElementById('minutos').textContent = minutos.toString().padStart(2, '0');
    document.getElementById('segundos').textContent = segundos.toString().padStart(2, '0');
}

// Atualizar o contador imediatamente ao carregar
atualizarContador();

// Atualizar a cada 1 segundo (1000 milissegundos)
setInterval(atualizarContador, 1000);

// ==========================================
// ANIMAÇÕES AO ROLAR A PÁGINA (SCROLL)
// ==========================================

/**
 * Observador de Interseção (Intersection Observer)
 * 
 * É uma API do JavaScript que detecta quando um elemento
 * aparece ou desaparece na tela do usuário.
 * 
 * Usamos para animar elementos quando eles entram no viewport
 * (área visível da tela).
 */

// Configurar o observador
const observador = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        // Se o elemento está visível na tela
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, {
    threshold: 0.1 // Ativar quando 10% do elemento estiver visível
});

// Observar todos os elementos que devem ser animados
document.querySelectorAll('.info-card, .convite-card').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(30px)';
    el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    observador.observe(el);
});

// ==========================================
// EFEITO PARALLAX LEVE NO HERO
// ==========================================

/**
 * Efeito Parallax: o fundo se move mais devos que o conteúdo
 * quando o usuário rola a página. Isso cria uma sensação de profundidade.
 */
window.addEventListener('scroll', () => {
    const scrolled = window.pageYOffset;
    const hero = document.querySelector('.hero-conteudo');
    
    if (hero && scrolled < window.innerHeight) {
        hero.style.transform = `translateY(${scrolled * 0.3}px)`;
        hero.style.opacity = 1 - (scrolled / window.innerHeight);
    }
});
