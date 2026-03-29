// ========== GLOBAL VARIABLES ==========
let currentUser = null;
let users = [];
let staff = [];
let admins = [];

// ========== INITIALIZATION ==========
document.addEventListener('DOMContentLoaded', function () {
    console.log('DOM loaded - bắt đầu khởi tạo');
    
    // Khởi tạo dữ liệu mẫu trước
    initSampleData();
    
    // Sau đó load dữ liệu vào biến
    loadDataFromStorage();
    
    // Kiểm tra đăng nhập
    checkLoginStatus();
    
    // Xử lý click vào tên người dùng
    setupUserDropdown();
    
    console.log('Khởi tạo hoàn tất');
});

// Hàm load dữ liệu từ localStorage
function loadDataFromStorage() {
    users = JSON.parse(localStorage.getItem('users')) || [];
    staff = JSON.parse(localStorage.getItem('staff')) || [];
    admins = JSON.parse(localStorage.getItem('admins')) || [];
    
    console.log('=== DỮ LIỆU SAU KHI LOAD ===');
    console.log('Users:', users);
    console.log('Staff:', staff);
    console.log('Admins:', admins);
}

// Tạo dữ liệu mẫu
function initSampleData() {
    console.log('Khởi tạo dữ liệu mẫu...');
    
    // Kiểm tra và tạo admin mẫu
    let existingAdmins = JSON.parse(localStorage.getItem('admins'));
    if (!existingAdmins || existingAdmins.length === 0) {
        const newAdmins = [
            {
                id: 1,
                name: 'Admin',
                email: 'admin@homeservice.com',
                username: 'admin',
                password: 'admin123',
                role: 'admin',
                avatar: '👑',
                status: 'active'
            }
        ];
        localStorage.setItem('admins', JSON.stringify(newAdmins));
        console.log('Đã tạo admin mẫu:', newAdmins);
    }

    // Kiểm tra và tạo staff mẫu
    let existingStaff = JSON.parse(localStorage.getItem('staff'));
    if (!existingStaff || existingStaff.length === 0) {
        const newStaff = [
            {
                id: 1,
                name: 'Nguyễn Văn An',
                email: 'staff@homeservice.com',
                phone: '0912345678',
                password: 'staff123',
                specialty: 'cleaning',
                specialtyName: 'Dọn dẹp',
                experience: 3,
                status: 'active',
                role: 'staff',
                avatar: '👨‍🔧'
            },
            {
                id: 2,
                name: 'Trần Thị Bình',
                email: 'staff2@homeservice.com',
                phone: '0923456789',
                password: 'staff123',
                specialty: 'repair',
                specialtyName: 'Sửa chữa',
                experience: 5,
                status: 'active',
                role: 'staff',
                avatar: '👩‍🔧'
            }
        ];
        localStorage.setItem('staff', JSON.stringify(newStaff));
        console.log('Đã tạo staff mẫu:', newStaff);
    }

    // Kiểm tra và tạo user mẫu
    let existingUsers = JSON.parse(localStorage.getItem('users'));
    if (!existingUsers || existingUsers.length === 0) {
        const newUsers = [
            {
                id: 1,
                name: 'Nguyễn Văn A',
                email: 'user@homeservice.com',
                phone: '0123456789',
                password: 'user123',
                role: 'user',
                avatar: '👤',
                address: '123 Đường ABC, Quận 1, TP.HCM',
                dob: '1990-01-01',
                gender: 'Nam',
                memberSince: '2024',
                status: 'active'
            }
        ];
        localStorage.setItem('users', JSON.stringify(newUsers));
        console.log('Đã tạo user mẫu:', newUsers);
    }
    
    // Khởi tạo bookings nếu chưa có
    let bookings = JSON.parse(localStorage.getItem('userBookings'));
    if (!bookings || bookings.length === 0) {
        const newBookings = [
            {
                id: 'BK101',
                service: 'Dọn dẹp nhà cửa',
                serviceValue: 'cleaning',
                date: '18/03/2026 - 09:00',
                dateRaw: '2026-03-18',
                time: '09:00',
                location: '123 Đường ABC, Quận 1, TP.HCM',
                phone: '0123456789',
                notes: '',
                staffCount: 1,
                subtotal: 250000,
                staffFee: 0,
                vat: 25000,
                total: 275000,
                additionalServices: [],
                status: 'pending',
                paymentStatus: 'pending',
                customerName: 'Nguyễn Văn A',
                createdAt: new Date().toISOString(),
                staffName: null,
                staffId: null
            },
            {
                id: 'BK102',
                service: 'Sửa máy lạnh',
                serviceValue: 'ac-repair',
                date: '17/03/2026 - 14:00',
                dateRaw: '2026-03-17',
                time: '14:00',
                location: '456 Đường XYZ, Quận 2, TP.HCM',
                phone: '0987654321',
                notes: 'Máy lạnh Panasonic 1.5HP',
                staffCount: 1,
                subtotal: 300000,
                staffFee: 0,
                vat: 30000,
                total: 330000,
                additionalServices: [],
                status: 'completed',
                paymentStatus: 'completed',
                customerName: 'Trần Thị B',
                createdAt: new Date().toISOString(),
                staffName: 'Nguyễn Văn An',
                staffId: 1
            }
        ];
        localStorage.setItem('userBookings', JSON.stringify(newBookings));
        console.log('Đã tạo bookings mẫu:', newBookings);
    }
}

