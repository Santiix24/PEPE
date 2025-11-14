// ========================================
// UTILIDADES
// ========================================
const $ = id => document.getElementById(id);

// ========================================
// ESTADO
// ========================================
let products = [], cart = JSON.parse(localStorage.getItem('cart') || '[]');
let currentCategory = null, searchQuery = '', currentPage = 1;
const itemsPerPage = 6;
let currentModalId = null;
let currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
const API_URL = 'https://69177b31a7a34288a280ea64.mockapi.io/Api/pepe';

// ========================================
// SCROLL
// ========================================
window.addEventListener('scroll', () => {
  const progress = Math.min(window.scrollY / 300, 1);
  document.querySelector('.hero-logo').style.transform = `scale(${1 - progress * 0.6})`;
  document.querySelector('.fixed-header').classList.toggle('visible', window.scrollY > 200);
});

// ========================================
// BÚSQUEDA
// ========================================
$('search-btn').onclick = () => $('search-overlay').classList.add('active');
$('close-search').onclick = () => {
  $('search-overlay').classList.remove('active');
  $('search-input').value = '';
  searchQuery = '';
  currentPage = 1;
  renderGrid();
};
$('search-input').addEventListener('input', (e) => {
  searchQuery = e.target.value.trim().toLowerCase();
  currentPage = 1;
  renderGrid();
});

// ========================================
// CARRITO
// ========================================
function updateCart() {
  const count = cart.reduce((s, i) => s + i.qty, 0);
  const badge = $('cart-count');
  badge.textContent = count;
  badge.style.display = count ? 'flex' : 'none';
  localStorage.setItem('cart', JSON.stringify(cart));
  renderCart();
}

$('cart-btn').onclick = () => {
  $('mini-cart').classList.add('active');
  renderCart();
};
$('close-cart').onclick = () => $('mini-cart').classList.remove('active');

document.addEventListener('click', (e) => {
  const cart = $('mini-cart');
  const btn = $('cart-btn');
  if (cart.classList.contains('active') && !cart.contains(e.target) && !btn.contains(e.target)) {
    cart.classList.remove('active');
  }
});

function renderCart() {
  const itemsContainer = $('cart-items');
  const totalEl = $('cart-total');

  if (cart.length === 0) {
    itemsContainer.innerHTML = `
      <div class="empty-cart">
        <i class="fas fa-shopping-cart"></i>
        <p>Tu carrito está vacío</p>
      </div>
    `;
    totalEl.textContent = '$0.00';
    return;
  }

  itemsContainer.innerHTML = cart.map(item => {
    const p = products.find(x => x.id === item.id);
    if (!p) return '';
    return `
      <div class="cart-item">
        <img src="${p.image}" alt="${p.title}">
        <div class="item-info">
          <strong>${p.title.slice(0, 32)}...</strong>
          <p>$${p.price.toFixed(2)}</p>
        </div>
        <div class="quantity-controls">
          <button class="quantity-btn" onclick="updateQuantity(${item.id}, -1)" ${item.qty <= 1 ? 'disabled' : ''}>−</button>
          <span class="quantity-value">${item.qty}</span>
          <button class="quantity-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
        </div>
        <button onclick="removeFromCart(${item.id})" class="remove-btn">×</button>
      </div>
    `;
  }).join('');

  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  totalEl.textContent = `$${subtotal.toFixed(2)}`;
}

window.updateQuantity = (id, change) => {
  event.stopPropagation();
  const item = cart.find(x => x.id === id);
  if (!item) return;
  item.qty = Math.max(1, item.qty + change);
  updateCart();
};

window.removeFromCart = id => {
  event.stopPropagation();
  cart = cart.filter(x => x.id !== id);
  updateCart();
};

$('clear-cart')?.addEventListener('click', (e) => {
  e.stopPropagation();
  if (cart.length === 0) return;
  if (confirm('¿Vaciar todo el carrito?')) {
    cart = [];
    updateCart();
  }
});

