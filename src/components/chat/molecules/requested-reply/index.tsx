import { Avatar } from "components/chat/atoms/avatar";
import TextSecondary from "components/typography/text-secondary";
import { View } from "react-native";

type RequestedReplyProps = {
    name: string;
    avatarUri?: string;
    width?: number;
};

export function RequestedReply({
    name,
    avatarUri,
    width = 340,
}: RequestedReplyProps) {
    return (
        <View
            className={`flex flex-row items-center rounded-2xl border border-white/5 bg-[#0CA96F]/15 backdrop-blur-md pt-3 pr-5 pb-3 pl-5 gap-4`}
            style={{ width }}
        >
            <View style={{ borderRadius: 19, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.10)' }}>
                <Avatar
                    uri={avatarUri}
                    size={38}
                />
            </View>
            <TextSecondary className="text-white/90 font-inter text-[14px] font-medium text-center">
                {name} requests reply
            </TextSecondary>
        </View>
    );
}
