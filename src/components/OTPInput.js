import React, { useRef, useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import Colors from '../constants/Colors';

/**
 * OTPInput component with 4 separate input boxes.
 * Handles automatic focus shifting, backspace back-tracking, numeric validation,
 * and high-hit-target touch areas.
 * 
 * @param {Object} props
 * @param {string} props.value - 4-character OTP string.
 * @param {function} props.onChangeText - Callback returning the new OTP string.
 * @param {boolean} [props.error=false] - Apply error styling if true.
 */
const OTPInput = ({ value = '', onChangeText, error = false }) => {
  const [focusedIndex, setFocusedIndex] = useState(-1);
  
  // Refs for each of the 4 inputs
  const inputRefs = [
    useRef(null),
    useRef(null),
    useRef(null),
    useRef(null),
  ];

  // Convert the 4-char string to an array of size 4
  const otpArray = [
    value[0] || '',
    value[1] || '',
    value[2] || '',
    value[3] || '',
  ];

  const handleChangeText = (text, index) => {
    // Keep only numeric characters
    const cleaned = text.replace(/[^0-9]/g, '');
    
    if (cleaned === '') {
      // Character deleted
      const newOtpArray = [...otpArray];
      newOtpArray[index] = '';
      onChangeText(newOtpArray.join(''));
      return;
    }

    // Take the last digit entered (to allow replacement of existing digit)
    const digit = cleaned.slice(-1);
    const newOtpArray = [...otpArray];
    newOtpArray[index] = digit;
    
    const newOtp = newOtpArray.join('');
    onChangeText(newOtp);

    // Focus next box if entered digit successfully
    if (index < 3 && digit) {
      inputRefs[index + 1].current.focus();
    }
  };

  const handleKeyPress = (e, index) => {
    if (e.nativeEvent.key === 'Backspace') {
      // If current field is empty and we press backspace, go to previous field and clear it
      if (!otpArray[index] && index > 0) {
        const prevIndex = index - 1;
        const newOtpArray = [...otpArray];
        newOtpArray[prevIndex] = '';
        onChangeText(newOtpArray.join(''));
        inputRefs[prevIndex].current.focus();
      }
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.boxesContainer}>
        {otpArray.map((digit, index) => {
          const isFocused = focusedIndex === index;
          return (
            <View
              key={index}
              style={[
                styles.box,
                isFocused && styles.boxFocused,
                error && styles.boxError,
              ]}
            >
              <TextInput
                ref={inputRefs[index]}
                style={styles.input}
                value={digit}
                onChangeText={(text) => handleChangeText(text, index)}
                onKeyPress={(e) => handleKeyPress(e, index)}
                onFocus={() => setFocusedIndex(index)}
                onBlur={() => setFocusedIndex(-1)}
                keyboardType="number-pad"
                maxLength={2} // Allow 2 so we can capture the second character and replace the first
                selectTextOnFocus={true}
                underlineColorAndroid="transparent"
                textAlign="center"
                accessibilityLabel={`Digit ${index + 1}`}
                accessibilityState={{ error }}
              />
            </View>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 20,
    width: '100%',
  },
  boxesContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '80%',
    maxWidth: 280,
  },
  box: {
    width: 56,
    height: 60,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.lightGray,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  boxFocused: {
    borderColor: Colors.primary,
    backgroundColor: Colors.white,
    // Subtle shadow for focus depth
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 1,
  },
  boxError: {
    borderColor: Colors.errorText,
    backgroundColor: Colors.errorBg,
  },
  input: {
    width: '100%',
    height: '100%',
    fontSize: 22,
    fontWeight: '700',
    color: Colors.text,
    padding: 0, // Resets native OS padding
    textAlign: 'center',
  },
});

export default OTPInput;