// ========== USER DROPDOWN ==========
function setupUserDropdown() {
    const userNameElement = document.querySelector('.user-name');
    if (userNameElement) {
        userNameElement.addEventListener('click', function (e) {
            e.stopPropagation();
            const dropdown = document.querySelector('.dropdown-content');
            if (dropdown) {
                dropdown.style.display = dropdown.style.display === 'block' ? 'none' : 'block';
            }
        });
    }

    // Đóng dropdown khi click ra ngoài
    document.addEventListener('click', function() {
        const dropdown = document.querySelector('.dropdown-content');
        if (dropdown) {
            dropdown.style.display = 'none';
        }
    });
}

// ========== SCROLL FUNCTIONS ==========
function scrollToSection(sectionId) {
    const element = document.getElementById(sectionId);
    if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
    }
}

// ========== SEARCH FUNCTION ==========
function searchServices() {
    const searchTerm = document.getElementById('search-input').value;
    if (searchTerm) {
        localStorage.setItem('searchTerm', searchTerm);
        window.location.href = 'services.html';
    } else {
        showNotification('Vui lòng nhập từ khóa tìm kiếm!', 'error');
    }
}

// ========== CONTACT FUNCTION ==========
function sendContact() {
    const name = document.getElementById('contact-name').value;
    const email = document.getElementById('contact-email').value;
    const message = document.getElementById('contact-message').value;

    if (!name || !email || !message) {
        showNotification('Vui lòng điền đầy đủ thông tin!', 'error');
        return;
    }

    showNotification('Cảm ơn bạn đã liên hệ! Chúng tôi sẽ phản hồi sớm nhất.', 'success');

    document.getElementById('contact-name').value = '';
    document.getElementById('contact-email').value = '';
    document.getElementById('contact-message').value = '';
}

// ========== MODAL FUNCTIONS ==========
function openModal(modalType) {
    closeAllModals();

    let modalId;
    if (modalType === 'login') modalId = 'login-modal';
    else if (modalType === 'register') modalId = 'register-modal';
    else if (modalType === 'forgot') modalId = 'forgot-modal';
    else if (modalType === 'reset-password') modalId = 'reset-password-modal';
    else if (modalType === 'success') modalId = 'success-modal';

    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('active');
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('active');
    }
}

function closeAllModals() {
    document.querySelectorAll('.modal').forEach(modal => {
        modal.classList.remove('active');
    });
}

