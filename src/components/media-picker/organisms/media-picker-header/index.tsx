import React, { FC } from 'react';
import { View, TouchableOpacity, TextInput, StyleSheet } from 'react-native';
import CloseIcon from 'assets/svgs/close.svg';
import SearchIcon from 'assets/svgs/search.svg';
import BackArrowIcon from 'assets/svgs/backArrowIcon.svg';
import TextPrimary from 'components/typography/text-primary';
import type { MediaPickerTab } from '../../types';

export interface MediaPickerHeaderProps {
    visible: boolean;
    isSearchVisible: boolean;
    onClose: () => void;
    searchQuery: string;
    onSearchQueryChange: (text: string) => void;
    onSearchDismiss: () => void;
    onSearchOpen: () => void;
    selectedTab: MediaPickerTab;
}

const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingVertical: 0
    },
    backButton: {
        backgroundColor: '#FFFFFF0D',
        borderRadius: 100,
        height: 30,
        width: 30,
        justifyContent: 'center',
        alignItems: 'center',
    },
    searchInputContainer: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#1c2034',
        borderRadius: 100,
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderWidth: 1,
        borderColor: '#007AFF',
    },
    searchIcon: {
        marginRight: 8,
    },
    searchInput: {
        flex: 1,
        color: '#FFFFFF',
        fontSize: 16,
        paddingVertical: 10,
    },
    cancelButton: {
        paddingHorizontal: 12,
        paddingVertical: 8,
    },
    cancelButtonText: {
        color: '#FFFFFF',
        fontSize: 15,
    },
    headerTitle: {
        color: '#FFFFFF',
        fontSize: 20,
        textAlign: 'center',
    },
    searchButton: {
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyHeader: {
        width: 40,
        height: 40,
    },
});

export const MediaPickerHeader: FC<MediaPickerHeaderProps> = ({
    visible,
    isSearchVisible,
    onClose,
    searchQuery,
    onSearchQueryChange,
    onSearchDismiss,
    onSearchOpen,
    selectedTab,
    walletSubView,
    setWalletSubView,
}) => {
    if (!visible) return null;

    const handleBack = () => {
        if (selectedTab && walletSubView !== "main") {
            setWalletSubView('main')
        } else {
            onClose()
        }
    }

    return (
        <View style={styles.header}>
            {!isSearchVisible && (
                <TouchableOpacity onPress={handleBack} style={styles.backButton}>
                    {selectedTab && walletSubView !== "main" ? (
                        <BackArrowIcon width={16} height={16} color="#FFFFFF" />
                    ) : (
                        <CloseIcon width={16} height={16} color="#FFFFFF" />
                    )}

                </TouchableOpacity>
            )}

            {isSearchVisible && selectedTab !== 'Gallery' && selectedTab !== 'Wallet' ? (
                <>
                    <View style={styles.searchInputContainer}>
                        <View style={styles.searchIcon}>
                            <SearchIcon width={24} height={24} color="#FFFFFF" />
                        </View>
                        <TextInput
                            style={styles.searchInput}
                            placeholder="Search..."
                            placeholderTextColor="#8E8E93"
                            value={searchQuery}
                            onChangeText={onSearchQueryChange}
                            autoFocus={true}
                        />
                    </View>
                    <TouchableOpacity
                        onPress={onSearchDismiss}
                        style={styles.cancelButton}
                        activeOpacity={0.7}
                    >
                        <TextPrimary style={styles.cancelButtonText}>Cancel</TextPrimary>
                    </TouchableOpacity>
                </>
            ) : selectedTab !== 'Gallery' && selectedTab !== 'Wallet' ? (
                <>
                    <TextPrimary style={styles.headerTitle}>{selectedTab}</TextPrimary>
                    <TouchableOpacity
                        onPress={onSearchOpen}
                        style={styles.searchButton}
                        activeOpacity={0.7}
                    >
                        <SearchIcon width={24} height={24} color="#FFFFFF" />
                    </TouchableOpacity>
                </>
            ) : (
                <>
                    <TextPrimary style={styles.headerTitle}>{selectedTab && walletSubView !== "main" ? "Choose token" : selectedTab}</TextPrimary>
                    <View style={styles.emptyHeader} />
                </>
            )}
        </View>
    );
};
