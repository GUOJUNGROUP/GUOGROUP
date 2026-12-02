/* Mingji Bio — small, dependency-free enhancement layer. */
(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const siteEmail = 'gjwybox2005@gmail.com';

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise((resolve, reject) => {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      try {
        document.execCommand('copy');
        resolve();
      } catch (error) {
        reject(error);
      } finally {
        area.remove();
      }
    });
  }

  /* Header --------------------------------------------------------------- */
  const header = $('[data-site-header]');
  if (header) {
    const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  const menuToggle = $('[data-menu-toggle]');
  const mobileMenu = $('[data-mobile-menu]');
  if (menuToggle && mobileMenu) {
    const setMenu = (open) => {
      menuToggle.setAttribute('aria-expanded', String(open));
      mobileMenu.hidden = !open;
      document.body.classList.toggle('menu-open', open);
      const label = $('.sr-only', menuToggle);
      if (label) label.textContent = open ? 'Close menu' : 'Open menu';
    };
    menuToggle.addEventListener('click', () => {
      setMenu(menuToggle.getAttribute('aria-expanded') !== 'true');
    });
    $$('a', mobileMenu).forEach((link) => link.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') setMenu(false);
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 960) setMenu(false);
    });
  }

  /* Reveal on scroll ----------------------------------------------------- */
  const reveal = $$('.reveal');
  if (reveal.length) {
    if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              observer.unobserve(entry.target);
            }
          });
        },
        { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
      );
      reveal.forEach((el) => observer.observe(el));
    } else {
      reveal.forEach((el) => el.classList.add('is-visible'));
    }
  }

  /* Catalog filtering ---------------------------------------------------- */
  const catalog = $('[data-catalog]');
  if (catalog) {
    const cards = $$('[data-product-card]', catalog);
    const search = $('[data-catalog-search]', catalog);
    const chips = $$('[data-category-filter]', catalog);
    const sort = $('[data-catalog-sort]', catalog);
    const count = $('[data-catalog-visible]', catalog);
    const countTotal = $('[data-catalog-total]', catalog);
    const empty = $('[data-catalog-empty]', catalog);
    const resets = $$('[data-catalog-reset]', catalog);
    const clear = $('[data-search-clear]', catalog);
    const status = $('[data-catalog-status]', catalog);
    const grid = $('[data-catalog-grid]', catalog);

    let activeCategory = 'all';
    let query = '';
    const initial = new URLSearchParams(window.location.search);
    if (initial.get('q') && search) {
      search.value = initial.get('q');
      query = initial.get('q').toLowerCase().trim();
    }
    if (initial.get('category')) {
      activeCategory = initial.get('category');
    }

    const originalOrder = new Map(cards.map((card, index) => [card, index]));

    function setUrl() {
      const params = new URLSearchParams();
      if (query) params.set('q', search ? search.value.trim() : '');
      if (activeCategory !== 'all') params.set('category', activeCategory);
      const qs = params.toString();
      window.history.replaceState({}, '', `${window.location.pathname}${qs ? `?${qs}` : ''}`);
    }

    function matches(card, q, category) {
      if (category !== 'all' && card.dataset.category !== category) return false;
      if (!q) return true;
      return (card.dataset.search || '').toLowerCase().includes(q);
    }

    function apply() {
      const q = query.toLowerCase().trim();
      let visible = 0;
      cards.forEach((card) => {
        const show = matches(card, q, activeCategory);
        card.hidden = !show;
        if (show) visible += 1;
      });

      if (grid && sort) {
        const sorted = [...cards].sort((a, b) => {
          const mode = sort.value;
          if (mode === 'price-asc') return Number(a.dataset.price) - Number(b.dataset.price);
          if (mode === 'price-desc') return Number(b.dataset.price) - Number(a.dataset.price);
          if (mode === 'name') return (a.dataset.name || '').localeCompare(b.dataset.name || '');
          return originalOrder.get(a) - originalOrder.get(b);
        });
        sorted.forEach((card) => grid.appendChild(card));
      }

      if (count) count.textContent = String(visible);
      if (countTotal) countTotal.textContent = String(cards.length);
      if (status) status.textContent = `${visible} of ${cards.length} products shown`;
      if (empty) empty.classList.toggle('is-visible', visible === 0);
      if (resets.length) {
        resets.forEach((reset) => reset.classList.toggle('is-visible', Boolean(q) || activeCategory !== 'all'));
      }
      if (clear) clear.hidden = !q;
      chips.forEach((chip) => {
        const isActive = chip.dataset.categoryFilter === activeCategory;
        chip.classList.toggle('is-active', isActive);
        chip.setAttribute('aria-pressed', String(isActive));
      });
    }

    let searchTimer;
    if (search) {
      search.addEventListener('input', () => {
        query = search.value;
        window.clearTimeout(searchTimer);
        searchTimer = window.setTimeout(() => {
          setUrl();
          apply();
        }, 120);
      });
      const form = search.closest('form');
      if (form) {
        form.addEventListener('submit', (event) => {
          event.preventDefault();
          query = search.value;
          setUrl();
          apply();
        });
      }
    }

    chips.forEach((chip) => {
      chip.addEventListener('click', () => {
        activeCategory = chip.dataset.categoryFilter || 'all';
        setUrl();
        apply();
      });
    });

    if (sort) sort.addEventListener('change', apply);

    if (resets.length) {
      resets.forEach((reset) => {
        reset.addEventListener('click', () => {
          query = '';
          activeCategory = 'all';
          if (search) search.value = '';
          if (sort) sort.value = 'featured';
          setUrl();
          apply();
        });
      });
    }

    if (clear) {
      clear.addEventListener('click', () => {
        if (!search) return;
        search.value = '';
        search.focus();
        query = '';
        setUrl();
        apply();
      });
    }

    apply();
  }

  /* Product purchase panel ------------------------------------------------ */
  const purchase = $('[data-product-purchase]');
  if (purchase) {
    const buttons = $$('[data-offer-button]', purchase);
    const packEl = $('[data-selected-pack]', purchase);
    const codeEl = $('[data-selected-code]', purchase);
    const skuEl = $('[data-selected-sku]', purchase);
    const priceEl = $('[data-selected-price]', purchase);
    const actualEl = $('[data-selected-actual]', purchase);
    const actualNoteEl = $('[data-selected-actual-note]', purchase);
    const waLink = $('[data-wa-link]', purchase);
    const mailLink = $('[data-mail-link]', purchase);
    const copyButton = $('[data-copy-quote]', purchase);
    const copyStatus = $('[data-copy-status]', purchase);
    const productName = purchase.dataset.productName || 'Research product';
    const productUrl = purchase.dataset.productUrl || window.location.href;

    function selection() {
      const selected = $('.spec-option.is-selected', purchase) || buttons[0];
      return {
        sku: selected.dataset.sku,
        code: selected.dataset.code,
        pack: selected.dataset.pack,
        price: selected.dataset.price,
        actual: selected.dataset.actual,
        actualNote: selected.dataset.actualNote || '',
      };
    }

    function messageFor(item) {
      return [
        'Hello MJ Bio Lab team,',
        '',
        'I would like to request a written quotation for laboratory research material.',
        '',
        `Product: ${productName}`,
        `Catalog page: ${productUrl}`,
        `SKU: ${item.sku}`,
        `Code / pack: ${item.code} — ${item.pack}`,
        `List price: ${item.price} USD / box`,
        `Actual content listed: ${item.actual}`,
        'Quantity: 1 box',
        '',
        'Please confirm current lot availability, lot-specific COA, packing, freight, payment terms, and quotation validity.',
        '',
        'I confirm this material is for laboratory research use only and not for human or veterinary use.',
        '',
        'Thank you,',
      ].join('\n');
    }

    function update(item) {
      if (packEl) packEl.textContent = item.pack;
      if (codeEl) codeEl.textContent = item.code;
      if (skuEl) skuEl.textContent = item.sku;
      if (priceEl) priceEl.textContent = item.price;
      if (actualEl) actualEl.textContent = item.actual;
      if (actualNoteEl) {
        actualNoteEl.textContent = item.actualNote;
        actualNoteEl.classList.toggle('is-hidden', !item.actualNote);
      }
      const message = messageFor(item);
      if (waLink) waLink.href = `https://wa.me/85261966635?text=${encodeURIComponent(message)}`;
      if (mailLink) {
        const subject = `Research quote request — ${productName} / ${item.code}`;
        mailLink.href = `mailto:${siteEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
      }
    }

    buttons.forEach((button) => {
      button.addEventListener('click', () => {
        buttons.forEach((other) => {
          other.classList.remove('is-selected');
          other.setAttribute('aria-pressed', 'false');
        });
        button.classList.add('is-selected');
        button.setAttribute('aria-pressed', 'true');
        update(selection());
      });
    });

    if (copyButton) {
      copyButton.addEventListener('click', async () => {
        const item = selection();
        try {
          await copyText(messageFor(item));
          if (copyStatus) copyStatus.textContent = 'Quote summary copied to clipboard.';
        } catch {
          if (copyStatus) copyStatus.textContent = 'Copy failed. Select the text manually or use email.';
        }
      });
    }
  }

  /* RFQ form ------------------------------------------------------------- */
  const rfq = $('[data-rfq-form]');
  if (rfq) {
    const status = $('[data-rfq-status]', rfq);
    const whatsappButton = $('[data-rfq-whatsapp]', rfq);
    const copyButton = $('[data-rfq-copy]', rfq);
    const productsField = rfq.elements.namedItem('products');
    const quantitiesField = rfq.elements.namedItem('quantities');

    function value(name) {
      const field = rfq.elements.namedItem(name);
      return field && typeof field.value === 'string' ? field.value.trim() : '';
    }

    function message() {
      const lines = [
        'Hello MJ Bio Lab team,',
        '',
        'I would like to request a written quotation for laboratory research material.',
        '',
        `Name: ${value('name')}`,
        `Company / institution: ${value('company')}`,
        `Work email: ${value('email')}`,
        `Phone / WhatsApp: ${value('phone') || '—'}`,
        `Buyer type: ${value('buyerType') || '—'}`,
        `Ship-to country / state: ${value('country') || '—'}`,
        '',
        'Products / SKUs:',
        value('products'),
        '',
        'Quantities and timing:',
        value('quantities') || '—',
        '',
        'Documentation or shipping requirements:',
        value('notes') || '—',
        '',
        'Please confirm current lot availability, lot-specific COA, actual content, packing, freight, duties, payment terms, and quotation validity.',
        '',
        'I confirm this material is for laboratory research use only and not for human or veterinary use.',
        '',
        'Thank you,',
      ];
      return lines.join('\n');
    }

    function valid() {
      if (!rfq.checkValidity()) {
        rfq.reportValidity();
        if (status) status.textContent = 'Please complete the required fields and both confirmations.';
        return false;
      }
      return true;
    }

    rfq.addEventListener('submit', async (event) => {
      event.preventDefault();

      if (!valid()) return;

      const fields = Object.fromEntries(new FormData(rfq).entries());

      // Both are honeypots. A filled field means a bot.
      if (fields.website || fields.botcheck) return;

      const setField = (name, nextValue) => {
        const field = rfq.elements.namedItem(name);
        if (field && typeof field.value === 'string') field.value = nextValue;
      };

      setField('subject', `New B2B RFQ — ${value('company') || 'Website'}`);
      setField('replyto', value('email'));
      setField('page_url', window.location.href);
      setField('submitted_at', new Date().toISOString());
      setField('message', message());

      const submit = $('button[type="submit"]', rfq);
      if (submit) {
        submit.disabled = true;
        submit.setAttribute('aria-busy', 'true');
      }

      if (status) {
        status.textContent = '';
        status.classList.remove('is-success', 'is-error');
      }

      try {
        const response = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify(Object.fromEntries(new FormData(rfq).entries())),
        });
        const result = await response.json().catch(() => null);

        if (response.ok && result?.success) {
          if (status) {
            status.textContent = 'Thank you — we have received your inquiry and will reply within one business day.';
            status.classList.add('is-success');
          }
        } else if (status) {
          status.textContent = 'We could not submit the form. Please email gjwybox2005@gmail.com or message +852 6196 6635.';
          status.classList.add('is-error');
        }
      } catch (error) {
        console.error('RFQ submission failed', error);
        if (status) {
          status.textContent = 'We could not submit the form. Please email gjwybox2005@gmail.com or message +852 6196 6635.';
          status.classList.add('is-error');
        }
      } finally {
        if (submit) {
          submit.disabled = false;
          submit.removeAttribute('aria-busy');
        }
      }
    });

    if (whatsappButton) {
      whatsappButton.addEventListener('click', () => {
        if (!valid()) return;
        window.open(`https://wa.me/85261966635?text=${encodeURIComponent(message())}`, '_blank', 'noopener');
        if (status) status.textContent = 'WhatsApp opened with the RFQ prepared. Review and send it when ready.';
      });
    }

    if (copyButton) {
      copyButton.addEventListener('click', async () => {
        if (!valid()) return;
        try {
          await copyText(message());
          if (status) status.textContent = 'RFQ text copied. Paste it into email or WhatsApp.';
        } catch {
          if (status) status.textContent = 'Copy failed. Use the email or WhatsApp button instead.';
        }
      });
    }

    // Prefill from /bulk-b2b/?product=slug&sku=code
    const params = new URLSearchParams(window.location.search);
    const productSlug = params.get('product');
    if (productSlug && productsField) {
      fetch('/data/products.json', { headers: { Accept: 'application/json' } })
        .then((response) => (response.ok ? response.json() : null))
        .then((payload) => {
          if (!payload || !Array.isArray(payload.products)) return;
          const product = payload.products.find((item) => item.slug === productSlug);
          if (!product) return;
          const code = params.get('sku');
          const offer = (product.offers || []).find((item) => item.code === code) || product.offers[0];
          if (!offer) return;
          productsField.value = `${product.name} — SKU ${offer.sku} — ${offer.packLabel} — $${Number(offer.price).toFixed(2)} USD/box — actual content ${offer.actualContent}`;
          if (quantitiesField) quantitiesField.value = '1 box (add volume quantity if required)';
          if (status) status.textContent = `Prefilled with ${product.name} / ${offer.code}. Add your details and send.`;
        })
        .catch(() => {});
    }
  }
})();

/* Dismiss the recent-order ticker without affecting the page. */
(() => {
  const close = document.querySelector('[data-order-ticker-close]');
  if (!close) return;
  close.addEventListener('click', () => {
    const ticker = close.closest('.order-ticker');
    if (ticker) ticker.hidden = true;
  });
})();