function switchModal(type) {
    closeAllModals();
    openModal(type);
}

// ========== ROLE SELECTION ==========
function selectRole(role, element) {
    document.querySelectorAll('#login-modal .role-option').forEach(opt => {
        opt.classList.remove('selected');
    });
    element.classList.add('selected');
    document.getElementById(`role-${role}`).checked = true;
}

function selectRegisterRole(role, element) {
    document.querySelectorAll('#register-modal .role-option').forEach(opt => {
        opt.classList.remove('selected');
    });
    element.classList.add('selected');
    document.getElementById(`reg-role-${role}`).checked = true;

    const staffGroup = document.getElementById('staff-specialty-group');
    if (role === 'staff') {
        staffGroup.style.display = 'block';
        document.getElementById('reg-specialty').required = true;
    } else {
        staffGroup.style.display = 'none';
        document.getElementById('reg-specialty').required = false;
    }
}

// ========== PASSWORD FUNCTIONS ==========
function togglePassword(fieldId) {
    const field = document.getElementById(fieldId);
    field.type = field.type === 'password' ? 'text' : 'password';
}

function checkPasswordStrength(password, barId = 'password-strength-bar') {
    const bar = document.getElementById(barId);
    if (!bar) return;

    bar.className = 'strength-bar';
    bar.style.width = '0';

    if (!password || password.length === 0) return;

    let strength = 0;
    if (password.length >= 8) strength++;
    if (password.match(/[a-z]+/)) strength++;
    if (password.match(/[A-Z]+/)) strength++;
    if (password.match(/[0-9]+/)) strength++;
    if (password.match(/[^a-zA-Z0-9]+/)) strength++;

    let widthPercent = 0;
    if (strength <= 2) {
        bar.classList.add('weak');
        widthPercent = 33.33;
    } else if (strength <= 3) {
        bar.classList.add('medium');
        widthPercent = 66.66;
    } else {
        bar.classList.add('strong');
        widthPercent = 100;
    }

    bar.style.width = widthPercent + '%';
}

// ========== AUTH FUNCTIONS ==========
// ========== AUTH FUNCTIONS ==========

console.log('Tất cả tài khoản staff:', JSON.parse(localStorage.getItem('staff')));
console.log('Email đã nhập:', username);
console.log('Mật khẩu đã nhập:', password);
function handleLogin(event) {
    event.preventDefault();

    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;
    const roleElement = document.querySelector('input[name="role"]:checked');
    
    if (!roleElement) {
        showNotification('Vui lòng chọn vai trò đăng nhập!', 'error');
        return;
    }
    
    const role = roleElement.value;
    const remember = document.getElementById('remember').checked;

    // Load lại dữ liệu từ biến global
    users = JSON.parse(localStorage.getItem('users')) || [];
    staff = JSON.parse(localStorage.getItem('staff')) || [];
    admins = JSON.parse(localStorage.getItem('admins')) || [];

    console.log('=== THÔNG TIN ĐĂNG NHẬP ===');
    console.log('Username/Email:', username);
    console.log('Password:', password);
    console.log('Role:', role);
    console.log('Dữ liệu staff hiện tại:', staff);

    // Tìm user theo role
    let user = null;

    if (role === 'admin') {
        user = admins.find(a => a.email === username || a.username === username);
    } else if (role === 'staff') {
        // Tìm theo email hoặc phone
        user = staff.find(s => s.email === username || s.phone === username);
        console.log('Kết quả tìm staff:', user);
    } else {
        user = users.find(u => u.email === username || u.phone === username);
    }

    if (!user) {
        console.log('❌ KHÔNG tìm thấy tài khoản!');
        showNotification('Tài khoản không tồn tại!', 'error');
        return;
    }

    console.log('✅ Tìm thấy tài khoản:', user);

    if (user.password !== password) {
        console.log('❌ Sai mật khẩu!');
        showNotification('Mật khẩu không đúng!', 'error');
        return;
    }

    // Kiểm tra trạng thái tài khoản (chỉ với staff)
    if (role === 'staff' && user.status !== 'active') {
        console.log('❌ Tài khoản chưa kích hoạt!');
        showNotification('Tài khoản nhân viên chưa được kích hoạt!', 'error');
        return;
    }

    console.log('✅ Đăng nhập thành công!');

    // Lưu thông tin đăng nhập
    currentUser = user;
    localStorage.setItem('isLoggedIn', 'true');
    localStorage.setItem('userRole', role);
    localStorage.setItem('userName', user.name);
    localStorage.setItem('userData', JSON.stringify(user));

    if (remember) {
        localStorage.setItem('rememberedUser', username);
    }

    // Đóng modal
    closeModal('login-modal');

    // Cập nhật UI
    updateUIAfterLogin(user.name, role);

    showNotification('Đăng nhập thành công!', 'success');

    // Chuyển hướng dựa theo role
    setTimeout(() => {
        if (role === 'user') {
            window.location.href = 'index.html';
        } else if (role === 'staff') {
            window.location.href = 'staff.html';
        } else if (role === 'admin') {
            window.location.href = 'admin.html';
        }
    }, 1000);
}

