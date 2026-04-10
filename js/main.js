/* ============================================
   EASHINE - Interactive Behaviors
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
  initHeader();
  initMobileMenu();
  initSearchOverlay();
  initScrollReveal();
  initAccordion();
  initGallery();
  initFilters();
  initProductControls();
});

/* ===== Header Scroll Behavior ===== */
function initHeader() {
  const header = document.getElementById('header');
  if (!header) return;

  let lastScroll = 0;

  window.addEventListener('scroll', () => {
    const currentScroll = window.scrollY;
    header.classList.toggle('is-scrolled', currentScroll > 50);
    lastScroll = currentScroll;
  }, { passive: true });
}

/* ===== Mobile Menu ===== */
function initMobileMenu() {
  const toggle = document.getElementById('menuToggle');
  const menu = document.getElementById('mobileMenu');
  const overlay = document.getElementById('menuOverlay');
  const close = document.getElementById('menuClose');

  if (!toggle || !menu) return;

  function openMenu() {
    menu.classList.add('is-open');
    if (overlay) overlay.classList.add('is-visible');
    document.body.style.overflow = 'hidden';
  }

  function closeMenu() {
    menu.classList.remove('is-open');
    if (overlay) overlay.classList.remove('is-visible');
    document.body.style.overflow = '';
  }

  toggle.addEventListener('click', openMenu);
  if (close) close.addEventListener('click', closeMenu);
  if (overlay) overlay.addEventListener('click', closeMenu);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('is-open')) {
      closeMenu();
    }
  });
}

/* ===== Search Overlay ===== */
function initSearchOverlay() {
  const searchToggle = document.getElementById('searchToggle');
  const searchOverlay = document.getElementById('searchOverlay');
  const searchClose = document.getElementById('searchClose');
  const searchInput = searchOverlay?.querySelector('.search-overlay__input');

  if (!searchToggle || !searchOverlay) return;

  function openSearch() {
    searchOverlay.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    setTimeout(() => searchInput?.focus(), 300);
  }

  function closeSearch() {
    searchOverlay.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  searchToggle.addEventListener('click', openSearch);
  if (searchClose) searchClose.addEventListener('click', closeSearch);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && searchOverlay.classList.contains('is-open')) {
      closeSearch();
    }
  });
}

/* ===== Scroll Reveal (IntersectionObserver) ===== */
function initScrollReveal() {
  const reveals = document.querySelectorAll('.reveal');
  if (!reveals.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  });

  reveals.forEach(el => observer.observe(el));
}

/* ===== Accordion ===== */
function initAccordion() {
  const accordions = document.querySelectorAll('.accordion');

  accordions.forEach(accordion => {
    const items = accordion.querySelectorAll('.accordion__item');

    items.forEach(item => {
      const trigger = item.querySelector('.accordion__trigger');
      const content = item.querySelector('.accordion__content');

      if (!trigger || !content) return;

      trigger.addEventListener('click', () => {
        const isOpen = item.classList.contains('is-open');

        // Close all other items in this accordion
        items.forEach(other => {
          if (other !== item && other.classList.contains('is-open')) {
            other.classList.remove('is-open');
            const otherContent = other.querySelector('.accordion__content');
            if (otherContent) otherContent.style.maxHeight = '0';
            const otherTrigger = other.querySelector('.accordion__trigger');
            if (otherTrigger) otherTrigger.setAttribute('aria-expanded', 'false');
          }
        });

        // Toggle current item
        item.classList.toggle('is-open');
        trigger.setAttribute('aria-expanded', String(!isOpen));

        if (!isOpen) {
          content.style.maxHeight = content.scrollHeight + 'px';
        } else {
          content.style.maxHeight = '0';
        }
      });
    });
  });
}