window.addToCart = id => {
  event?.stopPropagation();
  const p = products.find(x => x.id === id);
  if (!p) return;
  const existing = cart.find(x => x.id === id);
  if (existing) existing.qty++;
  else cart.push({ id, qty: 1, price: p.price });
  updateCart();

  const btn = event?.target;
  if (btn && btn.tagName === 'BUTTON') {
    const original = btn.textContent;
    btn.textContent = 'Añadido';
    btn.style.background = '#000';
    btn.style.color = 'white';
    setTimeout(() => {
      btn.textContent = original;
      btn.style.background = '';
      btn.style.color = '';
    }, 800);
  }
};

document.querySelector('.checkout-btn')?.addEventListener('click', (e) => {
  e.stopPropagation();
  if (cart.length === 0) return;
  alert(`¡Compra finalizada!\nTotal: $${$('cart-total').textContent}\nGracias por elegir PEPE.`);
  cart = [];
  updateCart();
  $('mini-cart').classList.remove('active');
});

// ========================================
// SISTEMA DE USUARIOS
// ========================================
function updateUserUI() {
  const nameSpan = $('user-name');
  if (currentUser) {
    nameSpan.textContent = currentUser.name.split(' ')[0];
    nameSpan.style.display = 'inline';
  } else {
    nameSpan.textContent = '';
    nameSpan.style.display = 'none';
  }
  // El icono SIEMPRE está visible
}

$('user-btn').onclick = () => {
  $('user-modal').classList.add('active');
  if (currentUser) {
    showProfile();
  } else {
    showLogin();
  }
};
$('close-user-modal').onclick = () => $('user-modal').classList.remove('active');
$('user-modal').onclick = (e) => { if (e.target === $('user-modal')) $('user-modal').classList.remove('active'); };

$('show-register').onclick = showRegister;
$('show-login').onclick = showLogin;

function showLogin() {
  $('login-form').style.display = 'block';
  $('register-form').style.display = 'none';
  $('user-profile').style.display = 'none';
}
function showRegister() {
  $('login-form').style.display = 'none';
  $('register-form').style.display = 'block';
  $('user-profile').style.display = 'none';
}
function showProfile() {
  $('login-form').style.display = 'none';
  $('register-form').style.display = 'none';
  $('user-profile').style.display = 'block';
  $('profile-initial').textContent = currentUser.name.charAt(0).toUpperCase();
  $('profile-name').textContent = currentUser.name;
  $('profile-email').textContent = currentUser.email;
}

$('register-submit').onclick = async () => {
  const name = $('register-name').value.trim();
  const email = $('register-email').value.trim();
  const password = $('register-password').value;

  if (!name || !email || !password || password.length < 6) {
    alert('Completa todos los campos. Contraseña mínima 6 caracteres.');
    return;
  }

  try {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password })
    });
    const user = await res.json();
    currentUser = { id: user.id, name, email };
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    updateUserUI();
    showProfile();
    alert('¡Registro exitoso! Bienvenido/a ' + name.split(' ')[0]);
  } catch (e) {
    alert('Error al registrarse. Intenta de nuevo.');
  }
};

$('login-submit').onclick = async () => {
  const email = $('login-email').value.trim();
  const password = $('login-password').value;

  if (!email || !password) {
    alert('Ingresa email y contraseña.');
    return;
  }

  try {
    const res = await fetch(API_URL);
    const users = await res.json();
    const user = users.find(u => u.email === email && u.password === password);

    if (user) {
      currentUser = { id: user.id, name: user.name, email: user.email };
      localStorage.setItem('currentUser', JSON.stringify(currentUser));
      updateUserUI();
      showProfile();
      alert('¡Bienvenido/a de nuevo, ' + user.name.split(' ')[0] + '!');
    } else {
      alert('Email o contraseña incorrectos.');
    }
  } catch (e) {
    alert('Error de conexión. Intenta más tarde.');
  }
};

$('logout-btn').onclick = () => {
  if (confirm('¿Cerrar sesión?')) {
    currentUser = null;
    localStorage.removeItem('currentUser');
    updateUserUI();
    showLogin();
    alert('Sesión cerrada.');
  }
};

// MOSTRAR/OCULTAR CONTRASEÑA
document.getElementById('toggle-login-pass')?.addEventListener('click', function() {
  const pass = $('login-password');
  const icon = this.querySelector('i');
  if (pass.type === 'password') {
    pass.type = 'text';
    this.classList.add('active');
  } else {
    pass.type = 'password';
    this.classList.remove('active');
  }
});