function handleRegister(event) {
    event.preventDefault();

    const name = document.getElementById('reg-name').value.trim();
    const email = document.getElementById('reg-email').value.trim();
    const phone = document.getElementById('reg-phone').value.trim();
    const password = document.getElementById('reg-password').value;
    const confirmPassword = document.getElementById('reg-confirm-password').value;
    const role = document.querySelector('input[name="register-role"]:checked')?.value || 'user';

    if (name.length < 2) {
        showNotification('Họ tên phải có ít nhất 2 ký tự!', 'error');
        return;
    }

    if (!validateEmail(email)) {
        showNotification('Email không hợp lệ!', 'error');
        return;
    }

    if (!validatePhone(phone)) {
        showNotification('Số điện thoại không hợp lệ!', 'error');
        return;
    }

    if (password.length < 6) {
        showNotification('Mật khẩu phải có ít nhất 6 ký tự!', 'error');
        return;
    }

    if (password !== confirmPassword) {
        showNotification('Mật khẩu xác nhận không khớp!', 'error');
        return;
    }

    let users = JSON.parse(localStorage.getItem('users')) || [];
    let staff = JSON.parse(localStorage.getItem('staff')) || [];
    let admins = JSON.parse(localStorage.getItem('admins')) || [];

    const allEmails = [
        ...users.map(u => u.email),
        ...staff.map(s => s.email),
        ...admins.map(a => a.email)
    ].filter(Boolean);

    if (allEmails.includes(email)) {
        showNotification('Email đã được đăng ký!', 'error');
        return;
    }

    const allPhones = [
        ...users.map(u => u.phone),
        ...staff.map(s => s.phone),
        ...admins.map(a => a.phone)
    ].filter(Boolean);

    if (allPhones.includes(phone)) {
        showNotification('Số điện thoại đã được đăng ký!', 'error');
        return;
    }

    const newUser = {
        id: role === 'staff' ? (staff.length + 1) : (users.length + 1),
        name: name,
        email: email,
        phone: phone,
        password: password,
        role: role,
        status: role === 'staff' ? 'inactive' : 'active',
        avatar: role === 'staff' ? '👨‍🔧' : '👤',
        createdAt: new Date().toISOString(),
        memberSince: new Date().getFullYear().toString()
    };

    if (role === 'staff') {
        const specialtySelect = document.getElementById('reg-specialty');
        newUser.specialty = specialtySelect.value;
        newUser.experience = 0;
        newUser.specialtyName = specialtySelect.options[specialtySelect.selectedIndex]?.text || 'Chưa xác định';

        staff.push(newUser);
        localStorage.setItem('staff', JSON.stringify(staff));
        showNotification('Đăng ký thành công! Tài khoản đang chờ kích hoạt.', 'success');
    } else {
        users.push(newUser);
        localStorage.setItem('users', JSON.stringify(users));
        showNotification('Đăng ký thành công! Vui lòng đăng nhập.', 'success');
    }

    setTimeout(() => {
        closeModal('register-modal');
        openModal('login');
    }, 1500);
}

