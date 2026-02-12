// script.js
// Arquivo externo com toda a lógica do site: simulador, contadores e formulário de contato.
// Comentários em português explicam cada parte.

document.addEventListener('DOMContentLoaded', function () {
  // -- Simulador de Economia --
  const form = document.getElementById('simulator-form');
  const valorInput = document.getElementById('valor');
  const nomeInput = document.getElementById('nome');
  const resultadoEl = document.getElementById('resultado');

  // Formata número como moeda BRL
  function formatBRL(number) {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(number);
  }

  // Calcula economia estimada de 95%
  function calcularEconomia(valor) {
    const num = Number(valor) || 0;
    const economia = num * 0.95; // 95% de economia estimada
    const restante = num - economia; // cerca de 5% restante
    return { economia, restante };
  }

  // Mostra o resultado no painel do simulador
  function mostrarResultado(nome, valor) {
    if (!valor || Number(valor) <= 0) {
      resultadoEl.innerHTML = '<p class="empty">Digite um valor válido para a conta de luz.</p>';
      return;
    }

    const { economia, restante } = calcularEconomia(valor);

    resultadoEl.innerHTML = `
      <div class="resultado-card">
        <p><strong>Olá, ${nome || 'cliente'}!</strong></p>
        <p>Com base no valor de <strong>${formatBRL(Number(valor))}</strong> você pode economizar aproximadamente:</p>
        <p class="big">${formatBRL(economia)}</p>
        <p>Valor estimado a pagar após economia: <strong>${formatBRL(restante)}</strong></p>
        <p class="note">Observação: este é um cálculo estimado (95% de redução). Resultados reais variam conforme sistema e consumo.</p>
      </div>
    `;
  }

  // Evento submit do formulário do simulador
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const nome = nomeInput.value.trim();
      const valor = valorInput.value;
      mostrarResultado(nome, valor);
    });

    // Atualiza em tempo real enquanto o usuário digita o valor
    valorInput.addEventListener('input', function () {
      const nome = nomeInput.value.trim();
      const valor = valorInput.value;
      mostrarResultado(nome, valor);
    });
  }

  // -- Contadores animados --
  const counters = document.querySelectorAll('.counter');
  const countersSection = document.querySelector('.counters');
  let countersStarted = false;

  // Função que anima um contador até o valor alvo
  function animateCounter(el, target) {
    const duration = 1500; // duração da animação em ms
    const start = 0;
    const startTime = performance.now();

    function step(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const value = Math.floor(progress * (target - start) + start);
      el.textContent = value.toLocaleString('pt-BR');
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = target.toLocaleString('pt-BR');
      }
    }

    requestAnimationFrame(step);
  }

  // Verifica visibilidade e inicia animação uma vez
  if (countersSection && counters.length) {
    if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver(function (entries, observer) {
        entries.forEach(entry => {
          if (entry.isIntersecting && !countersStarted) {
            countersStarted = true;
            counters.forEach(c => {
              const target = Number(c.getAttribute('data-target')) || 0;
              animateCounter(c, target);
            });
            observer.disconnect();
          }
        });
      }, { threshold: 0.4 });

      obs.observe(countersSection);
    } else {
      // Fallback: anima imediatamente
      counters.forEach(c => animateCounter(c, Number(c.getAttribute('data-target')) || 0));
    }
  }

  // -- Formulário de contato (envio via mailto) --
  const contactForm = document.getElementById('contact-form');
  const contactResult = document.getElementById('contact-result');

  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();

      const first = document.getElementById('first-name').value.trim();
      const last = document.getElementById('last-name').value.trim();
      const email = document.getElementById('contact-email').value.trim();
      const subject = document.getElementById('contact-subject').value.trim();
      const message = document.getElementById('contact-message').value.trim();
      const phone = document.getElementById('contact-phone').value.trim();

      // Validação básica
      if (!email || !message) {
        contactResult.textContent = 'Por favor, preencha email e mensagem.';
        contactResult.style.color = 'var(--muted)';
        return;
      }

      // Construir mailto (abre cliente de email do usuário)
      const to = 'contato@empresa.com'; // altere para email real da empresa
      const body = `Nome: ${first} ${last}%0AEmail: ${email}%0ATelefone: ${phone}%0A%0AMensagem:%0A${message}`;
      const mailto = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

      // Abre cliente de email do usuário com os dados preenchidos
      window.location.href = mailto;

      // Mensagem de confirmação na interface
      contactResult.textContent = 'Abrindo seu cliente de email para envio...';
      contactResult.style.color = 'var(--green-600)';

      // Reseta o formulário após curto intervalo (o cliente de email pode interromper a ação)
      setTimeout(() => contactForm.reset(), 1200);
    });
  }

});