document.getElementById('toggle-register-pass')?.addEventListener('click', function() {
  const pass = $('register-password');
  const icon = this.querySelector('i');
  if (pass.type === 'password') {
    pass.type = 'text';
    this.classList.add('active');
  } else {
    pass.type = 'password';
    this.classList.remove('active');
  }
});

updateUserUI();

// ========================================
// CARGAR PRODUCTOS
// ========================================
async function loadProducts() {
  try {
    const res = await fetch('https://fakestoreapi.com/products');
    products = await res.json();
    renderFeatured();
    setupNavigation();
    handleHash();
    updateCart();
  } catch (e) { console.error('Error:', e); }
}

// ========================================
// NAVEGACIÓN
// ========================================
function setupNavigation() {
  document.querySelectorAll('.nav a').forEach(link => {
    link.addEventListener('click', e => {
      const category = link.getAttribute('data-category');
      const contact = link.getAttribute('data-contact');
      if (contact) {
        e.preventDefault();
        alert('Contacto:\nEmail: contacto@pepe.com\nTel: +57 300 123 4567');
        return;
      }
      if (category === 'all') showAll();
      else filterCategory(category);
    });
  });
}

window.showAll = () => {
  currentCategory = null;
  currentPage = 1;
  $('section-title').textContent = 'Colección Completa';
  $('back-to-collection').style.display = 'none';
  history.pushState(null, '', window.location.pathname);
  renderGrid();
};

function filterCategory(category) {
  currentCategory = category;
  currentPage = 1;
  const titles = { "men's clothing": 'Hombre', "women's clothing": 'Mujer', 'electronics': 'Tecnología', 'jewelery': 'Joyería' };
  $('section-title').textContent = titles[category] || category;
  $('back-to-collection').style.display = 'block';
  const hashMap = { "men's clothing": 'hombre', "women's clothing": 'mujer', 'electronics': 'tecnologia', 'jewelery': 'joyeria' };
  history.pushState(null, '', `#${hashMap[category] || ''}`);
  renderGrid();
}

function handleHash() {
  const hash = window.location.hash.slice(1);
  const map = { 'hombre': "men's clothing", 'mujer': "women's clothing", 'tecnologia': 'electronics', 'joyeria': 'jewelery' };
  if (map[hash]) filterCategory(map[hash]);
  else showAll();
}
window.addEventListener('hashchange', handleHash);

// ========================================
// CARRUSEL
// ========================================
let currentSlide = 0, slideInterval;

function renderFeatured() {
  const carousel = $('carousel'), dotsContainer = $('carousel-dots');
  const featured = products.filter(p => p.rating.rate > 4.5).slice(0, 5);
  if (featured.length === 0) return;

  carousel.innerHTML = ''; dotsContainer.innerHTML = '';
  const track = document.createElement('div'); track.className = 'carousel-track';

  featured.forEach((p, i) => {
    const slide = document.createElement('div');
    slide.className = 'carousel-slide';
    slide.innerHTML = `
      <img src="${p.image}" alt="${p.title}" loading="lazy">
      <div class="carousel-overlay">
        ${p.title.slice(0, 35)}... • $${p.price.toFixed(2)}
      </div>
    `;
    track.appendChild(slide);

    const dot = document.createElement('div');
    dot.className = 'dot';
    if (i === 0) dot.classList.add('active');
    dot.addEventListener('click', () => goToSlide(i));
    dotsContainer.appendChild(dot);
  });

  carousel.appendChild(track);
  currentSlide = 0;
  updateCarousel();
  startAutoPlay();

  $('prev-btn').onclick = () => changeSlide(-1);
  $('next-btn').onclick = () => changeSlide(1);
}

function changeSlide(dir) {
  const slides = document.querySelectorAll('.carousel-slide');
  if (!slides.length) return;
  currentSlide = (currentSlide + dir + slides.length) % slides.length;
  updateCarousel();
}

function goToSlide(i) { currentSlide = i; updateCarousel(); }

function updateCarousel() {
  const track = document.querySelector('.carousel-track');
  if (!track) return;
  track.style.transform = `translateX(-${currentSlide * 100}%)`;
  document.querySelectorAll('.dot').forEach((d, i) => d.classList.toggle('active', i === currentSlide));
}