function handleForgotPassword(event) {
    event.preventDefault();

    const email = document.getElementById('forgot-email').value;

    const allUsers = [
        ...users.map(u => ({ ...u, type: 'user' })),
        ...staff.map(s => ({ ...s, type: 'staff' })),
        ...admins.map(a => ({ ...a, type: 'admin' }))
    ];

    const user = allUsers.find(u => u.email === email);

    if (!user) {
        showNotification('Email không tồn tại trong hệ thống!', 'error');
        return;
    }

    localStorage.setItem('resetEmail', email);
    localStorage.setItem('resetUserType', user.type);

    closeModal('forgot-modal');

    setTimeout(() => {
        document.getElementById('reset-email').value = email;
        openModal('reset-password');
    }, 300);
}

function handleResetPassword(event) {
    event.preventDefault();

    const email = document.getElementById('reset-email').value;
    const newPassword = document.getElementById('new-password').value;
    const confirmPassword = document.getElementById('confirm-new-password').value;
    const userType = localStorage.getItem('resetUserType');

    if (newPassword.length < 6) {
        showNotification('Mật khẩu phải có ít nhất 6 ký tự!', 'error');
        return;
    }

    if (newPassword !== confirmPassword) {
        showNotification('Mật khẩu xác nhận không khớp!', 'error');
        return;
    }

    let users = JSON.parse(localStorage.getItem('users')) || [];
    let staff = JSON.parse(localStorage.getItem('staff')) || [];
    let admins = JSON.parse(localStorage.getItem('admins')) || [];

    if (userType === 'user') {
        const userIndex = users.findIndex(u => u.email === email);
        if (userIndex !== -1) {
            users[userIndex].password = newPassword;
            localStorage.setItem('users', JSON.stringify(users));
        }
    } else if (userType === 'staff') {
        const staffIndex = staff.findIndex(s => s.email === email);
        if (staffIndex !== -1) {
            staff[staffIndex].password = newPassword;
            localStorage.setItem('staff', JSON.stringify(staff));
        }
    } else if (userType === 'admin') {
        const adminIndex = admins.findIndex(a => a.email === email);
        if (adminIndex !== -1) {
            admins[adminIndex].password = newPassword;
            localStorage.setItem('admins', JSON.stringify(admins));
        }
    }

    localStorage.removeItem('resetEmail');
    localStorage.removeItem('resetUserType');

    document.getElementById('new-password').value = '';
    document.getElementById('confirm-new-password').value = '';
    document.getElementById('password-strength-bar').style.width = '0';

    closeModal('reset-password-modal');

    showNotification('Đặt lại mật khẩu thành công!', 'success');

    setTimeout(() => {
        openModal('login');
    }, 1500);
}

// ========== UI FUNCTIONS ==========
function updateUIAfterLogin(userName, role) {
    const loginSection = document.getElementById('login-section');
    const userSection = document.getElementById('user-section');

    if (loginSection) loginSection.style.display = 'none';
    if (userSection) {
        userSection.style.display = 'block';
        const userNameSpan = document.getElementById('userName');
        if (userNameSpan) userNameSpan.textContent = userName;
    }

    updateDropdownMenu(role);
}

