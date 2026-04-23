document.addEventListener('DOMContentLoaded', () => {
    // --- State ---
    let medicines = [];

    // --- DOM Elements ---
    const navLinks = document.querySelectorAll('.nav-links li');
    const sections = document.querySelectorAll('.page-section');
    
    const inventoryTableBody = document.querySelector('#inventory-table tbody');
    const recentMedicinesTableBody = document.querySelector('#recent-medicines-table tbody');
    const statTotalMedicines = document.getElementById('stat-total-medicines');
    
    // Modal Elements
    const modalOverlay = document.getElementById('medicineModal');
    const addMedicineBtn = document.getElementById('addMedicineBtn');
    const addMedicineBtnTop = document.getElementById('addMedicineBtnTop');
    const closeModalBtn = document.getElementById('closeModalBtn');
    const cancelModalBtn = document.getElementById('cancelModalBtn');
    const medicineForm = document.getElementById('medicineForm');
    const modalTitle = document.getElementById('modalTitle');

    // Form Inputs
    const medIdInput = document.getElementById('medId');
    const medNameInput = document.getElementById('medName');
    const medCategoryInput = document.getElementById('medCategory');
    const medPriceInput = document.getElementById('medPrice');
    const medQuantityInput = document.getElementById('medQuantity');
    const medExpiryInput = document.getElementById('medExpiry');

    // --- Navigation ---
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            // Remove active class from all links
            navLinks.forEach(nav => nav.classList.remove('active'));
            // Add active class to clicked link
            link.classList.add('active');
            
            // Hide all sections
            sections.forEach(section => section.classList.remove('active'));
            // Show target section
            const targetId = link.getAttribute('data-target');
            document.getElementById(targetId).classList.add('active');
            
            // Refresh data if navigating to inventory or dashboard
            if(targetId === 'inventory' || targetId === 'dashboard') {
                loadMedicines();
            }
        });
    });

    // --- Modal Logic ---
    const openModal = (medicine = null) => {
        modalOverlay.classList.add('active');
        if (medicine) {
            modalTitle.textContent = 'Edit Medicine';
            medIdInput.value = medicine.id;
            medNameInput.value = medicine.name;
            medCategoryInput.value = medicine.category;
            medPriceInput.value = medicine.price;
            medQuantityInput.value = medicine.quantity;
            medExpiryInput.value = medicine.expiryDate;
        } else {
            modalTitle.textContent = 'Add New Medicine';
            medicineForm.reset();
            medIdInput.value = '';
        }
    };

    const closeModal = () => {
        modalOverlay.classList.remove('active');
        medicineForm.reset();
    };

    addMedicineBtn.addEventListener('click', () => openModal());
    addMedicineBtnTop.addEventListener('click', () => openModal());
    closeModalBtn.addEventListener('click', closeModal);
    cancelModalBtn.addEventListener('click', closeModal);

    // Close modal when clicking outside
    modalOverlay.addEventListener('click', (e) => {
        if (e.target === modalOverlay) closeModal();
    });

    // --- Form Submission ---
    medicineForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const medicineData = {
            name: medNameInput.value,
            category: medCategoryInput.value,
            price: parseFloat(medPriceInput.value),
            quantity: parseInt(medQuantityInput.value, 10),
            expiryDate: medExpiryInput.value
        };

        const id = medIdInput.value;

        try {
            if (id) {
                // Update
                await ApiService.updateMedicine(id, medicineData);
            } else {
                // Create
                await ApiService.createMedicine(medicineData);
            }
            closeModal();
            loadMedicines();
        } catch (error) {
            alert('An error occurred. Make sure the backend server is running.');
        }
    });

    // --- Data Loading and Rendering ---
    const loadMedicines = async () => {
        medicines = await ApiService.getAllMedicines();
        renderInventoryTable();
        renderDashboard();
    };

    const renderInventoryTable = () => {
        inventoryTableBody.innerHTML = '';
        
        if (medicines.length === 0) {
            inventoryTableBody.innerHTML = '<tr><td colspan="7" style="text-align: center;">No medicines found in inventory.</td></tr>';
            return;
        }

        medicines.forEach(med => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>#${med.id}</td>
                <td><strong>${med.name}</strong></td>
                <td>${med.category}</td>
                <td>$${med.price.toFixed(2)}</td>
                <td>${med.quantity}</td>
                <td>${med.expiryDate}</td>
                <td class="action-btns">
                    <button class="action-btn edit" onclick="editMedicine(${med.id})"><i class="fa-solid fa-pen-to-square"></i></button>
                    <button class="action-btn delete" onclick="deleteMedicine(${med.id})"><i class="fa-solid fa-trash"></i></button>
                </td>
            `;
            inventoryTableBody.appendChild(tr);
        });
    };

    const renderDashboard = () => {
        // Update stats
        statTotalMedicines.textContent = medicines.length;
        
        // Render recent items (last 5)
        recentMedicinesTableBody.innerHTML = '';
        const recent = [...medicines].reverse().slice(0, 5);
        
        if (recent.length === 0) {
            recentMedicinesTableBody.innerHTML = '<tr><td colspan="6" style="text-align: center;">No recent additions.</td></tr>';
            return;
        }

        recent.forEach(med => {
            let statusClass = 'status-good';
            let statusText = 'In Stock';
            
            if (med.quantity < 10) {
                statusClass = 'status-low';
                statusText = 'Low Stock';
            }
            
            // Basic expiry check logic
            const expiry = new Date(med.expiryDate);
            const today = new Date();
            if (expiry < today) {
                statusClass = 'status-expired';
                statusText = 'Expired';
            }

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><strong>${med.name}</strong></td>
                <td>${med.category}</td>
                <td>$${med.price.toFixed(2)}</td>
                <td>${med.quantity}</td>
                <td>${med.expiryDate}</td>
                <td><span class="status-badge ${statusClass}">${statusText}</span></td>
            `;
            recentMedicinesTableBody.appendChild(tr);
        });
    };

    // Global functions for inline event handlers
    window.editMedicine = (id) => {
        const medicine = medicines.find(m => m.id === id);
        if (medicine) openModal(medicine);
    };

    window.deleteMedicine = async (id) => {
        if (confirm('Are you sure you want to delete this medicine?')) {
            try {
                await ApiService.deleteMedicine(id);
                loadMedicines();
            } catch (error) {
                alert('Error deleting medicine.');
            }
        }
    };

    // Initial Load
    loadMedicines();
});
