/* ========================================
   HomeStock - Application Logic
   ======================================== */

// ==========================================
// Data Store
// ==========================================
const Store = {
    ITEMS_KEY: 'homestock_items',
    CATEGORIES_KEY: 'homestock_categories',
    THEME_KEY: 'homestock_theme',

    defaultCategories: [
        { id: 'cat_1', name: 'ของใช้ห้องน้ำ', icon: '🧴', createdAt: Date.now() },
        { id: 'cat_2', name: 'ของใช้ห้องครัว', icon: '🍽️', createdAt: Date.now() },
        { id: 'cat_3', name: 'อาหารและเครื่องดื่ม', icon: '🥫', createdAt: Date.now() },
        { id: 'cat_4', name: 'ทำความสะอาด', icon: '🧹', createdAt: Date.now() },
        { id: 'cat_5', name: 'ยาและสุขภาพ', icon: '💊', createdAt: Date.now() },
        { id: 'cat_6', name: 'เครื่องเขียน', icon: '📦', createdAt: Date.now() },
    ],

    getItems() {
        const data = localStorage.getItem(this.ITEMS_KEY);
        return data ? JSON.parse(data) : [];
    },

    saveItems(items) {
        localStorage.setItem(this.ITEMS_KEY, JSON.stringify(items));
    },

    getCategories() {
        const data = localStorage.getItem(this.CATEGORIES_KEY);
        if (!data) {
            this.saveCategories(this.defaultCategories);
            return this.defaultCategories;
        }
        return JSON.parse(data);
    },

    saveCategories(categories) {
        localStorage.setItem(this.CATEGORIES_KEY, JSON.stringify(categories));
    },

    getTheme() {
        return localStorage.getItem(this.THEME_KEY) || 'light';
    },

    setTheme(theme) {
        localStorage.setItem(this.THEME_KEY, theme);
    }
};

// ==========================================
// Utility Functions
// ==========================================
function generateId() {
    return 'id_' + Date.now().toString(36) + '_' + Math.random().toString(36).substr(2, 9);
}