function updateDropdownMenu(role) {
    const dropdown = document.getElementById('dropdown-menu');
    if (!dropdown) return;

    let menuItems = '';

    if (role === 'admin') {
        menuItems = `
            <a href="admin.html"><i>📊</i> Dashboard</a>
            <a href="admin.html?section=users"><i>👥</i> Quản lý người dùng</a>
            <a href="admin.html?section=staff"><i>👨‍🔧</i> Quản lý nhân viên</a>
            <a href="admin.html?section=services"><i>🔧</i> Quản lý dịch vụ</a>
            <a href="admin.html?section=orders"><i>📋</i> Quản lý đơn hàng</a>
            <a href="index.html"><i>🏠</i> Trang chủ</a>
            <a href="#" onclick="logout()"><i>🚪</i> Đăng xuất</a>
        `;
    } else if (role === 'staff') {
        menuItems = `
            <a href="staff.html"><i>📊</i> Dashboard</a>
            <a href="staff.html?section=orders"><i>📋</i> Quản lý đơn hàng</a>
            <a href="staff.html?section=services"><i>🛠️</i> Quản lý dịch vụ</a>
            <a href="staff.html?section=schedule"><i>📅</i> Lịch làm việc</a>
            <a href="staff.html?section=profile"><i>👤</i> Thông tin cá nhân</a>
            <a href="index.html"><i>🏠</i> Trang chủ</a>
            <a href="#" onclick="logout()"><i>🚪</i> Đăng xuất</a>
        `;
    } else {
        menuItems = `
            <a href="user.html"><i>👤</i> Trang cá nhân</a>
            <a href="user.html?section=bookings"><i>📋</i> Đơn đặt dịch vụ</a>
            <a href="user.html?section=payments"><i>💳</i> Lịch sử thanh toán</a>
            <a href="user.html?section=saved"><i>💾</i> Đơn đã lưu</a>
            <a href="index.html"><i>🏠</i> Trang chủ</a>
            <a href="#" onclick="logout()"><i>🚪</i> Đăng xuất</a>
        `;
    }

    dropdown.innerHTML = menuItems;
}

// ========== LOGOUT ==========
function logout() {
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userName');
    localStorage.removeItem('userData');

    currentUser = null;

    const loginSection = document.getElementById('login-section');
    const userSection = document.getElementById('user-section');

    if (loginSection) loginSection.style.display = 'block';
    if (userSection) userSection.style.display = 'none';

    showNotification('Đã đăng xuất thành công!', 'success');

    const currentPage = window.location.pathname.split('/').pop();
    if (currentPage.includes('user') || currentPage.includes('staff') || currentPage.includes('admin')) {
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1000);
    }
}

// ========== CHECK LOGIN STATUS ==========
function checkLoginStatus() {
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    const userRole = localStorage.getItem('userRole');
    const userName = localStorage.getItem('userName');

    if (isLoggedIn && userName) {
        updateUIAfterLogin(userName, userRole);
    }
}

// ========== NOTIFICATION ==========
function showNotification(message, type = 'success') {
    const modal = document.getElementById('success-modal');
    const title = document.getElementById('success-title');
    const msg = document.getElementById('success-message');

    if (!modal) return;

    title.textContent = type === 'success' ? 'Thành công!' : 'Thông báo';
    msg.textContent = message;

    modal.classList.add('active');

    setTimeout(() => {
        modal.classList.remove('active');
    }, 2000);
}

// ========== UTILITY FUNCTIONS ==========
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

function validatePhone(phone) {
    const re = /(84|0[3|5|7|8|9])+([0-9]{8})\b/;
    return re.test(phone);
}

function formatPrice(price) {
    return new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND'
    }).format(price).replace('₫', 'đ');
}

function goToHomePage() {
    window.location.href = 'index.html';
}

function openBookingPage(serviceName, price) {
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';

    if (!isLoggedIn) {
        showNotification('Vui lòng đăng nhập để đặt dịch vụ!', 'error');
        openModal('login');
        return;
    }

    if (serviceName && price) {
        sessionStorage.setItem('selectedService', JSON.stringify({
            name: serviceName,
            price: price
        }));
    }

    window.location.href = 'booking.html';
}

function openForgotPasswordModal() {
    closeAllModals();
    openModal('forgot');
}