import React, { useCallback } from "react";
import { View, TouchableOpacity, ScrollView, StyleSheet } from "react-native";
import { BottomSheetModal, BottomSheetBackdropProps } from "@gorhom/bottom-sheet";
import SheetBackrop from "components/bottom-sheets/sheet-backdrop";
import { Avatar } from "components/chat/atoms/avatar";
import TextPrimary from "components/typography/text-primary";
import TextSecondary from "components/typography/text-secondary";
import CloseIcon from 'assets/svgs/gray-cross-icon.svg';
import { COLORS } from "lib/colors";
import MessangerIcon from "assets/svgs/messanger-icon.svg";
import { BottomSheetScrollView } from "@gorhom/bottom-sheet";
import CopyIcon from "assets/svgs/copyText.svg";
import FolderIcon from "assets/svgs/folder.svg";
import HideIcon from "assets/svgs/hide.svg";

type ChatItem = {
    avatar: string;
    name: string;
};

type SocialItem = {
    id: number;
    name: string;
    image: any;
};

interface SocialMediaModalProps {
    chats: ChatItem[];
}

const socialIconData = [
    {
        id: 1,
        name: 'AirDrop',
        image: require('assets/images/AirDrop.png'),
    },
    {
        id: 2,
        name: 'Messages',
        image: require('assets/images/Messages.png'),
    },
    {
        id: 3,
        name: 'Mail',
        image: require('assets/images/Mail.png'),
    },
    {
        id: 4,
        name: 'Notes',
        image: require('assets/images/Notes.png'),
    },
    {
        id: 5,
        name: 'Reminders',
        image: require('assets/images/reminders.png'),
    },
];

const SocialMediaModal = React.forwardRef<BottomSheetModal, SocialMediaModalProps>(
    (props, ref) => {
        const { chats } = props;
        const bottomSheetRef = ref as React.RefObject<BottomSheetModal>;

        const renderBackdrop = useCallback(
            (props: BottomSheetBackdropProps) => <SheetBackrop {...props} />,
            []
        );

        const renderHeader = () => (
            <View style={styles.headerContainer}>
                <View style={styles.imageContainer}>
                    <Avatar
                        uri={
                            'https://image-processor-storage.s3.us-west-2.amazonaws.com/images/3cf61c1011912a2173ea4dfa260f1108/halo-of-neon-ring-illuminated-in-the-stunning-landscape-of-yosemite.jpg'
                        }
                        size={55}
                        className="rounded-[0.25rem]"
                    />
                    <View style={styles.textContainer}>
                        <TextPrimary className="text-base">3 photos AlemX</TextPrimary>
                        <TextSecondary className="text-sm">alemx.io</TextSecondary>
                    </View>
                </View>
                <TouchableOpacity
                    style={styles.closeCircle}
                    onPress={() => bottomSheetRef.current?.dismiss()}
                >
                    <CloseIcon width={13} height={13} />
                </TouchableOpacity>
            </View>
        );

        const renderAvatarItem = (item: ChatItem) => (
            <TouchableOpacity style={styles.itemContainer}>
                <View style={styles.avatarWrapper}>
                    <Avatar uri={item.avatar} size={63} />
                    <View style={styles.messangerWrapper}>
                        <MessangerIcon width={22} height={22} />
                    </View>
                </View>
                <View style={styles.itemText}>
                    <TextPrimary className="text-sm text-center" numberOfLines={2} ellipsizeMode="tail">
                        {item.name}
                    </TextPrimary>
                </View>
            </TouchableOpacity>
        );

        const renderListItem = ({ item }: { item: SocialItem }) => (
            <TouchableOpacity style={styles.socialItemContainer}>
                <View style={styles.avatarWrapper}>
                    <Avatar uri={item.image} size={63} className="rounded-[12px]" />
                </View>
                <View style={styles.itemText}>
                    <TextPrimary className="text-sm text-center" numberOfLines={2} ellipsizeMode="tail">
                        {item.name}
                    </TextPrimary>
                </View>
            </TouchableOpacity>
        );

        const renderScrollItem = () => {
            return (
                <>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false}
                    >
                        {chats.map((item) => renderAvatarItem(item))}
                    </ScrollView>

                    <View style={styles.divider} />

                    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                        {socialIconData.map((item) => renderListItem({ item }))}
                    </ScrollView>
                </>
            )
        }

        const renderFooterItems = () => {
            return (
                <View style={styles.footerContainer}>
                    <View style={styles.firstIconContainer}>
                        <TouchableOpacity style={styles.iconBox}>
                            <TextPrimary className="text-lg">Copy</TextPrimary>
                            <CopyIcon width={33} height={33} />
                        </TouchableOpacity>
                        <View style={styles.bottomBorder} />
                        <TouchableOpacity style={styles.iconBox}>
                            <TextPrimary className="text-lg">Save to Files</TextPrimary>
                            <FolderIcon width={33} height={33} />
                        </TouchableOpacity>
                        <View style={styles.bottomBorder} />
                        <TouchableOpacity style={styles.iconBox}>
                            <TextPrimary className="text-lg">Print</TextPrimary>
                            <CopyIcon width={33} height={33} />
                        </TouchableOpacity>
                    </View>

                    <View style={styles.firstIconContainer}>
                        <TouchableOpacity style={styles.iconBox}>
                            <TextPrimary className="text-lg">Add to Shared Album</TextPrimary>
                            <CopyIcon width={33} height={33} />
                        </TouchableOpacity>
                        <View style={styles.bottomBorder} />

                        <TouchableOpacity style={styles.iconBox}>
                            <TextPrimary className="text-lg">Add to Album</TextPrimary>
                            <FolderIcon width={33} height={33} />
                        </TouchableOpacity>
                        <View style={styles.bottomBorder} />

                        <TouchableOpacity style={styles.iconBox}>
                            <TextPrimary className="text-lg">Duplicate</TextPrimary>
                            <CopyIcon width={33} height={33} />
                        </TouchableOpacity>
                        <View style={styles.bottomBorder} />

                        <TouchableOpacity style={styles.iconBox}>
                            <TextPrimary className="text-lg">Hide</TextPrimary>
                            <CopyIcon width={33} height={33} />
                        </TouchableOpacity>
                        <View style={styles.bottomBorder} />

                        <TouchableOpacity style={styles.iconBox}>
                            <TextPrimary className="text-lg">Slideshow</TextPrimary>
                            <HideIcon width={33} height={33} />
                        </TouchableOpacity>
                    </View>
                </View>
            )
        }

        return (
            <BottomSheetModal
                ref={ref}
                index={0}
                handleComponent={null}
                snapPoints={["50%"]}
                backgroundStyle={styles.sheetContaoner}
                backdropComponent={renderBackdrop}
            >
                {renderHeader()}

                <BottomSheetScrollView
                    contentContainerStyle={{ paddingVertical: 16 }}
                    showsVerticalScrollIndicator={false}
                >
                    {renderScrollItem()}
                    {renderFooterItems()}
                </BottomSheetScrollView>
            </BottomSheetModal>
        );
    });

