const productRows = document.querySelector('#product-rows');
const loadingState = document.querySelector('#loading-state');
const errorState = document.querySelector('#error-state');
const emptyState = document.querySelector('#empty-state');
const tableWrap = document.querySelector('#table-wrap');
const countLabel = document.querySelector('#product-count');
const productDialog = document.querySelector('#product-dialog');
const detailsDialog = document.querySelector('#details-dialog');
const productForm = document.querySelector('#product-form');
const toast = document.querySelector('#toast');
let toastTimer;
let editingId = null;

const icons = {
  view: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2.2 10s2.8-5 7.8-5 7.8 5 7.8 5-2.8 5-7.8 5-7.8-5-7.8-5Z"/><circle cx="10" cy="10" r="2.1"/></svg>',
  edit: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m12.8 3.8 3.4 3.4M4 16l3.5-.7L16 6.8a1.9 1.9 0 0 0-2.7-2.7l-8.5 8.5L4 16Z"/><path d="M10.5 16H17"/></svg>',
  delete: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4.5 6h11M8 6V4h4v2m2.8 0-.6 10H5.8L5.2 6M8.2 9v4m3.6-4v4"/></svg>',
};

function showToast(message, kind = 'success') {
  window.clearTimeout(toastTimer);
  toast.textContent = message;
  toast.className = `toast ${kind}`;
  toast.hidden = false;
  toastTimer = window.setTimeout(() => { toast.hidden = true; }, 3600);
}

async function apiRequest(path, options = {}) {
  const response = await fetch(path, {
    ...options,
    headers: { ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...options.headers },
  });
  let payload;
  try { payload = await response.json(); } catch { payload = null; }
  if (!response.ok || payload?.success === false) {
    throw new Error(payload?.error?.message || 'The request could not be completed. Please try again.');
  }
  return payload;
}

function formatPrice(value) {
  const amount = Number(value);
  return Number.isFinite(amount) ? new Intl.NumberFormat(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amount) : '—';
}

function addCell(row, className, value) {
  const cell = document.createElement('td');
  if (className) cell.className = className;
  if (value instanceof Node) cell.append(value);
  else cell.textContent = value;
  row.append(cell);
  return cell;
}

function makeAction(label, icon, handler, extraClass = '') {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = `action-button ${extraClass}`.trim();
  button.setAttribute('aria-label', label);
  button.title = label;
  button.innerHTML = icons[icon];
  const accessibleLabel = document.createElement('span');
  accessibleLabel.textContent = label;
  button.append(accessibleLabel);
  button.addEventListener('click', handler);
  return button;
}

function renderProducts(products) {
  productRows.replaceChildren();
  countLabel.textContent = `${products.length} ${products.length === 1 ? 'product' : 'products'}`;
  emptyState.hidden = products.length !== 0;
  tableWrap.hidden = products.length === 0;

  for (const product of products) {
    const row = document.createElement('tr');
    const name = document.createElement('span');
    name.className = 'product-name';
    name.textContent = product.name;
    addCell(row, '', name);

    const description = document.createElement('span');
    description.className = 'product-description';
    description.textContent = product.description || 'No description';
    addCell(row, '', description);
    addCell(row, 'price-cell', formatPrice(product.price));

    const quantity = document.createElement('span');
    quantity.className = 'quantity-pill';
    quantity.textContent = String(product.quantity);
    addCell(row, '', quantity);

    const actions = document.createElement('div');
    actions.className = 'row-actions';
    actions.append(
      makeAction(`View ${product.name}`, 'view', () => viewProduct(product._id)),
      makeAction(`Edit ${product.name}`, 'edit', () => editProduct(product._id)),
      makeAction(`Delete ${product.name}`, 'delete', () => deleteProduct(product), 'delete'),
    );
    addCell(row, '', actions);
    productRows.append(row);
  }
}

async function loadProducts() {
  loadingState.hidden = false;
  errorState.hidden = true;
  emptyState.hidden = true;
  tableWrap.hidden = true;
  countLabel.textContent = 'Loading products…';
  const connectionDot = document.querySelector('#connection-dot');
  const connectionLabel = document.querySelector('#connection-label');
  connectionDot.className = 'connection-dot connecting';
  connectionLabel.textContent = 'Connecting…';
  try {
    const result = await apiRequest('/api/products');
    renderProducts(Array.isArray(result.data) ? result.data : []);
    connectionDot.className = 'connection-dot';
    connectionLabel.textContent = 'API connected';
  } catch (error) {
    errorState.hidden = false;
    document.querySelector('#load-error-message').textContent = error.message;
    countLabel.textContent = 'Unable to load products';
    connectionDot.className = 'connection-dot offline';
    connectionLabel.textContent = 'API unavailable';
  } finally {
    loadingState.hidden = true;
  }
}

