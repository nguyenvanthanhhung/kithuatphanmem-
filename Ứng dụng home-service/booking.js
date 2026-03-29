// booking.js

// ========== GLOBAL VARIABLES ==========
let bookingCounter = parseInt(localStorage.getItem('bookingCounter')) || 100;

// ========== LOAD SELECTED SERVICE FROM SESSION ==========
function loadSelectedService() {
    const selectedService = sessionStorage.getItem('selectedService');
    if (selectedService) {
        try {
            const service = JSON.parse(selectedService);
            const mainServiceSelect = document.getElementById('mainService');
            
            if (mainServiceSelect && service) {
                // Tìm option tương ứng
                for (let i = 0; i < mainServiceSelect.options.length; i++) {
                    const option = mainServiceSelect.options[i];
                    if (option.text.includes(service.name) || 
                        (service.id && option.value === getServiceValueFromId(service.id))) {
                        mainServiceSelect.selectedIndex = i;
                        break;
                    }
                }
                updateTotalPrice();
            }
            
            // Xóa khỏi session sau khi đã dùng
            sessionStorage.removeItem('selectedService');
        } catch (e) {
            console.error('Error loading selected service:', e);
        }
    }
    
    // Load selected staff if any
    const selectedStaff = sessionStorage.getItem('selectedStaff');
    if (selectedStaff) {
        // Có thể hiển thị thông báo hoặc lưu vào notes
        try {
            const staff = JSON.parse(selectedStaff);
            const notesField = document.getElementById('notes');
            if (notesField) {
                const currentNotes = notesField.value;
                notesField.value = currentNotes + (currentNotes ? '\n' : '') + 
                    `Yêu cầu nhân viên: ${staff.name} (${staff.specialty})`;
            }
            sessionStorage.removeItem('selectedStaff');
        } catch (e) {
            console.error('Error loading selected staff:', e);
        }
    }
}

// Helper function to get service value from ID
function getServiceValueFromId(id) {
    const mapping = {
        1: 'cleaning',
        2: 'sofa-cleaning',
        3: 'ac-repair',
        4: 'appliance-repair',
        5: 'plumbing',
        6: 'electrical',
        7: 'ac-maintenance',
        8: 'combo',
        9: 'appliance-repair'
    };
    return mapping[id] || '';
}

// Service prices mapping
const servicePrices = {
    'cleaning': 250000,
    'sofa-cleaning': 350000,
    'ac-repair': 300000,
    'appliance-repair': 250000,
    'plumbing': 200000,
    'electrical': 200000,
    'ac-maintenance': 500000,
    'combo': 1200000
};

const serviceNames = {
    'cleaning': 'Dọn dẹp nhà cửa',
    'sofa-cleaning': 'Giặt sofa / thảm',
    'ac-repair': 'Sửa máy lạnh',
    'appliance-repair': 'Sửa thiết bị gia dụng',
    'plumbing': 'Sửa ống nước',
    'electrical': 'Sửa điện',
    'ac-maintenance': 'Bảo trì máy lạnh',
    'combo': 'Combo dọn dẹp tuần'
};

// ========== INITIALIZATION ==========
document.addEventListener('DOMContentLoaded', function() {
    // Set minimum date for booking (today)
    const today = new Date().toISOString().split('T')[0];
    const dateInput = document.getElementById('bookingDate');
    if (dateInput) {
        dateInput.min = today;
    }
    
    // Load user data if logged in
    loadUserData();
    
    // Load selected service from session
    loadSelectedService();
    
    // Update available times
    updateAvailableTimes();
    
    // Update total price
    updateTotalPrice();
    
    // Setup payment method listeners
    setupPaymentListeners();
});

// ========== LOAD USER DATA ==========
function loadUserData() {
    const userData = JSON.parse(localStorage.getItem('userData'));
    if (userData) {
        // Pre-fill phone if available
        const phoneInput = document.getElementById('phone');
        if (phoneInput && userData.phone) {
            phoneInput.value = userData.phone;
        }
        
        // Pre-fill address if available
        const addressInput = document.getElementById('address');
        if (addressInput && userData.address) {
            addressInput.value = userData.address;
        }
    }
}

