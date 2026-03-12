import React, { useState, useCallback, useMemo } from 'react';
import { View, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import ScreenHeader from 'components/screen-header';
import useUser from 'store/user';
import TextPrimary from 'components/typography/text-primary';
import PopoverMenuModal, { PopoverMenuItem } from 'components/popover-menu-modal';
import DateRangePicker from 'components/ui/calendar/date-range-picker';
import FilterIcon from 'assets/svgs/calendar.svg';
import StaticsIcon from 'assets/svgs/statisticIcon.svg';
import HeartBreakIcon from 'assets/svgs/heartBreakIcon.svg';
import CalendarRedIcon from 'assets/svgs/calendarRedIcon.svg';
import useStarredUsers from 'services/user/get-starred-users';
import useReceivedStarUsers from 'services/user/get-received-star-users';
import { useDeleteStarUser } from 'services/user/delete-star-user';
import { addStarUser } from 'services/user/assign-starred-user';
import useSearchUsers from 'services/user/use-search-users';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { showSuccessToast, showErrorToast, showInfoToast } from 'lib/utils/toast';
import StarsTabContent from './components/StarsTabContent';
import StarsEmptyState from './components/StarsEmptyState';

const MAX_STARS = 5;

const Stars = ({ route }: any) => {
    const navigation = useNavigation<any>();
    const queryClient = useQueryClient();
    const user = useUser(state => state.user);
    const { data: starUsers, isLoading: isStarredLoading } = useStarredUsers();
    const { data: receivedStarUsers, isLoading: isReceivedLoading } = useReceivedStarUsers();

    // UI State
    const [isIntro, setIsIntro] = useState(route.params?.isIntro ?? true);
    const [activeTab, setActiveTab] = useState<'my' | 'received'>(route.params?.activeTab ?? 'my');
    const [searchTerm, setSearchTerm] = useState('');
    const [isCalendarVisible, setIsCalendarVisible] = useState(false);
    const [selectedRange, setSelectedRange] = useState<{ startDate: string | null; endDate: string | null }>({ startDate: null, endDate: null });

    const mutationDeleteStarUser = useDeleteStarUser();

    const {
        data: searchData,
        isLoading: isSearchLoading,
        fetchNextPage: fetchNextSearchPage,
        hasNextPage: hasNextSearchPage,
    } = useSearchUsers({ searchText: searchTerm });

    const searchResults = useMemo(() =>
        searchData?.pages?.flatMap(page => page.data?.users || []) || []
        , [searchData]);

    const [isMenuVisible, setIsMenuVisible] = useState(false);
    const [selectedUser, setSelectedUser] = useState<any>(null);
    const [menuAnchor, setMenuAnchor] = useState<{ top?: number; right?: number } | undefined>();

    const mutationAdd = useMutation({
        mutationFn: (userId: string) => addStarUser([userId]),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.getStarredUsers] });
            showSuccessToast('Star added successfully');
            setSearchTerm('');
            setActiveTab('my');
        },
        onError: (err: any) => {
            showErrorToast(err?.message || 'Failed to add star');
        }
    });

    const handleBack = () => {
        if (isIntro) {
            navigation.goBack();
        } else {
            setIsIntro(true);
        }
    };

    const handleGiveStar = () => {
        navigation.navigate('addPeople', {
            mode: 'STARRED_USERS_SETTING',
            remainingLimit: MAX_STARS - usedCount
        });
    };

    const handleOpenMenu = (event: any, user: any) => {
        const { pageY } = event.nativeEvent;
        setSelectedUser(user);
        setMenuAnchor({ top: pageY + 10, right: 20 });
        setIsMenuVisible(true);
    };

    const handleRemoveStar = () => {
        if (selectedUser) {
            const pid = selectedUser.profile?.user_id || selectedUser.user_id;
            mutationDeleteStarUser.mutate(pid);
            setIsMenuVisible(false);
        }
    };

    const handleStatics = () => {
        if (selectedUser) {
            setIsMenuVisible(false);
            navigation.navigate('StarStatistic', { user: selectedUser });
        }
    };

    const handleRangeSelect = (range: { startDate: string | null; endDate: string | null }) => {
        setSelectedRange(range);
        setIsCalendarVisible(false);
    };

    const handleClearRange = () => {
        setSelectedRange({ startDate: null, endDate: null });
    };
    
    const handleProfilePress = (pid: string) => {
        if (!pid) return;

        if (String(user?.user_id) === String(pid)) {
            navigation.navigate('MyProfile', {
                screen: 'Profile',
                params: { sentContactEmail: false }
            });
        } else {
            navigation.navigate('PublicProfile', {
                screen: 'Profile',
                params: { id: String(pid) }
            });
        }
    };

    const handleItemAction = (event: any, item: any) => {
        if (activeTab === 'received' && searchTerm.length === 0) {
            // navigation.navigate('StarStatistic', { user: item });
            showInfoToast('Feature Comming Soon...');
        } else {
            handleOpenMenu(event, item);
        }

    };

    const usedCount = useMemo(() => starUsers?.count || starUsers?.users?.length || 0, [starUsers]);
    const availableCount = useMemo(() => usedCount, [usedCount]);

    const myStarredUserIds = useMemo(() =>
        new Set((starUsers?.users || []).map(u => u.profile?.user_id))
        , [starUsers]);

    const currentData = useMemo(() => {
        if (activeTab === 'received') {
            if (searchTerm.length > 0) {
                return searchResults;
            }
            return receivedStarUsers?.users || [];
        }
        if (activeTab === 'my') {
            return starUsers?.users || [];
        }
        return [];
    }, [activeTab, searchResults, starUsers, receivedStarUsers, searchTerm]);

    const menuItems: PopoverMenuItem[] = [
        {
            icon: <HeartBreakIcon width={18} height={18} color="#FF8000" />,
            text: 'Remove star',
            textColor: 'white',
            onPress: handleRemoveStar,
        },
        {
            icon: <StaticsIcon width={18} height={18} color="#FF8000" />,
            text: 'Show statistic',
            textColor: 'white',
            // onPress: handleStatics,
            onPress: () => {
                showInfoToast('Feature Comming Soong...');
            },
        },
    ];

    const isFilterActive = useMemo(() => !!(selectedRange.startDate && selectedRange.endDate), [selectedRange]);

    return (
        <SafeAreaView className="flex-1 bg-[#181A2A]" edges={['bottom', 'left', 'right']}>

            <ScreenHeader
                title="Stars"
                customHandle={handleBack}
                rightElement={
                    activeTab === 'received' ? (
                        <TouchableOpacity
                            onPress={() => setIsCalendarVisible(true)}
                            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                        >
                            {isFilterActive ? <CalendarRedIcon width={24} height={24} color={isFilterActive ? '#FF4D67' : 'white'} /> : <FilterIcon width={24} height={24} color={isFilterActive ? '#FF4D67' : 'white'} />}
                        </TouchableOpacity>
                    ) : null
                }
            />

            {isIntro ? (
                <StarsEmptyState
                    availableCount={availableCount}
                    onGiveStarPress={() => setIsIntro(false)}
                    isLoading={isStarredLoading}
                />
            ) : (
                <>
                    <View className="flex-row items-center px-5 mt-4">
                        <TouchableOpacity
                            className={`px-4 py-2 rounded-xl ${activeTab === 'my' ? 'bg-[#212332]' : ''}`}
                            onPress={() => setActiveTab('my')}
                        >
                            <TextPrimary className={`text-center text-[15px] font-semibold ${activeTab === 'my' ? 'text-white' : 'text-[#FFFFFF66]'}`}>
                                My stars
                            </TextPrimary>
                        </TouchableOpacity>
                        <View className="w-2" />
                        <TouchableOpacity
                            className={`px-4 py-1.5 rounded-xl ${activeTab === 'received' ? 'bg-[#2D2E3E]' : ''}`}
                            onPress={() => setActiveTab('received')}
                        >
                            <TextPrimary className={`text-center text-[15px] font-semibold ${activeTab === 'received' ? 'text-white' : 'text-[#FFFFFF66]'}`}>
                                Recieved stars
                            </TextPrimary>
                        </TouchableOpacity>
                    </View>

                    <StarsTabContent
                        activeTab={activeTab}
                        searchTerm={searchTerm}
                        setSearchTerm={setSearchTerm}
                        usedCount={usedCount}
                        availableCount={availableCount}
                        data={currentData}
                        myStarredUserIds={myStarredUserIds}
                        isLoading={isStarredLoading || isReceivedLoading || isSearchLoading}
                        onItemActionPress={handleItemAction}
                        onStarPress={(uid: string) => mutationAdd.mutate(uid)}
                        onProfilePress={handleProfilePress}
                        onFilterPress={() => setIsCalendarVisible(true)}
                        onGiveStarPress={handleGiveStar}
                        selectedRange={selectedRange}
                        onClearRange={handleClearRange}
                    />
                </>
            )}

            <PopoverMenuModal
                visible={isMenuVisible}
                onClose={() => setIsMenuVisible(false)}
                items={menuItems}
                anchor={menuAnchor}
                minWidth={180}
                backgroundColor="rgba(31, 34, 38, 0.95)"
            />

            <DateRangePicker
                visible={isCalendarVisible}
                onClose={() => setIsCalendarVisible(false)}
                onSelectRange={handleRangeSelect}
            />
        </SafeAreaView>
    );
};

export default Stars;