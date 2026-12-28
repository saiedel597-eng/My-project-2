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
    // ===== الجزء الثاني: localStorage + السجل + البحث + الطباعة + Toast =====
    const STORAGE_KEY = 'appointments_history_v1';
    const historyTbody = document.getElementById('history-tbody');
    const searchInput = document.getElementById('search-input');
    const clearHistoryBtn = document.getElementById('clear-history-btn');
    const toastContainer = document.getElementById('toast-container');
    const printArea = document.getElementById('print-area');

    function showToast(message) {
      const toast = document.createElement('div');
      toast.className = 'toast';
      toast.textContent = message;
      toastContainer.appendChild(toast);
      setTimeout(() => toast.remove(), 3000);
    }

    function loadHistory() {
      try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
      } catch {
        return [];
      }
    }

    function saveOrderToHistory(order) {
      const list = loadHistory();
      list.unshift(order);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
      renderHistory(searchInput.value);
    }

    function deleteOrder(refId) {
      const list = loadHistory().filter((item) => item.refId !== refId);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
      renderHistory(searchInput.value);
      showToast(`تم حذف الطلب ${refId}`);
    }

    function printReceipt(refId) {
      const order = loadHistory().find((item) => item.refId === refId);
      if (!order) return;

      printArea.innerHTML = `
        <h2 style="text-align:center; color:#1d4ed8;">إيصال حجز موعد وتجديد مستند</h2>
        <hr />
        <p><strong>رقم الطلب:</strong> ${escapeHtml(order.refId)}</p>
        <p><strong>الاسم:</strong> ${escapeHtml(order.name)}</p>
        <p><strong>نوع الخدمة:</strong> ${escapeHtml(order.service)}</p>
        <p><strong>الموعد المحدد:</strong> ${escapeHtml(order.date)} - ${escapeHtml(order.time)}</p>
        <p><strong>الرسوم (دفع وهمي):</strong> ${order.fee} ج.م</p>
        <p><strong>الحالة:</strong> ${escapeHtml(order.status)}</p>
        <hr />
        <p style="font-size:0.85rem; color:#64748b;">هذا الإيصال صادر من نظام محاكاة تجريبي.</p>
      `;
      printArea.classList.remove('hidden');
      window.print();
      printArea.classList.add('hidden');
    }

    function renderHistory(filterText = '') {
      const query = filterText.trim().toLowerCase();
      const list = loadHistory().filter((item) => {
        if (!query) return true;
        return (
          item.refId.toLowerCase().includes(query) ||
          item.name.toLowerCase().includes(query) ||
          item.service.toLowerCase().includes(query)
        );
      });

      if (list.length === 0) {
        historyTbody.innerHTML = `<tr><td colspan="7" style="text-align:center; color:#64748b;">لا توجد طلبات مطابقة.</td></tr>`;
        return;
      }

      historyTbody.innerHTML = list
        .map(
          (item) => `
            <tr>
              <td><strong>${escapeHtml(item.refId)}</strong></td>
              <td>${escapeHtml(item.name)}</td>
              <td>${escapeHtml(item.service)}</td>
              <td>${escapeHtml(item.date)}<br><small>${escapeHtml(item.time)}</small></td>
              <td>${item.fee} ج.م</td>
              <td><span class="badge paid">${escapeHtml(item.status)}</span></td>
              <td>
                <div class="actions-row">
                  <button type="button" class="btn-sm btn-secondary" data-print-id="${escapeHtml(item.refId)}">طباعة</button>
                  <button type="button" class="btn-sm btn-danger" data-delete-id="${escapeHtml(item.refId)}">حذف</button>
                </div>
              </td>
            </tr>
          `
        )
        .join('');
    }

    // ربط الحفظ تلقائياً عند اكتمال التقدم 100%
    const originalConfirmRenewal = confirmRenewal;
    confirmRenewal = function () {
      originalConfirmRenewal();
      setTimeout(() => {
        saveOrderToHistory({
          refId: state.refId,
          name: state.name,
          service: state.service,
          fee: state.fee,
          date: state.date,
          time: state.time,
          status: 'مكتمل'
        });
        showToast(`تم حفظ الطلب ${state.refId} في السجل`);
      }, 4700);
    };

    // البحث الفوري
    searchInput.addEventListener('input', (e) => renderHistory(e.target.value));

    // تفويض أحداث أزرار الجدول (طباعة / حذف)
    historyTbody.addEventListener('click', (e) => {
      const printBtn = e.target.closest('[data-print-id]');
      const deleteBtn = e.target.closest('[data-delete-id]');
      if (printBtn) printReceipt(printBtn.dataset.printId);
      if (deleteBtn) deleteOrder(deleteBtn.dataset.deleteId);
    });

    // مسح السجل بالكامل
    clearHistoryBtn.addEventListener('click', () => {
      localStorage.removeItem(STORAGE_KEY);
      renderHistory('');
      showToast('تم مسح سجل الطلبات');
    });

    // عرض السجل المحفوظ عند فتح الصفحة
    renderHistory();
    const STATUS_OPTIONS = ['قيد المراجعة', 'جاهز للاستلام', 'مكتمل'];
    const exportCsvBtn = document.getElementById('export-csv-btn');

    function updateStats(list) {
      const totalFees = list.reduce((sum, item) => sum + Number(item.fee || 0), 0);
      const readyCount = list.filter((item) => item.status === 'جاهز للاستلام' || item.status === 'مكتمل').length;

      const elCount = document.getElementById('stat-count');
      const elFees = document.getElementById('stat-fees');
      const elReady = document.getElementById('stat-ready');
      if (elCount) elCount.textContent = list.length;
      if (elFees) elFees.textContent = `${totalFees} ج.م`;
      if (elReady) elReady.textContent = readyCount;
    }

    function updateOrderStatus(refId, newStatus) {
      const list = loadHistory().map((item) =>
        item.refId === refId ? { ...item, status: newStatus } : item
      );
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
      renderHistory(searchInput.value);
      showToast(`تم تحديث حالة ${refId} إلى: ${newStatus}`);
    }

    // تحديث عرض الجدول ليشمل تغيير الحالة + الإحصائيات
    const baseRenderHistory = renderHistory;
    renderHistory = function (filterText = '') {
      const all = loadHistory();
      updateStats(all);

      const query = filterText.trim().toLowerCase();
      const list = all.filter((item) => {
        if (!query) return true;
        return (
          item.refId.toLowerCase().includes(query) ||
          item.name.toLowerCase().includes(query) ||
          item.service.toLowerCase().includes(query)
        );
      });

      if (list.length === 0) {
        historyTbody.innerHTML = `<tr><td colspan="7" style="text-align:center; color:#64748b;">لا توجد طلبات مطابقة.</td></tr>`;
        return;
      }

      historyTbody.innerHTML = list
        .map((item) => {
          const optionsHtml = STATUS_OPTIONS.map(
            (st) => `<option value="${st}" ${item.status === st ? 'selected' : ''}>${st}</option>`
          ).join('');

          return `
            <tr>
              <td><strong>${escapeHtml(item.refId)}</strong></td>
              <td>${escapeHtml(item.name)}</td>
              <td>${escapeHtml(item.service)}</td>
              <td>${escapeHtml(item.date)}<br><small>${escapeHtml(item.time)}</small></td>
              <td>${item.fee} ج.م</td>
              <td>
                <select class="status-select" data-status-id="${escapeHtml(item.refId)}">
                  ${optionsHtml}
                </select>
              </td>
              <td>
                <div class="actions-row">
                  <button type="button" class="btn-sm btn-secondary" data-print-id="${escapeHtml(item.refId)}">طباعة</button>
                  <button type="button" class="btn-sm btn-danger" data-delete-id="${escapeHtml(item.refId)}">حذف</button>
                </div>
              </td>
            </tr>
          `;
        })
        .join('');
    };

    historyTbody.addEventListener('change', (e) => {
      const select = e.target.closest('[data-status-id]');
      if (!select) return;
      updateOrderStatus(select.dataset.statusId, select.value);
    });

    // تأكيد قبل الحذف الفردي أو مسح السجل
    historyTbody.addEventListener('click', (e) => {
      const delBtn = e.target.closest('[data-delete-id]');
      if (delBtn && !confirm(`تأكيد حذف الطلب ${delBtn.dataset.deleteId}؟`)) {
        e.stopImmediatePropagation();
      }
    }, true);

    clearHistoryBtn.addEventListener('click', (e) => {
      if (!confirm('هل أنت متأكد من مسح سجل الطلبات بالكامل؟')) {
        e.stopImmediatePropagation();
      }
    }, true);

    // تصدير السجل كملف CSV متوافق مع العربية في Excel
    exportCsvBtn?.addEventListener('click', () => {
      const list = loadHistory();
      if (!list.length) return showToast('لا توجد بيانات للتصدير');

      const headers = ['رقم الطلب', 'الاسم', 'الخدمة', 'التاريخ', 'الوقت', 'الرسوم', 'الحالة'];
      const rows = list.map((o) => [o.refId, o.name, o.service, o.date, o.time, o.fee, o.status]);
      const csv = '\uFEFF' + [headers, ...rows]
        .map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','))
        .join('\n');

      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'appointments-history.csv';
      a.click();
      URL.revokeObjectURL(url);
      showToast('تم تصدير ملف CSV');
    });

    renderHistory(searchInput.value);