function startAutoPlay() { stopAutoPlay(); slideInterval = setInterval(() => changeSlide(1), 5000); }
function stopAutoPlay() { if (slideInterval) clearInterval(slideInterval); }

document.querySelector('.carousel-container')?.addEventListener('mouseenter', stopAutoPlay);
document.querySelector('.carousel-container')?.addEventListener('mouseleave', startAutoPlay);

// ========================================
// GRID + MODAL
// ========================================
function getFilteredProducts() {
  let filtered = products;
  if (currentCategory) filtered = filtered.filter(p => p.category === currentCategory);
  if (searchQuery) filtered = filtered.filter(p => p.title.toLowerCase().includes(searchQuery));
  return filtered;
}

function renderGrid() {
  const grid = $('products');
  const filtered = getFilteredProducts();
  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const start = (currentPage - 1) * itemsPerPage;
  const end = start + itemsPerPage;
  const pageItems = filtered.slice(start, end);

  if (pageItems.length === 0) {
    grid.innerHTML = '<p style="grid-column:1/-1;text-align:center;color:#888;padding:3rem">No se encontraron productos.</p>';
    $('pagination').innerHTML = '';
    return;
  }

  grid.innerHTML = pageItems.map(p => `
    <div class="card" onclick="openModal(${p.id})">
      <img src="${p.image}" alt="${p.title}" loading="lazy">
      <div class="card-info">
        <h3>${p.title.slice(0, 50)}...</h3>
        <p class="price">$${p.price.toFixed(2)}</p>
        <button onclick="event.stopPropagation(); addToCart(${p.id})">Añadir al carrito</button>
      </div>
    </div>
  `).join('');

  renderPagination(totalPages);
}