// ========== AVAILABLE TIMES ==========
function updateAvailableTimes() {
    const dateInput = document.getElementById('bookingDate');
    const timeSelect = document.getElementById('bookingTime');
    
    if (!dateInput || !timeSelect) return;
    
    if (!dateInput.value) {
        timeSelect.innerHTML = '<option value="">Chọn ngày trước</option>';
        return;
    }
    
    const selectedDate = new Date(dateInput.value);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Available time slots
    const timeSlots = [
        '08:00', '09:00', '10:00', '11:00',
        '13:00', '14:00', '15:00', '16:00', '17:00',
        '18:00', '19:00', '20:00'
    ];
    
    let options = '<option value="">Chọn giờ</option>';
    
    // If selected date is today, filter out past times
    if (selectedDate.toDateString() === today.toDateString()) {
        const now = new Date();
        const currentHour = now.getHours();
        const currentMinute = now.getMinutes();
        
        timeSlots.forEach(time => {
            const [hours, minutes] = time.split(':');
            const slotTime = parseInt(hours) * 60 + parseInt(minutes);
            const currentTime = currentHour * 60 + currentMinute;
            
            // Only show times that are at least 2 hours from now
            if (slotTime > currentTime + 120) {
                options += `<option value="${time}">${time}</option>`;
            }
        });
    } else if (selectedDate > today) {
        // If selected date is in future, show all times
        timeSlots.forEach(time => {
            options += `<option value="${time}">${time}</option>`;
        });
    }
    
    timeSelect.innerHTML = options;
}

// ========== ADDITIONAL SERVICES ==========
function addAdditionalService() {
    const container = document.getElementById('additionalServices');
    if (!container) return;
    
    const serviceCount = container.children.length;
    
    if (serviceCount >= 5) {
        alert('Chỉ có thể thêm tối đa 5 dịch vụ phát sinh!');
        return;
    }
    
    const serviceItem = document.createElement('div');
    serviceItem.className = 'additional-service-item';
    serviceItem.innerHTML = `
        <select onchange="updateTotalPrice()">
            <option value="">Chọn dịch vụ</option>
            <option value="cleaning">Dọn dẹp - 250.000đ</option>
            <option value="sofa-cleaning">Giặt sofa - 350.000đ</option>
            <option value="ac-repair">Sửa máy lạnh - 300.000đ</option>
            <option value="appliance-repair">Sửa thiết bị - 250.000đ</option>
        </select>
        <input type="number" min="1" value="1" onchange="updateTotalPrice()" style="width: 80px;">
        <button type="button" class="btn-remove-service" onclick="removeAdditionalService(this)">✕</button>
    `;
    
    container.appendChild(serviceItem);
    updateTotalPrice();
}

function removeAdditionalService(button) {
    button.closest('.additional-service-item').remove();
    updateTotalPrice();
}

// ========== PRICE CALCULATION ==========
function updateTotalPrice() {
    // Get main service price
    const mainService = document.getElementById('mainService');
    const mainServiceValue = mainService && mainService.value ? mainService.value : '';
    let subtotal = 0;
    
    if (mainServiceValue && servicePrices[mainServiceValue]) {
        subtotal = servicePrices[mainServiceValue];
    }
    
    // Get additional services
    const additionalServices = document.querySelectorAll('.additional-service-item');
    let additionalTotal = 0;
    
    additionalServices.forEach(item => {
        const select = item.querySelector('select');
        const quantityInput = item.querySelector('input');
        if (select && quantityInput) {
            const quantity = parseInt(quantityInput.value) || 1;
            if (select.value && servicePrices[select.value]) {
                additionalTotal += servicePrices[select.value] * quantity;
            }
        }
    });
    
    subtotal += additionalTotal;
    
    // Apply staff multiplier
    const staffCountSelect = document.getElementById('staffCount');
    const staffCount = staffCountSelect ? parseInt(staffCountSelect.value) || 1 : 1;
    const staffMultiplier = 1 + (staffCount - 1) * 0.5; // 1: 1x, 2: 1.5x, 3: 2x, 4: 2.5x
    const staffFee = subtotal * (staffMultiplier - 1);
    
    // Calculate VAT (10%)
    const vat = subtotal * 0.1;
    
    // Calculate grand total
    const grandTotal = subtotal + staffFee + vat;
    
    // Update summary items
    updateSummaryItems(mainServiceValue, additionalServices);
    
    // Update display
    const subtotalEl = document.getElementById('subtotal');
    const staffMultiplierEl = document.getElementById('staffMultiplier');
    const staffFeeEl = document.getElementById('staffFee');
    const vatEl = document.getElementById('vat');
    const grandTotalEl = document.getElementById('grandTotal');
    
    if (subtotalEl) subtotalEl.textContent = formatPrice(subtotal);
    if (staffMultiplierEl) staffMultiplierEl.textContent = staffCount;
    if (staffFeeEl) staffFeeEl.textContent = formatPrice(staffFee);
    if (vatEl) vatEl.textContent = formatPrice(vat);
    if (grandTotalEl) grandTotalEl.textContent = formatPrice(grandTotal);
}

