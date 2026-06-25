import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import Colors from '../constants/Colors';

/**
 * Reusable Custom Input component with label, error status, and focus styles.
 * 
 * @param {Object} props
 * @param {string} [props.label] - Input label text.
 * @param {string} [props.placeholder] - Placeholder text.
 * @param {string} [props.keyboardType='default'] - Keyboard type.
 * @param {number} [props.maxLength] - Maximum length of text.
 * @param {string} [props.error] - Validation error message to display.
 * @param {string} [props.value] - Controlled input value.
 * @param {function} [props.onChangeText] - Callback when text changes.
 */
const CustomInput = ({
  label,
  placeholder,
  keyboardType = 'default',
  maxLength,
  error,
  value,
  onChangeText,
  ...restProps
}) => {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View style={styles.container}>
      {label && <Text style={styles.label}>{label}</Text>}
      <View
        style={[
          styles.inputContainer,
          isFocused && styles.inputFocused,
          error ? styles.inputError : null,
        ]}
      >
        <TextInput
          style={styles.input}
          placeholder={placeholder}
          placeholderTextColor={Colors.textMuted}
          keyboardType={keyboardType}
          maxLength={maxLength}
          value={value}
          onChangeText={onChangeText}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          underlineColorAndroid="transparent"
          accessibilityLabel={label || placeholder}
          accessibilityState={{ error: !!error }}
          {...restProps}
        />
      </View>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    marginVertical: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.textSecondary,
    marginBottom: 6,
    paddingLeft: 2,
  },
  inputContainer: {
    height: 52,
    backgroundColor: Colors.lightGray,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: 12,
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  inputFocused: {
    borderColor: Colors.primary,
    backgroundColor: Colors.white,
  },
  inputError: {
    borderColor: Colors.errorText,
    backgroundColor: Colors.errorBg,
  },
  input: {
    fontSize: 16,
    color: Colors.text,
    padding: 0, // Resets default padding for input text on Android
    height: '100%',
  },
  errorText: {
    fontSize: 12,
    color: Colors.errorText,
    marginTop: 4,
    paddingLeft: 2,
  },
});

export default CustomInput;
