import React, { useState, useEffect } from 'react';
import {
  ActivityIndicator,
  Modal,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Alert,
  StyleSheet
} from 'react-native';
import { useCrossmintAuth } from '@crossmint/client-sdk-react-native-ui';
import Toast from 'react-native-toast-message';

interface EmailVerificationModalProps {
  email: string;
  visible: boolean;
  onVerified: () => void;
}

export const EmailVerificationModal: React.FC<EmailVerificationModalProps> = ({
  email,
  visible,
  onVerified
}) => {
  const { crossmintAuth, createAuthSession } = useCrossmintAuth();

  const [otp, setOtp] = useState('');

  const [otpSent, setOtpSent] = useState(false);
  const [emailId, setEmailId] = useState("");
  const [isPending, setIsPending] = useState(false);

  useEffect(() => {
    if (!visible) {
      setOtp('');
      setOtpSent(false);
      setEmailId("");
      setIsPending(false);
    }
  }, [visible]);

  const sendOtp = async () => {
    setIsPending(true);
    setOtp('');
    try {
      const res = await crossmintAuth?.sendEmailOtp(email);
      setEmailId(res.emailId);
      setOtpSent(true);
      Toast.show({
        type: 'success',
        text1: 'OTP sent successfully!',
        position: 'top',
        visibilityTime: 1200,
      });
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: 'Failed to send OTP. Please try again.',
        position: 'top',
        visibilityTime: 1200,
      });
    } finally {
      setIsPending(false);
    }
  };

  const verifyOtp = async () => {
    if (otp.length !== 6) {
      Alert.alert('Error', 'Please enter the complete 6-digit OTP');
      return;
    }

    setIsPending(true);
    try {
      const oneTimeSecret = await crossmintAuth?.confirmEmailOtp(email, emailId, otp);
      if (oneTimeSecret) {
        await createAuthSession(oneTimeSecret);
        onVerified();
      } else {
        Alert.alert("Error", "Verification failed. Please try again.");
      }
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: 'Invalid OTP. Please try again.',
        position: 'top',
        visibilityTime: 1500,
      });
      setOtp('');
    } finally {
      setIsPending(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          {!otpSent ? (
            <>
              <Text style={styles.title}>Verify Your Email</Text>
              <Text style={styles.emailText}>Email: {email}</Text>
              <Text style={styles.infoText}>
                We'll send a 6-digit verification code to your email
              </Text>

              <TouchableOpacity
                style={[styles.button, styles.primaryButton]}
                onPress={sendOtp}
                disabled={isPending}
              >
                {isPending ? (
                  <ActivityIndicator color="#fff" size="small" />
                ) : (
                  <Text style={styles.buttonText}>Send OTP</Text>
                )}
              </TouchableOpacity>
            </>
          ) : (
            <>
              <Text style={styles.title}>Enter Verification Code</Text>
              <Text style={styles.emailText}>Code sent to: {email}</Text>

              <View style={styles.otpContainer}>
                <TextInput
                  style={styles.otpBox}
                  placeholder="Enter 6-digit code"
                  placeholderTextColor="#c7c5c576"
                  keyboardType="number-pad"
                  maxLength={6}
                  value={otp}
                  onChangeText={text => setOtp(text.replace(/[^0-9]/g, '').slice(0, 6))}
                  textAlign="center"
                  autoFocus
                  selection={{ start: otp.length, end: otp.length }}
                />
              </View>

              <TouchableOpacity
                style={[
                  styles.verifyButton,
                  styles.primaryButton,
                ]}
                onPress={verifyOtp}
                disabled={isPending || otp.length !== 6}
              >
                {isPending ? (
                  <ActivityIndicator color="#fff" size="small" />
                ) : (
                  <Text style={styles.buttonText}>Verify OTP</Text>
                )}
              </TouchableOpacity>

              <View style={styles.otpActions}>

                <TouchableOpacity
                  onPress={() => setOtpSent(false)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.cancelText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={sendOtp}
                  disabled={isPending}
                  activeOpacity={0.7}
                >
                  <Text style={styles.linkText}>Resend Code</Text>
                </TouchableOpacity>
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
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    backgroundColor: '#181A2A',
    padding: 24,
    borderRadius: 12,
    width: 340,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#252736',
  },
  title: {
    fontSize: 20,
    marginBottom: 12,
    color: '#D6334E',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  emailText: {
    marginBottom: 16,
    color: '#fff',
    textAlign: 'center',
    fontSize: 14,
  },
  infoText: {
    color: '#aaa',
    textAlign: 'center',
    marginBottom: 20,
    fontSize: 14,
  },
  button: {
    padding: 12,
    borderRadius: 8,
    width: '100%',
    alignItems: 'center',
  },
  verifyButton: {
    padding: 12,
    borderRadius: 8,
    width: '100%',
    alignItems: 'center',
    marginTop: 18,
  },
  primaryButton: {
    backgroundColor: '#D6334E',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  cancelButton: {
    marginTop: 12,
  },
  cancelText: {
    color: '#fff',
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    marginTop: 10,
  },
  otpBox: {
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
  otpBoxFilled: {
    borderColor: '#D6334E',
  },
  otpActions: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: 16,
  },
  linkText: {
    color: '#D6334E',
    fontSize: 14,
    fontWeight: '500',
  },
});
