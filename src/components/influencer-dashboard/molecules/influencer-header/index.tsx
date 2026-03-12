import { View } from "react-native";
import { COLORS } from "lib/colors";
import TextPrimary from "components/typography/text-primary";
import IconButton from "components/icon-button";
import BackArrowIcon from "assets/svgs/backArrowIcon.svg";
import CalenderIcon from "assets/svgs/influncer-calender.svg";
import { useNavigation } from "@react-navigation/native";
import Divider from "components/influencer-dashboard/atoms/divider";

interface InfluncerHeaderProps {
    headerText?: string;
    showCalenderIcon?: boolean;
    onCalenderPress?: () => void;
    showBorder?: boolean;
}

function InfluencerHeader({
    headerText,
    onCalenderPress,
    showCalenderIcon = false,
    showBorder = true,
}: InfluncerHeaderProps) {
    const navigation = useNavigation();
    const handleBack = () => {
        navigation.goBack();
    };

    return (
        <View>
            <View className="flex-row items-center justify-between">
                <IconButton onPress={handleBack}>
                    <BackArrowIcon width={18} height={18} color={COLORS.white} />
                </IconButton>
                <TextPrimary className="text-xl">{headerText}</TextPrimary>
                {showCalenderIcon ? (
                    <IconButton onPress={onCalenderPress}>
                        <CalenderIcon width={24} height={23} />
                    </IconButton>
                ) : (
                    <View />
                )}
            </View>
            {showBorder && (
                <Divider />
            )}
        </View>
    )
}

export default InfluencerHeader;
