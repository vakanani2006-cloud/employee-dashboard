// --- Mock Data ---
const performanceData = {
    monthly: [120, 150, 180, 220, 190, 250, 300, 280, 220, 260, 320, 310],
    weekly: [45, 62, 58, 70, 42, 38, 55],
    categories: [
        { label: 'Infrastructure', val: 45, color: '#4f46e5' },
        { label: 'Operations', val: 30, color: '#0ea5e9' },
        { label: 'Marketing', val: 15, color: '#10b981' },
        { label: 'Others', val: 10, color: '#f59e0a' }
    ],
    transactions: [
        { cat: 'SaaS Subscription', date: 'Oct 12, 2025', status: 'Paid', amount: -199.00, icon: '💻' },
        { cat: 'AWS Services', date: 'Oct 10, 2025', status: 'Pending', amount: -1450.23, icon: '🌥️' },
        { cat: 'Github Pro', date: 'Oct 05, 2025', status: 'Paid', amount: -12.00, icon: '🐙' },
        { cat: 'Coffee Meetup', date: 'Oct 04, 2025', status: 'Paid', amount: -25.50, icon: '☕' },
        { cat: 'Office Rent', date: 'Oct 01, 2025', status: 'Paid', amount: -3200.00, icon: '🏠' },
        { cat: 'Uber Business', date: 'Sep 28, 2025', status: 'Paid', amount: -45.50, icon: '🚗' },
        { cat: 'Travel Reimb.', date: 'Sep 26, 2025', status: 'Received', amount: 450.00, icon: '✈️' },
        { cat: 'Stripe Payout', date: 'Sep 25, 2025', status: 'Received', amount: 12400.00, icon: '💰' }
    ]
};

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    renderBarChart('monthly');
    renderPieChart();
    renderTransactions();
    renderBreakdown();
    initFilters();
    initExpenseAction();
});

// --- Navigation Logic ---
function initNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            navItems.forEach(i => i.classList.remove('active'));
            item.classList.add('active');

            const view = item.getAttribute('data-view');
            console.log(`Navigating to view: ${view}`);
            // In a real app, this would trigger a route change or section swap
        });
    });
}

// --- Chart Rendering ---
function renderBarChart(range) {
    const chartBox = document.getElementById('mainChart');
    if (!chartBox) return;

    chartBox.innerHTML = ''; // Reset
    const data = performanceData[range];
    const maxVal = Math.max(...data);
    const chartWidth = chartBox.offsetWidth;
    const chartHeight = 250;
    const barWidth = 36;
    const spacing = 20;

    const svg = createSVG(chartWidth, chartHeight);

    data.forEach((val, i) => {
        const h = (val / maxVal) * (chartHeight - 40);
        const x = i * (barWidth + spacing);
        const y = chartHeight - h - 20;

        const group = document.createElementNS("http://www.w3.org/2000/svg", "g");
        const rect = createRect(x, y, barWidth, h, 8);

        // Final bar highlighting
        rect.setAttribute("fill", i === data.length - 1 ? "#4f46e5" : "#e2e8f0");
        rect.classList.add("chart-bar");

        // Interactions
        rect.addEventListener('mouseenter', () => {
            rect.setAttribute("fill", "#6366f1");
            showTooltip(x + 290, y + 360, `$${val}k`);
        });
        rect.addEventListener('mouseleave', () => {
            rect.setAttribute("fill", i === data.length - 1 ? "#4f46e5" : "#e2e8f0");
            hideTooltip();
        });

        group.appendChild(rect);
        svg.appendChild(group);
    });

    chartBox.appendChild(svg);
}

function renderPieChart() {
    const pieBox = document.getElementById('pieChart');
    if (!pieBox) return;

    const size = 150;
    const center = size / 2;
    const radius = 60;
    const svg = createSVG(size, size);

    let total = performanceData.categories.reduce((acc, cat) => acc + cat.val, 0);
    let currentAngle = -90; // Start from top

    performanceData.categories.forEach(cat => {
        const sliceAngle = (cat.val / total) * 360;
        const slice = createSlice(center, center, radius, currentAngle, currentAngle + sliceAngle, cat.color);
        svg.appendChild(slice);
        currentAngle += sliceAngle;
    });

    pieBox.appendChild(svg);
}

// --- List Rendering ---
function renderTransactions() {
    const tbody = document.getElementById('transactionBody');
    if (!tbody) return;

    tbody.innerHTML = '';
    performanceData.transactions.forEach(tx => {
        const row = document.createElement('tr');
        const amountClass = tx.amount < 0 ? 'negative' : 'positive';
        const statusClass = tx.status.toLowerCase();

        row.innerHTML = `
            <td class="cat-cell">
                <span style="font-size: 20px; margin-right: 12px;">${tx.icon}</span>
                <span style="font-weight: 600;">${tx.cat}</span>
            </td>
            <td>${tx.date}</td>
            <td><span class="badge ${statusClass}">${tx.status}</span></td>
            <td class="num-cell" style="color: ${tx.amount < 0 ? '#ef4444' : '#10b981'};">
                ${tx.amount < 0 ? '-' : '+'}$${Math.abs(tx.amount).toLocaleString()}
            </td>
        `;
        tbody.appendChild(row);
    });
}