window.openModal = (id) => {
  event?.stopPropagation();
  currentModalId = id;
  const p = products.find(x => x.id === id);
  if (!p) return;

  $('modal-image').src = p.image;
  $('modal-title').textContent = p.title;
  $('modal-price').textContent = `$${p.price.toFixed(2)}`;

  const ratingContainer = $('modal-rating');
  ratingContainer.innerHTML = '';
  const fullStars = Math.floor(p.rating.rate);
  const hasHalf = p.rating.rate % 1 >= 0.5;
  for (let i = 0; i < fullStars; i++) {
    const star = document.createElement('i');
    star.className = 'fas fa-star';
    ratingContainer.appendChild(star);
  }
  if (hasHalf) {
    const half = document.createElement('i');
    half.className = 'fas fa-star-half-alt';
    ratingContainer.appendChild(half);
  }
  for (let i = fullStars + (hasHalf ? 1 : 0); i < 5; i++) {
    const empty = document.createElement('i');
    empty.className = 'far fa-star';
    ratingContainer.appendChild(empty);
  }
  ratingContainer.innerHTML += ` <span style="margin-left:8px; color:#666; font-size:0.9rem;">(${p.rating.count} reseñas)</span>`;

  const customDesc = {
    1: "Tu compañero perfecto para el día a día. Guarda tu laptop (hasta 15 pulgadas) en la funda acolchada. Múltiples compartimentos para esenciales. Materiales premium resistentes al agua. Estilo urbano escandinavo. En PEPE, cada detalle es una aventura.",
    2: "Slim fit premium que se adapta como un guante. Mangas raglán contrastantes. Cuello henley de tres botones. Tela ligera y transpirable. Costuras sólidas. Look effortless con refinamiento atemporal. En PEPE, la elegancia es duradera.",
    3: "Chaqueta de algodón para todas las estaciones. Ideal para trabajo, senderismo o ciclismo. Regalo perfecto para padres o hijos. Calidez superior. Diseño elegante. En PEPE, la confianza comienza con la prenda.",
    4: "Ajuste slim fit casual. Tallas detalladas en descripción. Telas seleccionadas para realzar tu figura. Estilo moderno y cómodo. En PEPE, la sutileza es poder.",
    5: "Colección Legends. Inspirado en el dragón Naga. Llévalo hacia adentro para amor y abundancia. Hacia afuera para protección. Oro y plata. Joya atemporal. En PEPE, cada pieza cuenta una historia.",
    6: "Micropavé en oro sólido. Garantía de satisfacción. 30 días de devolución. Brillo eterno. Comodidad diaria. En PEPE, el lujo es discreto.",
    7: "Anillo de compromiso clásico. Diamante solitaire. Para ella. Bodas, aniversarios, San Valentín. Oro blanco. Compromiso eterno. En PEPE, el amor brilla.",
    8: "Aretes de acero inoxidable 316L. Chapado en oro rosa. Durabilidad impecable. Estilo audaz. En PEPE, tu individualidad tiene brillo.",
    9: "Disco duro externo WD 2TB. USB 3.0. Transferencias rápidas. Backups seguros. Diseño minimalista. En PEPE, tu mundo viaja contigo.",
    10: "SSD SanDisk PLUS 1TB. Arranques más rápidos. Rendimiento fluido. Hasta 535MB/s. En PEPE, la velocidad es elegancia.",
    11: "SSD Silicon Power 256GB. Memoria 3D NAND. Tecnología SLC Cache. Diseño slim. En PEPE, la innovación dura.",
    12: "WD 4TB Gaming Drive. Expande tu PS4. Juega en cualquier lugar. Configuración fácil. En PEPE, los mundos infinitos caben en tu mano.",
    13: "Monitor Acer 21.5” Full HD. Panel IPS. 75Hz. Diseño zero-frame. En PEPE, la claridad es arte.",
    14: "Samsung CHG90 49” curvo. QLED. 144Hz. 1ms. Inmersión total. En PEPE, cada píxel es victoria.",
    15: "Chaqueta BIYLACLESEN 3-en-1. 100% poliéster. Forro desmontable. Capucha ajustable. Versatilidad estacional. En PEPE, la aventura tiene capas.",
    16: "Lock and Love faux leather. Capucha desmontable. Estilo biker. Rebeldía elegante. En PEPE, tu historia tiene audacia.",
    17: "Windbreaker con capucha. Cierre frontal. Bolsillos con cremallera. Protección impecable. En PEPE, la lluvia es oportunidad.",
    18: "Blusa MBJ boat neck. 95% rayón, 5% spandex. Tela elástica. Comodidad suprema. En PEPE, la versatilidad es gracia.",
    19: "Almacenamiento externo 300MB/s. Diseño compacto. Fiabilidad portátil. En PEPE, tus momentos viajan seguros.",
    20: "Lámpara LED ajustable. 3 colores. Brazo 360°. Calidez inspiradora. En PEPE, la luz acompaña tus ideas."
  };

  const desc = customDesc[p.id] || "Producto exclusivo PEPE. Calidad premium, diseño único y materiales seleccionados.";
  const firstLine = desc.split('. ')[0] + '.';
  const rest = desc.split('. ').slice(1).join('. ');
  $('modal-description').innerHTML = `<span class="desc-highlight">${firstLine}</span> ${rest}`;

  $('modal-add-cart').onclick = (e) => {
    e.stopPropagation();
    addToCart(p.id);
    closeModal();
  };

  $('product-modal').classList.add('active');
};

function closeModal() {
  $('product-modal').classList.remove('active');
}
$('close-modal').onclick = closeModal;
$('product-modal').onclick = (e) => { if (e.target === $('product-modal')) closeModal(); };

function renderPagination(totalPages) {
  const pagination = $('pagination');
  if (totalPages <= 1) { pagination.innerHTML = ''; return; }

  let html = `<button onclick="changePage(${currentPage - 1})" ${currentPage === 1 ? 'disabled' : ''}><i class="fas fa-chevron-left"></i></button>`;
  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || (i >= currentPage - 1 && i <= currentPage + 1)) {
      html += `<button class="${i === currentPage ? 'active' : ''}" onclick="changePage(${i})">${i}</button>`;
    } else if (i === currentPage - 2 || i === currentPage + 2) {
      html += `<span>...</span>`;
    }
  }
  html += `<button onclick="changePage(${currentPage + 1})" ${currentPage === totalPages ? 'disabled' : ''}><i class="fas fa-chevron-right"></i></button>`;
  pagination.innerHTML = html;
}

window.changePage = page => {
  const totalPages = Math.ceil(getFilteredProducts().length / itemsPerPage);
  if (page < 1 || page > totalPages) return;
  currentPage = page;
  renderGrid();
  window.scrollTo({ top: $('catalog').offsetTop - 120, behavior: 'smooth' });
};

// INICIAR
loadProducts();
updateCart();