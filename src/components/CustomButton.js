import React from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  Platform,
} from 'react-native';
import Colors from '../constants/Colors';

/**
 * Reusable Custom Button component with loading and disabled states.
 * 
 * @param {Object} props
 * @param {string} props.title - Text to display on the button.
 * @param {function} props.onPress - Callback when button is pressed.
 * @param {boolean} [props.loading=false] - Show loading indicator instead of text.
 * @param {boolean} [props.disabled=false] - Disable button interactions and style.
 * @param {Object} [props.style] - Custom container style overrides.
 * @param {Object} [props.textStyle] - Custom text style overrides.
 */
const CustomButton = ({
  title,
  onPress,
  loading = false,
  disabled = false,
  style,
  textStyle,
}) => {
  const isButtonDisabled = disabled || loading;

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      disabled={isButtonDisabled}
      accessibilityRole="button"
      accessibilityState={{ disabled: isButtonDisabled, busy: loading }}
      accessibilityLabel={title}
      style={[
        styles.button,
        isButtonDisabled ? styles.buttonDisabled : styles.buttonEnabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={Colors.white} />
      ) : (
        <Text
          style={[
            styles.text,
            isButtonDisabled ? styles.textDisabled : styles.textEnabled,
            textStyle,
          ]}
        >
          {title}
        </Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    height: 52,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    width: '100%',
    marginVertical: 10,
    ...Platform.select({
      ios: {
        shadowColor: Colors.shadow,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  buttonEnabled: {
    backgroundColor: Colors.primary,
  },
  buttonDisabled: {
    backgroundColor: Colors.disabled,
    elevation: 0, // No shadow for disabled state on Android
  },
  text: {
    fontSize: 16,
    fontWeight: '600',
  },
  textEnabled: {
    color: Colors.white,
  },
  textDisabled: {
    color: Colors.disabledText,
  },
});

export default CustomButton;
