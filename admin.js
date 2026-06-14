// Gestion des tables pour l'admin
const TOTAL_TABLES = 10;

function getTables() {
    const stored = localStorage.getItem('elhyl_tables');
    if (!stored) {
        const tables = {};
        for (let i = 1; i <= TOTAL_TABLES; i++) {
            tables[i] = { available: true, occupied_until: null };
        }
        localStorage.setItem('elhyl_tables', JSON.stringify(tables));
        return tables;
    }
    return JSON.parse(stored);
}

function saveTables(tables) {
    localStorage.setItem('elhyl_tables', JSON.stringify(tables));
    updateStats();
    renderTables();
    // Notifier les autres pages
    window.dispatchEvent(new CustomEvent('tablesUpdated', { detail: tables }));
}

function toggleTable(tableNumber) {
    const tables = getTables();
    tables[tableNumber].available = !tables[tableNumber].available;
    saveTables(tables);
}

function updateStats() {
    const tables = getTables();
    let available = 0;
    let occupied = 0;

    for (let i = 1; i <= TOTAL_TABLES; i++) {
        if (tables[i].available) {
            available++;
        } else {
            occupied++;
        }
    }

    document.getElementById('availableCount').textContent = available;
    document.getElementById('occupiedCount').textContent = occupied;
}

function renderTables() {
    const tablesGrid = document.getElementById('tablesGrid');
    const tables = getTables();

    tablesGrid.innerHTML = '';

    for (let i = 1; i <= TOTAL_TABLES; i++) {
        const table = tables[i];
        const tableCard = document.createElement('div');
        tableCard.className = `table-card ${table.available ? 'available' : 'occupied'}`;

        const statusText = table.available ? 'Disponible' : 'Occupée';
        const toggleIcon = table.available ? '✓' : '✗';

        tableCard.innerHTML = `
            <div class="table-number">Table ${i}</div>
            <div class="table-status">${statusText}</div>
            <div class="table-chairs">4 places</div>
            <button class="toggle-btn" title="Changer le statut">${toggleIcon}</button>
        `;

        tableCard.addEventListener('click', () => {
            toggleTable(i);
        });

        tablesGrid.appendChild(tableCard);
    }
}

// Initialiser au chargement
document.addEventListener('DOMContentLoaded', () => {
    renderTables();
    updateStats();

    // Synchroniser avec les autres onglets/fenêtres
    window.addEventListener('storage', () => {
        renderTables();
        updateStats();
    });
});