function formatDate(dateStr) {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    return date.toLocaleDateString('th-TH', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

function getDaysUntilExpiry(dateStr) {
    if (!dateStr) return Infinity;
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const expiry = new Date(dateStr);
    expiry.setHours(0, 0, 0, 0);
    const diffTime = expiry - now;
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

function getItemStatus(item) {
    const daysLeft = getDaysUntilExpiry(item.expiryDate);
    if (daysLeft < 0) return 'expired';
    if (daysLeft <= 7) return 'expiring';
    if (item.quantity <= 2) return 'low';
    return 'normal';
}

function getStatusLabel(status) {
    const labels = {
        normal: 'ปกติ',
        expiring: 'ใกล้หมดอายุ',
        expired: 'หมดอายุแล้ว',
        low: 'สต็อกน้อย'
    };
    return labels[status] || status;
}

// Color palette for charts
const CHART_COLORS = [
    '#6366f1', '#8b5cf6', '#ec4899', '#f59e0b',
    '#10b981', '#3b82f6', '#14b8a6', '#ef4444',
    '#f97316', '#a855f7'
];

// ==========================================
// Toast Notification
// ==========================================
function showToast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;

    const icons = {
        success: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
        error: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>',
        warning: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>'
    };

    toast.innerHTML = `
        <span class="toast-icon">${icons[type]}</span>
        <span>${message}</span>
    `;

    container.appendChild(toast);

    setTimeout(() => {
        toast.classList.add('toast-exit');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// ==========================================
// Theme Management
// ==========================================
function initTheme() {
    const theme = Store.getTheme();
    document.documentElement.setAttribute('data-theme', theme);
}

function toggleTheme() {
    const current = Store.getTheme();
    const next = current === 'light' ? 'dark' : 'light';
    Store.setTheme(next);
    document.documentElement.setAttribute('data-theme', next);
}

// ==========================================
// Navigation
// ==========================================
function initNavigation() {
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const page = item.dataset.page;
            navigateTo(page);
        });
    });
}

function navigateTo(page) {
    // Update nav
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    document.querySelector(`[data-page="${page}"]`).classList.add('active');

    // Update pages
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById(`page-${page}`).classList.add('active');

    // Close mobile sidebar
    closeMobileSidebar();
}

// ==========================================
// Mobile Sidebar
// ==========================================
function initMobileSidebar() {
    const toggle = document.getElementById('menuToggle');
    const overlay = document.getElementById('sidebarOverlay');

    toggle.addEventListener('click', () => {
        document.getElementById('sidebar').classList.toggle('open');
        overlay.classList.toggle('active');
    });

    overlay.addEventListener('click', closeMobileSidebar);
}

function closeMobileSidebar() {
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('sidebarOverlay').classList.remove('active');
}

// ==========================================
// Dashboard
// ==========================================
function updateDashboard() {
    const items = Store.getItems();
    const categories = Store.getCategories();

    // Stats
    const totalCount = items.length;
    const expiringSoon = items.filter(i => {
        const days = getDaysUntilExpiry(i.expiryDate);
        return days >= 0 && days <= 7;
    }).length;
    const expired = items.filter(i => getDaysUntilExpiry(i.expiryDate) < 0).length;
    const lowStock = items.filter(i => i.quantity <= 2 && getDaysUntilExpiry(i.expiryDate) >= 0).length;

    animateCounter('totalItems', totalCount);
    animateCounter('expiringSoonItems', expiringSoon);
    animateCounter('expiredItems', expired);
    animateCounter('lowStockItems', lowStock);

    // Category Chart
    renderCategoryChart(items, categories);

    // Expiry Chart
    renderExpiryChart(items);

    // Expiring Soon List
    renderExpiringList(items);

    // Recent Items List
    renderRecentList(items);
}

function animateCounter(elementId, target) {
    const el = document.getElementById(elementId);
    const current = parseInt(el.textContent) || 0;
    if (current === target) return;

    const duration = 500;
    const startTime = performance.now();

    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(current + (target - current) * eased);
        if (progress < 1) requestAnimationFrame(update);
    }

    requestAnimationFrame(update);
}

function renderCategoryChart(items, categories) {
    const container = document.getElementById('categoryChart');

    if (items.length === 0) {
        container.innerHTML = '<div class="empty-chart-msg">ยังไม่มีข้อมูล</div>';
        return;
    }

    // Count items per category
    const counts = {};
    items.forEach(item => {
        counts[item.categoryId] = (counts[item.categoryId] || 0) + 1;
    });

    const sorted = Object.entries(counts)
        .map(([catId, count]) => {
            const cat = categories.find(c => c.id === catId);
            return { name: cat ? `${cat.icon} ${cat.name}` : 'ไม่ระบุ', count };
        })
        .sort((a, b) => b.count - a.count)
        .slice(0, 6);

    const maxCount = Math.max(...sorted.map(s => s.count));

    container.innerHTML = sorted.map((item, i) => `
        <div class="chart-bar-item">
            <span class="chart-bar-label" title="${item.name}">${item.name}</span>
            <div class="chart-bar-track">
                <div class="chart-bar-fill" style="width: ${(item.count / maxCount) * 100}%; background: ${CHART_COLORS[i % CHART_COLORS.length]};">
                    ${item.count}
                </div>
            </div>
        </div>
    `).join('');
}