function updateSummaryItems(mainServiceValue, additionalServices) {
    const summaryItems = document.getElementById('summaryItems');
    if (!summaryItems) return;
    
    let itemsHtml = '';
    
    // Main service
    if (mainServiceValue && serviceNames[mainServiceValue]) {
        itemsHtml += `
            <div class="summary-item">
                <span class="item-name">
                    ${serviceNames[mainServiceValue]}
                    <small>Dịch vụ chính</small>
                </span>
                <span class="item-price">${formatPrice(servicePrices[mainServiceValue])}</span>
            </div>
        `;
    }
    
    // Additional services
    additionalServices.forEach(item => {
        const select = item.querySelector('select');
        const quantity = parseInt(item.querySelector('input').value) || 1;
        if (select && select.value && serviceNames[select.value]) {
            itemsHtml += `
                <div class="summary-item">
                    <span class="item-name">
                        ${serviceNames[select.value]}
                        <small>SL: ${quantity}</small>
                    </span>
                    <span class="item-price">${formatPrice(servicePrices[select.value] * quantity)}</span>
                </div>
            `;
        }
    });
    
    if (!mainServiceValue && additionalServices.length === 0) {
        itemsHtml = '<p style="color: #999; text-align: center;">Chưa chọn dịch vụ</p>';
    }
    
    summaryItems.innerHTML = itemsHtml;
}

// ========== PAYMENT METHODS ==========
function setupPaymentListeners() {
    const paymentRadios = document.querySelectorAll('input[name="paymentMethod"]');
    paymentRadios.forEach(radio => {
        radio.addEventListener('change', function() {
            showPaymentDetails(this.value);
        });
    });
}

function showPaymentDetails(method) {
    // Hide all payment details
    const bankDetails = document.getElementById('bankDetails');
    const momoDetails = document.getElementById('momoDetails');
    const vnpayDetails = document.getElementById('vnpayDetails');
    
    if (bankDetails) bankDetails.style.display = 'none';
    if (momoDetails) momoDetails.style.display = 'none';
    if (vnpayDetails) vnpayDetails.style.display = 'none';
    
    // Show selected payment details
    if (method === 'bank' && bankDetails) {
        bankDetails.style.display = 'block';
        // Update transfer content with booking ID
        const transferContent = document.getElementById('bankTransferContent');
        if (transferContent) {
            transferContent.textContent = `Thanh toán đơn ${generateBookingId()}`;
        }
    } else if (method === 'momo' && momoDetails) {
        momoDetails.style.display = 'block';
    } else if (method === 'vnpay' && vnpayDetails) {
        vnpayDetails.style.display = 'block';
    }
}

