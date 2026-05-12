(() => {
  const PRODUCT_KEY = 'ciclodandi-admin-products';
  const USER_KEY = 'ciclodandi-customers';
  const SESSION_KEY = 'ciclodandi-customer-session';
  const ADMIN_SESSION_KEY = 'ciclodandi-admin-session';
  const REMOTE_PRODUCT_CACHE_KEY = 'ciclodandi-remote-products';
  const REMOTE_PRODUCT_DETAIL_CACHE_KEY = 'ciclodandi-remote-product-details';
  const CUSTOMER_SESSION_TOKEN_KEY = 'ciclodandi-customer-api-session';
  const CUSTOMER_FAVORITES_KEY = 'ciclodandi-customer-favorites';
  const PRODUCT_API_URL = '/api/products';
  const CUSTOMER_API_URL = '/api/customers';
  const SHIPPING_API_URL = '/api/shipping';
  const STORE_WHATSAPP = '5511999999999';
  const REMOTE_PRODUCT_TIMEOUT = 6500;

  const DEFAULT_PRODUCTS = [
    {
      id: '1',
      name: 'Moto Elétrica FX2',
      cat: 'eletrica',
      price: 5990,
      oldPrice: null,
      icon: 'battery-charging',
      image: 'assets/images/products/moto-eletrica-fx2-principal.png',
      tag: 'Promoção',
      stars: 5,
      brand: 'Ciclodandi',
      stock: 4,
      sku: 'FX2-0001',
      description: 'Mobilidade urbana econômica, prática e sem burocracia.',
      specs: {
        autonomia: 'Ate 45 km',
        velocidade: 'Ate 32 km/h',
        motor: '600W',
        bateria: 'Chumbo 48V',
        carga: '6-8 horas',
        peso: '45 kg',
        garantia: '2 anos',
        cor: 'Branco'
      },
      features: ['Não precisa de habilitação', 'Não paga IPVA', 'Menos de R$ 0,90 por recarga']
    },
    {
      id: '2',
      name: 'Bike Branca Aro Roxo',
      cat: 'mountain',
      price: 6899,
      oldPrice: null,
      icon: 'mountain',
      image: 'assets/images/products/bike-branca-aro-roxo.png',
      tag: 'Nova',
      stars: 5,
      brand: 'Ciclodandi',
      stock: 3,
      sku: 'MTB-0002',
      description: 'Mountain bike de visual marcante para trilhas e uso urbano.',
      specs: {
        autonomia: '',
        velocidade: '',
        motor: '',
        bateria: '',
        carga: '',
        peso: '',
        garantia: '1 ano',
        cor: 'Branca e roxa'
      },
      features: ['Quadro reforcado', 'Boa resposta em trilhas', 'Design exclusivo']
    },
    {
      id: '3',
      name: 'Moto Elétrica Azul',
      cat: 'eletrica',
      price: 5990,
      oldPrice: null,
      icon: 'battery-charging',
      image: 'assets/images/products/moto-eletrica-azul.jpg',
      tag: 'Promoção',
      stars: 5,
      brand: 'Ciclodandi',
      stock: 5,
      sku: 'AZL-0003',
      description: 'Moto elétrica compacta para deslocamentos diários com economia.',
      specs: {
        autonomia: 'Ate 45 km',
        velocidade: 'Ate 32 km/h',
        motor: '600W',
        bateria: 'Chumbo 48V',
        carga: '6-8 horas',
        peso: '45 kg',
        garantia: '2 anos',
        cor: 'Azul'
      },
      features: ['Econômica', 'Silenciosa', 'Pronta entrega']
    },
    {
      id: '7',
      name: 'Moto Elétrica Vermelha 750W',
      cat: 'eletrica',
      price: 10990,
      oldPrice: null,
      regularPrice: 10990,
      promotionalPrice: 10220,
      icon: 'battery-charging',
      image: 'assets/images/products/moto-vermelha-750w-principal.png',
      media: [
        { type: 'image', src: 'assets/images/products/moto-vermelha-750w-principal.png', name: 'Foto principal', isPrimary: true },
        { type: 'image', src: 'assets/images/products/moto-vermelha-750w-detalhe.png', name: 'Detalhe dos assentos' },
        { type: 'image', src: 'assets/images/products/moto-vermelha-750w-loja.jpeg', name: 'Foto na loja' },
        { type: 'video', src: 'assets/videos/products/moto-vermelha-750w.mp4', name: 'Vídeo do produto' }
      ],
      tag: 'Promoção',
      stars: 5,
      brand: 'Ciclodandi',
      stock: 1,
      sku: 'VM750-0007',
      description: 'Moto elétrica vermelha com 3 lugares, alarme, cartão NFC e conjunto 750W para mobilidade econômica.',
      descriptionHtml: '<p><strong>Promoção:</strong> R$ 10.990,00</p><ul><li>12x de R$ 915,83 sem juros no Visa e Master</li><li>18x de R$ 641,08 no cartão Visa e Master</li><li>R$ 10.220,00 no Pix</li></ul><p>Moto elétrica vermelha com 3 lugares, alarme, cartão NFC e bateria de chumbo 48V.</p>',
      specs: {
        autonomia: 'Até 45 km',
        velocidade: 'Até 32 km/h',
        motor: '750W',
        bateria: 'Chumbo 48V',
        capacidade: 'Até 180 kg',
        assentos: '3 lugares',
        acesso: 'Alarme e cartão NFC',
        habilitacao: 'Não precisa',
        ipva: 'Não paga',
        custoRecarga: 'Menos de R$ 0,90',
        carga: '',
        peso: '',
        garantia: 'Sob consulta',
        cor: 'Vermelha'
      },
      features: [
        'Alarme e cartão NFC',
        '3 lugares',
        'Não precisa de habilitação',
        'Não paga IPVA',
        'Autonomia de até 45 km',
        'Suporta até 180 kg',
        'Menos de R$ 0,90 por recarga',
        'Acelera até 32 km/h',
        'Motor com potência de 750W',
        'Bateria de chumbo 48V'
      ]
    },
    { id: '4', name: 'Thunder E-500', cat: 'eletrica', price: 8990, oldPrice: null, icon: 'battery-charging', tag: 'Premium', stars: 5, brand: 'Ciclodandi', stock: 2, sku: 'THD-0004', description: 'Elétrica premium para quem procura potência e conforto.', specs: {}, features: ['Motor forte', 'Acabamento premium'] },
    { id: '5', name: 'Rock Climber Pro', cat: 'mountain', price: 5490, oldPrice: 6200, icon: 'mountain', tag: null, stars: 4, brand: 'Ciclodandi', stock: 6, sku: 'RCK-0005', description: 'Mountain bike preparada para subidas e terrenos mistos.', specs: {}, features: ['Suspensão dianteira', 'Freios seguros'] },
    { id: '6', name: 'Sprint Carbon', cat: 'speed', price: 7850, oldPrice: null, icon: 'flame', tag: 'Top', stars: 5, brand: 'Ciclodandi', stock: 3, sku: 'SPC-0006', description: 'Bike speed leve para treinos e performance.', specs: {}, features: ['Quadro leve', 'Alta performance'] }
  ];

  let pendingAuthCallback = null;
  let remoteProducts = null;
  let productLoadPromise = null;

  function readJson(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (error) {
      return fallback;
    }
  }

  function writeJson(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      // Large uploaded images can exceed storage quota; rendering should continue.
    }
  }

  function getRootPrefix() {
    const pathname = window.location.pathname;
    if (pathname.includes('/pages/') || pathname.includes('\\pages\\')) return '../';
    if (/\/produto\/[^/]+\/?$/i.test(pathname)) return '/';
    return '';
  }

  function isExternalOrData(path) {
    return /^(data:|https?:|blob:)/i.test(path || '');
  }

  function resolveAsset(path, rootPrefix = getRootPrefix()) {
    if (!path || isExternalOrData(path) || path.startsWith('../')) return path || '';
    if (path.startsWith('assets/')) return `${rootPrefix}${path}`;
    return path;
  }

  function isLargeDataUrl(value) {
    return typeof value === 'string'
      && /^data:/i.test(value);
  }

  function sanitizeCachedMedia(media) {
    if (!Array.isArray(media)) return [];
    return media
      .map((item) => {
        if (!item) return null;
        if (typeof item === 'string') return isLargeDataUrl(item) ? null : item;

        const src = item.src || item.url || item.path || '';
        if (isLargeDataUrl(src)) return null;
        return item;
      })
      .filter(Boolean);
  }

  function sanitizeCachedProduct(product) {
    if (!product || typeof product !== 'object') return product;
    const safeProduct = { ...product };
    if (isLargeDataUrl(safeProduct.image)) safeProduct.image = '';
    safeProduct.media = sanitizeCachedMedia(safeProduct.media);
    return safeProduct;
  }

  function formatMoney(value) {
    return Number(value || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  }

  function normalizeCepInput(value) {
    return String(value || '').replace(/\D/g, '').slice(0, 8);
  }

  function formatCepInput(value) {
    const digits = normalizeCepInput(value);
    if (digits.length <= 5) return digits;
    return `${digits.slice(0, 5)}-${digits.slice(5)}`;
  }

  function getCheckoutSubtotal(items) {
    const checkoutItems = Array.isArray(items) ? items.filter(Boolean) : [];
    return checkoutItems.reduce((sum, item) => (
      sum + Number(item.price || 0) * Number(item.qty || 1)
    ), 0);
  }

  function getShippingAddressLabel(shipping) {
    const address = shipping?.address || {};
    const cityState = [address.city, address.state].filter(Boolean).join('/');
    return cityState || shipping?.cepFormatted || shipping?.cep || '';
  }

  async function calculateShipping(items, cep) {
    const checkoutItems = Array.isArray(items) ? items.filter(Boolean) : [];
    const normalizedCep = normalizeCepInput(cep);
    if (normalizedCep.length !== 8) throw new Error('Informe um CEP valido com 8 numeros.');
    if (!checkoutItems.length) throw new Error('Adicione um produto ao carrinho antes de calcular.');
    if (window.location.protocol === 'file:') {
      throw new Error('Calculo de frete exige o servidor local ou a loja publicada.');
    }

    const response = await fetch(SHIPPING_API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        cep: normalizedCep,
        items: checkoutItems.map((item) => ({
          id: item.id,
          qty: Number(item.qty || 1)
        }))
      })
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok || payload.ok === false) {
      throw new Error(payload.error || 'Nao foi possivel calcular o frete.');
    }
    return payload.quote;
  }

  function escapeHtml(value) {
    return String(value ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#039;');
  }

  function sanitizeRichText(html) {
    if (!html) return '';
    const template = document.createElement('template');
    template.innerHTML = String(html);
    const allowedTags = new Set(['B', 'STRONG', 'I', 'EM', 'U', 'UL', 'OL', 'LI', 'A', 'BR', 'P', 'DIV']);

    template.content.querySelectorAll('script,style,iframe,object,embed').forEach((node) => node.remove());
    template.content.querySelectorAll('*').forEach((node) => {
      if (!allowedTags.has(node.tagName)) {
        node.replaceWith(document.createTextNode(node.textContent || ''));
        return;
      }

      Array.from(node.attributes).forEach((attr) => {
        const name = attr.name.toLowerCase();
        if (node.tagName === 'A' && name === 'href') {
          const href = attr.value.trim();
          if (/^(https?:|mailto:|tel:|#|\/)/i.test(href)) {
            node.setAttribute('target', '_blank');
            node.setAttribute('rel', 'noopener');
            return;
          }
        }
        node.removeAttribute(attr.name);
      });
    });

    return template.innerHTML.trim();
  }

  function getMediaType(item) {
    if (!item) return 'image';
    const explicitType = typeof item === 'object' ? String(item.type || '') : '';
    const src = typeof item === 'string' ? item : String(item.src || item.url || item.path || '');
    if (explicitType.startsWith('video')) return 'video';
    if (explicitType.startsWith('image')) return 'image';
    if (/^data:video|\.mp4($|\?)|\.webm($|\?)|\.ogg($|\?)/i.test(src)) return 'video';
    return 'image';
  }

  function normalizeProductMedia(product, rootPrefix = getRootPrefix()) {
    const media = Array.isArray(product.media) ? product.media : [];
    const normalized = media
      .map((item, index) => {
        const src = typeof item === 'string' ? item : (item.src || item.url || item.path || '');
        if (!src) return null;
        return {
          id: String((typeof item === 'object' && item.id) || `media-${index}`),
          type: getMediaType(item),
          src: resolveAsset(src, rootPrefix),
          rawSrc: src,
          name: (typeof item === 'object' && item.name) || `Midia ${index + 1}`,
          isPrimary: Boolean(typeof item === 'object' && item.isPrimary)
        };
      })
      .filter(Boolean);

    if (!normalized.length && product.image) {
      normalized.push({
        id: 'media-0',
        type: getMediaType(product.image),
        src: resolveAsset(product.image, rootPrefix),
        rawSrc: product.image,
        name: product.name || 'Produto',
        isPrimary: true
      });
    }

    if (normalized.length && !normalized.some((item) => item.isPrimary)) {
      normalized[0].isPrimary = true;
    }

    const primaryIndex = normalized.findIndex((item) => item.isPrimary);
    if (primaryIndex > 0) {
      const [primary] = normalized.splice(primaryIndex, 1);
      normalized.unshift(primary);
    }

    return normalized;
  }

  function normalizeProduct(product, rootPrefix = getRootPrefix()) {
    const media = normalizeProductMedia(product, rootPrefix);
    const primaryMedia = media.find((item) => item.isPrimary) || media[0] || null;
    const productImage = getMediaType(product.image) === 'image' ? resolveAsset(product.image, rootPrefix) : '';
    const primaryImage = media.find((item) => item.isPrimary && item.type === 'image')
      || media.find((item) => item.type === 'image')
      || null;
    const image = productImage || (primaryImage ? primaryImage.src : '');

    const normalized = {
      id: String(product.id),
      name: product.name || 'Produto sem nome',
      cat: product.cat || 'urbana',
      price: Number(product.price || 0),
      oldPrice: product.oldPrice ? Number(product.oldPrice) : null,
      regularPrice: product.regularPrice ? Number(product.regularPrice) : Number(product.price || 0),
      promotionalPrice: product.promotionalPrice ? Number(product.promotionalPrice) : null,
      icon: product.icon || (product.cat === 'eletrica' ? 'battery-charging' : 'bike'),
      image,
      rawImage: product.image || (primaryImage ? primaryImage.rawSrc : (primaryMedia ? primaryMedia.rawSrc : '')),
      media,
      tag: product.tag || null,
      stars: Number(product.stars || 5),
      brand: product.brand || 'Ciclodandi',
      stock: Number(product.stock || 0),
      sku: product.sku || '',
      description: product.description || '',
      descriptionHtml: product.descriptionHtml || '',
      specs: product.specs || {},
      features: Array.isArray(product.features) ? product.features : [],
      active: product.active !== false,
      source: product.source || 'default',
      createdAt: product.createdAt || ''
    };

    return normalized;
  }

  function getAdminProducts() {
    return readJson(PRODUCT_KEY, []);
  }

  function saveAdminProducts(products) {
    writeJson(PRODUCT_KEY, products);
  }

  function getCachedRemoteProducts() {
    if (Array.isArray(remoteProducts) && remoteProducts.length) return remoteProducts;
    const cached = readJson(REMOTE_PRODUCT_CACHE_KEY, null);
    if (Array.isArray(cached) && cached.length) {
      remoteProducts = cached.map(sanitizeCachedProduct);
      return remoteProducts;
    }
    return null;
  }

  function setRemoteProducts(products) {
    if (!Array.isArray(products) || !products.length) return;
    remoteProducts = products.map(sanitizeCachedProduct);
    writeJson(REMOTE_PRODUCT_CACHE_KEY, remoteProducts);
  }

  function getCachedRemoteProduct(id) {
    const productId = String(id);
    const cached = readJson(REMOTE_PRODUCT_DETAIL_CACHE_KEY, {});
    const product = cached && typeof cached === 'object' ? cached[productId] : null;
    return product ? sanitizeCachedProduct(product) : null;
  }

  function setCachedRemoteProduct(product) {
    if (!product || !product.id) return;
    const cached = readJson(REMOTE_PRODUCT_DETAIL_CACHE_KEY, {});
    const safeCache = cached && typeof cached === 'object' && !Array.isArray(cached) ? cached : {};
    safeCache[String(product.id)] = sanitizeCachedProduct(product);
    writeJson(REMOTE_PRODUCT_DETAIL_CACHE_KEY, safeCache);
  }

  async function loadProducts(options = {}) {
    if (window.location.protocol === 'file:') return getProducts(options);
    if (productLoadPromise && !options.force) return productLoadPromise;

    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), REMOTE_PRODUCT_TIMEOUT);

    productLoadPromise = fetch(PRODUCT_API_URL, {
      headers: { Accept: 'application/json' },
      cache: 'no-store',
      signal: controller.signal
    })
      .then(async (response) => {
        if (!response.ok) throw new Error('Catalogo remoto indisponivel.');
        const payload = await response.json();
        const products = Array.isArray(payload.products) ? payload.products : [];
        if (!products.length) throw new Error('Catalogo remoto vazio.');
        setRemoteProducts(products);
        return getProducts(options);
      })
      .catch(() => {
        getCachedRemoteProducts();
        return getProducts(options);
      })
      .finally(() => {
        window.clearTimeout(timeout);
        productLoadPromise = null;
      });

    return productLoadPromise;
  }

  async function loadProduct(id, options = {}) {
    const productId = String(id || '');
    if (!productId) return null;
    if (window.location.protocol === 'file:') return getProduct(productId, options);

    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), REMOTE_PRODUCT_TIMEOUT);

    try {
      const response = await fetch(`${PRODUCT_API_URL}?id=${encodeURIComponent(productId)}`, {
        headers: { Accept: 'application/json' },
        cache: 'no-store',
        signal: controller.signal
      });
      if (!response.ok) throw new Error('Produto remoto indisponivel.');

      const payload = await response.json();
      if (!payload.product) throw new Error('Produto remoto vazio.');

      setCachedRemoteProduct(payload.product);
      return normalizeProduct(payload.product, options.rootPrefix ?? getRootPrefix());
    } catch (error) {
      return getProduct(productId, options);
    } finally {
      window.clearTimeout(timeout);
    }
  }

  function getProducts(options = {}) {
    const rootPrefix = options.rootPrefix ?? getRootPrefix();
    const remote = getCachedRemoteProducts();
    const productSource = remote || DEFAULT_PRODUCTS.concat(getAdminProducts());
    return productSource
      .map((product) => normalizeProduct(product, rootPrefix))
      .filter((product) => product.active);
  }

  function getProduct(id, options = {}) {
    const productId = String(id);
    const product = getProducts(options).find((item) => item.id === productId);
    if (product) return product;

    const cachedDetail = getCachedRemoteProduct(productId);
    return cachedDetail ? normalizeProduct(cachedDetail, options.rootPrefix ?? getRootPrefix()) : null;
  }

  function getProductUrl(product) {
    const id = encodeURIComponent(String(product.id));
    if (window.location.protocol !== 'file:') return `/produto/${id}`;

    const isPages = window.location.pathname.includes('/pages/') || window.location.pathname.includes('\\pages\\');
    const prefix = isPages ? '' : 'pages/';
    return `${prefix}produto.html?id=${id}`;
  }

  function buildCheckoutMessage(items, customer, options = {}) {
    const checkoutItems = Array.isArray(items) ? items.filter(Boolean) : [];
    let text = 'Olá! Gostaria de finalizar meu pedido:\n\n';
    checkoutItems.forEach((item) => {
      const qty = Number(item.qty || 1);
      text += `- ${qty}x ${item.name} (${formatMoney(item.price)})\n`;
    });
    const subtotal = getCheckoutSubtotal(checkoutItems);
    const shipping = options.shipping && Number.isFinite(Number(options.shipping.price))
      ? options.shipping
      : null;
    const shippingPrice = shipping ? Number(shipping.price || 0) : 0;
    const total = subtotal + shippingPrice;

    if (shipping) {
      const addressLabel = getShippingAddressLabel(shipping);
      text += `\nSubtotal: ${formatMoney(subtotal)}`;
      text += `\nFrete${addressLabel ? ` (${addressLabel})` : ''}: ${shipping.freeShipping ? 'Gratis' : formatMoney(shippingPrice)}`;
      if (shipping.deadlineDays) text += ` - prazo ${shipping.deadlineDays} dias uteis`;
    }
    text += `\n*Total: ${formatMoney(total)}*`;
    if (customer) {
      text += `\n\nCliente: ${customer.name}\nE-mail: ${customer.email}`;
      if (customer.phone) text += `\nTelefone: ${customer.phone}`;
    }
    return text;
  }

  function openWhatsAppCheckout(items, customer, options = {}) {
    const checkoutItems = Array.isArray(items) ? items.filter(Boolean) : [];
    if (!checkoutItems.length) return;
    const phone = options.phone || STORE_WHATSAPP;
    const text = buildCheckoutMessage(checkoutItems, customer, options);
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(text)}`, '_blank');
  }

  function getCategoryLabel(cat) {
    const labels = {
      eletrica: 'Elétrica',
      urbana: 'Urbana',
      speed: 'Speed',
      mountain: 'Mountain Bike'
    };
    return labels[cat] || 'Urbana';
  }

  function getCustomers() {
    return readJson(USER_KEY, []);
  }

  function saveCustomers(customers) {
    writeJson(USER_KEY, customers);
  }

  function publicCustomer(customer) {
    if (!customer) return null;
    const { password, ...safeCustomer } = customer;
    return safeCustomer;
  }

  function getCustomerApiSession() {
    return readJson(CUSTOMER_SESSION_TOKEN_KEY, null);
  }

  function setCustomerApiSession(session) {
    if (!session || !session.customer || !session.token) return null;
    writeJson(CUSTOMER_SESSION_TOKEN_KEY, {
      token: session.token,
      customer: session.customer,
      loggedAt: new Date().toISOString()
    });
    writeJson(SESSION_KEY, { email: session.customer.email, loggedAt: new Date().toISOString() });
    return session.customer;
  }

  async function customerApi(action, data) {
    const response = await fetch(CUSTOMER_API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ ...data, action })
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok || payload.ok === false) {
      throw new Error(payload.error || 'Não foi possível acessar sua conta.');
    }
    const customer = setCustomerApiSession(payload);
    renderHeaderAuth();
    return customer;
  }

  function getCurrentUser() {
    const apiSession = getCustomerApiSession();
    if (apiSession && apiSession.customer) return apiSession.customer;

    const session = readJson(SESSION_KEY, null);
    if (!session || !session.email) return null;
    const customer = getCustomers().find((item) => item.email === session.email);
    return publicCustomer(customer);
  }

  function setCustomerSession(email) {
    writeJson(SESSION_KEY, { email, loggedAt: new Date().toISOString() });
    renderHeaderAuth();
  }

  async function registerCustomer(data) {
    const name = String(data.name || '').trim();
    const email = String(data.email || '').trim().toLowerCase();
    const phone = String(data.phone || '').trim();
    const password = String(data.password || '');

    if (name.length < 2) throw new Error('Informe seu nome.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Informe um e-mail válido.');
    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
      throw new Error('A senha precisa ter pelo menos 8 caracteres, com letras e numeros.');
    }

    if (window.location.protocol !== 'file:') {
      return customerApi('register', { name, email, phone, password });
    }

    throw new Error('Cadastro exige o servidor local ou a API publicada.');

    const customers = getCustomers();
    if (customers.some((customer) => customer.email === email)) {
      throw new Error('Já existe uma conta com esse e-mail.');
    }

    const customer = {
      id: `cliente-${Date.now()}`,
      name,
      email,
      phone,
      password,
      createdAt: new Date().toISOString()
    };
    customers.push(customer);
    saveCustomers(customers);
    setCustomerSession(email);
    return publicCustomer(customer);
  }

  async function loginCustomer(data) {
    const email = String(data.email || '').trim().toLowerCase();
    const password = String(data.password || '');

    if (window.location.protocol !== 'file:') {
      return customerApi('login', { email, password });
    }

    throw new Error('Login exige o servidor local ou a API publicada.');

    const customer = getCustomers().find((item) => item.email === email && item.password === password);
    if (!customer) throw new Error('E-mail ou senha inválidos.');
    setCustomerSession(email);
    return publicCustomer(customer);
  }

  function logoutCustomer() {
    window.localStorage.removeItem(SESSION_KEY);
    window.localStorage.removeItem(CUSTOMER_SESSION_TOKEN_KEY);
    renderHeaderAuth();
  }

  function getFavoriteOwnerKey() {
    const user = getCurrentUser();
    return user ? String(user.email || user.id || '').trim().toLowerCase() : '';
  }

  function getFavoriteStore() {
    const store = readJson(CUSTOMER_FAVORITES_KEY, {});
    return store && typeof store === 'object' && !Array.isArray(store) ? store : {};
  }

  function getFavoriteIds() {
    const owner = getFavoriteOwnerKey();
    if (!owner) return [];
    const ids = getFavoriteStore()[owner];
    return Array.isArray(ids) ? ids.map((id) => String(id)) : [];
  }

  function saveFavoriteIds(ids) {
    const owner = getFavoriteOwnerKey();
    if (!owner) return;
    const store = getFavoriteStore();
    store[owner] = Array.from(new Set((ids || []).map((id) => String(id)).filter(Boolean)));
    writeJson(CUSTOMER_FAVORITES_KEY, store);
  }

  function isFavoriteProduct(id) {
    return getFavoriteIds().includes(String(id));
  }

  function getFavoriteProducts() {
    const ids = getFavoriteIds();
    const products = getProducts();
    return ids
      .map((id) => products.find((product) => String(product.id) === String(id)))
      .filter(Boolean);
  }

  function refreshCustomerPanelIfOpen() {
    const panel = document.getElementById('customer-panel');
    if (panel && panel.classList.contains('open')) renderCustomerPanel();
  }

  function toggleFavoriteProduct(id) {
    if (!getCurrentUser()) {
      showAuthModal({
        message: 'Entre ou cadastre-se para salvar favoritos.',
        onSuccess: () => toggleFavoriteProduct(id)
      });
      return false;
    }

    const productId = String(id);
    const ids = getFavoriteIds();
    const exists = ids.includes(productId);
    saveFavoriteIds(exists ? ids.filter((item) => item !== productId) : ids.concat(productId));
    refreshCustomerPanelIfOpen();
    return !exists;
  }

  function removeFavoriteProduct(id) {
    saveFavoriteIds(getFavoriteIds().filter((item) => item !== String(id)));
    refreshCustomerPanelIfOpen();
  }

  function parseCurrency(value) {
    const text = String(value || '').trim();
    if (!text) return 0;
    const clean = text.replace(/[^\d,.]/g, '');
    if (clean.includes(',')) return Number(clean.replace(/\./g, '').replace(',', '.')) || 0;
    return Number(clean) || 0;
  }

  function ensureAuthStyles() {
    if (document.getElementById('ciclodandi-auth-styles')) return;
    const style = document.createElement('style');
    style.id = 'ciclodandi-auth-styles';
    style.textContent = `
      .auth-nav-area{display:flex;align-items:center;gap:8px}
      .auth-nav-link,.auth-nav-btn{min-height:38px;border-radius:10px;border:1px solid rgba(255,255,255,.1);background:rgba(255,255,255,.03);color:#b0b0b0;padding:0 12px;font-size:12px;font-weight:700;display:inline-flex;align-items:center;gap:7px;text-decoration:none;white-space:nowrap}
      .auth-nav-btn{cursor:pointer}
      .auth-nav-link:hover,.auth-nav-btn:hover{border-color:rgba(232,93,4,.55);color:#e85d04}
      .auth-user-name{max-width:110px;overflow:hidden;text-overflow:ellipsis}
      .auth-modal{position:fixed;inset:0;z-index:80;display:none;align-items:center;justify-content:center;padding:18px;background:rgba(0,0,0,.72);backdrop-filter:blur(7px)}
      .auth-modal.open{display:flex}
      .auth-dialog{width:min(100%,430px);border-radius:18px;background:#111;border:1px solid rgba(255,255,255,.1);box-shadow:0 30px 90px rgba(0,0,0,.45);overflow:hidden}
      .auth-dialog-header{display:flex;align-items:center;justify-content:space-between;padding:20px 22px;border-bottom:1px solid rgba(255,255,255,.08)}
      .auth-dialog-title{font-family:'Outfit',sans-serif;color:#fff;font-weight:900;font-size:22px}
      .auth-close{width:36px;height:36px;border-radius:10px;border:1px solid rgba(255,255,255,.1);background:rgba(255,255,255,.03);color:#b0b0b0;display:flex;align-items:center;justify-content:center;cursor:pointer}
      .auth-dialog-body{padding:20px 22px 22px}
      .auth-message{margin:0 0 16px;color:#b0b0b0;font-size:13px;line-height:1.5}
      .auth-tabs{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:16px}
      .auth-tab{height:42px;border-radius:11px;border:1px solid rgba(255,255,255,.1);background:rgba(255,255,255,.03);color:#b0b0b0;font-weight:800;cursor:pointer}
      .auth-tab.active{background:#e85d04;color:#fff;border-color:#e85d04}
      .auth-form{display:none;gap:12px}
      .auth-form.active{display:grid}
      .auth-form label{display:grid;gap:6px;color:#c9c9cf;font-size:12px;font-weight:700}
      .auth-form input{height:46px;border-radius:11px;border:1px solid rgba(255,255,255,.1);background:#0b0b0d;color:#fff;padding:0 13px;outline:none}
      .auth-form input:focus{border-color:rgba(232,93,4,.65)}
      .auth-submit{height:48px;border:0;border-radius:12px;background:linear-gradient(135deg,#e85d04,#dc2f02);color:#fff;font-weight:900;cursor:pointer}
      .auth-error{display:none;color:#ff8a8a;background:rgba(220,47,2,.12);border:1px solid rgba(220,47,2,.24);border-radius:10px;padding:10px;font-size:12px;line-height:1.45}
      .auth-error.show{display:block}
      .customer-modal{position:fixed;inset:0;z-index:82;display:none;align-items:center;justify-content:center;padding:18px;background:rgba(0,0,0,.74);backdrop-filter:blur(8px)}
      .customer-modal.open{display:flex}
      .customer-dialog{width:min(100%,960px);max-height:min(88vh,820px);overflow:auto;border-radius:18px;background:#101012;border:1px solid rgba(255,255,255,.1);box-shadow:0 30px 90px rgba(0,0,0,.45)}
      .customer-header{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:20px 22px;border-bottom:1px solid rgba(255,255,255,.08)}
      .customer-title{font-family:'Outfit',sans-serif;color:#fff;font-size:24px;font-weight:900}
      .customer-body{display:grid;grid-template-columns:260px 1fr;gap:16px;padding:18px}
      .customer-card{border:1px solid rgba(255,255,255,.08);background:rgba(255,255,255,.03);border-radius:14px;padding:16px}
      .customer-profile-card{display:grid;gap:12px;align-content:start}
      .customer-avatar{width:54px;height:54px;border-radius:16px;background:#e85d04;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:22px}
      .customer-name{color:#fff;font-weight:900;font-size:18px}
      .customer-meta{color:#8a8a9a;font-size:12px;line-height:1.5;word-break:break-word}
      .customer-section-title{display:flex;align-items:center;gap:8px;color:#fff;font-weight:900;margin-bottom:12px}
      .customer-main-grid{display:grid;gap:16px}
      .favorite-list{display:grid;gap:10px}
      .favorite-row{display:grid;grid-template-columns:58px 1fr auto;gap:12px;align-items:center;padding:10px;border:1px solid rgba(255,255,255,.08);border-radius:12px;background:rgba(0,0,0,.14)}
      .favorite-thumb{width:58px;height:58px;border-radius:12px;background:rgba(232,93,4,.12);display:flex;align-items:center;justify-content:center;overflow:hidden;color:#e85d04}
      .favorite-thumb img{width:100%;height:100%;object-fit:cover}
      .favorite-info strong{display:block;color:#fff;font-size:13px;line-height:1.35}
      .favorite-info span{display:block;color:#8a8a9a;font-size:12px;margin-top:3px}
      .customer-mini-actions{display:flex;gap:8px;align-items:center}
      .customer-mini-button{width:36px;height:36px;border-radius:10px;border:1px solid rgba(255,255,255,.1);background:rgba(255,255,255,.03);color:#b0b0b0;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;text-decoration:none}
      .customer-mini-button:hover{border-color:rgba(232,93,4,.55);color:#e85d04}
      .customer-mini-button.danger:hover{border-color:rgba(220,47,2,.5);color:#ff8a8a}
      .budget-grid{display:grid;grid-template-columns:1.3fr .8fr .7fr;gap:10px}
      .budget-field{display:grid;gap:6px;color:#c9c9cf;font-size:12px;font-weight:700}
      .budget-field input,.budget-field select{height:44px;border-radius:11px;border:1px solid rgba(255,255,255,.1);background:#0b0b0d;color:#fff;padding:0 12px;outline:none}
      .budget-field input:focus,.budget-field select:focus{border-color:rgba(232,93,4,.65)}
      .budget-result{margin-top:12px;border:1px solid rgba(232,93,4,.22);background:rgba(232,93,4,.09);border-radius:12px;padding:12px;color:#fff;display:grid;gap:5px;font-size:13px}
      .budget-result strong{font-size:18px}
      .customer-action-row{display:flex;gap:10px;flex-wrap:wrap;margin-top:12px}
      .customer-primary,.customer-secondary,.customer-danger{min-height:42px;border-radius:11px;padding:0 13px;font-size:12px;font-weight:900;display:inline-flex;align-items:center;justify-content:center;gap:8px;cursor:pointer;text-decoration:none}
      .customer-primary{border:0;background:linear-gradient(135deg,#e85d04,#dc2f02);color:#fff}
      .customer-secondary{border:1px solid rgba(255,255,255,.1);background:rgba(255,255,255,.03);color:#b0b0b0}
      .customer-danger{border:1px solid rgba(220,47,2,.28);background:rgba(220,47,2,.1);color:#ffb199}
      .customer-empty{border:1px dashed rgba(255,255,255,.14);border-radius:12px;padding:18px;color:#8a8a9a;text-align:center;font-size:13px;line-height:1.5}
      @media(max-width:820px){.customer-body{grid-template-columns:1fr}.budget-grid{grid-template-columns:1fr}.favorite-row{grid-template-columns:52px 1fr}.customer-mini-actions{grid-column:1 / -1;justify-content:flex-end}}
      @media(max-width:640px){.auth-nav-link{display:none}.auth-nav-btn{padding:0 10px}.auth-user-name{display:none}}
    `;
    document.head.appendChild(style);
  }

  function ensureAuthModal() {
    ensureAuthStyles();
    if (document.getElementById('auth-modal')) return;

    const modal = document.createElement('div');
    modal.id = 'auth-modal';
    modal.className = 'auth-modal';
    modal.innerHTML = `
      <div class="auth-dialog" role="dialog" aria-modal="true" aria-labelledby="auth-dialog-title">
        <div class="auth-dialog-header">
          <div id="auth-dialog-title" class="auth-dialog-title">Acesse sua conta</div>
          <button type="button" class="auth-close" data-auth-close aria-label="Fechar">
            <i data-lucide="x" style="width:18px;height:18px;"></i>
          </button>
        </div>
        <div class="auth-dialog-body">
          <p id="auth-message" class="auth-message">Entre ou cadastre-se para continuar.</p>
          <div class="auth-tabs">
            <button type="button" class="auth-tab active" data-auth-tab="login">Entrar</button>
            <button type="button" class="auth-tab" data-auth-tab="register">Cadastrar</button>
          </div>
          <div id="auth-error" class="auth-error"></div>
          <form class="auth-form active" data-auth-form="login">
            <label>E-mail<input type="email" name="email" autocomplete="email" required></label>
            <label>Senha<input type="password" name="password" autocomplete="current-password" required></label>
            <button type="submit" class="auth-submit">Entrar e continuar</button>
          </form>
          <form class="auth-form" data-auth-form="register">
            <label>Nome completo<input type="text" name="name" autocomplete="name" required></label>
            <label>E-mail<input type="email" name="email" autocomplete="email" required></label>
            <label>Telefone<input type="tel" name="phone" autocomplete="tel"></label>
            <label>Senha<input type="password" name="password" autocomplete="new-password" minlength="8" required></label>
            <button type="submit" class="auth-submit">Criar conta e continuar</button>
          </form>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    modal.querySelectorAll('[data-auth-close]').forEach((button) => {
      button.addEventListener('click', closeAuthModal);
    });

    modal.addEventListener('click', (event) => {
      if (event.target === modal) closeAuthModal();
    });

    modal.querySelectorAll('[data-auth-tab]').forEach((tab) => {
      tab.addEventListener('click', () => setAuthTab(tab.dataset.authTab));
    });

    modal.querySelector('[data-auth-form="login"]').addEventListener('submit', async (event) => {
      event.preventDefault();
      const form = new FormData(event.currentTarget);
      try {
        await loginCustomer({ email: form.get('email'), password: form.get('password') });
        completeAuth();
      } catch (error) {
        showAuthError(error.message);
      }
    });

    modal.querySelector('[data-auth-form="register"]').addEventListener('submit', async (event) => {
      event.preventDefault();
      const form = new FormData(event.currentTarget);
      try {
        await registerCustomer({
          name: form.get('name'),
          email: form.get('email'),
          phone: form.get('phone'),
          password: form.get('password')
        });
        completeAuth();
      } catch (error) {
        showAuthError(error.message);
      }
    });

    if (window.lucide) window.lucide.createIcons();
  }

  function setAuthTab(tabName) {
    const modal = document.getElementById('auth-modal');
    if (!modal) return;
    modal.querySelectorAll('[data-auth-tab]').forEach((tab) => tab.classList.toggle('active', tab.dataset.authTab === tabName));
    modal.querySelectorAll('[data-auth-form]').forEach((form) => form.classList.toggle('active', form.dataset.authForm === tabName));
    showAuthError('');
  }

  function showAuthError(message) {
    const error = document.getElementById('auth-error');
    if (!error) return;
    error.textContent = message || '';
    error.classList.toggle('show', Boolean(message));
  }

  function showAuthModal(options = {}) {
    ensureAuthModal();
    pendingAuthCallback = typeof options.onSuccess === 'function' ? options.onSuccess : null;
    const modal = document.getElementById('auth-modal');
    const message = document.getElementById('auth-message');
    if (message) message.textContent = options.message || 'Entre ou cadastre-se para continuar.';
    setAuthTab(options.tab || 'login');
    modal.classList.add('open');
    const input = modal.querySelector('.auth-form.active input');
    if (input) input.focus();
  }

  function closeAuthModal() {
    const modal = document.getElementById('auth-modal');
    if (modal) modal.classList.remove('open');
  }

  function ensureCustomerPanel() {
    ensureAuthStyles();
    if (document.getElementById('customer-panel')) return;

    const panel = document.createElement('div');
    panel.id = 'customer-panel';
    panel.className = 'customer-modal';
    panel.innerHTML = `
      <div class="customer-dialog" role="dialog" aria-modal="true" aria-labelledby="customer-panel-title">
        <div class="customer-header">
          <div id="customer-panel-title" class="customer-title">Minha conta</div>
          <button type="button" class="auth-close" data-customer-close aria-label="Fechar">
            <i data-lucide="x" style="width:18px;height:18px;"></i>
          </button>
        </div>
        <div class="customer-body">
          <aside class="customer-card customer-profile-card">
            <div class="customer-avatar" data-customer-initial>C</div>
            <div>
              <div class="customer-name" data-customer-name>Cliente</div>
              <div class="customer-meta" data-customer-email></div>
              <div class="customer-meta" data-customer-phone></div>
            </div>
            <button type="button" class="customer-danger" data-customer-logout>
              <i data-lucide="log-out" style="width:16px;height:16px;"></i>Sair do perfil
            </button>
          </aside>
          <div class="customer-main-grid">
            <section class="customer-card">
              <div class="customer-section-title">
                <i data-lucide="heart" style="width:18px;height:18px;color:#e85d04;"></i>Favoritos
              </div>
              <div class="favorite-list" data-customer-favorites></div>
            </section>
            <section class="customer-card">
              <div class="customer-section-title">
                <i data-lucide="calculator" style="width:18px;height:18px;color:#e85d04;"></i>Simulacao de orcamento
              </div>
              <div class="budget-grid">
                <label class="budget-field">Produto
                  <select data-budget-product></select>
                </label>
                <label class="budget-field">Entrada
                  <input data-budget-downpayment inputmode="decimal" placeholder="R$ 0,00">
                </label>
                <label class="budget-field">Parcelas
                  <select data-budget-installments>
                    <option value="6">6x</option>
                    <option value="12" selected>12x</option>
                    <option value="18">18x</option>
                  </select>
                </label>
              </div>
              <div class="budget-result" data-budget-result></div>
              <div class="customer-action-row">
                <button type="button" class="customer-primary" data-budget-whatsapp>
                  <i data-lucide="send" style="width:16px;height:16px;"></i>Enviar no WhatsApp
                </button>
              </div>
            </section>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(panel);

    panel.querySelectorAll('[data-customer-close]').forEach((button) => {
      button.addEventListener('click', closeCustomerPanel);
    });

    panel.addEventListener('click', (event) => {
      if (event.target === panel) closeCustomerPanel();
    });

    panel.querySelector('[data-customer-logout]').addEventListener('click', () => {
      logoutCustomer();
      closeCustomerPanel();
    });

    panel.querySelector('[data-budget-product]').addEventListener('change', updateBudgetSimulation);
    panel.querySelector('[data-budget-downpayment]').addEventListener('input', updateBudgetSimulation);
    panel.querySelector('[data-budget-installments]').addEventListener('change', updateBudgetSimulation);
    panel.querySelector('[data-budget-whatsapp]').addEventListener('click', sendBudgetToWhatsApp);
    panel.querySelector('[data-customer-favorites]').addEventListener('click', (event) => {
      const removeButton = event.target.closest('[data-remove-favorite]');
      if (removeButton) removeFavoriteProduct(removeButton.dataset.removeFavorite);
    });

    if (window.lucide) window.lucide.createIcons();
  }

  function closeCustomerPanel() {
    const panel = document.getElementById('customer-panel');
    if (panel) panel.classList.remove('open');
  }

  function showCustomerPanel() {
    if (!requireCustomerAuth(showCustomerPanel)) return;
    ensureCustomerPanel();
    renderCustomerPanel();
    document.getElementById('customer-panel').classList.add('open');
  }

  function productThumbnail(product) {
    if (!product || !product.image) {
      return `<i data-lucide="${product?.icon || 'package'}" style="width:22px;height:22px;"></i>`;
    }
    return `<img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" loading="lazy" decoding="async">`;
  }

  function renderCustomerPanel() {
    const panel = document.getElementById('customer-panel');
    const user = getCurrentUser();
    if (!panel || !user) return;

    const firstName = String(user.name || 'Cliente').split(' ')[0] || 'Cliente';
    panel.querySelector('[data-customer-initial]').textContent = firstName.charAt(0).toUpperCase();
    panel.querySelector('[data-customer-name]').textContent = user.name || 'Cliente Ciclodandi';
    panel.querySelector('[data-customer-email]').textContent = user.email || '';
    panel.querySelector('[data-customer-phone]').textContent = user.phone ? `Telefone: ${user.phone}` : 'Telefone nao informado';

    const favorites = getFavoriteProducts();
    const favoritesHost = panel.querySelector('[data-customer-favorites]');
    favoritesHost.innerHTML = favorites.length ? favorites.map((product) => `
      <article class="favorite-row">
        <div class="favorite-thumb">${productThumbnail(product)}</div>
        <div class="favorite-info">
          <strong>${escapeHtml(product.name)}</strong>
          <span>${formatMoney(product.price)} / ${escapeHtml(getCategoryLabel(product.cat))}</span>
        </div>
        <div class="customer-mini-actions">
          <a class="customer-mini-button" href="${escapeHtml(getProductUrl(product))}" aria-label="Abrir produto" title="Abrir produto">
            <i data-lucide="external-link" style="width:16px;height:16px;"></i>
          </a>
          <button type="button" class="customer-mini-button danger" data-remove-favorite="${escapeHtml(product.id)}" aria-label="Remover favorito" title="Remover favorito">
            <i data-lucide="trash-2" style="width:16px;height:16px;"></i>
          </button>
        </div>
      </article>
    `).join('') : '<div class="customer-empty">Nenhum favorito salvo ainda. Abra um produto e toque em Adicionar aos Favoritos.</div>';

    const productSelect = panel.querySelector('[data-budget-product]');
    const selected = productSelect.value;
    const products = getProducts();
    productSelect.innerHTML = products.map((product) => `
      <option value="${escapeHtml(product.id)}">${escapeHtml(product.name)} - ${formatMoney(product.price)}</option>
    `).join('');
    if (selected && products.some((product) => String(product.id) === String(selected))) {
      productSelect.value = selected;
    }

    updateBudgetSimulation();
    if (window.lucide) window.lucide.createIcons();
  }

  function getBudgetSelection() {
    const panel = document.getElementById('customer-panel');
    if (!panel) return null;
    const productId = panel.querySelector('[data-budget-product]').value;
    const product = getProduct(productId) || getProducts()[0] || null;
    const downPayment = parseCurrency(panel.querySelector('[data-budget-downpayment]').value);
    const installments = Number(panel.querySelector('[data-budget-installments]').value || 12);
    if (!product) return null;

    const base = Number(product.price || 0);
    const financed = Math.max(base - downPayment, 0);
    const rate = installments > 12 ? 0.012 : 0;
    const total = financed * (1 + rate * installments);
    const installmentValue = installments ? total / installments : total;

    return { product, downPayment, installments, financed, total, installmentValue, rate };
  }

  function updateBudgetSimulation() {
    const panel = document.getElementById('customer-panel');
    if (!panel) return;
    const result = panel.querySelector('[data-budget-result]');
    const selection = getBudgetSelection();

    if (!selection) {
      result.innerHTML = '<span>Nenhum produto disponivel para simular.</span>';
      return;
    }

    result.innerHTML = `
      <span>Produto: ${escapeHtml(selection.product.name)}</span>
      <span>Entrada: ${formatMoney(selection.downPayment)} / Valor simulado: ${formatMoney(selection.financed)}</span>
      <strong>${selection.installments}x de ${formatMoney(selection.installmentValue)}</strong>
      <span>${selection.rate ? 'Simulacao com acrescimo estimado para parcelamento longo.' : 'Simulacao sem juros para referencia de atendimento.'}</span>
    `;
  }

  function sendBudgetToWhatsApp() {
    const user = getCurrentUser();
    const selection = getBudgetSelection();
    if (!selection) return;

    let text = 'Ola! Gostaria de um orcamento pela Ciclodandi.\n\n';
    text += `Cliente: ${user?.name || 'Cliente'}\n`;
    if (user?.email) text += `E-mail: ${user.email}\n`;
    if (user?.phone) text += `Telefone: ${user.phone}\n`;
    text += `\nProduto: ${selection.product.name}`;
    text += `\nPreco: ${formatMoney(selection.product.price)}`;
    text += `\nEntrada: ${formatMoney(selection.downPayment)}`;
    text += `\nSimulacao: ${selection.installments}x de ${formatMoney(selection.installmentValue)}`;
    window.open(`https://wa.me/${STORE_WHATSAPP}?text=${encodeURIComponent(text)}`, '_blank');
  }

  function completeAuth() {
    const callback = pendingAuthCallback;
    pendingAuthCallback = null;
    closeAuthModal();
    renderHeaderAuth();
    if (callback) callback();
  }

  function requireCustomerAuth(callback) {
    if (getCurrentUser()) return true;
    showAuthModal({
      message: 'Para finalizar a compra, entre ou cadastre-se.',
      onSuccess: callback
    });
    return false;
  }

  function getNavHost() {
    const cartButton = document.getElementById('cart-btn')
      || Array.from(document.querySelectorAll('nav button')).find((button) => (button.getAttribute('onclick') || '').includes('toggleCart'));
    return cartButton ? cartButton.parentElement : document.querySelector('nav .flex.items-center');
  }

  function renderHeaderAuth() {
    if (!document.body) return;
    ensureAuthStyles();
    const host = getNavHost();
    if (!host) return;

    let area = document.getElementById('auth-nav-area');
    if (!area) {
      area = document.createElement('div');
      area.id = 'auth-nav-area';
      area.className = 'auth-nav-area';
      const cartButton = document.getElementById('cart-btn')
        || Array.from(host.querySelectorAll('button')).find((button) => (button.getAttribute('onclick') || '').includes('toggleCart'));
      host.insertBefore(area, cartButton || host.firstChild);
    }

    const rootPrefix = getRootPrefix();
    const user = getCurrentUser();
    if (user) {
      area.innerHTML = `
        <button type="button" class="auth-nav-btn" data-customer-panel title="Meu perfil">
          <i data-lucide="user-check" style="width:16px;height:16px;"></i><span class="auth-user-name">${escapeHtml(user.name.split(' ')[0])}</span>
        </button>
      `;
      area.querySelector('[data-customer-panel]').addEventListener('click', () => {
        showCustomerPanel();
      });
    } else {
      area.innerHTML = `
        <button type="button" class="auth-nav-btn" data-auth-open>
          <i data-lucide="user" style="width:16px;height:16px;"></i><span>Entrar</span>
        </button>
      `;
      area.querySelector('[data-auth-open]').addEventListener('click', () => {
        showAuthModal({ message: 'Entre ou cadastre-se para comprar na Ciclodandi.' });
      });
    }

    if (window.lucide) window.lucide.createIcons();
  }

  function adminLogin(email, password) {
    throw new Error('Login administrativo local foi desativado. Use o painel com API.');

    const cleanEmail = String(email || '').trim().toLowerCase();
    if (cleanEmail !== ADMIN_EMAIL || String(password || '') !== ADMIN_PASSWORD) {
      throw new Error('Login administrativo inválido.');
    }
    writeJson(ADMIN_SESSION_KEY, { email: ADMIN_EMAIL, loggedAt: new Date().toISOString() });
    return true;
  }

  function adminLogout() {
    window.localStorage.removeItem(ADMIN_SESSION_KEY);
  }

  function isAdminLogged() {
    return false;

    const session = readJson(ADMIN_SESSION_KEY, null);
    return Boolean(session && session.email === ADMIN_EMAIL);
  }

  function saveAdminProduct(product) {
    const products = getAdminProducts();
    const now = new Date().toISOString();
    const id = product.id ? String(product.id) : `admin-${Date.now()}`;
    const media = (Array.isArray(product.media) ? product.media : [])
      .map((item, index) => {
        const src = item.src || item.url || item.path || '';
        if (!src) return null;
        return {
          id: String(item.id || `media-${Date.now()}-${index}`),
          type: getMediaType(item),
          src,
          name: item.name || `Midia ${index + 1}`,
          isPrimary: Boolean(item.isPrimary)
        };
      })
      .filter(Boolean);

    if (media.length && !media.some((item) => item.isPrimary)) {
      media[0].isPrimary = true;
    }

    const primaryImage = media.find((item) => item.isPrimary && item.type === 'image')
      || media.find((item) => item.type === 'image')
      || null;
    const productImage = product.image && getMediaType(product.image) === 'image' ? product.image : '';

    const payload = {
      id,
      name: String(product.name || '').trim(),
      cat: product.cat || 'urbana',
      price: Number(product.price || 0),
      oldPrice: product.oldPrice ? Number(product.oldPrice) : null,
      regularPrice: product.regularPrice ? Number(product.regularPrice) : Number(product.oldPrice || product.price || 0),
      promotionalPrice: product.promotionalPrice ? Number(product.promotionalPrice) : null,
      icon: product.icon || (product.cat === 'eletrica' ? 'battery-charging' : 'bike'),
      image: productImage || (primaryImage ? primaryImage.src : ''),
      media,
      tag: product.tag || null,
      stars: Number(product.stars || 5),
      brand: product.brand || 'Ciclodandi',
      stock: Number(product.stock || 0),
      sku: product.sku || '',
      description: product.description || '',
      descriptionHtml: sanitizeRichText(product.descriptionHtml || ''),
      specs: product.specs || {},
      features: Array.isArray(product.features) ? product.features.filter(Boolean) : [],
      active: product.active !== false,
      source: 'admin',
      createdAt: product.createdAt || now,
      updatedAt: now
    };

    if (!payload.name) throw new Error('Informe o nome do produto.');
    if (!payload.price || payload.price <= 0) throw new Error('Informe um preço válido.');
    if (!payload.sku) throw new Error('Informe o SKU do produto.');

    const index = products.findIndex((item) => String(item.id) === id);
    if (index >= 0) products[index] = payload;
    else products.unshift(payload);
    saveAdminProducts(products);
    return normalizeProduct(payload);
  }

  function deleteAdminProduct(id) {
    const products = getAdminProducts().filter((product) => String(product.id) !== String(id));
    saveAdminProducts(products);
  }

  window.CiclodandiShop = {
    adminLogin,
    adminLogout,
    calculateShipping,
    deleteAdminProduct,
    escapeHtml,
    formatCepInput,
    formatMoney,
    getCheckoutSubtotal,
    getAdminProducts,
    getCategoryLabel,
    getCurrentUser,
    getFavoriteProducts,
    getProduct,
    getProductUrl,
    getProducts,
    getRootPrefix,
    isFavoriteProduct,
    isAdminLogged,
    loginCustomer,
    logoutCustomer,
    loadProduct,
    loadProducts,
    openWhatsAppCheckout,
    removeFavoriteProduct,
    registerCustomer,
    renderHeaderAuth,
    requireCustomerAuth,
    sanitizeRichText,
    saveAdminProduct,
    showAuthModal,
    showCustomerPanel,
    toggleFavoriteProduct
  };

  document.addEventListener('DOMContentLoaded', () => {
    ensureAuthModal();
    renderHeaderAuth();
  });
})();