function renderExpiryChart(items) {
    const container = document.getElementById('expiryChart');

    if (items.length === 0) {
        container.innerHTML = '<div class="empty-chart-msg">ยังไม่มีข้อมูล</div>';
        return;
    }

    let normal = 0, expiring = 0, expired = 0, noExpiry = 0;

    items.forEach(item => {
        if (!item.expiryDate) {
            noExpiry++;
        } else {
            const days = getDaysUntilExpiry(item.expiryDate);
            if (days < 0) expired++;
            else if (days <= 7) expiring++;
            else normal++;
        }
    });

    const total = items.length;
    const segments = [
        { label: 'ปกติ', count: normal, color: '#10b981' },
        { label: 'ใกล้หมดอายุ', count: expiring, color: '#f59e0b' },
        { label: 'หมดอายุแล้ว', count: expired, color: '#ef4444' },
        { label: 'ไม่มีวันหมดอายุ', count: noExpiry, color: '#94a3b8' },
    ].filter(s => s.count > 0);

    // Create SVG donut
    const radius = 60;
    const circumference = 2 * Math.PI * radius;
    let offset = 0;

    const paths = segments.map(seg => {
        const pct = seg.count / total;
        const dashLength = pct * circumference;
        const dashOffset = -offset;
        offset += dashLength;
        return `<circle cx="75" cy="75" r="${radius}" fill="none" stroke="${seg.color}" stroke-width="18" stroke-dasharray="${dashLength} ${circumference - dashLength}" stroke-dashoffset="${dashOffset}" />`;
    }).join('');

    const legend = segments.map(seg => `
        <div class="legend-item">
            <span class="legend-dot" style="background: ${seg.color}"></span>
            <span>${seg.label}</span>
            <span class="legend-count">${seg.count}</span>
        </div>
    `).join('');

    container.innerHTML = `
        <div class="donut-container">
            <svg width="150" height="150" viewBox="0 0 150 150">
                ${paths}
            </svg>
            <div class="donut-center">
                <div class="donut-center-value">${total}</div>
                <div class="donut-center-label">รายการ</div>
            </div>
        </div>
        <div class="donut-legend">
            ${legend}
        </div>
    `;
}

function renderExpiringList(items) {
    const container = document.getElementById('expiringList');
    const categories = Store.getCategories();

    const expiring = items
        .filter(i => {
            const days = getDaysUntilExpiry(i.expiryDate);
            return days >= -30 && days <= 14;
        })
        .sort((a, b) => getDaysUntilExpiry(a.expiryDate) - getDaysUntilExpiry(b.expiryDate))
        .slice(0, 8);

    if (expiring.length === 0) {
        container.innerHTML = '<div class="empty-state-small">ไม่มีสินค้าใกล้หมดอายุ 🎉</div>';
        return;
    }

    container.innerHTML = expiring.map(item => {
        const days = getDaysUntilExpiry(item.expiryDate);
        const cat = categories.find(c => c.id === item.categoryId);
        let badgeClass, badgeText;

        if (days < 0) {
            badgeClass = 'badge-expired';
            badgeText = `หมดอายุ ${Math.abs(days)} วัน`;
        } else if (days === 0) {
            badgeClass = 'badge-expired';
            badgeText = 'หมดอายุวันนี้!';
        } else {
            badgeClass = 'badge-expiring';
            badgeText = `อีก ${days} วัน`;
        }

        return `
            <div class="list-item">
                <div class="list-item-info">
                    <span class="list-item-name">${cat ? cat.icon : '📦'} ${item.name}</span>
                    <span class="list-item-meta">คงเหลือ ${item.quantity} ${item.unit || 'ชิ้น'}</span>
                </div>
                <span class="list-item-badge ${badgeClass}">${badgeText}</span>
            </div>
        `;
    }).join('');
}

function renderRecentList(items) {
    const container = document.getElementById('recentList');
    const categories = Store.getCategories();

    const recent = [...items]
        .sort((a, b) => b.createdAt - a.createdAt)
        .slice(0, 8);

    if (recent.length === 0) {
        container.innerHTML = '<div class="empty-state-small">ยังไม่มีสินค้า</div>';
        return;
    }

    container.innerHTML = recent.map(item => {
        const cat = categories.find(c => c.id === item.categoryId);
        const timeAgo = getTimeAgo(item.createdAt);

        return `
            <div class="list-item">
                <div class="list-item-info">
                    <span class="list-item-name">${cat ? cat.icon : '📦'} ${item.name}</span>
                    <span class="list-item-meta">${item.quantity} ${item.unit || 'ชิ้น'} • ${cat ? cat.name : '-'}</span>
                </div>
                <span class="list-item-badge badge-normal">${timeAgo}</span>
            </div>
        `;
    }).join('');
}