export default SocialMediaModal;

const styles = StyleSheet.create({
    sheetContaoner: {
        backgroundColor: "rgba(37, 37, 36, 0.99)",
        borderTopLeftRadius: 10,
        borderTopRightRadius: 10,
    },
    headerContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        backgroundColor: 'rgba(37, 37, 36, 0.95)',
        borderBottomWidth: 0.5,
        borderColor: COLORS.brdrPrimaryLm,
        paddingHorizontal: 16,
        height: 90,
        paddingTop: 16,
        borderTopLeftRadius: 10,
        borderTopRightRadius: 10,
    },
    imageContainer: {
        flexDirection: 'row',
        gap: 14,
    },
    textContainer: {
        marginTop: -2,
    },
    closeCircle: {
        width: 32,
        height: 32,
        backgroundColor: COLORS.gray45,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
    },
    itemContainer: {
        alignItems: 'center',
        marginRight: 14,
        left: 16,
        marginTop: 10,
        marginBottom: 16,
    },
    socialItemContainer: {
        alignItems: 'center',
        paddingVertical: 12,
        marginRight: 24,
        left: 16,
        marginTop: 12,
    },
    itemText: {
        flex: 1,
        marginTop: 6,
        maxWidth: 80,
        textAlign: 'center',
    },
    avatarWrapper: {
        width: 63,
        height: 63,
    },
    messangerWrapper: {
        position: 'absolute',
        bottom: 0,
        right: -10,
        width: 22,
        height: 22,
        justifyContent: 'center',
        alignItems: 'center',
    },
    listItemContainer: {
        padding: 12,
        marginBottom: 8,
        backgroundColor: '#222',
        borderRadius: 8,
    },
    divider: {
        borderBottomWidth: 0.5,
        borderColor: COLORS.brdrPrimaryLm,
    },
    firstIconContainer: {
        width: 368,
        backgroundColor: COLORS.gray45,
        borderRadius: 10,
        alignSelf: 'center',
        marginTop: 14,
    },
    iconBox: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        padding: 12,

    },
    bottomBorder: {
        height: 0.7,
        backgroundColor: COLORS.gray50,
    },
    footerContainer: {
        marginBottom: 20,
    },
});
