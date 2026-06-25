import React, { useState } from 'react';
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
} from 'react-native';
import Colors from '../constants/Colors';
import Strings from '../constants/Strings';
import CustomButton from '../components/CustomButton';
import CustomInput from '../components/CustomInput';
import { validateMobile } from '../utils/validators';
import { sendOTP } from '../services/authService';

/**
 * Screen 1: Send OTP Screen.
 * Allows the user to enter their 10-digit mobile number and triggers the verification flow via API.
 */
const SendOtpScreen = ({ navigation }) => {
  const [mobileNumber, setMobileNumber] = useState('');
  const [validationError, setValidationError] = useState('');
  const [serverError, setServerError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSendOtp = async () => {
    // Reset errors
    setValidationError('');
    setServerError('');

    // Local validation
    if (!validateMobile(mobileNumber)) {
      setValidationError(Strings.invalidMobileError);
      return;
    }

    setIsLoading(true);
    const response = await sendOTP(mobileNumber);
    setIsLoading(false);

    if (response.success) {
      // Navigate to VerifyOtpScreen passing the mobile number
      navigation.navigate('VerifyOtpScreen', { mobileNumber });
    } else {
      // Display server error banner
      setServerError(response.error || 'Failed to send OTP. Please try again.');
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
              <Text style={styles.title}>{Strings.sendOtpTitle}</Text>
              <Text style={styles.subtitle}>{Strings.sendOtpSubtitle}</Text>
            </View>

            <View style={styles.formContainer}>
              {serverError ? (
                <View style={styles.errorBanner}>
                  <Text style={styles.errorBannerText}>{serverError}</Text>
                </View>
              ) : null}

              <View style={styles.inputRow}>
                <View style={styles.prefixContainer}>
                  <Text style={styles.prefixText}>+91</Text>
                </View>
                <View style={styles.inputWrapper}>
                  <CustomInput
                    placeholder={Strings.mobilePlaceholder}
                    keyboardType="phone-pad"
                    maxLength={10}
                    value={mobileNumber}
                    onChangeText={(text) => {
                      const numericText = text.replace(/[^0-9]/g, '');
                      setMobileNumber(numericText);
                      if (validationError) setValidationError('');
                      if (serverError) setServerError('');
                    }}
                    error={validationError}
                  />
                </View>
              </View>

              <CustomButton
                title={Strings.sendOtpButton}
                onPress={handleSendOtp}
                loading={isLoading}
                disabled={isLoading}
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
    marginBottom: 40,
    alignItems: 'flex-start',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    color: Colors.textSecondary,
    lineHeight: 22,
  },
  formContainer: {
    width: '100%',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    width: '100%',
    marginBottom: 16,
  },
  prefixContainer: {
    height: 52,
    width: 60,
    backgroundColor: Colors.lightGray,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
    marginTop: 8, // Aligns with input field (ignoring error label space)
  },
  prefixText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
  },
  inputWrapper: {
    flex: 1,
  },
  button: {
    marginTop: 10,
  },
  errorBanner: {
    backgroundColor: Colors.errorBg,
    borderColor: Colors.errorText,
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    marginBottom: 20,
    width: '100%',
  },
  errorBannerText: {
    color: Colors.errorText,
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },
});

export default SendOtpScreen;