function getTimeAgo(timestamp) {
    const now = Date.now();
    const diff = now - timestamp;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'เมื่อกี้';
    if (minutes < 60) return `${minutes} นาทีที่แล้ว`;
    if (hours < 24) return `${hours} ชม.ที่แล้ว`;
    if (days < 7) return `${days} วันที่แล้ว`;
    return formatDate(new Date(timestamp).toISOString().split('T')[0]);
}

// ==========================================
// Inventory Table
// ==========================================
function renderInventory() {
    const items = Store.getItems();
    const categories = Store.getCategories();
    const tbody = document.getElementById('itemsTableBody');
    const emptyState = document.getElementById('emptyInventory');
    const table = document.getElementById('itemsTable');

    // Apply filters
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const filterCat = document.getElementById('filterCategory').value;
    const filterStatus = document.getElementById('filterStatus').value;

    let filtered = items.filter(item => {
        // Search
        if (searchTerm && !item.name.toLowerCase().includes(searchTerm) &&
            !(item.description || '').toLowerCase().includes(searchTerm)) {
            return false;
        }
        // Category
        if (filterCat && item.categoryId !== filterCat) return false;
        // Status
        if (filterStatus) {
            const status = getItemStatus(item);
            if (filterStatus !== status) return false;
        }
        return true;
    });

    // Sort by expiry date (soonest first), then name
    filtered.sort((a, b) => {
        const daysA = getDaysUntilExpiry(a.expiryDate);
        const daysB = getDaysUntilExpiry(b.expiryDate);
        if (daysA !== daysB) return daysA - daysB;
        return a.name.localeCompare(b.name, 'th');
    });

    if (items.length === 0) {
        table.style.display = 'none';
        emptyState.style.display = 'block';
        return;
    }

    table.style.display = 'table';
    emptyState.style.display = filtered.length === 0 ? 'block' : 'none';

    if (filtered.length === 0 && items.length > 0) {
        emptyState.querySelector('h3').textContent = 'ไม่พบสินค้า';
        emptyState.querySelector('p').textContent = 'ลองเปลี่ยนตัวกรองหรือคำค้นหา';
        emptyState.querySelector('button').style.display = 'none';
    }

    tbody.innerHTML = filtered.map(item => {
        const cat = categories.find(c => c.id === item.categoryId);
        const status = getItemStatus(item);
        const daysLeft = getDaysUntilExpiry(item.expiryDate);

        let expiryDisplay = '-';
        if (item.expiryDate) {
            if (daysLeft < 0) {
                expiryDisplay = `${formatDate(item.expiryDate)} <span style="color: var(--color-red); font-size: 12px;">(หมดอายุ ${Math.abs(daysLeft)} วัน)</span>`;
            } else if (daysLeft === 0) {
                expiryDisplay = `${formatDate(item.expiryDate)} <span style="color: var(--color-red); font-size: 12px;">(วันนี้!)</span>`;
            } else if (daysLeft <= 7) {
                expiryDisplay = `${formatDate(item.expiryDate)} <span style="color: var(--color-orange); font-size: 12px;">(อีก ${daysLeft} วัน)</span>`;
            } else {
                expiryDisplay = formatDate(item.expiryDate);
            }
        }

        return `
            <tr>
                <td>
                    <div class="item-name-cell">
                        <span class="name">${item.name}</span>
                        ${item.description ? `<span class="description" title="${item.description}">${item.description}</span>` : ''}
                    </div>
                </td>
                <td>
                    <span class="item-category-badge">
                        ${cat ? `${cat.icon} ${cat.name}` : '-'}
                    </span>
                </td>
                <td>
                    <span class="item-quantity ${item.quantity <= 2 ? 'pulse' : ''}" style="${item.quantity <= 2 ? 'color: var(--color-red)' : ''}">
                        ${item.quantity}<span class="unit">${item.unit || ''}</span>
                    </span>
                </td>
                <td>${expiryDisplay}</td>
                <td>
                    <span class="status-badge status-${status}">${getStatusLabel(status)}</span>
                </td>
                <td>
                    <div class="action-buttons">
                        <button class="btn-icon" onclick="editItem('${item.id}')" title="แก้ไข" aria-label="Edit item">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                            </svg>
                        </button>
                        <button class="btn-icon danger" onclick="deleteItem('${item.id}')" title="ลบ" aria-label="Delete item">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                <polyline points="3 6 5 6 21 6"/>
                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                            </svg>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

// ==========================================
// Category Filter Dropdown
// ==========================================
function populateCategoryFilters() {
    const categories = Store.getCategories();
    const filterSelect = document.getElementById('filterCategory');
    const itemCategorySelect = document.getElementById('itemCategory');

    // Filter dropdown
    const currentFilter = filterSelect.value;
    filterSelect.innerHTML = '<option value="">ทุกหมวดหมู่</option>';
    categories.forEach(cat => {
        filterSelect.innerHTML += `<option value="${cat.id}">${cat.icon} ${cat.name}</option>`;
    });
    filterSelect.value = currentFilter;

    // Item form dropdown
    const currentCat = itemCategorySelect.value;
    itemCategorySelect.innerHTML = '<option value="">เลือกหมวดหมู่</option>';
    categories.forEach(cat => {
        itemCategorySelect.innerHTML += `<option value="${cat.id}">${cat.icon} ${cat.name}</option>`;
    });
    itemCategorySelect.value = currentCat;
}

// ==========================================
// Categories Page
// ==========================================
function renderCategories() {
    const categories = Store.getCategories();
    const items = Store.getItems();
    const grid = document.getElementById('categoriesGrid');

    grid.innerHTML = categories.map(cat => {
        const count = items.filter(i => i.categoryId === cat.id).length;
        return `
            <div class="category-card">
                <div class="category-card-icon">${cat.icon}</div>
                <div class="category-card-name">${cat.name}</div>
                <div class="category-card-count">${count} รายการ</div>
                <div class="category-card-actions">
                    <button class="btn-icon" onclick="editCategory('${cat.id}')" title="แก้ไข" aria-label="Edit category">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                        </svg>
                    </button>
                    <button class="btn-icon danger" onclick="deleteCategory('${cat.id}')" title="ลบ" aria-label="Delete category">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <polyline points="3 6 5 6 21 6"/>
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                        </svg>
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

// ==========================================
// Item CRUD
// ==========================================
function openItemModal(item = null) {
    const modal = document.getElementById('itemModal');
    const title = document.getElementById('modalTitle');
    const form = document.getElementById('itemForm');

    form.reset();
    document.getElementById('itemId').value = '';

    if (item) {
        title.textContent = 'แก้ไขสินค้า';
        document.getElementById('itemId').value = item.id;
        document.getElementById('itemName').value = item.name;
        document.getElementById('itemCategory').value = item.categoryId;
        document.getElementById('itemQuantity').value = item.quantity;
        document.getElementById('itemUnit').value = item.unit || '';
        document.getElementById('itemExpiry').value = item.expiryDate || '';
        document.getElementById('itemDescription').value = item.description || '';
    } else {
        title.textContent = 'เพิ่มสินค้าใหม่';
    }

    modal.classList.add('active');
    setTimeout(() => document.getElementById('itemName').focus(), 100);
}

function closeItemModal() {
    document.getElementById('itemModal').classList.remove('active');
}

function saveItem(e) {
    e.preventDefault();

    const id = document.getElementById('itemId').value;
    const name = document.getElementById('itemName').value.trim();
    const categoryId = document.getElementById('itemCategory').value;
    const quantity = parseInt(document.getElementById('itemQuantity').value) || 0;
    const unit = document.getElementById('itemUnit').value.trim();
    const expiryDate = document.getElementById('itemExpiry').value;
    const description = document.getElementById('itemDescription').value.trim();

    if (!name) {
        showToast('กรุณาระบุชื่อสินค้า', 'error');
        return;
    }
    if (!categoryId) {
        showToast('กรุณาเลือกหมวดหมู่', 'error');
        return;
    }

    const items = Store.getItems();

    if (id) {
        // Edit
        const index = items.findIndex(i => i.id === id);
        if (index !== -1) {
            items[index] = { ...items[index], name, categoryId, quantity, unit, expiryDate, description, updatedAt: Date.now() };
        }
        showToast('แก้ไขสินค้าสำเร็จ');
    } else {
        // Add
        items.push({
            id: generateId(),
            name,
            categoryId,
            quantity,
            unit,
            expiryDate,
            description,
            createdAt: Date.now(),
            updatedAt: Date.now()
        });
        showToast('เพิ่มสินค้าสำเร็จ');
    }

    Store.saveItems(items);
    closeItemModal();
    refreshAll();
}

function editItem(id) {
    const items = Store.getItems();
    const item = items.find(i => i.id === id);
    if (item) openItemModal(item);
}

let pendingDeleteId = null;
let pendingDeleteType = null;

function deleteItem(id) {
    const items = Store.getItems();
    const item = items.find(i => i.id === id);
    if (!item) return;

    pendingDeleteId = id;
    pendingDeleteType = 'item';
    document.getElementById('deleteMessage').textContent = `คุณต้องการลบ "${item.name}" หรือไม่? การดำเนินการนี้ไม่สามารถย้อนกลับได้`;
    document.getElementById('deleteModal').classList.add('active');
}

function confirmDelete() {
    if (pendingDeleteType === 'item') {
        let items = Store.getItems();
        items = items.filter(i => i.id !== pendingDeleteId);
        Store.saveItems(items);
        showToast('ลบสินค้าสำเร็จ');
    } else if (pendingDeleteType === 'category') {
        let categories = Store.getCategories();
        const items = Store.getItems();
        const hasItems = items.some(i => i.categoryId === pendingDeleteId);

        if (hasItems) {
            showToast('ไม่สามารถลบหมวดหมู่ที่มีสินค้าอยู่ได้', 'error');
            closeDeleteModal();
            return;
        }

        categories = categories.filter(c => c.id !== pendingDeleteId);
        Store.saveCategories(categories);
        showToast('ลบหมวดหมู่สำเร็จ');
    }

    closeDeleteModal();
    refreshAll();
}

function closeDeleteModal() {
    document.getElementById('deleteModal').classList.remove('active');
    pendingDeleteId = null;
    pendingDeleteType = null;
}

// ==========================================
// Category CRUD
// ==========================================
function openCategoryModal(category = null) {
    const modal = document.getElementById('categoryModal');
    const title = document.getElementById('categoryModalTitle');
    const form = document.getElementById('categoryForm');

    form.reset();
    document.getElementById('categoryId').value = '';
    document.getElementById('categoryIconValue').value = '🧹';

    // Reset icon selection
    document.querySelectorAll('.icon-option').forEach(btn => btn.classList.remove('selected'));
    document.querySelector('.icon-option[data-icon="🧹"]').classList.add('selected');

    if (category) {
        title.textContent = 'แก้ไขหมวดหมู่';
        document.getElementById('categoryId').value = category.id;
        document.getElementById('categoryName').value = category.name;
        document.getElementById('categoryIconValue').value = category.icon;

        document.querySelectorAll('.icon-option').forEach(btn => {
            btn.classList.toggle('selected', btn.dataset.icon === category.icon);
        });
    } else {
        title.textContent = 'เพิ่มหมวดหมู่ใหม่';
    }

    modal.classList.add('active');
    setTimeout(() => document.getElementById('categoryName').focus(), 100);
}

function closeCategoryModal() {
    document.getElementById('categoryModal').classList.remove('active');
}

function saveCategory(e) {
    e.preventDefault();

    const id = document.getElementById('categoryId').value;
    const name = document.getElementById('categoryName').value.trim();
    const icon = document.getElementById('categoryIconValue').value;

    if (!name) {
        showToast('กรุณาระบุชื่อหมวดหมู่', 'error');
        return;
    }

    const categories = Store.getCategories();

    if (id) {
        const index = categories.findIndex(c => c.id === id);
        if (index !== -1) {
            categories[index] = { ...categories[index], name, icon };
        }
        showToast('แก้ไขหมวดหมู่สำเร็จ');
    } else {
        categories.push({
            id: generateId(),
            name,
            icon,
            createdAt: Date.now()
        });
        showToast('เพิ่มหมวดหมู่สำเร็จ');
    }

    Store.saveCategories(categories);
    closeCategoryModal();
    refreshAll();
}

function editCategory(id) {
    const categories = Store.getCategories();
    const cat = categories.find(c => c.id === id);
    if (cat) openCategoryModal(cat);
}

function deleteCategory(id) {
    const categories = Store.getCategories();
    const cat = categories.find(c => c.id === id);
    if (!cat) return;

    const items = Store.getItems();
    const count = items.filter(i => i.categoryId === id).length;

    pendingDeleteId = id;
    pendingDeleteType = 'category';

    if (count > 0) {
        document.getElementById('deleteMessage').textContent = `หมวดหมู่ "${cat.name}" มี ${count} สินค้า ไม่สามารถลบได้ กรุณาย้ายสินค้าออกก่อน`;
    } else {
        document.getElementById('deleteMessage').textContent = `คุณต้องการลบหมวดหมู่ "${cat.name}" หรือไม่?`;
    }

    document.getElementById('deleteModal').classList.add('active');
}

// ==========================================
// Refresh All
// ==========================================
function refreshAll() {
    populateCategoryFilters();
    updateDashboard();
    renderInventory();
    renderCategories();
}

// ==========================================
// Event Listeners
// ==========================================
function initEventListeners() {
    // Theme toggle
    document.getElementById('themeToggle').addEventListener('click', toggleTheme);

    // Add item buttons
    document.getElementById('btnAddFromDashboard').addEventListener('click', () => {
        populateCategoryFilters();
        openItemModal();
    });
    document.getElementById('btnAddFromInventory').addEventListener('click', () => openItemModal());
    document.getElementById('btnAddFromEmpty').addEventListener('click', () => openItemModal());

    // Item modal
    document.getElementById('modalClose').addEventListener('click', closeItemModal);
    document.getElementById('btnCancelItem').addEventListener('click', closeItemModal);
    document.getElementById('itemForm').addEventListener('submit', saveItem);

    // Category modal
    document.getElementById('btnAddCategory').addEventListener('click', () => openCategoryModal());
    document.getElementById('categoryModalClose').addEventListener('click', closeCategoryModal);
    document.getElementById('btnCancelCategory').addEventListener('click', closeCategoryModal);
    document.getElementById('categoryForm').addEventListener('submit', saveCategory);

    // Icon picker
    document.querySelectorAll('.icon-option').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.icon-option').forEach(b => b.classList.remove('selected'));
            btn.classList.add('selected');
            document.getElementById('categoryIconValue').value = btn.dataset.icon;
        });
    });

    // Delete modal
    document.getElementById('deleteModalClose').addEventListener('click', closeDeleteModal);
    document.getElementById('btnCancelDelete').addEventListener('click', closeDeleteModal);
    document.getElementById('btnConfirmDelete').addEventListener('click', confirmDelete);

    // Close modals on overlay click
    ['itemModal', 'categoryModal', 'deleteModal'].forEach(id => {
        document.getElementById(id).addEventListener('click', (e) => {
            if (e.target === e.currentTarget) {
                document.getElementById(id).classList.remove('active');
            }
        });
    });

    // Filters
    document.getElementById('searchInput').addEventListener('input', renderInventory);
    document.getElementById('filterCategory').addEventListener('change', renderInventory);
    document.getElementById('filterStatus').addEventListener('change', renderInventory);

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeItemModal();
            closeCategoryModal();
            closeDeleteModal();
        }
    });
}

