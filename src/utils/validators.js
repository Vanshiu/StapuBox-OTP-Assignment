/**
 * Utility functions for form and input validations.
 */

/**
 * Validates whether a mobile number is a valid 10-digit Indian mobile number.
 * @param {string} mobile - The mobile number string.
 * @returns {boolean} True if valid, false otherwise.
 */
export const validateMobile = (mobile) => {
  if (!mobile) return false;
  // Cleans whitespace and checks if it contains exactly 10 digits, starting with 6-9
  const cleanMobile = mobile.trim();
  const mobileRegex = /^[6-9]\d{9}$/;
  return mobileRegex.test(cleanMobile);
};

/**
 * Validates whether the OTP is a valid 4-digit numeric code.
 * @param {string} otp - The OTP string.
 * @returns {boolean} True if valid, false otherwise.
 */
export const validateOTP = (otp) => {
  if (!otp) return false;
  const cleanOtp = otp.trim();
  const otpRegex = /^\d{4}$/;
  return otpRegex.test(cleanOtp);
};
