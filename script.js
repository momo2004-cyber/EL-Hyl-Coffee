// ---- Navbar scroll ----
const navbar = document.getElementById('navbar');
let lastScroll = 0;
window.addEventListener('scroll', () => {
    const current = window.scrollY;
    if (current > 60) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
    lastScroll = current;
});

// ---- Hamburger menu ----
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('navLinks');

hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navLinks.classList.toggle('open');
});

// Close menu on link click (mobile)
document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
        hamburger.classList.remove('active');
        navLinks.classList.remove('open');
    });
});

// ---- Intersection Observer pour animations fade-up ----
const fadeElements = document.querySelectorAll('.fade-up');

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
        }
    });
}, {
    threshold: 0.15,
    rootMargin: '0px 0px -40px 0px'
});

fadeElements.forEach(el => observer.observe(el));

// ---- Smooth scroll pour les ancres ----
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        const href = this.getAttribute('href');
        if (href === '#') return;
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
});

// ---- TABLES RESERVATION SYSTEM ----
const TOTAL_TABLES = 10;

// Initialiser les tables
function initializeTables() {
    const stored = localStorage.getItem('elhyl_tables');
    if (!stored) {
        const tables = {};
        for (let i = 1; i <= TOTAL_TABLES; i++) {
            tables[i] = { available: true, occupied_until: null, reservation: null };
        }
        localStorage.setItem('elhyl_tables', JSON.stringify(tables));
    }
}

// Obtenir le statut des tables
function getTables() {
    const stored = localStorage.getItem('elhyl_tables');
    return JSON.parse(stored || '{}');
}

// Obtenir les réservations
function getReservations() {
    const stored = localStorage.getItem('elhyl_reservations');
    return JSON.parse(stored || '[]');
}

// Sauvegarder les tables
function saveTables(tables) {
    localStorage.setItem('elhyl_tables', JSON.stringify(tables));
    // Émettre un événement personnalisé pour synchronisation
    window.dispatchEvent(new CustomEvent('tablesUpdated', { detail: tables }));
}

// Sauvegarder les réservations
function saveReservation(reservation) {
    const reservations = getReservations();
    reservations.push(reservation);
    localStorage.setItem('elhyl_reservations', JSON.stringify(reservations));
}

// Remplir le select des tables disponibles
function populateAvailableTables() {
    const tableSelect = document.getElementById('resTable');
    if (!tableSelect) return;

    const tables = getTables();
    tableSelect.innerHTML = '<option value="">Sélectionner une table...</option>';

    for (let i = 1; i <= TOTAL_TABLES; i++) {
        if (tables[i] && tables[i].available) {
            const option = document.createElement('option');
            option.value = i;
            option.textContent = `Table ${i} (4 places)`;
            tableSelect.appendChild(option);
        }
    }
}

// Afficher les tables sur la page de réservation
function displayTablesOnReservationPage() {
    const tablesDisplay = document.getElementById('tablesDisplay');
    if (!tablesDisplay) return;

    const tables = getTables();
    tablesDisplay.innerHTML = '';

    for (let i = 1; i <= TOTAL_TABLES; i++) {
        const table = tables[i];
        const tableItem = document.createElement('div');
        tableItem.className = `table-item ${table.available ? 'available' : 'occupied'}`;
        tableItem.textContent = `Table ${i}`;
        tableItem.title = table.available ? 'Disponible' : 'Occupée';
        tablesDisplay.appendChild(tableItem);
    }

    // Mettre à jour le select des tables
    populateAvailableTables();
}

// Créer une réservation
function createReservation(tableNumber, date, time, guests, name, phone, email) {
    const tables = getTables();
    
    // Marquer la table comme occupée
    tables[tableNumber].available = false;
    tables[tableNumber].reservation = {
        name: name,
        phone: phone,
        email: email,
        date: date,
        time: time,
        guests: guests,
        reserved_at: new Date().toISOString()
    };

    saveTables(tables);

    // Sauvegarder la réservation
    const reservation = {
        table: tableNumber,
        date: date,
        time: time,
        guests: guests,
        name: name,
        phone: phone,
        email: email,
        created_at: new Date().toISOString()
    };
    saveReservation(reservation);

    return reservation;
}

// Form de réservation
document.addEventListener('DOMContentLoaded', () => {
    initializeTables();
    displayTablesOnReservationPage();

    const reservationForm = document.getElementById('reservationForm');
    if (reservationForm) {
        // Définir la date minimale à aujourd'hui
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('resDate').setAttribute('min', today);

        // Mettre à jour le select des tables quand on change la date
        document.getElementById('resDate').addEventListener('change', () => {
            populateAvailableTables();
        });

        reservationForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const tableNumber = document.getElementById('resTable').value;
            const date = document.getElementById('resDate').value;
            const time = document.getElementById('resTime').value;
            const guests = document.getElementById('resGuests').value;
            const name = document.getElementById('resName').value;
            const phone = document.getElementById('resPhone').value;
            const email = document.getElementById('resEmail').value;

            // Vérifier que la table est toujours disponible
            const tables = getTables();
            if (!tables[tableNumber] || !tables[tableNumber].available) {
                alert('Désolé! Cette table n\'est plus disponible. Veuillez sélectionner une autre table.');
                populateAvailableTables();
                return;
            }

            // Créer la réservation
            const reservation = createReservation(tableNumber, date, time, guests, name, phone, email);

            // Afficher la confirmation détaillée
            const dateObj = new Date(date);
            const dateFormatted = dateObj.toLocaleDateString('fr-FR', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
            });

            const confirmationMessage = `✅ RÉSERVATION CONFIRMÉE!\n\n` +
                `━━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
                `Table: Table ${tableNumber}\n` +
                `Date: ${dateFormatted}\n` +
                `Heure: ${time}\n` +
                `Personnes: ${guests}\n` +
                `Nom: ${name}\n` +
                `Téléphone: ${phone}\n` +
                `${email ? `Email: ${email}\n` : ''}` +
                `━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n` +
                `Merci de votre réservation!\n` +
                `À bientôt chez El Hyl Coffee! ☕`;

            alert(confirmationMessage);

            // Réinitialiser le formulaire et les listes
            reservationForm.reset();
            displayTablesOnReservationPage();
        });
    }

    // Écouter les mises à jour des tables (admin)
    window.addEventListener('tablesUpdated', () => {
        displayTablesOnReservationPage();
    });

    // Synchroniser quand les données changent dans un autre onglet
    window.addEventListener('storage', (e) => {
        if (e.key === 'elhyl_tables') {
            displayTablesOnReservationPage();
        }
    });
});