// ==========================================
// Initialize
// ==========================================
function init() {
    initTheme();
    initNavigation();
    initMobileSidebar();
    initEventListeners();
    refreshAll();

    // Add sample data if empty (first-time experience)
    const items = Store.getItems();
    if (items.length === 0) {
        addSampleData();
        refreshAll();
    }
}

function addSampleData() {
    const now = Date.now();
    const day = 86400000;

    const sampleItems = [
        { id: generateId(), name: 'น้ำยาล้างจาน', categoryId: 'cat_2', quantity: 3, unit: 'ขวด', expiryDate: getDateString(180), description: 'ยี่ห้อ Sunlight ขนาด 500ml', createdAt: now - day * 2, updatedAt: now - day * 2 },
        { id: generateId(), name: 'ผงซักฟอก', categoryId: 'cat_4', quantity: 1, unit: 'ถุง', expiryDate: getDateString(365), description: 'ยี่ห้อ Attack ขนาด 2.4 กก.', createdAt: now - day * 5, updatedAt: now - day * 5 },
        { id: generateId(), name: 'ยาสีฟัน', categoryId: 'cat_1', quantity: 2, unit: 'หลอด', expiryDate: getDateString(5), description: 'ยี่ห้อ Colgate Total', createdAt: now - day * 10, updatedAt: now - day * 10 },
        { id: generateId(), name: 'แชมพู', categoryId: 'cat_1', quantity: 1, unit: 'ขวด', expiryDate: getDateString(90), description: 'ยี่ห้อ Pantene Pro-V 480ml', createdAt: now - day * 3, updatedAt: now - day * 3 },
        { id: generateId(), name: 'กระดาษทิชชู่', categoryId: 'cat_1', quantity: 6, unit: 'ม้วน', expiryDate: '', description: 'แพ็ค 6 ม้วน', createdAt: now - day, updatedAt: now - day },
        { id: generateId(), name: 'น้ำยาถูพื้น', categoryId: 'cat_4', quantity: 2, unit: 'ขวด', expiryDate: getDateString(240), description: 'ยี่ห้อ มาจิคลีน ขนาด 900ml', createdAt: now - day * 7, updatedAt: now - day * 7 },
        { id: generateId(), name: 'พาราเซตามอล', categoryId: 'cat_5', quantity: 1, unit: 'กล่อง', expiryDate: getDateString(-3), description: 'ขนาด 500mg 10 เม็ด', createdAt: now - day * 30, updatedAt: now - day * 30 },
        { id: generateId(), name: 'บะหมี่กึ่งสำเร็จรูป', categoryId: 'cat_3', quantity: 12, unit: 'ซอง', expiryDate: getDateString(120), description: 'มาม่าต้มยำกุ้ง', createdAt: now - day * 4, updatedAt: now - day * 4 },
        { id: generateId(), name: 'น้ำดื่ม', categoryId: 'cat_3', quantity: 2, unit: 'แพ็ค', expiryDate: getDateString(365), description: 'แพ็ค 12 ขวด ขนาด 600ml', createdAt: now - day * 1, updatedAt: now - day * 1 },
        { id: generateId(), name: 'สบู่ก้อน', categoryId: 'cat_1', quantity: 4, unit: 'ก้อน', expiryDate: getDateString(540), description: 'ยี่ห้อ Dove ผิวนุ่มชุ่มชื่น', createdAt: now - day * 14, updatedAt: now - day * 14 },
        { id: generateId(), name: 'ถุงขยะ', categoryId: 'cat_4', quantity: 2, unit: 'ม้วน', expiryDate: '', description: 'ขนาด 30x40 นิ้ว สีดำ', createdAt: now - day * 8, updatedAt: now - day * 8 },
        { id: generateId(), name: 'ยาแก้แพ้', categoryId: 'cat_5', quantity: 1, unit: 'แผง', expiryDate: getDateString(3), description: 'Cetirizine 10mg', createdAt: now - day * 20, updatedAt: now - day * 20 },
    ];

    Store.saveItems(sampleItems);
}

function getDateString(daysFromNow) {
    const date = new Date();
    date.setDate(date.getDate() + daysFromNow);
    return date.toISOString().split('T')[0];
}

// Start the app
document.addEventListener('DOMContentLoaded', init);
