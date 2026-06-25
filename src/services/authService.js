import apiClient from './api';

/**
 * Helper function to parse Axios/network error responses into user-friendly messages.
 * Caters for timeouts, offline status, 400, 401, 404, 500 status codes, etc.
 * 
 * @param {Object} error - The caught error object.
 * @returns {string} Error description string.
 */
const parseApiError = (error) => {
  if (error.response) {
    // The request was made and the server responded with a status code
    // that falls out of the range of 2xx
    const { status, data } = error.response;
    const serverMessage = data?.message || data?.error || 'An unexpected response was returned by the server.';

    switch (status) {
      case 400:
        return serverMessage; // Custom validation or domain error from backend
      case 401:
        return 'Unauthorized: Invalid or missing API Token. Please check your Config.js setup.';
      case 404:
        return 'Not Found: The requested service could not be located.';
      case 500:
        return 'Server Error: An internal error occurred on the server. Please try again later.';
      default:
        return `Server Error (${status}): ${serverMessage}`;
    }
  } else if (error.request) {
    // The request was made but no response was received
    if (error.code === 'ECONNABORTED' || error.message?.toLowerCase().includes('timeout')) {
      return 'Request Timeout: The server took too long to respond. Please check your network speed.';
    }
    return 'Network Error: Cannot connect to the server. Please check your internet connection.';
  } else {
    // Something happened in setting up the request that triggered an Error
    return `Error: ${error.message}`;
  }
};

/**
 * Sends OTP to a mobile number.
 * POST /sendOtp
 * Body: { "mobile": mobile }
 * 
 * @param {string} mobile - 10-digit mobile number
 * @returns {Promise<{success: boolean, data?: any, error?: string}>}
 */
export const sendOTP = async (mobile) => {
  try {
    const response = await apiClient.post('/sendOtp', { mobile });
    return { success: true, data: response.data };
  } catch (error) {
    return { success: false, error: parseApiError(error) };
  }
};

/**
 * Verifies OTP sent to a mobile number.
 * POST /verifyOtp?mobile=xxxxx&otp=1234
 * 
 * @param {string} mobile - 10-digit mobile number
 * @param {string} otp - 4-digit OTP code
 * @returns {Promise<{success: boolean, data?: any, error?: string}>}
 */
export const verifyOTP = async (mobile, otp) => {
  try {
    const response = await apiClient.post('/verifyOtp', null, {
      params: { mobile, otp },
    });
    return { success: true, data: response.data };
  } catch (error) {
    return { success: false, error: parseApiError(error) };
  }
};

/**
 * Resends OTP to a mobile number.
 * POST /resendOtp?mobile=xxxxx
 * 
 * @param {string} mobile - 10-digit mobile number
 * @returns {Promise<{success: boolean, data?: any, error?: string}>}
 */
export const resendOTP = async (mobile) => {
  try {
    const response = await apiClient.post('/resendOtp', null, {
      params: { mobile },
    });
    return { success: true, data: response.data };
  } catch (error) {
    return { success: false, error: parseApiError(error) };
  }
};
