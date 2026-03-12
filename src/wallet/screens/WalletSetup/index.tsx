import { useEffect, useState, type ReactNode } from "react";
import { useAuth, useWallet, useWalletEmailSigner } from "@crossmint/client-sdk-react-native-ui";
import useUser from "store/user";
import { getCrossmintWalletsApi } from "wallet/WalletApi";
import { EmailVerificationModal } from "../../modals/EmailVerificationModal/EmailVerificationModal";
import useWalletLogoutStore from "store/crossmintStore";
import { OTPModal } from "../../modals/OTPModal/OTPModal";
import { Alert } from "react-native";
import Toast from "react-native-toast-message";

export interface CrossmintWalletMetadata {
  chain_type: string;
  wallet_type: string;
  address: string;
  owner: string | null;
  linked_user: string | null;
  alias: string | null;
}

export interface CrossmintWalletItem {
  walletId: string;
  provider: string;
  status: string;
  accountCount: number;
  chainType: string;
  walletSubType: string;
  signerType: string;
  onChainAddress: string;
  walletLocator: string;
  metadata: CrossmintWalletMetadata | null;
}

interface WalletSetupProps {
  children: ReactNode;
  hasNetConnection: boolean;
}

export function WalletSetup({ children, hasNetConnection }: WalletSetupProps) {
  const user = useUser((state) => state.user);
  const { status: authStatus } = useAuth();
  const { status: walletStatus, getOrCreateWallet } = useWallet();
  const { needsAuth, sendEmailWithOtp, verifyOtp, reject, } = useWalletEmailSigner();

  const [backendWallet, setBackendWallet] = useState<CrossmintWalletItem | null>(null);
  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const [showOtpInput, setShowOtpInput] = useState(true);
  const [otp, setOtp] = useState('');
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [otpStep, setOtpStep] = useState<'send' | 'verify'>('send');
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const resetOtp = () => setOtp('');
  const logoutInProgress = useWalletLogoutStore(state => state.logoutInProgress);

  console.log('hasNetConnection______________', hasNetConnection);
  console.log('needsAuth________', needsAuth)

  // Step 1: Fetch backend wallet once
  useEffect(() => {
    if (!user?.email || logoutInProgress || !hasNetConnection) return;

    console.log("Calling getCrossmintWalletsApi...");

    getCrossmintWalletsApi()
      .then((res) => {
        console.log("API RESPONSE:", res);

        if (res?.success && res.wallets?.length > 0) {
          setBackendWallet(res.wallets[0]);
        } else {
          setBackendWallet(null);
        }
      })
      .catch((err) => {
        console.log("API ERROR:", err);
        setBackendWallet(null); // ensure backendWallet is cleared on error
      });
  }, [user?.email, logoutInProgress, hasNetConnection]);

  console.log('backendWallet outside useEffect______________', backendWallet);

  // Step 2: Show Email Verification Modal instead of auto-login
  useEffect(() => {
    if (!hasNetConnection || !backendWallet) {
      setShowVerifyModal(false);
      return;
    }
    if (authStatus === "logged-out" && user?.email && !logoutInProgress) {
      setShowVerifyModal(true);
    }
  }, [backendWallet, authStatus, user?.email, logoutInProgress, hasNetConnection]);

  // Step 3: Setup SDK wallet AFTER successful OTP login
  useEffect(() => {
    console.log('authStatus______________', authStatus);
    console.log('walletStatus______________', walletStatus);
    if (
      backendWallet &&
      authStatus === "logged-in" &&
      walletStatus === "not-loaded"
    ) {
      const alias = backendWallet.metadata?.alias ?? "funding";
      const owner = backendWallet.metadata?.owner ?? undefined;
      const chain = backendWallet.chainType as "solana";
      const signerType = backendWallet.signerType as "email";

      getOrCreateWallet({
        chain,
        signer: {
          type: signerType,
          email: user?.email
        },
        ...(alias ? { alias } : {}),
        ...(owner ? { owner } : {}),
      })
        .then(() => { })
        .catch((error) => {
          console.error('getOrCreateWallet error:', JSON.stringify(error, null, 2));
          console.error('Error message:', error?.message);
        })
        .finally(() => {
          console.log('Finished wallet setup process');
        });
    }
  }, [backendWallet, authStatus, walletStatus, getOrCreateWallet]);

  const handleSendOtp = async () => {
    resetOtp();
    setIsSendingOtp(true);
    try {
      await sendEmailWithOtp();
      setShowOtpInput(true);
      setOtpStep('verify');
      Toast.show({
        type: 'success',
        text1: 'OTP sent successfully!',
        position: 'top',
        visibilityTime: 1200,
      });
    } catch (error) {
      console.log('Error sending OTP:', error);
      Toast.show({
        type: 'error',
        text1: 'Failed to send OTP. Please try again.',
        position: 'top',
        visibilityTime: 1200,
      });
    } finally {
      setIsSendingOtp(false);
    }
  };

  const handleVerify = async (enteredOtp: string) => {
    if (enteredOtp.length !== 9) {
      Alert.alert('Error', 'Please enter all 9 digits');
      return;
    }

    try {
      setIsVerifyingOtp(true);
      await verifyOtp(enteredOtp);
      Toast.show({
        type: 'success',
        text1: 'OTP Verified Successfully!',
        position: 'top',
        visibilityTime: 1200,
      });
      setShowOtpInput(false);
    } catch (error) {
      console.log('OTP Verification error:', error);
      Toast.show({
        type: 'error',
        text1: 'OTP Verification Failed',
        position: 'top',
        visibilityTime: 1200,
      });
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  return (
    <>
      {children}

      {showVerifyModal && (
        <EmailVerificationModal
          email={user?.email || ""}
          visible={showVerifyModal}
          onVerified={() => {
            setShowVerifyModal(false);
          }}
        />
      )}

      {needsAuth && (
          <OTPModal
            visible={true}
            onClose={() => {
              setShowOtpInput(false);
              setOtpStep('send');
            }}
            onVerify={handleVerify}
            onResend={handleSendOtp}
            onSendOtp={handleSendOtp}
            showSendOtp={otpStep === 'send'}
            isSendingOtp={isSendingOtp}
            digits={9}
            email={user?.email || undefined}
            isVerifying={isVerifyingOtp}
            title={otpStep === 'send' ? 'Email Verification' : 'Verify Your Email'}
            subtitle={otpStep === 'send' ? 'Please verify with OTP to complete your transfer' : `Enter the 9-digit verification code sent to ${user?.email || 'your email'}`}
          />
        )}
    </>
  );
}