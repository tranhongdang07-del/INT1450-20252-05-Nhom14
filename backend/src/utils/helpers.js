// Email validation
const validateEmail = (email) => {
  const emailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
  return emailRegex.test(email);
};

// Password validation
const validatePassword = (password) => {
  return password && password.length >= 6;
};

// Field input validation
const validateFieldInput = (data) => {
  if (!data.name || data.name.trim().length < 3) {
    return { valid: false, error: 'Tên sân phải có ít nhất 3 ký tự' };
  }

  if (!data.description || data.description.trim().length < 10) {
    return { valid: false, error: 'Mô tả phải có ít nhất 10 ký tự' };
  }

  if (!data.location || !data.location.address || !data.location.city) {
    return { valid: false, error: 'Vui lòng nhập địa chỉ đầy đủ' };
  }

  if (!data.capacity || data.capacity < 1) {
    return { valid: false, error: 'Sức chứa phải lớn hơn 0' };
  }

  if (!data.pricePerHour || data.pricePerHour < 0) {
    return { valid: false, error: 'Vui lòng nhập giá hợp lệ' };
  }

  return { valid: true };
};

// Format phone number
const formatPhoneNumber = (phone) => {
  return phone.replace(/\D/g, '');
};

// Format currency
const formatCurrency = (amount) => {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(amount);
};

// Format date
const formatDate = (date) => {
  return new Date(date).toLocaleDateString('vi-VN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

// Get time difference in hours
const getTimeDifference = (startTime, endTime) => {
  const start = new Date(startTime);
  const end = new Date(endTime);
  return Math.abs(end - start) / (1000 * 60 * 60);
};

module.exports = {
  validateEmail,
  validatePassword,
  validateFieldInput,
  formatPhoneNumber,
  formatCurrency,
  formatDate,
  getTimeDifference,
};
