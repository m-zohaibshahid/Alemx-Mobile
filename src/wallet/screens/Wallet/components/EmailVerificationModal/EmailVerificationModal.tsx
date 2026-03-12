import React, { useState, useRef, useEffect } from 'react';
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
import { useForm, useFieldArray } from 'react-hook-form';
import OTPInput from 'components/form/otp-input';
import Toast from 'react-native-toast-message';

interface EmailVerificationModalProps {
  email: string;
  visible: boolean;
  onClose: () => void;
  onVerified: () => void;
}

export const EmailVerificationModal: React.FC<EmailVerificationModalProps> = ({
  email,
  visible,
  onClose,
  onVerified
}) => {
  const { crossmintAuth, createAuthSession } = useCrossmintAuth();

  const { control, watch, reset, setFocus } = useForm({
    defaultValues: { codeArray: Array(6).fill({ code: '' }) } 
  });

  const { fields } = useFieldArray({ name: 'codeArray', control });
  const otpValues = watch('codeArray');

  const [otpSent, setOtpSent] = useState(false);
  const [emailId, setEmailId] = useState("");
  const [isPending, setIsPending] = useState(false);

  useEffect(() => {
    if (!visible) {
      reset({ codeArray: Array(6).fill({ code: '' }) });
      setOtpSent(false);
      setEmailId("");
      setIsPending(false);
      setEmailId('');
    }
  }, [visible]);

  const sendOtp = async () => {
    setIsPending(true);
    reset({ codeArray: Array(6).fill({ code: '' }) });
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
      setTimeout(() => setFocus('codeArray.0.code'), 200);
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
    const otpCode = otpValues.map(i => i.code).join('');
    if (otpCode.length !== 6) {
      Alert.alert('Error', 'Please enter the complete 6-digit OTP');
      return;
    }

    setIsPending(true);
    try {
      const oneTimeSecret = await crossmintAuth?.confirmEmailOtp(email, emailId, otpCode);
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
      reset({ codeArray: Array(6).fill({ code: '' }) });
      setFocus('codeArray.0.code');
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

              <TouchableOpacity
                style={styles.cancelButton}
                onPress={onClose}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <Text style={styles.title}>Enter Verification Code</Text>
              <Text style={styles.emailText}>Code sent to: {email}</Text>

              <View style={styles.otpContainer}>
                {fields.map((field, index) => (
                  <OTPInput
                    key={field.id}
                    width={34}
                    height={44}
                    spacing={3}
                    borderWidth={1}
                    borderRadius={8}
                    textAlign="center"
                    backgroundColor="#27293a"
                    fontWeight="600"
                    color="#fff"
                    fontSize={20}
                    control={control}
                    name={`codeArray.${index}.code`}
                    focusNext={() => index < fields.length - 1 && setFocus(`codeArray.${index + 1}.code`)}
                    focusPrevious={() => index > 0 && setFocus(`codeArray.${index - 1}.code`)}
                  />
                ))}
              </View>

              <TouchableOpacity
                style={[
                  styles.button,
                  styles.primaryButton,
                ]}
                onPress={verifyOtp}
                disabled={isPending || otpValues.map(i => i.code).join('').length !== 6}
              >
                {isPending ? (
                  <ActivityIndicator color="#fff" size="small" />
                ) : (
                  <Text style={styles.buttonText}>Verify OTP</Text>
                )}
              </TouchableOpacity>

              <View style={styles.otpActions}>

                <TouchableOpacity
                  onPress={onClose}
                >
                  <Text style={styles.cancelText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={sendOtp}
                  disabled={isPending}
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
    marginTop: 16,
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
    marginBottom: 20,
  },
  otpBox: {
    width: 42,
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
