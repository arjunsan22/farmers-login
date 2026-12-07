export const NAME_REGEX = /^[A-Za-z]+(?:\s[A-Za-z]+)*$/;
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const PHONE_REGEX = /^\d{10}$/;
export const PASSWORD_REGEX = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@#$%^&+=!*?_~-]).{8,}$/;

export const validateSignupForm = (values) => {
  const errors = {};
  const firstname = values.firstname.trim();
  const lastname = values.lastname.trim();
  const email = values.email.trim();
  const phone = values.phone.trim();

  if (firstname.length < 2 || !NAME_REGEX.test(firstname)) {
    errors.firstname = 'First name must be at least 2 letters (letters only).';
  }
  if (lastname.length < 1 || !NAME_REGEX.test(lastname)) {
    errors.lastname = 'Last name must contain only letters.';
  }
  if (!EMAIL_REGEX.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }
  if (!PHONE_REGEX.test(phone)) {
    errors.phone = 'Phone number must be exactly 10 digits.';
  }
  if (!PASSWORD_REGEX.test(values.password)) {
    errors.password = 'Min 8 chars with letters, numbers & a symbol (@#$%^&+=!*?).';
  }
  if (values.confirmpassword !== values.password) {
    errors.confirmpassword = 'Passwords do not match.';
  }

  return errors;
};

export const getPasswordStrength = (password) => {
  if (!password) return { score: 0, label: '' };
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Za-z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[@#$%^&+=!*?_~-]/.test(password)) score++;
  const labels = ['Weak', 'Fair', 'Good', 'Strong'];
  return { score, label: labels[Math.max(0, score - 1)] };
};
