// Need to make markAttendanceInRecords available across files, this gets loaded in scanner index page
// Fallback for standalone scanner without the records script loaded
if (typeof window.markAttendanceInRecords !== 'function') {
    window.markAttendanceInRecords = function(id, name) {
        let records = JSON.parse(localStorage.getItem('student_records_data')) || {};
        if (!records[id]) {
            records[id] = { id: id, name: name, attendance: [], payments: {} };
        }
        const dateStr = new Date().toLocaleDateString('si-LK');
        const scanTime = new Date().toLocaleString();
        const alreadyPresent = records[id].attendance.some(a => a.startsWith(dateStr));
        if (!alreadyPresent) {
            records[id].attendance.push(scanTime);
            localStorage.setItem('student_records_data', JSON.stringify(records));
        }
    };
}

document.addEventListener("DOMContentLoaded", () => {
    const html5QrcodeScanner = new Html5QrcodeScanner(
        "reader",
        { fps: 10, qrbox: {width: 250, height: 250} },
        /* verbose= */ false
    );

    const resultContainer = document.getElementById('result-container');
    const readerContainer = document.getElementById('reader-container');
    const resultMessage = document.getElementById('result-message');
    const studentInfo = document.getElementById('student-info');
    const scanAgainBtn = document.getElementById('scan-again-btn');
    const markPaidBtn = document.getElementById('mark-paid-btn');

    let lastScannedStudentId = null;
    let lastScannedStudentName = null;

    function onScanSuccess(decodedText, decodedResult) {
        // Handle the result here
        console.log(`Scan result: ${decodedText}`);
        
        // Stop scanning
        html5QrcodeScanner.clear();
        
        // Try to parse JSON if the QR contains JSON data, otherwise use text directly
        let studentData;
        try {
            studentData = JSON.parse(decodedText);
        } catch (e) {
            // Not JSON, assume it's just an ID
            studentData = { id: decodedText, name: "Student" };
        }

        // Show result
        readerContainer.classList.add('hidden');
        resultContainer.classList.remove('hidden');
        
        const scanTime = new Date().toLocaleString();
        const finalStudentId = studentData.id || studentData.studentId || decodedText;
        const finalStudentName = studentData.name || "Student Info Not Available";
        
        lastScannedStudentId = finalStudentId;
        lastScannedStudentName = finalStudentName;

        resultMessage.innerHTML = '✅ පැමිණීම සටහන් විය!<br><small style="font-size: 0.5em; color: gray;">(Sending Email Alert...)</small>'; 
        studentInfo.innerHTML = `
            <p style="margin-bottom: 8px;"><strong>ශිෂ්‍ය අංකය (ID):</strong> ${finalStudentId}</p>
            ${studentData.name ? `<p style="margin-bottom: 8px;"><strong>නම (Name):</strong> ${studentData.name}</p>` : ''}
            <p style="color: var(--text-muted);"><small>${scanTime}</small></p>
        `;

        // Update global records if function exists
        if (typeof window.markAttendanceInRecords === 'function') {
            window.markAttendanceInRecords(finalStudentId, finalStudentName);
        }

        // Send Email Alert via FormSubmit AJAX API
        fetch("https://formsubmit.co/ajax/sanaboy196@gmail.com", {
            method: "POST",
            headers: { 
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify({
                _subject: `New Attendance Alert: ${finalStudentName}`,
                _template: "table",
                "Student ID": finalStudentId,
                "Student Name": finalStudentName,
                "Scanned Date & Time": scanTime,
                message: "A new student attendance QR code was just scanned."
            })
        })
        .then(response => response.json())
        .then(data => {
            console.log(data);
            if(data.success) {
                resultMessage.textContent = '✅ පැමිණීම සටහන් විය! (Alert Email Sent)';
            } else {
                resultMessage.textContent = '✅ පැමිණීම සටහන් විය! (Email Alert Error)';
            }
        })
        .catch(error => {
            console.error(error);
            resultMessage.textContent = '✅ පැමිණීම සටහන් විය! (Email Alert Error)';
        });
    }

    function onScanFailure(error) {
        // handle scan failure, usually better to ignore and keep scanning
    }

    html5QrcodeScanner.render(onScanSuccess, onScanFailure);

    scanAgainBtn.addEventListener('click', () => {
        resultContainer.classList.add('hidden');
        readerContainer.classList.remove('hidden');
        html5QrcodeScanner.render(onScanSuccess, onScanFailure);
    });

    if (markPaidBtn) {
        markPaidBtn.addEventListener('click', () => {
            if (!lastScannedStudentId) return;
            
            let records = JSON.parse(localStorage.getItem('student_records_data')) || {};
            // Ensure student exists
            if (!records[lastScannedStudentId]) {
                records[lastScannedStudentId] = { id: lastScannedStudentId, name: lastScannedStudentName, attendance: [], payments: {} };
            }
            
            const currentYear = new Date().getFullYear();
            const currentMonth = new Date().getMonth() + 1;
            const paymentKey = `${currentYear}-${currentMonth}`;
            
            // Assuming standard fee of 1500 for quick mark, or could be a prompt
            const amount = prompt("ගෙවන මුදල ඇතුලත් කරන්න (Rs):", "1500");
            if (amount !== null && amount.trim() !== '') {
                records[lastScannedStudentId].payments[paymentKey] = amount;
                localStorage.setItem('student_records_data', JSON.stringify(records));
                
                // Show success feedback
                markPaidBtn.textContent = '✅ ගෙවීම සටහන් විය';
                markPaidBtn.disabled = true;
                markPaidBtn.style.opacity = '0.7';
                alert('මාසික ගාස්තුව සාර්ථකව සටහන් විය!');
            }
        });
    }
});