// ========== BOOKING CONFIRMATION ==========
function confirmBooking() {
    // Validate form
    if (!validateBookingForm()) {
        return;
    }
    
    // Get form values
    const mainService = document.getElementById('mainService');
    const mainServiceText = mainService.options[mainService.selectedIndex] ? 
        mainService.options[mainService.selectedIndex].text.split(' - ')[0] : '-';
    
    const bookingDate = document.getElementById('bookingDate').value;
    const bookingTime = document.getElementById('bookingTime').value;
    const address = document.getElementById('address').value;
    const phone = document.getElementById('phone').value;
    const staffCount = document.getElementById('staffCount').value;
    const grandTotal = document.getElementById('grandTotal') ? 
        document.getElementById('grandTotal').textContent : '0đ';
    
    // Format date for display
    const dateObj = new Date(bookingDate);
    const formattedDate = dateObj.toLocaleDateString('vi-VN');
    
    // Update confirmation modal
    const confirmService = document.getElementById('confirmService');
    const confirmDateTime = document.getElementById('confirmDateTime');
    const confirmAddress = document.getElementById('confirmAddress');
    const confirmPhone = document.getElementById('confirmPhone');
    const confirmStaffCount = document.getElementById('confirmStaffCount');
    const confirmTotal = document.getElementById('confirmTotal');
    
    if (confirmService) confirmService.textContent = mainServiceText;
    if (confirmDateTime) confirmDateTime.textContent = `${formattedDate} - ${bookingTime}`;
    if (confirmAddress) confirmAddress.textContent = address;
    if (confirmPhone) confirmPhone.textContent = phone;
    if (confirmStaffCount) confirmStaffCount.textContent = staffCount + ' nhân viên';
    if (confirmTotal) confirmTotal.textContent = grandTotal;
    
    // Show confirmation modal
    openModal('confirmBookingModal');
}

function validateBookingForm() {
    const mainService = document.getElementById('mainService');
    const bookingDate = document.getElementById('bookingDate');
    const bookingTime = document.getElementById('bookingTime');
    const address = document.getElementById('address');
    const phone = document.getElementById('phone');
    
    if (!mainService || !mainService.value) {
        alert('Vui lòng chọn dịch vụ!');
        return false;
    }
    
    if (!bookingDate || !bookingDate.value) {
        alert('Vui lòng chọn ngày đặt!');
        return false;
    }
    
    if (!bookingTime || !bookingTime.value) {
        alert('Vui lòng chọn giờ đặt!');
        return false;
    }
    
    if (!address || !address.value) {
        alert('Vui lòng nhập địa chỉ!');
        return false;
    }
    
    if (!phone || !phone.value) {
        alert('Vui lòng nhập số điện thoại!');
        return false;
    }
    
    if (!validatePhone(phone.value)) {
        alert('Số điện thoại không hợp lệ!');
        return false;
    }
    
    return true;
}

function validatePhone(phone) {
    const phoneRegex = /(84|0[3|5|7|8|9])+([0-9]{8})\b/;
    return phoneRegex.test(phone);
}

// ========== PROCESS BOOKING ==========
function processBooking() {
    // Check login
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    if (!isLoggedIn) {
        closeModal('confirmBookingModal');
        alert('Vui lòng đăng nhập để đặt dịch vụ!');
        openModal('login');
        return;
    }
    
    // Generate booking ID
    const bookingId = generateBookingId();
    
    // Get form data
    const bookingData = collectBookingData(bookingId);
    
    // Save booking to history
    saveBooking(bookingData);
    
    // Process payment
    const paymentMethod = document.querySelector('input[name="paymentMethod"]:checked');
    if (paymentMethod) {
        processPayment(bookingData, paymentMethod.value);
    }
    
    // Close confirmation modal
    closeModal('confirmBookingModal');
    
    // Show success modal
    showSuccessModal(bookingData);
    
    // Reset form
    resetBookingForm();
}

function generateBookingId() {
    bookingCounter++;
    localStorage.setItem('bookingCounter', bookingCounter.toString());
    return 'BK' + bookingCounter;
}

