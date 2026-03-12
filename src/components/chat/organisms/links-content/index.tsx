import LinkListItems, { VoiceChat } from "components/chat/molecules/link-list-items";
import TextPrimary from "components/typography/text-primary";
import { COLORS } from "lib/colors";
import { ChatItem } from "navigation/screens/chats/dummy-data";
import React, { useRef } from "react";
import { FlatList, StyleSheet, TouchableOpacity, View } from "react-native";

interface LinkContentProps {
    isSelectionMode: boolean;
    selectedLinks: VoiceChat[];
    setSelectedLinks: React.Dispatch<React.SetStateAction<VoiceChat[]>>;
    handleLinkLongPress: (item: ChatItem, position: { x: number; y: number }) => void;
    filteredLinks: ChatItem[];
}

export const LinkContent = ({
    isSelectionMode,
    selectedLinks,
    setSelectedLinks,
    handleLinkLongPress,
    filteredLinks,
}: LinkContentProps) => {

    const itemRef = useRef<View>(null);

    const toggleSelect = (chatItem: VoiceChat) => {
        setSelectedLinks(prev => {
            const exists = prev.find(v => v.id === chatItem.id);
            return exists
                ? prev.filter(v => v.id !== chatItem.id)
                : [...prev, chatItem];
        });
    };

    const renderLinkItem = ({ item }: { item: ChatItem }) => {

        return (
            <View style={styles.voiceListContent}>
                <TouchableOpacity
                    ref={itemRef}
                    activeOpacity={0.6}
                    onLongPress={() => {
                        itemRef.current?.measureInWindow((x, y, width, height) => {
                            handleLinkLongPress(item, {
                                x: x + width,
                                y,
                            });
                        });
                    }}
                    onPress={() => {
                        if (isSelectionMode) {
                            toggleSelect(item);
                        }
                    }}
                >
                    <LinkListItems
                        chat={item}
                        isSelectionMode={isSelectionMode}
                        isSelected={selectedLinks.some(v => v.id === item.id)}
                        onToggleSelect={toggleSelect}
                    />
                </TouchableOpacity>
            </View>
        );
    };

    if (filteredLinks.length === 0) {
        return (
            <View className='flex-1 items-center justify-center px-4'>
                <TextPrimary className='text-txt-dm-secondary text-center'>
                    No Links found
                </TextPrimary>
            </View>
        )
    }

    return (
        <View style={{ flex: 1 }}>
            <FlatList
                data={filteredLinks}
                keyExtractor={(item) => item.id}
                renderItem={renderLinkItem}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    voiceListContent: {
        borderBottomWidth: 0.5,
        borderColor: COLORS.brdrPrimaryLm,
    },
    emptyComponent: {
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 150,
    },
});
