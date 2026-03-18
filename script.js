// Mobile menu toggle
const ccMenuToggle = document.getElementById('ccMenuToggle');
const ccPrimaryNav = document.getElementById('ccPrimaryNav');

ccMenuToggle?.addEventListener('click', () => {
  const open = ccPrimaryNav.classList.toggle('open');
  ccMenuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
});

// Mobile dropdown expand/collapse
const ddParents = Array.from(document.querySelectorAll('.cc-has-dropdown'));

function isMobile() {
  return window.matchMedia('(max-width: 980px)').matches;
}

ddParents.forEach(li => {
  const trigger = li.querySelector('a.cc-link');
  trigger.addEventListener('click', (e) => {
    if (isMobile()) {
      e.preventDefault();
      li.classList.toggle('open');
    }
  });
});

// Close nav when a link is clicked (mobile)
document.querySelector('.cc-nav-list')?.addEventListener('click', (e) => {
  if (!isMobile()) return;
  if (e.target.closest('a')) {
    ccPrimaryNav.classList.remove('open');
    ccMenuToggle.setAttribute('aria-expanded', 'false');
  }
});


// Search listener for search function

// Very simple filter example
const SCOPE = '.accordion-item';

function clearHighlights(root) {
  const marks = root.querySelectorAll('mark.search-highlight');
  marks.forEach(mark => {
    const parent = mark.parentNode;
    if (parent) {
      parent.replaceChild(document.createTextNode(mark.textContent), mark);
      parent.normalize();
    }
  });
}

function applyHighlights(root, query) {
  if (!query) return;
  const safeQuery = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(${safeQuery})`, 'gi');
  
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null, false);
  const textNodes = [];
  let node;
  while ((node = walker.nextNode())) {
    if (node.nodeValue.trim() !== '') {
      textNodes.push(node);
    }
  }
  
  textNodes.forEach(textNode => {
    if (textNode.nodeValue.toLowerCase().includes(query.toLowerCase())) {
      const fragment = document.createDocumentFragment();
      const parts = textNode.nodeValue.split(regex);
      parts.forEach(part => {
        if (part.toLowerCase() === query.toLowerCase()) {
          const mark = document.createElement('mark');
          mark.className = 'search-highlight';
          mark.textContent = part;
          fragment.appendChild(mark);
        } else if (part) {
          fragment.appendChild(document.createTextNode(part));
        }
      });
      textNode.parentNode.replaceChild(fragment, textNode);
    }
  });
}

function filterBlocks(q) {
  const query = (q || '').trim().toLowerCase();
  const blocks = Array.from(document.querySelectorAll(SCOPE));
  
  // Clear previous highlights
  blocks.forEach(b => clearHighlights(b));

  if (!query) {
    blocks.forEach(b => { b.style.display = ''; if (b.tagName === 'DETAILS') b.open = b.hasAttribute('data-default-open') || false; });
    return;
  }
  blocks.forEach(b => {
    const match = (b.textContent || '').toLowerCase().includes(query);
    b.style.display = match ? '' : 'none';
    if (match) {
        if (b.tagName === 'DETAILS') b.open = true;
        // Highlight matched text
        applyHighlights(b, query);
    }
  });
}

document.addEventListener('cc:search:query', (e) => filterBlocks(e.detail.q));
document.addEventListener('cc:search:clear', () => filterBlocks(''));

// Search function JS below logic

/* =========================
   SEARCH: expand + in-page
========================= */
(function () {
  const wrap  = document.getElementById('ccSearchWrap');
  const btn   = document.getElementById('ccSearchBtn');
  const input = document.getElementById('ccSearchInput');

  if (!wrap || !btn || !input) {
    console.warn('[search] Missing element(s):', { wrap: !!wrap, btn: !!btn, input: !!input });
    return;
  }

  function openSearch() {
    wrap.classList.add('active');
    btn.setAttribute('aria-expanded', 'true');
    // Wait one frame so width transition applies before focus
    requestAnimationFrame(() => input.focus());
  }

  function closeSearch() {
    wrap.classList.remove('active');
    btn.setAttribute('aria-expanded', 'false');
    input.value = '';
    // If you wired filtering logic, reset it here
    const evt = new CustomEvent('cc:search:clear');
    document.dispatchEvent(evt);
  }

  btn.addEventListener('click', () => {
    const isOpen = wrap.classList.contains('active');
    if (isOpen) {
      input.focus();
    } else {
      openSearch();
    }
  });

  // Type to broadcast query (you can listen elsewhere to filter content)
  input.addEventListener('input', (e) => {
    const evt = new CustomEvent('cc:search:query', { detail: { q: e.target.value } });
    document.dispatchEvent(evt);
  });

  // Esc to close
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeSearch();
      btn.focus();
    }
  });

  // Click outside to close
  document.addEventListener('click', (e) => {
    if (!wrap.contains(e.target)) {
      if (wrap.classList.contains('active')) closeSearch();
    }
  });
})();

// AUTO-HEIGHLIGHT ACTIVE NAV ITEMS ON SCROLL

// Active section highlight in the nav (anchors must point to #spare, #content, #fyi, #tech)
(function () {
  const navLinks = Array.from(document.querySelectorAll('.cc-nav-list a[href^="#"]'));
  if (!navLinks.length) return;

  const sections = navLinks
    .map(a => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      const id = entry.target.getAttribute('id');
      const link = navLinks.find(a => a.getAttribute('href') === `#${id}`);
      if (!link) return;
      if (entry.isIntersecting) {
        navLinks.forEach(l => l.classList.remove('active'));
        link.classList.add('active');
      }
    });
  }, { rootMargin: '-40% 0px -55% 0px', threshold: 0.01 });

  sections.forEach(sec => io.observe(sec));
})();




// NEW BUTTON TOGGLE SWITCH JAVASCRIPT
const toggleInput = document.getElementById('ccThemeSwitch');
if (toggleInput) {
  const initialState = localStorage.getItem('toggleState') === 'true';
  toggleInput.checked = initialState;

  if (initialState) {
    document.documentElement.setAttribute('data-theme', 'dark');
  } else {
    document.documentElement.setAttribute('data-theme', 'light');
  }

  toggleInput.addEventListener('change', function() {
    localStorage.setItem('toggleState', toggleInput.checked);
    if (toggleInput.checked) {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.setAttribute('data-theme', 'light');
    }
  });
}