function renderBreakdown() {
    const container = document.getElementById('categoryBreakdown');
    if (!container) return;

    container.innerHTML = '';
    performanceData.categories.forEach(cat => {
        const item = document.createElement('div');
        item.classList.add('breakdown-item');
        item.innerHTML = `
            <div class="item-label">
                <span class="body-text" style="font-weight: 600; color: #1e293b;">${cat.label}</span>
                <span style="font-family: 'Work Sans'; font-weight: 700;">${cat.val}%</span>
            </div>
            <div class="progress-bar">
                <div class="progress" style="width: ${cat.val}%; background: ${cat.color};"></div>
            </div>
        `;
        container.appendChild(item);
    });
}

// --- Helpers & Utils ---
function initFilters() {
    const filterBtns = document.querySelectorAll('.chart-filter');
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => {
                b.classList.remove('btn-primary');
                b.classList.add('btn-secondary');
            });
            btn.classList.add('btn-primary');
            btn.classList.remove('btn-secondary');

            renderBarChart(btn.getAttribute('data-range'));
        });
    });
}

function createSVG(w, h) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("width", w);
    svg.setAttribute("height", h);
    svg.style.overflow = "visible";
    return svg;
}

function createRect(x, y, w, h, rx) {
    const rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    rect.setAttribute("x", x);
    rect.setAttribute("y", y);
    rect.setAttribute("width", w);
    rect.setAttribute("height", h);
    rect.setAttribute("rx", rx);
    return rect;
}

function createSlice(cx, cy, r, startAngle, endAngle, color) {
    const x1 = cx + r * Math.cos(Math.PI * startAngle / 180);
    const y1 = cy + r * Math.sin(Math.PI * startAngle / 180);
    const x2 = cx + r * Math.cos(Math.PI * endAngle / 180);
    const y2 = cy + r * Math.sin(Math.PI * endAngle / 180);
    const largeArc = endAngle - startAngle <= 180 ? 0 : 1;
    const d = `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`;

    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", d);
    path.setAttribute("fill", color);
    return path;
}

function showTooltip(x, y, text) {
    let tooltip = document.getElementById('chart-tooltip');
    if (!tooltip) {
        tooltip = document.createElement('div');
        tooltip.id = 'chart-tooltip';
        tooltip.style.position = 'absolute';
        tooltip.style.padding = '8px 12px';
        tooltip.style.background = '#0f172a';
        tooltip.style.color = 'white';
        tooltip.style.borderRadius = '8px';
        tooltip.style.fontSize = '12px';
        tooltip.style.fontWeight = '700';
        tooltip.style.fontFamily = 'Work Sans';
        tooltip.style.pointerEvents = 'none';
        tooltip.style.zIndex = '1000';
        tooltip.style.boxShadow = '0 10px 15px -3px rgba(0,0,0,0.1)';
        document.body.appendChild(tooltip);
    }
    tooltip.textContent = text;
    tooltip.style.display = 'block';
    tooltip.style.left = `${x}px`;
    tooltip.style.top = `${y}px`;
}

function hideTooltip() {
    const tooltip = document.getElementById('chart-tooltip');
    if (tooltip) tooltip.style.display = 'none';
}

function initExpenseAction() {
    const modal = document.getElementById('expenseModal');
    const openBtn = document.getElementById('addExpenseBtn');
    const closeBtn = document.getElementById('closeModal');
    const form = document.getElementById('expenseForm');

    if (!modal || !openBtn || !closeBtn || !form) return;

    openBtn.addEventListener('click', () => {
        modal.style.display = 'flex';
        setTimeout(() => modal.classList.add('active'), 10);
    });

    closeBtn.addEventListener('click', () => closeModalFunc());

    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModalFunc();
    });

    const closeModalFunc = () => {
        modal.classList.remove('active');
        setTimeout(() => modal.style.display = 'none', 300);
    };

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const cat = document.getElementById('expCat').value;
        const rawAmount = document.getElementById('expAmount').value;
        const amount = parseFloat(rawAmount);
        const icon = document.getElementById('expIcon').value || '💰';
        const status = document.getElementById('expStatus').value;
        const date = new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: '2025' });

        if (isNaN(amount)) return;

        // Received status is positive, others negative
        const finalAmount = status === 'Received' ? Math.abs(amount) : -Math.abs(amount);
        const newTx = { cat, amount: finalAmount, status, date, icon };

        // Add to front
        performanceData.transactions.unshift(newTx);
        renderTransactions();

        // Update UI counters
        updateCounters(finalAmount);

        // Feedback
        showToast(`Transaction "${cat}" saved!`, icon);
        closeModalFunc();
        form.reset();
    });
}

function updateCounters(amount) {
    // Update Monthly Spending (if negative)
    if (amount < 0) {
        const spendingEl = document.getElementById('spendingVal');
        if (spendingEl) {
            let current = parseFloat(spendingEl.textContent.replace(/[$,]/g, ''));
            spendingEl.textContent = `$${(current + Math.abs(amount)).toLocaleString(undefined, { minimumFractionDigits: 2 })}`;
        }
    }

    // Update Total Balance
    const balanceEl = document.getElementById('totalBalance');
    if (balanceEl) {
        let current = parseFloat(balanceEl.textContent.replace(/[$,]/g, ''));
        balanceEl.textContent = `$${(current + amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}`;
    }
}

function showToast(message, icon = '✅') {
    let toast = document.querySelector('.toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.className = 'toast';
        document.body.appendChild(toast);
    }

    toast.innerHTML = `<span class="toast-icon">${icon}</span> <span class="toast-msg">${message}</span>`;
    toast.classList.add('active');

    setTimeout(() => {
        toast.classList.remove('active');
    }, 3000);
}
