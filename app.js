// مثال عملي: إدارة قائمة طلبات وحساب الإجمالي
const state = {
  items: [], // { id, name, price, qty }
};

function addItem(name, price, qty = 1) {
  const cleanPrice = Number(price);
  const cleanQty = Number(qty);

  if (!name || Number.isNaN(cleanPrice) || cleanPrice <= 0 || cleanQty <= 0) {
    return { ok: false, error: 'بيانات الصنف غير صحيحة' };
  }

  const existing = state.items.find((item) => item.name === name);
  if (existing) {
    existing.qty += cleanQty;
  } else {
    state.items.push({
      id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
      name,
      price: cleanPrice,
      qty: cleanQty,
    });
  }

  render();
  return { ok: true };
}

function removeItem(id) {
  state.items = state.items.filter((item) => item.id !== id);
  render();
}

function getTotal() {
  return state.items.reduce((sum, item) => sum + item.price * item.qty, 0);
}

function render() {
  const listEl = document.querySelector('#order-list');
  const totalEl = document.querySelector('#order-total');
  if (!listEl || !totalEl) return;

  listEl.innerHTML = state.items
    .map(
      (item) => `
        <li>
          <span>${escapeHtml(item.name)} × ${item.qty}</span>
          <strong>${(item.price * item.qty).toFixed(2)}</strong>
          <button type="button" data-remove-id="${item.id}">حذف</button>
        </li>
      `
    )
    .join('');

  totalEl.textContent = getTotal().toFixed(2);
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// تفويض الأحداث (Event Delegation) بدل ربط كل زر لوحده
document.addEventListener('click', (event) => {
  const btn = event.target.closest('[data-remove-id]');
  if (!btn) return;
  removeItem(btn.dataset.removeId);
});
