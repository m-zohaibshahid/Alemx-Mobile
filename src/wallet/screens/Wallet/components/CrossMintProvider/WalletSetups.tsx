import { useEffect, useState, useRef, type ReactNode } from "react";
import { useAuth, useWallet } from "@crossmint/client-sdk-react-native-ui";
import useUser from "store/user";
import { getCrossmintWalletsApi } from "wallet/WalletApi";
import { EmailVerificationModal } from "../EmailVerificationModal/EmailVerificationModal";
import { AppTouchable, AppText, AppView } from '@app/wallet/common/components';
import ActiveWalletSvg from 'assets/svgs/wallet/active_wallet.svg';
import { useAppButton } from '@app/wallet/common/components/AppButton/useAppButton';
import { DigitalAssetsSkeleton } from "../DigitalAssetsTab/DigitalAssetsSkeleton";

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

export function WalletSetup({ children }: { children: ReactNode }) {
  const user = useUser((state) => state.user);
  const { status: authStatus } = useAuth();
  const { wallet: crossmintWallet, status: walletStatus, getOrCreateWallet } = useWallet();

  const [backendWallet, setBackendWallet] = useState<CrossmintWalletItem | null>(null);
  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const [showActivateButton, setShowActivateButton] = useState(false);
  const isSettingUpRef = useRef(false);
  const hasSetupRef = useRef(false);
  const { containerProps, textProps } = useAppButton({ type: 'primary' });

  // Step 1: Fetch backend wallet once
  useEffect(() => {
    getCrossmintWalletsApi()
      .then((res) => {
        if (res.success && res.wallets.length > 0) {
          setBackendWallet(res.wallets[0]);
        }
      })
      .catch(() => {});
  }, []);

  // Step 2: Show Email Verification Modal instead of auto-login
  useEffect(() => {
    if (backendWallet && authStatus === "logged-out" && user?.email) {
      setShowVerifyModal(true);
      setShowActivateButton(false);
    }
  }, [backendWallet, authStatus, user?.email]);

  // Step 3: Setup SDK wallet AFTER successful OTP login
  useEffect(() => {
    if (
      backendWallet &&
      authStatus === "logged-in" &&
      walletStatus === "not-loaded" &&
      !isSettingUpRef.current &&
      !hasSetupRef.current
    ) {
      const alias = backendWallet.metadata?.alias ?? "funding";
      const owner = backendWallet.metadata?.owner ?? undefined;
      const chain = backendWallet.chainType as "solana";
      const signerType = backendWallet.signerType as "email";

      isSettingUpRef.current = true;
      hasSetupRef.current = true;

      getOrCreateWallet({
        chain,
        signer: { type: signerType },
        ...(alias ? { alias } : {}),
        ...(owner ? { owner } : {}),
      })
        .then(() => {})
        .catch(() => {
          hasSetupRef.current = false;
        })
        .finally(() => {
          isSettingUpRef.current = false;
        });
    }
  }, [backendWallet, authStatus, walletStatus, getOrCreateWallet]);

  // Debug logs
  useEffect(() => {
    // ...existing code...
  }, [authStatus, walletStatus, backendWallet, crossmintWallet]);

  // Handler for ACTIVATE YOUR WALLET button
  const handleActivateWallet = () => {
    setShowVerifyModal(true);
    setShowActivateButton(false);
  };

  return (
    <>
      {/* Show skeleton in background when modal is open */}
      {showVerifyModal && <DigitalAssetsSkeleton />}

      {/* Show EmailVerificationModal when needed */}
      {showVerifyModal && (
        <EmailVerificationModal
          email={user?.email || ""}
          visible={showVerifyModal}
          onClose={() => {
            setShowVerifyModal(false);
            setShowActivateButton(true);
          }}
          onVerified={() => {
            setShowVerifyModal(false);
            setShowActivateButton(false);
          }}
        />
      )}

      {/* Show ACTIVATE YOUR WALLET button in center when modal is closed and user cancelled */}
      {showActivateButton && !showVerifyModal && (
        <AppView flex={1} alignItems="center" justifyContent="center">
          <AppTouchable
            onPress={handleActivateWallet}
            width={220}
            marginTop={16}
            flexDirection="row"
            alignItems="center"
            justifyContent="center"
            {...containerProps}
          >
            <ActiveWalletSvg width={20} height={20} style={{ marginRight: 5 }} />
            <AppText textStyle="medium_14_20" textAlign="center" {...textProps}>
              ACTIVATE YOUR WALLET
            </AppText>
          </AppTouchable>
        </AppView>
      )}

      {/* Render children only if not showing skeleton/modal/activate button */}
      {!showVerifyModal && !showActivateButton && children}
    </>
  );
}
