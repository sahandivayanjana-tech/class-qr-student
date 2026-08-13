document.addEventListener("DOMContentLoaded", () => {
    const todayCountEl = document.getElementById('today-attendance-count');
    const monthlyRevenueEl = document.getElementById('monthly-revenue');
    const searchInput = document.getElementById('search-input');
    const filterUnpaidBtn = document.getElementById('filter-unpaid-btn');
    const recordsTbody = document.getElementById('records-tbody');
    
    // Modal elements
    const paymentModal = document.getElementById('payment-modal');
    const paymentStudentInfo = document.getElementById('payment-student-info');
    const paymentMonth = document.getElementById('payment-month');
    const paymentAmount = document.getElementById('payment-amount');
    const savePaymentBtn = document.getElementById('save-payment-btn');
    const closeModalBtn = document.getElementById('close-modal-btn');

    let currentEditingStudent = null;
    let recordsData = JSON.parse(localStorage.getItem('student_records_data')) || {};
    let showOnlyUnpaid = false;

    const currentYear = new Date().getFullYear();
    const currentMonth = new Date().getMonth() + 1; // 1-12
    const currentDayStr = new Date().toLocaleDateString('si-LK');

    // Initialize display
    updateDashboard();

    function saveRecords() {
        localStorage.setItem('student_records_data', JSON.stringify(recordsData));
        updateDashboard();
    }

    function ensureStudentExists(id, name) {
        if (!recordsData[id]) {
            recordsData[id] = {
                id: id,
                name: name,
                attendance: [], // Array of date strings
                payments: {} // e.g. "2024-10": 1500
            };
        }
    }

    // Expose markAttendance to window so scanner.js can call it
    window.markAttendanceInRecords = function(studentId, studentName) {
        ensureStudentExists(studentId, studentName);
        
        const scanTime = new Date().toLocaleString();
        const dateStr = new Date().toLocaleDateString('si-LK');
        
        // Add attendance record keeping the full time, but checking if already recorded today
        const alreadyPresent = recordsData[studentId].attendance.some(a => a.startsWith(dateStr));
        if (!alreadyPresent) {
            recordsData[studentId].attendance.push(scanTime);
            saveRecords();
        }
    };

    function calculateStats() {
        let todayCount = 0;
        let monthlyRevenue = 0;
        const currentMonthKey = `${currentYear}-${currentMonth}`;

        Object.values(recordsData).forEach(student => {
            // Count today's attendance
            const presentToday = student.attendance.some(a => a.startsWith(currentDayStr));
            if (presentToday) todayCount++;

            // Sum monthly revenue
            if (student.payments[currentMonthKey]) {
                monthlyRevenue += parseInt(student.payments[currentMonthKey]);
            }
        });

        todayCountEl.textContent = todayCount;
        monthlyRevenueEl.textContent = `Rs. ${monthlyRevenue.toLocaleString()}`;
    }

    function renderTable(filterText = '') {
        recordsTbody.innerHTML = '';
        const currentMonthKey = `${currentYear}-${currentMonth}`;

        Object.values(recordsData).forEach(student => {
            if (filterText && !student.id.toLowerCase().includes(filterText.toLowerCase()) && 
                !student.name.toLowerCase().includes(filterText.toLowerCase())) {
                return; // Skip if doesn't match search
            }

            const hasPaid = !!student.payments[currentMonthKey];
            if (showOnlyUnpaid && hasPaid) {
                return; // Skip paid students if filter is active
            }

            // Get today's attendance time if present
            const todayRecord = student.attendance.find(a => a.startsWith(currentDayStr));
            const todayTimeStr = todayRecord ? todayRecord.split(' ')[1] + ' ' + (todayRecord.split(' ')[2]||'') : '-';

            // Count this month's days
            const monthDays = student.attendance.filter(a => {
                const parts = a.split('/');
                if(parts.length >= 2) {
                    const month = parseInt(parts[0]); // Check based on locale format
                    return month === currentMonth;
                }
                return false;
            }).length;

            // Payment status
            const paymentBadge = hasPaid ? 
                `<span class="badge success">ගෙවා ඇත (Paid)</span>` : 
                `<span class="badge danger">ගෙවා නැත (Unpaid)</span>`;

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${student.id}</td>
                <td>${student.name}</td>
                <td>${todayTimeStr}</td>
                <td>${monthDays} දින</td>
                <td>${paymentBadge}</td>
                <td>
                    <button class="btn primary btn-sm btn-pay" data-id="${student.id}">ගාස්තු සටහන් කරන්න</button>
                </td>
            `;
            recordsTbody.appendChild(tr);
        });

        // Add event listeners to the new buttons
        document.querySelectorAll('.btn-pay').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.target.getAttribute('data-id');
                openPaymentModal(id);
            });
        });
    }

    function openPaymentModal(studentId) {
        currentEditingStudent = studentId;
        const student = recordsData[studentId];
        paymentStudentInfo.textContent = `${student.name} (${student.id})`;
        paymentMonth.value = currentMonth; // Default to current month
        paymentModal.classList.remove('hidden');
    }

    // Event Listeners
    if(searchInput) {
        searchInput.addEventListener('input', (e) => {
            renderTable(e.target.value);
        });
    }

    if(filterUnpaidBtn) {
        filterUnpaidBtn.addEventListener('click', () => {
            showOnlyUnpaid = !showOnlyUnpaid;
            if (showOnlyUnpaid) {
                filterUnpaidBtn.classList.remove('outline');
                filterUnpaidBtn.classList.add('primary');
                filterUnpaidBtn.textContent = 'සියල්ල පෙන්වන්න (Show All)';
            } else {
                filterUnpaidBtn.classList.remove('primary');
                filterUnpaidBtn.classList.add('outline');
                filterUnpaidBtn.textContent = 'ගෙවා නැති අය පමණක් පෙන්වන්න (Unpaid Only)';
            }
            renderTable(searchInput ? searchInput.value : '');
        });
    }

    if(closeModalBtn) {
        closeModalBtn.addEventListener('click', () => {
            paymentModal.classList.add('hidden');
            currentEditingStudent = null;
        });
    }

    if(savePaymentBtn) {
        savePaymentBtn.addEventListener('click', () => {
            if (!currentEditingStudent) return;
            
            const monthObj = paymentMonth.value;
            const amount = paymentAmount.value;
            const paymentKey = `${currentYear}-${monthObj}`;

            recordsData[currentEditingStudent].payments[paymentKey] = amount;
            saveRecords();
            paymentModal.classList.add('hidden');
        });
    }

    function updateDashboard() {
        if(todayCountEl && monthlyRevenueEl) {
            calculateStats();
            renderTable(searchInput ? searchInput.value : '');
        }
    }
});