// Trong hàm collectBookingData(bookingId) - Thêm dòng này vào cuối hàm
function collectBookingData(bookingId) {
    const mainService = document.getElementById('mainService');
    const mainServiceValue = mainService ? mainService.value : '';
    const mainServiceText = mainService && mainService.options[mainService.selectedIndex] ? 
        mainService.options[mainService.selectedIndex].text : '-';
    
    const bookingDate = document.getElementById('bookingDate');
    const bookingTime = document.getElementById('bookingTime');
    const address = document.getElementById('address');
    const phone = document.getElementById('phone');
    const notes = document.getElementById('notes');
    const staffCountSelect = document.getElementById('staffCount');
    
    const dateValue = bookingDate ? bookingDate.value : '';
    const timeValue = bookingTime ? bookingTime.value : '';
    const addressValue = address ? address.value : '';
    const phoneValue = phone ? phone.value : '';
    const notesValue = notes ? notes.value : '';
    const staffCount = staffCountSelect ? parseInt(staffCountSelect.value) || 1 : 1;
    
    // Format date
    let formattedDate = '';
    if (dateValue) {
        const dateObj = new Date(dateValue);
        formattedDate = dateObj.toLocaleDateString('vi-VN');
    }
    const dateTime = `${formattedDate} - ${timeValue}`;
    
    // Calculate total
    const subtotal = calculateSubtotal();
    const staffFee = subtotal * (staffCount - 1) * 0.5;
    const vat = subtotal * 0.1;
    const total = subtotal + staffFee + vat;
    
    // Get additional services
    const additionalServices = [];
    document.querySelectorAll('.additional-service-item').forEach(item => {
        const select = item.querySelector('select');
        const quantityInput = item.querySelector('input');
        if (select && select.value && quantityInput) {
            const quantity = parseInt(quantityInput.value) || 1;
            additionalServices.push({
                service: serviceNames[select.value] || select.value,
                quantity: quantity,
                price: (servicePrices[select.value] || 0) * quantity
            });
        }
    });
    
    // Lấy thông tin người dùng hiện tại
    const userData = JSON.parse(localStorage.getItem('userData')) || {};
    
    return {
        id: bookingId,
        service: mainServiceText,
        serviceValue: mainServiceValue,
        date: dateTime,
        dateRaw: dateValue,
        time: timeValue,
        location: addressValue,
        phone: phoneValue,
        notes: notesValue,
        staffCount: staffCount,
        subtotal: subtotal,
        staffFee: staffFee,
        vat: vat,
        total: total,
        additionalServices: additionalServices,
        status: 'pending', // QUAN TRỌNG: Thêm trạng thái đơn hàng
        paymentStatus: 'pending', // QUAN TRỌNG: Thêm trạng thái thanh toán
        customerName: userData.name || 'Khách hàng', // Thêm tên khách hàng
        createdAt: new Date().toISOString(),
        progress: 0,
        staffName: null,
        staffId: null,
        customerId: userData.id || null
    };
}

function calculateSubtotal() {
    const mainService = document.getElementById('mainService');
    const mainServiceValue = mainService ? mainService.value : '';
    let subtotal = mainServiceValue ? servicePrices[mainServiceValue] || 0 : 0;
    
    document.querySelectorAll('.additional-service-item').forEach(item => {
        const select = item.querySelector('select');
        const quantityInput = item.querySelector('input');
        if (select && select.value && quantityInput) {
            const quantity = parseInt(quantityInput.value) || 1;
            subtotal += (servicePrices[select.value] || 0) * quantity;
        }
    });
    
    return subtotal;
}

function saveBooking(bookingData) {
    // Get existing bookings
    let userBookings = JSON.parse(localStorage.getItem('userBookings')) || [];
    
    // Add new booking
    userBookings.push(bookingData);
    
    // Save to localStorage
    localStorage.setItem('userBookings', JSON.stringify(userBookings));
    
    // Also save to user's personal history if logged in
    const userData = JSON.parse(localStorage.getItem('userData'));
    if (userData && userData.id) {
        // Lưu theo ID người dùng
        let userHistory = JSON.parse(localStorage.getItem(`user_${userData.id}_bookings`)) || [];
        userHistory.push(bookingData);
        localStorage.setItem(`user_${userData.id}_bookings`, JSON.stringify(userHistory));
        
        console.log('Đã lưu booking cho user:', userData.id, bookingData.id); // Debug
    }
    
    console.log('Đã lưu booking thành công:', bookingData.id); // Debug
    return true;
}

