import TextSecondary from 'components/typography/text-secondary';
import { TouchableOpacity, View } from 'react-native';

type PaidChatOptionsProps = {
    onRepliesPress?: () => void;
};

export function PaidChatOptions({ onRepliesPress }: PaidChatOptionsProps) {
    return (
        <View className='bg-[#131420] border-b border-white/5 py-2 px-5 flex-row items-center justify-between'>
            <TextSecondary className='overflow-hidden text-ellipsis text-white/80 font-inter text-[13px] font-normal leading-[140%]'>
                Paid options:
            </TextSecondary>
            <View className='flex-row gap-4 items-center'>
                <TouchableOpacity activeOpacity={0.7}>
                    <TextSecondary className='overflow-hidden text-ellipsis text-white/80 font-inter text-[13px] font-normal leading-[140%]'>
                        Messages - 44
                    </TextSecondary>
                </TouchableOpacity>
                <View style={{ width: 2, height: 17, backgroundColor: '#33304A' }} />
                <TouchableOpacity activeOpacity={0.7} onPress={onRepliesPress}>
                    <TextSecondary className='overflow-hidden text-ellipsis text-white/80 font-inter text-[13px] font-normal leading-[140%]'>
                        Replies - 2
                    </TextSecondary>
                </TouchableOpacity>
            </View>
        </View>
    );
}