/* ===== Product Image Gallery ===== */
function initGallery() {
  const gallery = document.getElementById('productGallery');
  if (!gallery) return;

  const slides = document.getElementById('gallerySlides');
  const thumbs = document.querySelectorAll('.gallery__thumb');
  const prevBtn = document.getElementById('galleryPrev');
  const nextBtn = document.getElementById('galleryNext');
  const slideElements = slides?.querySelectorAll('.gallery__slide');

  if (!slides || !slideElements?.length) return;

  let currentIndex = 0;
  const totalSlides = slideElements.length;

  function goToSlide(index) {
    if (index < 0) index = totalSlides - 1;
    if (index >= totalSlides) index = 0;

    currentIndex = index;
    slides.style.transform = `translateX(-${currentIndex * 100}%)`;

    // Update thumb active state
    thumbs.forEach((thumb, i) => {
      thumb.classList.toggle('is-active', i === currentIndex);
    });
  }

  if (prevBtn) prevBtn.addEventListener('click', () => goToSlide(currentIndex - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => goToSlide(currentIndex + 1));

  thumbs.forEach(thumb => {
    thumb.addEventListener('click', () => {
      const index = parseInt(thumb.dataset.index, 10);
      goToSlide(index);
    });
  });

  // Touch/swipe support
  let touchStartX = 0;
  let touchEndX = 0;

  gallery.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });

  gallery.addEventListener('touchend', (e) => {
    touchEndX = e.changedTouches[0].screenX;
    const diff = touchStartX - touchEndX;

    if (Math.abs(diff) > 50) {
      if (diff > 0) {
        goToSlide(currentIndex + 1);
      } else {
        goToSlide(currentIndex - 1);
      }
    }
  }, { passive: true });
}

/* ===== Collection Filters ===== */
function initFilters() {
  const filterSidebar = document.getElementById('filterSidebar');
  const productGrid = document.getElementById('productGrid');

  if (!filterSidebar || !productGrid) return;

  const filterButtons = filterSidebar.querySelectorAll('.filter__option');
  const products = productGrid.querySelectorAll('.product-card');

  // Active filters state
  const activeFilters = {
    category: 'all',
    material: 'all',
    price: 'all'
  };

  filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const filterType = btn.dataset.filter;
      const filterValue = btn.dataset.value;

      // Update active state within group
      const group = btn.closest('.filter__group');
      group.querySelectorAll('.filter__option').forEach(opt => {
        opt.classList.remove('is-active');
      });
      btn.classList.add('is-active');

      // Update active filters
      activeFilters[filterType] = filterValue;

      // Apply filters
      applyFilters();
    });
  });

  function applyFilters() {
    products.forEach(product => {
      let visible = true;

      if (activeFilters.category !== 'all') {
        if (product.dataset.category !== activeFilters.category) visible = false;
      }

      if (activeFilters.material !== 'all') {
        if (product.dataset.material !== activeFilters.material) visible = false;
      }

      if (activeFilters.price !== 'all') {
        const price = parseInt(product.dataset.price, 10);
        switch (activeFilters.price) {
          case 'under-500':
            if (price >= 500) visible = false;
            break;
          case '500-1000':
            if (price < 500 || price > 1000) visible = false;
            break;
          case '1000-2000':
            if (price < 1000 || price > 2000) visible = false;
            break;
          case 'over-2000':
            if (price <= 2000) visible = false;
            break;
        }
      }

      product.style.display = visible ? '' : 'none';
    });
  }

  // Handle URL params (e.g., ?cat=living-room)
  const params = new URLSearchParams(window.location.search);
  const catParam = params.get('cat');
  if (catParam) {
    const catBtn = filterSidebar.querySelector(
      `.filter__option[data-filter="category"][data-value="${catParam}"]`
    );
    if (catBtn) catBtn.click();
  }
}

/* ===== Product Detail Controls ===== */
function initProductControls() {
  // Color Swatches
  const colorSwatches = document.getElementById('colorSwatches');
  const colorName = document.getElementById('colorName');

  if (colorSwatches) {
    colorSwatches.querySelectorAll('.swatch').forEach(swatch => {
      swatch.addEventListener('click', () => {
        colorSwatches.querySelectorAll('.swatch').forEach(s =>
          s.classList.remove('is-active')
        );
        swatch.classList.add('is-active');
        if (colorName) colorName.textContent = swatch.dataset.color;
      });
    });
  }

  // Size Selector
  const sizeSelector = document.getElementById('sizeSelector');
  if (sizeSelector) {
    sizeSelector.querySelectorAll('.size-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        sizeSelector.querySelectorAll('.size-btn').forEach(b =>
          b.classList.remove('is-active')
        );
        btn.classList.add('is-active');
      });
    });
  }

  // Quantity
  const qtyMinus = document.getElementById('qtyMinus');
  const qtyPlus = document.getElementById('qtyPlus');
  const qtyValue = document.getElementById('qtyValue');

  if (qtyMinus && qtyPlus && qtyValue) {
    qtyMinus.addEventListener('click', () => {
      const current = parseInt(qtyValue.value, 10);
      if (current > 1) qtyValue.value = current - 1;
    });

    qtyPlus.addEventListener('click', () => {
      const current = parseInt(qtyValue.value, 10);
      if (current < 10) qtyValue.value = current + 1;
    });
  }
}