function processPayment(bookingData, paymentMethod) {
    // Xác định trạng thái thanh toán dựa trên phương thức
    // Tiền mặt: chưa thanh toán, các phương thức khác: đã thanh toán
    const paymentStatus = paymentMethod === 'cash' ? 'pending' : 'completed';
    
    const payment = {
        id: 'PAY' + Date.now(), // Sử dụng timestamp để tránh trùng
        bookingId: bookingData.id,
        service: bookingData.service,
        date: new Date().toLocaleDateString('vi-VN'),
        amount: bookingData.total,
        method: paymentMethod,
        status: paymentStatus,
        createdAt: new Date().toISOString()
    };
    
    // Cập nhật trạng thái thanh toán của booking
    bookingData.paymentStatus = paymentStatus;
    updateBookingPaymentStatus(bookingData.id, paymentStatus);
    
    // Save payment
    let userPayments = JSON.parse(localStorage.getItem('userPayments')) || [];
    userPayments.push(payment);
    localStorage.setItem('userPayments', JSON.stringify(userPayments));
    
    // Save to user's personal payments
    const userData = JSON.parse(localStorage.getItem('userData'));
    if (userData && userData.id) {
        let userPaymentsHistory = JSON.parse(localStorage.getItem(`user_${userData.id}_payments`)) || [];
        userPaymentsHistory.push(payment);
        localStorage.setItem(`user_${userData.id}_payments`, JSON.stringify(userPaymentsHistory));
    }
    
    console.log('Đã xử lý thanh toán:', paymentMethod, 'status:', paymentStatus);
}

function updateBookingPaymentStatus(bookingId, status) {
    let userBookings = JSON.parse(localStorage.getItem('userBookings')) || [];
    const bookingIndex = userBookings.findIndex(b => b.id === bookingId);
    
    if (bookingIndex !== -1) {
        userBookings[bookingIndex].paymentStatus = status;
        localStorage.setItem('userBookings', JSON.stringify(userBookings));
    }
}

function showSuccessModal(bookingData) {
    const successId = document.getElementById('successBookingId');
    const successService = document.getElementById('successService');
    const successDateTime = document.getElementById('successDateTime');
    const successAmount = document.getElementById('successAmount');
    
    if (successId) successId.textContent = bookingData.id;
    if (successService) successService.textContent = bookingData.service;
    if (successDateTime) successDateTime.textContent = bookingData.date;
    if (successAmount) successAmount.textContent = formatPrice(bookingData.total);
    
    openModal('bookingSuccessModal');
}

function resetBookingForm() {
    const mainService = document.getElementById('mainService');
    const additionalServicesContainer = document.getElementById('additionalServices');
    const staffCount = document.getElementById('staffCount');
    const bookingDate = document.getElementById('bookingDate');
    const bookingTime = document.getElementById('bookingTime');
    const address = document.getElementById('address');
    const notes = document.getElementById('notes');
    
    if (mainService) mainService.value = '';
    if (additionalServicesContainer) additionalServicesContainer.innerHTML = '';
    if (staffCount) staffCount.value = '1';
    if (bookingDate) bookingDate.value = '';
    if (bookingTime) {
        bookingTime.innerHTML = '<option value="">Chọn giờ</option>';
    }
    if (address) address.value = '';
    if (notes) notes.value = '';
    
    // Reload user data to pre-fill phone if available
    loadUserData();
    
    updateTotalPrice();
}

// ========== VIEW BOOKING HISTORY ==========
function viewBookingHistory() {
    closeModal('bookingSuccessModal');
    
    // Check if user is logged in
    const userRole = localStorage.getItem('userRole');
    if (userRole === 'user') {
        window.location.href = 'user.html?section=bookings';
    } else {
        window.location.href = 'user.html';
    }
}

// ========== TERMS ==========
function showTerms() {
    openModal('termsModal');
}

// ========== GO BACK ==========
function goBack() {
    window.history.back();
}

// ========== UPDATE SERVICE DETAILS ==========
function updateServiceDetails() {
    updateTotalPrice();
}

// ========== FORMAT PRICE ==========
function formatPrice(price) {
    return new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND'
    }).format(price).replace('₫', 'đ');
}

// ========== MODAL FUNCTIONS ==========
function openModal(modalId) {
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