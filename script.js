document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', (event) => {
    const id = link.getAttribute('href');
    if (!id || id === '#') return;
    const el = document.querySelector(id);
    if (!el) return;
    event.preventDefault();
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

const copyText = async (value) => {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch (error) {
    // Fall back to the legacy copy method when clipboard permissions are unavailable.
  }

  const textarea = document.createElement('textarea');
  textarea.value = value;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  let copied = false;
  try {
    copied = document.execCommand('copy');
  } catch (error) {
    copied = false;
  }
  textarea.remove();
  return copied;
};

const copyToast = document.querySelector('.copy-toast');
let copyToastTimeout;

const showCopyToast = (message) => {
  if (!copyToast) return;
  copyToast.textContent = message;
  copyToast.classList.add('is-visible');
  window.clearTimeout(copyToastTimeout);
  copyToastTimeout = window.setTimeout(() => {
    copyToast.classList.remove('is-visible');
  }, 3000);
};

document.querySelectorAll('[data-copy-value]').forEach((copyTarget) => {
  copyTarget.addEventListener('click', async (event) => {
    if (copyTarget.tagName === 'A') event.preventDefault();
    if (copyTarget.dataset.tel && window.matchMedia('(pointer: coarse)').matches) {
      window.location.href = `tel:${copyTarget.dataset.tel}`;
      return;
    }
    const value = copyTarget.dataset.copyValue || '';
    const copied = await copyText(value);
    if (!copied) return;
    const label = value.includes('@') ? '이메일 주소 복사됨' : '전화번호 복사됨';
    showCopyToast(`${label} · ${value}`);
  });
});

document.querySelectorAll('.project-toggle').forEach((button) => {
  const project = button.closest('.project');
  const label = button.querySelector('.toggle-label');
  if (!project || !label) return;

  button.addEventListener('click', () => {
    const isCollapsed = project.classList.toggle('is-collapsed');
    const isExpanded = !isCollapsed;
    button.setAttribute('aria-expanded', String(isExpanded));
    label.textContent = isExpanded ? '상세 접기' : '상세 펼치기';
  });
});

document.querySelectorAll('.more-projects-toggle').forEach((button) => {
  const panel = document.getElementById(button.getAttribute('aria-controls'));
  const label = button.querySelector('.more-projects-label');
  let collapsedScrollY = null;
  let collapsedButtonTop = null;
  if (!panel || !label) return;

  button.addEventListener('click', () => {
    const isExpanded = button.getAttribute('aria-expanded') === 'true';
    if (!isExpanded) {
      collapsedScrollY = window.scrollY;
      collapsedButtonTop = button.getBoundingClientRect().top;
    }
    button.setAttribute('aria-expanded', String(!isExpanded));
    panel.hidden = isExpanded;
    label.textContent = isExpanded ? '더보기' : '접기';

    if (isExpanded && collapsedScrollY !== null) {
      const returnScrollY = collapsedScrollY;
      const restoreScroll = () => {
        const scrollRoot = document.scrollingElement || document.documentElement;
        scrollRoot.scrollTop = returnScrollY;
        if (collapsedButtonTop !== null) {
          const offset = button.getBoundingClientRect().top - collapsedButtonTop;
          if (Math.abs(offset) > 1) scrollRoot.scrollTop += offset;
        }
      };
      window.setTimeout(restoreScroll, 50);
      window.setTimeout(restoreScroll, 450);
    }
  });
});

const sections = [...document.querySelectorAll('main section[id]')];
const navLinks = [...document.querySelectorAll('.nav a')];
const sectionNavLinks = [...document.querySelectorAll('.section-nav a:not(.back-to-top)')];

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    navLinks.forEach((link) => {
      link.classList.toggle('is-active', link.getAttribute('href') === `#${entry.target.id}`);
    });
    sectionNavLinks.forEach((link) => {
      link.classList.toggle('is-active', link.getAttribute('href') === `#${entry.target.id}`);
    });
  });
}, { rootMargin: '-35% 0px -55% 0px' });

sections.forEach((section) => observer.observe(section));
