# 🎓 QR Student Management System

This is a complete web-based Student Management System working with QR codes as requested.

## 📂 Project Structure

- `index.html` - QR Scanner interface for students to mark attendance.
- `admin.html` - Admin interface to generate new QR codes for students.
- `post-manager.html` - Post manager to publish announcements.
- `css/style.css` - All the styling for the web application.
- `js/scanner.js` - Contains the QR scanning logic using html5-qrcode.
- `js/generator.js` - Contains the QR generating logic using qrcode.js.
- `js/post-manager.js` - Contains the logic to manage posts using localStorage.

## 🚀 How to Use (භාවිතා කරන ආකාරය)

1. **Admin Page (පරිපාලක පිටුව)**: Open `admin.html` in your browser. Enter a Student ID and Name, and click "QR කේතය සාදන්න" (Generate QR Code). You can then download the generated QR code.
2. **Scanner Page (ස්කෑනරය)**: Open `index.html`. Allow camera permissions when prompted. Scan the generated QR code to mark attendance. (The scanner reads the QR code and displays the student information).
3. **Post Manager (නිවේදන)**: Open `post-manager.html` to add new announcements or view existing ones.

## 🛠️ Tech Stack
- HTML5, CSS3, Vanilla JavaScript
- [html5-qrcode](https://github.com/mebjas/html5-qrcode)
- [qrcode.js](https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js)
