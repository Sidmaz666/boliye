import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import React from 'react';
import { ActivityIndicator, StyleSheet, Text, TextStyle, TouchableOpacity, View, ViewStyle } from 'react-native';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  icon?: string;
  iconPosition?: 'left' | 'right';
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  style,
  textStyle,
  icon,
  iconPosition = 'left',
}: ButtonProps) {
  const colorScheme = useColorScheme();
  const isDisabled = disabled || loading;

  const getButtonStyle = (): ViewStyle => {
    const baseStyle: ViewStyle = {
      ...styles.button,
      opacity: isDisabled ? 0.5 : 1,
      backgroundColor: undefined, // Clear any default background
    };

    switch (variant) {
      case 'primary':
        return {
          ...baseStyle,
          backgroundColor: '#fff',
          borderWidth: 0,
        };
      case 'secondary':
        // Secondary buttons should have a visible background for contrast
        const bgColor = colorScheme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : '#fff';
        return {
          ...baseStyle,
          backgroundColor: bgColor,
          borderWidth: 1,
          borderColor: Colors[colorScheme ?? 'light'].tint,
        };
      case 'danger':
        return {
          ...baseStyle,
          backgroundColor: '#dc3545',
          borderWidth: 0,
        };
      default:
        return baseStyle;
    }
  };

  const getTextStyle = (): TextStyle => {
    const baseStyle: TextStyle = styles.buttonText;

    if (variant === 'primary') {
      // Primary buttons have white background - use black text
      return {
        ...baseStyle,
        color: '#11181C',
      };
    }

    if (variant === 'secondary') {
      // Secondary buttons have white/light background - use black text
      return {
        ...baseStyle,
        color: colorScheme === 'dark' ? '#fff' : '#11181C',
      };
    }

    // Danger buttons have red background - use white text
    return {
      ...baseStyle,
      color: '#fff',
    };
  };

  const buttonStyle = getButtonStyle();
  const computedTextStyle = getTextStyle();

  // Ensure backgroundColor, borderWidth, and text color are never overridden
  const finalButtonStyle = {
    ...buttonStyle,
    ...style,
    backgroundColor: buttonStyle.backgroundColor, // Force our backgroundColor
    borderWidth: buttonStyle.borderWidth !== undefined ? buttonStyle.borderWidth : undefined, // Preserve borderWidth
    borderColor: buttonStyle.borderColor, // Preserve borderColor
  };

  const finalTextStyle = {
    ...computedTextStyle,
    ...textStyle,
    color: computedTextStyle.color, // Force our text color
  };

  return (
    <TouchableOpacity
      style={finalButtonStyle}
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.7}
    >
      {loading ? (
        <ActivityIndicator 
          color={
            variant === 'primary' 
              ? '#11181C' 
              : variant === 'secondary' 
                ? (colorScheme === 'dark' ? '#fff' : '#11181C') 
                : '#fff'
          } 
        />
      ) : (
        <View style={styles.buttonContent}>
          {icon && iconPosition === 'left' && (
            <MaterialIcons 
              name={icon as any} 
              size={20} 
              color={computedTextStyle.color} 
              style={styles.iconLeft}
            />
          )}
          <Text style={finalTextStyle}>{title}</Text>
          {icon && iconPosition === 'right' && (
            <MaterialIcons 
              name={icon as any} 
              size={20} 
              color={computedTextStyle.color} 
              style={styles.iconRight}
            />
          )}
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 52,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  iconLeft: {
    marginRight: -4,
  },
  iconRight: {
    marginLeft: -4,
  },
});
