import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  SafeAreaView,
  TouchableWithoutFeedback,
  Keyboard,
  TouchableOpacity,
} from 'react-native';
import SmsRetriever from 'react-native-sms-retriever';
import Colors from '../constants/Colors';
import Strings from '../constants/Strings';
import CustomButton from '../components/CustomButton';
import OTPInput from '../components/OTPInput';
import { validateOTP } from '../utils/validators';
import { verifyOTP, resendOTP } from '../services/authService';

/**
 * Screen 2: Verify OTP Screen.
 * Enhanced verification screen supporting Android SMS auto-read via SMS Retriever API.
 */
const VerifyOtpScreen = ({ route, navigation }) => {
  const { mobileNumber = '' } = route.params || {};
  const [otp, setOtp] = useState('');
  const [validationError, setValidationError] = useState('');
  const [serverError, setServerError] = useState('');
  const [serverSuccess, setServerSuccess] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [hasAutoSubmitted, setHasAutoSubmitted] = useState(false);
  
  // Resend and Timer States
  const [timerCount, setTimerCount] = useState(60);
  const [isResending, setIsResending] = useState(false);
  const [resendFeedback, setResendFeedback] = useState(null); // { type: 'success' | 'error', message: string }

  // Timeout reference for navigation transition
  const navigateTimeoutRef = useRef(null);

  // 60-second Countdown timer effect
  useEffect(() => {
    if (timerCount === 0) return;

    const intervalId = setInterval(() => {
      setTimerCount((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(intervalId);
  }, [timerCount]);

  // Clean up any pending navigation transitions on unmount
  useEffect(() => {
    return () => {
      if (navigateTimeoutRef.current) {
        clearTimeout(navigateTimeoutRef.current);
      }
    };
  }, []);

  const handleVerifyOtp = useCallback(async (otpToVerify = otp) => {
    // Reset statuses
    setValidationError('');
    setServerError('');
    setServerSuccess('');
    setResendFeedback(null);

    // Local validation
    if (!validateOTP(otpToVerify)) {
      setValidationError(Strings.invalidOtpError);
      return;
    }

    setIsVerifying(true);
    const response = await verifyOTP(mobileNumber, otpToVerify);
    setIsVerifying(false);

    if (response.success) {
      setServerSuccess('Mobile number verified successfully!');
      navigateTimeoutRef.current = setTimeout(() => {
        navigation.navigate('SendOtpScreen');
      }, 2000);
    } else {
      setServerError(response.error || 'Verification failed. Please try again.');
    }
  }, [mobileNumber, otp, navigation]);

  // Auto-submit OTP effect when all 4 digits are entered
  useEffect(() => {
    if (otp.length === 4 && !isVerifying && !hasAutoSubmitted) {
      setHasAutoSubmitted(true);
      handleVerifyOtp(otp);
    }
  }, [otp, isVerifying, hasAutoSubmitted, handleVerifyOtp]);

  const handleOtpChange = useCallback((text) => {
    setOtp(text);
    setValidationError('');
    setServerError('');
    
    // Reset auto-submit lock immediately when user modifies input
    if (text.length < 4) {
      setHasAutoSubmitted(false);
    }
  }, []);

  // SMS Retriever Listener Hook (Android Only)
  useEffect(() => {
    if (Platform.OS !== 'android') return;

    const startSmsListener = async () => {
      try {
        const registered = await SmsRetriever.startSmsRetriever();
        if (registered) {
          SmsRetriever.addSmsListener((event) => {
            if (event && event.message) {
              // Extract the first 4-digit OTP from message using regex
              const otpRegex = /(\d{4})/;
              const match = event.message.match(otpRegex);
              if (match && match[1]) {
                const extractedOtp = match[1];
                handleOtpChange(extractedOtp);
                // Clean up listener immediately after successful retrieval
                SmsRetriever.removeSmsListener();
              }
            }
          });
        }
      } catch (error) {
        // Console error logging only for debugging, no UI disruption or user alerts
        console.log('Failed to start SMS Retriever:', error);
      }
    };

    startSmsListener();

    // Clean up listener on screen unmount to prevent memory leaks
    return () => {
      try {
        SmsRetriever.removeSmsListener();
      } catch (error) {
        console.log('Failed to remove SMS listener:', error);
      }
    };
  }, [handleOtpChange]);

  const handleChangeNumber = () => {
    navigation.goBack();
  };

  const handleResendOtp = async () => {
    setServerError('');
    setServerSuccess('');
    setIsResending(true);
    setResendFeedback(null);

    const response = await resendOTP(mobileNumber);
    setIsResending(false);

    if (response.success) {
      setResendFeedback({
        type: 'success',
        message: 'OTP resent successfully.',
      });
      // Restart the 60s countdown timer
      setTimerCount(60);
    } else {
      setResendFeedback({
        type: 'error',
        message: response.error || 'Failed to resend OTP.',
      });
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.keyboardAvoid}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <ScrollView
            contentContainerStyle={styles.scrollContainer}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.headerContainer}>
              <Text style={styles.title}>{Strings.verifyOtpTitle}</Text>
              <View style={styles.subtitleContainer}>
                <Text style={styles.subtitle}>
                  {Strings.verifyOtpSubtitle}
                  <Text style={styles.highlightText}>+91 {mobileNumber}</Text>
                </Text>
                <TouchableOpacity
                  onPress={handleChangeNumber}
                  style={styles.changeNumberButton}
                  activeOpacity={0.7}
                >
                  <Text style={styles.changeNumberText}>
                    {Strings.changeNumber}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.formContainer}>
              {serverError ? (
                <View style={[styles.banner, styles.errorBanner]}>
                  <Text style={[styles.bannerText, styles.errorBannerText]}>
                    {serverError}
                  </Text>
                </View>
              ) : null}

              {serverSuccess ? (
                <View style={[styles.banner, styles.successBanner]}>
                  <Text style={[styles.bannerText, styles.successBannerText]}>
                    {serverSuccess}
                  </Text>
                </View>
              ) : null}

              <OTPInput
                value={otp}
                onChangeText={handleOtpChange}
                error={!!validationError || !!serverError}
              />

              {validationError ? (
                <Text style={styles.inlineErrorText}>{validationError}</Text>
              ) : null}

              <View style={styles.footerContainer}>
                {timerCount > 0 ? (
                  <Text style={styles.timerPlaceholder}>
                    Resend OTP in <Text style={styles.timerHighlight}>{timerCount}s</Text>
                  </Text>
                ) : (
                  <TouchableOpacity
                    onPress={handleResendOtp}
                    disabled={isResending || isVerifying}
                    style={styles.resendButton}
                    activeOpacity={0.7}
                  >
                    <Text style={[
                      styles.resendButtonText,
                      (isResending || isVerifying) && styles.resendButtonDisabled
                    ]}>
                      {Strings.resendButton}
                    </Text>
                  </TouchableOpacity>
                )}

                {isResending ? (
                  <Text style={styles.resendFeedbackLoading}>Resending verification code...</Text>
                ) : resendFeedback ? (
                  <Text style={[
                    styles.resendFeedbackText,
                    resendFeedback.type === 'error' ? styles.resendFeedbackError : styles.resendFeedbackSuccess
                  ]}>
                    {resendFeedback.message}
                  </Text>
                ) : null}
              </View>

              <CustomButton
                title={Strings.verifyOtpButton}
                onPress={() => handleVerifyOtp(otp)}
                loading={isVerifying}
                disabled={isVerifying || isResending || otp.length < 4}
                style={styles.button}
              />
            </View>
          </ScrollView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  keyboardAvoid: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
    paddingHorizontal: 24,
    justifyContent: 'center',
  },
  headerContainer: {
    marginBottom: 30,
    alignItems: 'flex-start',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 10,
  },
  subtitleContainer: {
    width: '100%',
  },
  subtitle: {
    fontSize: 15,
    color: Colors.textSecondary,
    lineHeight: 22,
  },
  highlightText: {
    color: Colors.text,
    fontWeight: '600',
  },
  changeNumberButton: {
    marginTop: 6,
  },
  changeNumberText: {
    fontSize: 14,
    color: Colors.primary,
    fontWeight: '600',
  },
  formContainer: {
    width: '100%',
  },
  banner: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    marginBottom: 20,
    width: '100%',
  },
  bannerText: {
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },
  errorBanner: {
    backgroundColor: Colors.errorBg,
    borderColor: Colors.errorText,
  },
  errorBannerText: {
    color: Colors.errorText,
  },
  successBanner: {
    backgroundColor: '#ECFDF5', // Emerald 50
    borderColor: '#059669', // Emerald 600
  },
  successBannerText: {
    color: '#059669',
  },
  inlineErrorText: {
    fontSize: 14,
    color: Colors.errorText,
    textAlign: 'center',
    marginBottom: 16,
    fontWeight: '500',
  },
  footerContainer: {
    alignItems: 'center',
    marginVertical: 16,
    minHeight: 80, // Prevent layout jumps when status changes
  },
  timerPlaceholder: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  timerHighlight: {
    fontWeight: '600',
    color: Colors.primary,
  },
  resendButton: {
    paddingVertical: 6,
    paddingHorizontal: 16,
  },
  resendButtonText: {
    color: Colors.primary,
    fontWeight: '600',
    fontSize: 14,
  },
  resendButtonDisabled: {
    color: Colors.disabledText,
  },
  resendFeedbackLoading: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 6,
    fontStyle: 'italic',
  },
  resendFeedbackText: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 6,
    textAlign: 'center',
  },
  resendFeedbackSuccess: {
    color: '#059669',
  },
  resendFeedbackError: {
    color: Colors.errorText,
  },
  button: {
    marginTop: 10,
  },
});

export default VerifyOtpScreen;
