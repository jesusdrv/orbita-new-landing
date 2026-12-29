// Inicializar todos los íconos SVG de Lucide en la página
document.addEventListener('DOMContentLoaded', () => {
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }

  initHeader();
  initQueOfrecemos();
});

/* Tarea 1: Header responsivo (menú hamburguesa + enlaces a secciones) */
function initHeader() {
  const nav = document.getElementById('header-nav');
  const burger = document.getElementById('header-burger');
  if (!nav || !burger) return;

  // Abrir / cerrar el panel (el estado vive en data-open, que Tailwind lee
  // con las variantes data-[open=true]: y group-data-[open=true]:)
  const setOpen = (open) => {
    nav.dataset.open = String(open);
    burger.dataset.open = String(open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  };

  const isOpen = () => nav.dataset.open === 'true';

  // 1. Abrir / cerrar con el botón hamburguesa
  burger.addEventListener('click', () => setOpen(!isOpen()));

  // 2. Cerrar al tocar cualquier enlace del menú
  nav.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', () => setOpen(false));
  });

  // 3. Cerrar al hacer clic fuera del header
  document.addEventListener('click', (event) => {
    if (isOpen() && !event.target.closest('#top')) setOpen(false);
  });

  // 4. Cerrar con la tecla Escape
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && isOpen()) setOpen(false);
  });

  // 5. Cerrar al volver a la vista de escritorio
  window.addEventListener('resize', () => {
    if (window.innerWidth >= 1024 && isOpen()) setOpen(false);
  });

  // 6. Resaltar el enlace de la sección que está en pantalla
  const links = Array.from(nav.querySelectorAll('a[href^="#"]'));
  const sections = links
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter((section) => section && section.offsetHeight > 0);

  if ('IntersectionObserver' in window && sections.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = '#' + entry.target.id;
          links.forEach((link) => {
            if (link.getAttribute('href') === id) {
              link.dataset.active = 'true';
            } else {
              delete link.dataset.active;
            }
          });
        });
      },
      {
        rootMargin: '-40% 0px -55% 0px', // banda central de la pantalla
        threshold: 0,
      }
    );

    sections.forEach((section) => observer.observe(section));
  }
}

/* Tarea 4: ¿Qué Ofrecemos? */
function initQueOfrecemos() {
  const section = document.getElementById('que-ofrecemos');
  if (!section) return;

  // 1. Rotación de ejemplos en Orbitito Concierge AI (al hacer clic)
  const orbititoBox = section.querySelector('.Card-QueOfre-IA-Widget');
  const quoteEl = section.querySelector('p.Card-QueOfre-IA');
  const statusEl = section.querySelector('.Card-QueOfre-IA-Status');

  const ejemplos = [
    {
      texto: '"Somos 6 amigos, queremos salsa clásica y picadas en San Antonio..."',
      estado: '3 opciones personalizadas listas',
    },
    {
      texto: '"Plan de pareja tranquilo con cócteles y buena vista en Granada..."',
      estado: '4 rooftops con mesa disponible',
    },
    {
      texto: '"Salimos 4 personas después de cine, presupuesto de $150k cerca al Parque del Perro..."',
      estado: '5 planes verificados en vivo',
    },
  ];

  let idxEjemplo = 0;
  let quoteTimer = null;

  if (orbititoBox && quoteEl && statusEl) {
    orbititoBox.setAttribute('role', 'button');
    orbititoBox.setAttribute('tabindex', '0');
    orbititoBox.setAttribute('title', 'Haz clic para ver otro ejemplo');

    const cambiarEjemplo = () => {
      idxEjemplo = (idxEjemplo + 1) % ejemplos.length;
      clearTimeout(quoteTimer);

      quoteEl.style.opacity = '0';
      statusEl.style.opacity = '0';

      quoteTimer = setTimeout(() => {
        quoteEl.textContent = ejemplos[idxEjemplo].texto;

        // Reemplaza solo el nodo de texto para no borrar el SVG del chulito
        const nodoTexto = [...statusEl.childNodes]
          .reverse()
          .find((n) => n.nodeType === Node.TEXT_NODE && n.textContent.trim().length > 0);

        if (nodoTexto) {
          nodoTexto.textContent = ` ${ejemplos[idxEjemplo].estado}`;
        }

        quoteEl.style.opacity = '1';
        statusEl.style.opacity = '1';
      }, 250);
    };

    orbititoBox.addEventListener('click', cambiarEjemplo);
    orbititoBox.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        cambiarEjemplo();
      }
    });
  }

  // 2. Acción del botón de puntos en Beneficios & Puntos Caleños
  const btnReclamar = section.querySelector('.Card-QueOfre-Btn');
  const puntosSpan = section.querySelector('.Card-QueOfre-Benef-Widget-Info span');
  const costoShot = 250;

  if (btnReclamar && puntosSpan) {
    const inicial = parseInt(puntosSpan.textContent.replace(/[^0-9]/g, ''), 10);
    let puntos = Number.isNaN(inicial) ? 1250 : inicial;
    const textoOriginal = btnReclamar.textContent.trim();

    btnReclamar.addEventListener('click', () => {
      if (puntos < costoShot) return;

      puntos -= costoShot;
      puntosSpan.textContent = `${puntos.toLocaleString('en-US')} Puntos Acumulados`;

      btnReclamar.textContent = '¡Marco reclamado!';
      btnReclamar.disabled = true;

      setTimeout(() => {
        if (puntos >= costoShot) {
          btnReclamar.textContent = textoOriginal;
          btnReclamar.disabled = false;
        } else {
          btnReclamar.textContent = 'Sin puntos';
        }
      }, 1600);
    });
  }
}