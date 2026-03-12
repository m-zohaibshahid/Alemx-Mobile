import React, { useState, useEffect } from 'react';
import { Modal, View, Text, TextInput, TouchableOpacity, ActivityIndicator, StyleSheet, Alert } from 'react-native';

interface OTPModalProps {
  visible: boolean;
  onClose: () => void;
  onVerify: (otp: string) => Promise<void>;
  onResend?: () => Promise<void>;
  onSendOtp?: () => Promise<void>;
  showSendOtp?: boolean;
  digits?: number;
  email?: string;
  isVerifying?: boolean;
  isSendingOtp?: boolean;
  title?: string;
  subtitle?: string;
}

export const OTPModal: React.FC<OTPModalProps> = ({
  visible,
  onClose,
  onVerify,
  onResend,
  onSendOtp,
  showSendOtp = false,
  digits = 6,
  email,
  isVerifying = false,
  isSendingOtp = false,
  title = 'Verify Your Email',
  subtitle,
}) => {
  const [otp, setOtp] = useState('');

  useEffect(() => {
    if (!visible) setOtp('');
  }, [visible]);

  const handleVerify = async () => {
    if (otp.length !== digits) {
      Alert.alert('Error', `Please enter all ${digits} digits`);
      return;
    }
    await onVerify(otp);
  };

  const handleResend = async () => {
    setOtp('');
    if (onResend) await onResend();
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.title}>{title}</Text>
          {subtitle ? (
            <Text style={styles.subtitle}>{subtitle}</Text>
          ) : email ? (
            <Text style={styles.subtitle}>Enter the {digits}-digit code sent to {email}</Text>
          ) : null}

          {showSendOtp && onSendOtp ? (
            <TouchableOpacity
              style={styles.sendOtpButton}
              onPress={onSendOtp}
              disabled={isSendingOtp}
            >
              {isSendingOtp ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.sendOtpText}>Send OTP</Text>
              )}
            </TouchableOpacity>
          ) : (
            <>
              <View style={styles.otpContainer}>
                <TextInput
                  style={styles.otpInput}
                  placeholder={`Enter ${digits}-digit code`}
                  placeholderTextColor="#c7c5c576"
                  keyboardType="number-pad"
                  maxLength={digits}
                  value={otp}
                  onChangeText={text => setOtp(text.replace(/[^0-9]/g, '').slice(0, digits))}
                  textAlign="center"
                  autoFocus
                  selection={{ start: otp.length, end: otp.length }}
                />
              </View>

              <TouchableOpacity
                style={styles.verifyButton}
                onPress={handleVerify}
                disabled={isVerifying}
              >
                {isVerifying ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.verifyButtonText}>Verify OTP</Text>
                )}
              </TouchableOpacity>

              <View style={styles.bottomButtonContainer}>
                <TouchableOpacity onPress={onClose}>
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                {onResend && (
                  <TouchableOpacity onPress={handleResend}>
                    <Text style={styles.resendButtonText}>Resend OTP</Text>
                  </TouchableOpacity>
                )}
              </View>
            </>
          )}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    backgroundColor: '#181A2A',
    borderRadius: 20,
    padding: 24,
    width: '90%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
    color: '#D6334E',
  },
  subtitle: {
    fontSize: 14,
    color: '#fff',
    textAlign: 'center',
    marginBottom: 16,
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  otpInput: {
    width: '100%',
    height: 48,
    borderWidth: 2,
    borderColor: '#252736',
    borderRadius: 8,
    textAlign: 'center',
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    backgroundColor: '#222436',
    marginHorizontal: 6,
  },
  verifyButton: {
    backgroundColor: '#D6334E',
    height: 40,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  verifyButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  cancelButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  resendButtonText: {
    color: '#D6334E',
    fontSize: 16,
    fontWeight: '600',
  },
  bottomButtonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  sendOtpButton: {
    backgroundColor: '#D6334E',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  sendOtpText: {
    color: '#fff',
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '600',
  },
});