function openCreateDialog() {
  editingId = null;
  productForm.reset();
  document.querySelector('#form-title').textContent = 'Add product';
  document.querySelector('#save-product').textContent = 'Save product';
  document.querySelector('#form-error').hidden = true;
  productDialog.showModal();
  document.querySelector('#product-name').focus();
}

async function editProduct(id) {
  try {
    const result = await apiRequest(`/api/products/${encodeURIComponent(id)}`);
    const product = result.data;
    editingId = product._id;
    document.querySelector('#form-title').textContent = 'Edit product';
    document.querySelector('#save-product').textContent = 'Save changes';
    document.querySelector('#form-error').hidden = true;
    productForm.elements.name.value = product.name ?? '';
    productForm.elements.description.value = product.description ?? '';
    productForm.elements.price.value = product.price ?? '';
    productForm.elements.quantity.value = product.quantity ?? '';
    productDialog.showModal();
    document.querySelector('#product-name').focus();
  } catch (error) {
    showToast(error.message, 'error');
  }
}

function displayDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(date);
}

async function viewProduct(id) {
  try {
    const result = await apiRequest(`/api/products/${encodeURIComponent(id)}`);
    const product = result.data;
    document.querySelector('#details-title').textContent = product.name;
    document.querySelector('#detail-name').textContent = product.name;
    document.querySelector('#detail-description').textContent = product.description || 'No description';
    document.querySelector('#detail-price').textContent = formatPrice(product.price);
    document.querySelector('#detail-quantity').textContent = String(product.quantity);
    document.querySelector('#detail-created').textContent = displayDate(product.createdAt);
    document.querySelector('#detail-updated').textContent = displayDate(product.updatedAt);
    detailsDialog.showModal();
  } catch (error) {
    showToast(error.message, 'error');
  }
}

async function deleteProduct(product) {
  if (!window.confirm(`Delete “${product.name}”? This action cannot be undone.`)) return;
  try {
    await apiRequest(`/api/products/${encodeURIComponent(product._id)}`, { method: 'DELETE' });
    showToast('Product deleted.');
    await loadProducts();
  } catch (error) {
    showToast(error.message, 'error');
  }
}

productForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const formError = document.querySelector('#form-error');
  formError.hidden = true;
  if (!productForm.reportValidity()) return;

  const formData = new FormData(productForm);
  const body = {
    name: String(formData.get('name')).trim(),
    description: String(formData.get('description')).trim(),
    price: Number(formData.get('price')),
    quantity: Number(formData.get('quantity')),
  };
  if (!body.name || body.price < 0 || body.quantity < 0 || !Number.isInteger(body.quantity)) {
    formError.textContent = 'Enter a product name, a non-negative price, and a whole-number quantity.';
    formError.hidden = false;
    return;
  }

  const saveButton = document.querySelector('#save-product');
  saveButton.disabled = true;
  saveButton.textContent = editingId ? 'Saving…' : 'Adding…';
  try {
    await apiRequest(editingId ? `/api/products/${encodeURIComponent(editingId)}` : '/api/products', {
      method: editingId ? 'PUT' : 'POST',
      body: JSON.stringify(body),
    });
    productDialog.close();
    showToast(editingId ? 'Product updated.' : 'Product added.');
    await loadProducts();
  } catch (error) {
    formError.textContent = error.message;
    formError.hidden = false;
  } finally {
    saveButton.disabled = false;
    saveButton.textContent = editingId ? 'Save changes' : 'Save product';
  }
});

document.querySelector('#add-product').addEventListener('click', openCreateDialog);
document.querySelector('#empty-add-product').addEventListener('click', openCreateDialog);
document.querySelector('#refresh-products').addEventListener('click', loadProducts);
document.querySelector('#retry-products').addEventListener('click', loadProducts);
document.querySelectorAll('.close-dialog, .cancel-dialog').forEach((button) => button.addEventListener('click', () => productDialog.close()));
document.querySelectorAll('.close-details').forEach((button) => button.addEventListener('click', () => detailsDialog.close()));

loadProducts();
