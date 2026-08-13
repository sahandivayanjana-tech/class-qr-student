# 🎓 QR Student Management & Post System

මෙම පද්ධතිය මගින් සිසුන්ගේ පැමිණීම (Attendance) සහ ඔවුන්ට අදාළ තොරතුරු (Posts/Notifications) QR තාක්ෂණය ඔස්සේ කළමනාකරණය කිරීමට ඉඩ ලබාදේ.

---

## 🛠️ තාක්ෂණික මෙවලම් (Tech Stack)

මෙම Project එක සඳහා පහත දෑ භාවිතා වේ:
* **Frontend:** HTML5, CSS3, JavaScript (Vanilla)
* **QR Library:** [html5-qrcode](https://github.com/mebjas/html5-qrcode) (Scanning සඳහා)
* **QR Generation:** [qrcode.js](https://davidshimjs.github.io/qrcodejs/)
* **Backend (නිදේශිත):** Node.js / Python Flask හෝ Firebase (Real-time data සඳහා)

---

## 📂 ව්‍යාපෘති ව්‍යුහය (Project Structure)

```text
/student-qr-system
│
├── index.html          # සිසුන් සඳහා වන Scanner Interface එක
├── admin.html          # Admin සඳහා QR Generate කරන පිටුව
├── post-manager.html   # සිසුන්ට තොරතුරු (Posts) දාන පිටුව
├── /css
│   └── style.css       # Design සහ Layouts
├── /js
│   ├── scanner.js      # QR Scanning logic
│   └── generator.js    # QR Generating logic
└── README.md           # මූලික උපදෙස්