document.addEventListener("DOMContentLoaded", () => {
    const studentIdInput = document.getElementById('student-id');
    const studentNameInput = document.getElementById('student-name');
    const generateBtn = document.getElementById('generate-btn');
    const qrResultCard = document.getElementById('qr-result-card');
    const qrcodeContainer = document.getElementById('qrcode');
    const qrStudentInfo = document.getElementById('qr-student-info');
    const downloadBtn = document.getElementById('download-btn');

    let qrcode = null;

    generateBtn.addEventListener('click', () => {
        const studentId = studentIdInput.value.trim();
        const studentName = studentNameInput.value.trim();

        if (!studentId || !studentName) {
            alert("කරුණාකර ශිෂ්‍ය අංකය සහ නම ඇතුලත් කරන්න."); // Please enter student ID and name
            return;
        }

        // Create data object
        const qrData = JSON.stringify({
            id: studentId,
            name: studentName
        });

        // Clear previous QR
        qrcodeContainer.innerHTML = '';
        
        // Generate new QR
        qrcode = new QRCode(qrcodeContainer, {
            text: qrData,
            width: 200,
            height: 200,
            colorDark : "#000000",
            colorLight : "#ffffff",
            correctLevel : QRCode.CorrectLevel.H
        });

        qrStudentInfo.textContent = `${studentName} (${studentId})`;
        qrResultCard.classList.remove('hidden');
    });

    downloadBtn.addEventListener('click', () => {
        const qrImage = qrcodeContainer.querySelector('img');
        if (qrImage && qrImage.src) {
            const link = document.createElement('a');
            link.href = qrImage.src;
            link.download = `QR-${studentIdInput.value}.png`;
            link.click();
        } else {
            // For canvas fallback
            const canvas = qrcodeContainer.querySelector('canvas');
            if (canvas) {
                const link = document.createElement('a');
                link.href = canvas.toDataURL("image/png");
                link.download = `QR-${studentIdInput.value}.png`;
                link.click();
            }
        }
    });
});
