import { TouchableOpacity, View } from "react-native";
import TextPrimary from "components/typography/text-primary";
import InfluencerAvatar from "components/influencer-dashboard/atoms/avatar";
import Video from "react-native-video";
import PlayIcon from "assets/svgs/voice-play.svg";
import { ContentItem, ReachType, SharedContentsFilterParams } from "services/influencer/types";
import { isVideo } from "lib/utils/is-video";
import dayjs from "dayjs";

interface ContentSharedListItemProps {
    data: ContentItem;
    onAvatarPress?: (item: any) => void;
    showDate?: boolean;
    width?: number;
    height?: number;
    showImgBorder?: boolean;
    matrixValue?: ReachType | null | undefined;
}

function ContentSharedListItem({
    data,
    onAvatarPress,
    showDate = false,
    width,
    height,
    showImgBorder = false,
    matrixValue,
}: ContentSharedListItemProps) {
    const imageWidth = width || (showDate ? 165 : 116);
    const imageHeight = height || (showDate ? 240 : 190);

    const video = isVideo(data?.content_url);

    const formattedDate = dayjs(data?.share_date).format("MMM DD, YYYY");

    const borderRadius = showImgBorder ? 24 : 10;
    const borderStyle = showImgBorder
        ? {
            borderWidth: 1,
            borderColor: "#FFFFFF33",
        }
        : {};

    const matrixCount = () => {
        const mapping: Record<string, number | undefined> = {
            view: data?.view_count,
            like: data?.like_count,
            share: data?.share_count,
            comment: data?.comment_count,
        };

        return mapping[matrixValue] ?? data?.view_count;
    };

    return (
        <TouchableOpacity
            activeOpacity={0.7}
            className="relative"
            onPress={() => onAvatarPress?.(data)}
        >
            <View className="overflow-hidden mr-1.5 mb-2" style={{ width: imageWidth, height: imageHeight }}>
                <View
                    className="overflow-hidden mr-1.5 mb-2"
                    style={{
                        width: imageWidth,
                        height: imageHeight,
                        borderRadius,
                        ...borderStyle,
                    }}
                >
                    {video ? (
                        <Video
                            source={{ uri: data.content_url }}
                            style={{ width: imageWidth, height: imageHeight }}
                            resizeMode="cover"
                            muted
                            repeat
                        />
                    ) : (
                        <InfluencerAvatar
                            width={imageWidth}
                            height={imageHeight}
                            uri={data?.content_url || ""}
                        />
                    )}

                    {video && (
                        <View className="absolute inset-0 items-center justify-center">
                            <PlayIcon width={28} height={28} />
                        </View>
                    )}
                </View>

            </View>

            {showDate && data?.share_date && (
                <View className="absolute bottom-4 left-2 right-2 rounded-xl py-1 backdrop-blur">
                    <TextPrimary className="text-white text-[-1px] text-center">
                        {formattedDate}
                    </TextPrimary>
                </View>
            )}

            {!showDate && data?.view_count !== undefined && (
                <View className="absolute top-[140px] left-8 bg-white/20 w-[60px] h-[38px] rounded-[12px] items-center justify-center">
                    <TextPrimary className="text-[13px]">{matrixCount()}</TextPrimary>
                </View>
            )}
        </TouchableOpacity>
    );
}

export default ContentSharedListItem;
