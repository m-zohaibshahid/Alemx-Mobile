import {
    CrossmintProvider,
    CrossmintAuthProvider,
    CrossmintWalletProvider,
} from "@crossmint/client-sdk-react-native-ui";
import { CROSSMINT_API_KEY } from '@env';
import { useCrossmintWallets } from "wallet/useCrossmintWalletApi";

type ProvidersProps = {
    children: React.ReactNode;
};

export default function CrossmintProviders({ children }: ProvidersProps) {
    // const { data } = useCrossmintWallets();
    // const chain = data?.wallets?.[0].chainType || "solana";
    // const alias = data?.wallets?.[0].metadata?.alias || "funding";

    // console.log("CrossmintProviders - chain:______", chain, "alias:______", alias);
    // console.log("CrossmintProviders - data:______", data);
    const apiKey = CROSSMINT_API_KEY;

    if (apiKey == null) {
        throw new Error("CROSSMINT_API_KEY is not set");
    }

    return (
        <CrossmintProvider
            apiKey={apiKey}>
            <CrossmintAuthProvider>
                <CrossmintWalletProvider
                    // createOnLogin={{
                    //     chain: chain,
                    //     signer: {
                    //         type: "email",
                    //     },
                    //     alias: alias,
                    // }}
                >
                    {children}
                </CrossmintWalletProvider>
            </CrossmintAuthProvider>
        </CrossmintProvider>
    );
}
