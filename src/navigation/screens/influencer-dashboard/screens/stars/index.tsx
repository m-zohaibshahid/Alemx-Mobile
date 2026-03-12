import React, { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import dayjs from 'dayjs';
import type { MyProfileStackScreenProps } from 'types/navigation';
import CustomFilterTabs from 'components/influencer-dashboard/molecules/custom-filter-tab';
import StarsContent from 'components/influencer-dashboard/organisms/stars-content';
import InfluencerHeader from 'components/influencer-dashboard/molecules/influencer-header';
import DateRangePickerModal from 'components/influencer-dashboard/molecules/date-picker-model';
import TextPrimary from 'components/typography/text-primary';
import { useStarsByCountry } from 'services/influencer';
import useStarredUsers from 'services/user/get-starred-users';

interface StarredUser {
    id: string;
    name: string;
    title: string;
    imageUrl: string;
    isStarred: boolean;
}

interface ReceivedStar {
    id: string;
    user: {
        name: string;
        title: string;
        imageUrl: string;
    };
    date: string;
    isStarred: boolean;
}

interface StarsDataExtended {
    receivedStats: {
        total: number;
        change: string;
        isPositive: boolean;
    };
    givenStats: {
        total: number;
        change: string;
        isPositive: boolean;
    };
    starredUsers: StarredUser[];
    receivedStars: ReceivedStar[];
    starsReceivedByCountries: { country: string; count: number }[];
    totalStarCount: number;
}

const receivedStatsAll = {
    total: 81.74,
    change: '+12.9%',
    isPositive: true,
};

const receivedStatsYear = {
    total: 81.74,
    change: '+12.9%',
    isPositive: true,
};

const receivedStatsMonth = {
    total: 12.45,
    change: '+5.3%',
    isPositive: true,
};

const givenStatsAll = {
    total: 45.32,
    change: '+8.5%',
    isPositive: true,
};

const givenStatsYear = {
    total: 45.32,
    change: '+8.5%',
    isPositive: true,
};

const givenStatsMonth = {
    total: 7.82,
    change: '+3.2%',
    isPositive: true,
};

const starredUsersAll = [
    {
        id: '1',
        name: 'Lina Tarek',
        title: 'Web3 Community Lead',
        imageUrl: 'https://i.pravatar.cc/150?img=1',
        isStarred: true,
    },
    {
        id: '2',
        name: 'Carlos Mendes',
        title: 'Blockchain Advisor',
        imageUrl: 'https://i.pravatar.cc/150?img=2',
        isStarred: true,
    },
    {
        id: '3',
        name: 'Yuki Nakamoto',
        title: 'Smart Contract Architect',
        imageUrl: 'https://i.pravatar.cc/150?img=3',
        isStarred: true,
    },
    {
        id: '4',
        name: 'Alex Skidanov',
        title: 'NEAR Co-Founder',
        imageUrl: 'https://i.pravatar.cc/150?img=4',
        isStarred: true,
    },
    {
        id: '5',
        name: 'Omar Farouk',
        title: 'Product Designer',
        imageUrl: 'https://i.pravatar.cc/150?img=5',
        isStarred: true,
    },
];

const starredUsersYear = [
    {
        id: '1',
        name: 'Lina Tarek',
        title: 'Web3 Community Lead',
        imageUrl: 'https://i.pravatar.cc/150?img=1',
        isStarred: true,
    },
    {
        id: '2',
        name: 'Carlos Mendes',
        title: 'Blockchain Advisor',
        imageUrl: 'https://i.pravatar.cc/150?img=2',
        isStarred: true,
    },
    {
        id: '3',
        name: 'Yuki Nakamoto',
        title: 'Smart Contract Architect',
        imageUrl: 'https://i.pravatar.cc/150?img=3',
        isStarred: true,
    },
    {
        id: '4',
        name: 'Alex Skidanov',
        title: 'NEAR Co-Founder',
        imageUrl: 'https://i.pravatar.cc/150?img=4',
        isStarred: true,
    },
];

const starredUsersMonth = [
    {
        id: '1',
        name: 'Lina Tarek',
        title: 'Web3 Community Lead',
        imageUrl: 'https://i.pravatar.cc/150?img=1',
        isStarred: true,
    },
    {
        id: '2',
        name: 'Carlos Mendes',
        title: 'Blockchain Advisor',
        imageUrl: 'https://i.pravatar.cc/150?img=2',
        isStarred: true,
    },
];

const receivedStarsAll = [
    {
        id: '1',
        user: {
            name: 'Lina Tarek',
            title: 'Web3 Community Lead',
            imageUrl: 'https://i.pravatar.cc/150?img=1',
        },
        date: 'Today',
        isStarred: false,
    },
    {
        id: '2',
        user: {
            name: 'Carlos Mendes',
            title: 'Blockchain Advisor',
            imageUrl: 'https://i.pravatar.cc/150?img=2',
        },
        date: 'Yesterday',
        isStarred: false,
    },
    {
        id: '3',
        user: {
            name: 'Yuki Nakamoto',
            title: 'Smart Contract Architect',
            imageUrl: 'https://i.pravatar.cc/150?img=3',
        },
        date: 'May 31',
        isStarred: true,
    },
    {
        id: '4',
        user: {
            name: 'Alex Skidanov',
            title: 'NEAR Co-Founder',
            imageUrl: 'https://i.pravatar.cc/150?img=4',
        },
        date: 'May 31',
        isStarred: false,
    },
];

const receivedStarsYear = [
    {
        id: '1',
        user: {
            name: 'Lina Tarek',
            title: 'Web3 Community Lead',
            imageUrl: 'https://i.pravatar.cc/150?img=1',
        },
        date: 'Today',
        isStarred: false,
    },
    {
        id: '2',
        user: {
            name: 'Carlos Mendes',
            title: 'Blockchain Advisor',
            imageUrl: 'https://i.pravatar.cc/150?img=2',
        },
        date: 'Yesterday',
        isStarred: false,
    },
    {
        id: '3',
        user: {
            name: 'Yuki Nakamoto',
            title: 'Smart Contract Architect',
            imageUrl: 'https://i.pravatar.cc/150?img=3',
        },
        date: 'May 31',
        isStarred: true,
    },
    {
        id: '4',
        user: {
            name: 'Alex Skidanov',
            title: 'NEAR Co-Founder',
            imageUrl: 'https://i.pravatar.cc/150?img=4',
        },
        date: 'May 31',
        isStarred: false,
    },
];

const receivedStarsMonth = [
    {
        id: '1',
        user: {
            name: 'Lina Tarek',
            title: 'Web3 Community Lead',
            imageUrl: 'https://i.pravatar.cc/150?img=1',
        },
        date: 'Today',
        isStarred: false,
    },
];

const starsReceivedByCountriesAll = [
    { country: 'Azerbaijan', count: 6 },
    { country: 'UK', count: 4 },
    { country: 'Dubai', count: 2 },
];

const starsReceivedByCountriesYear = [
    { country: 'Azerbaijan', count: 6 },
    { country: 'UK', count: 4 },
    { country: 'Dubai', count: 2 },
];

const starsReceivedByCountriesMonth = [
    { country: 'Azerbaijan', count: 3 },
    { country: 'UK', count: 2 },
];

const totalStarCountAll = 12;
const totalStarCountYear = 12;
const totalStarCountMonth = 5;

const StarsScreen = ({ route }: MyProfileStackScreenProps<'StarsScreen'>) => {
    const navigation = useNavigation<MyProfileStackScreenProps<'StarsScreen'>['navigation']>();
    const incomingFilter = (route as any)?.params?.filter;

    const mapFilterToTab = (f?: string) => {
        switch (f) {
            case 'this_year':
                return 'year';
            case 'this_month':
                return 'month';
            case 'all_time':
            default:
                return 'all';
        }
    };

    const [activeTab, setActiveTab] = useState(mapFilterToTab(incomingFilter));
    const [isDatePickerVisible, setIsDatePickerVisible] = useState(false);
    const [customRange, setCustomRange] = useState<{ startDate: string; endDate: string } | null>(null);
    const [starsTab, setStarsTab] = useState<'my-stars' | 'received-stars'>('my-stars');
    const [searchQuery, setSearchQuery] = useState('');
    const [currentData, setCurrentData] = useState<StarsDataExtended>({
        receivedStats: receivedStatsAll,
        givenStats: givenStatsAll,
        starredUsers: starredUsersAll,
        receivedStars: receivedStarsAll,
        starsReceivedByCountries: starsReceivedByCountriesAll,
        totalStarCount: totalStarCountAll,
    });
    const { data: starsByCountryData, isLoading: starsLoading, } = useStarsByCountry();
    console.log('starsByCountryData', starsByCountryData)
    const handleTabChange = (tab: string) => {
        setActiveTab(tab);

        switch (tab) {
            case 'year':
                setCurrentData({
                    receivedStats: receivedStatsYear,
                    givenStats: givenStatsYear,
                    starredUsers: starredUsersYear,
                    receivedStars: receivedStarsYear,
                    starsReceivedByCountries: starsReceivedByCountriesYear,
                    totalStarCount: totalStarCountYear,
                });
                break;
            case 'month':
                setCurrentData({
                    receivedStats: receivedStatsMonth,
                    givenStats: givenStatsMonth,
                    starredUsers: starredUsersMonth,
                    receivedStars: receivedStarsMonth,
                    starsReceivedByCountries: starsReceivedByCountriesMonth,
                    totalStarCount: totalStarCountMonth,
                });
                break;
            case 'all':
            default:
                setCurrentData({
                    receivedStats: receivedStatsAll,
                    givenStats: givenStatsAll,
                    starredUsers: starredUsersAll,
                    receivedStars: receivedStarsAll,
                    starsReceivedByCountries: starsReceivedByCountriesAll,
                    totalStarCount: totalStarCountAll,
                });
                break;
        }
    };
    const totalStars = starsByCountryData?.items.reduce((sum, c) => sum + c.count, 0) ?? 0;
    const handleUserPress = (userId: string) => {
        console.log('User pressed:', userId);

        let user = currentData.starredUsers.find(u => u.id === userId);

        if (!user) {
            const receivedStar = currentData.receivedStars.find(s => s.id === userId);
            if (receivedStar) {
                navigation.navigate('StarredUserDetailScreen', {
                    userId: receivedStar.id,
                    userName: receivedStar.user.name,
                    userTitle: receivedStar.user.title,
                    userImage: receivedStar.user.imageUrl,
                    isStarred: receivedStar.isStarred,
                });
                return;
            }
        }

        if (user) {
            navigation.navigate('StarredUserDetailScreen', {
                userId: user.id,
                userName: user.name,
                userTitle: user.title,
                userImage: user.imageUrl,
                isStarred: user.isStarred,
            });
        }
    };

    const barChartDataAll = [
        { value: 100, label: 'Jan', frontColor: '#FF3F5F', labelTextStyle: { color: '#9CA3AF', fontSize: 10 } },
        { value: 120, label: 'Feb', frontColor: '#FF3F5F', labelTextStyle: { color: '#9CA3AF', fontSize: 10 } },
        { value: 50, label: 'Mar', frontColor: '#FF3F5F', labelTextStyle: { color: '#9CA3AF', fontSize: 10 } },
        { value: 180, label: 'Apr', frontColor: '#FF3F5F', labelTextStyle: { color: '#9CA3AF', fontSize: 10 } },
        { value: 110, label: 'May', frontColor: '#FF3F5F', labelTextStyle: { color: '#9CA3AF', fontSize: 10 } },
        { value: 65, label: 'Jun', frontColor: '#6B7280', labelTextStyle: { color: '#9CA3AF', fontSize: 10 } },
        { value: 60, label: 'Jul', frontColor: '#6B7280', labelTextStyle: { color: '#9CA3AF', fontSize: 10 } },
        { value: 80, label: 'Aug', frontColor: '#6B7280', labelTextStyle: { color: '#9CA3AF', fontSize: 10 } },
        { value: 160, label: 'Sep', frontColor: '#6B7280', labelTextStyle: { color: '#9CA3AF', fontSize: 10 } },
        { value: 90, label: 'Oct', frontColor: '#6B7280', labelTextStyle: { color: '#9CA3AF', fontSize: 10 } },
        { value: 110, label: 'Nov', frontColor: '#6B7280', labelTextStyle: { color: '#9CA3AF', fontSize: 10 } },
        { value: 150, label: 'Dec', frontColor: '#6B7280', labelTextStyle: { color: '#9CA3AF', fontSize: 10 } },
    ];

    const barChartDataYear = [
        { value: 100, label: 'Jan', frontColor: '#FF3F5F', labelTextStyle: { color: '#9CA3AF', fontSize: 10 } },
        { value: 120, label: 'Feb', frontColor: '#FF3F5F', labelTextStyle: { color: '#9CA3AF', fontSize: 10 } },
        { value: 150, label: 'Mar', frontColor: '#FF3F5F', labelTextStyle: { color: '#9CA3AF', fontSize: 10 } },
        { value: 180, label: 'Apr', frontColor: '#FF3F5F', labelTextStyle: { color: '#9CA3AF', fontSize: 10 } },
        { value: 190, label: 'May', frontColor: '#FF3F5F', labelTextStyle: { color: '#9CA3AF', fontSize: 10 } },
        { value: 95, label: 'Jun', frontColor: '#6B7280', labelTextStyle: { color: '#9CA3AF', fontSize: 10 } },
        { value: 60, label: 'Jul', frontColor: '#6B7280', labelTextStyle: { color: '#9CA3AF', fontSize: 10 } },
        { value: 80, label: 'Aug', frontColor: '#6B7280', labelTextStyle: { color: '#9CA3AF', fontSize: 10 } },
        { value: 120, label: 'Sep', frontColor: '#6B7280', labelTextStyle: { color: '#9CA3AF', fontSize: 10 } },
        { value: 90, label: 'Oct', frontColor: '#6B7280', labelTextStyle: { color: '#9CA3AF', fontSize: 10 } },
        { value: 110, label: 'Nov', frontColor: '#6B7280', labelTextStyle: { color: '#9CA3AF', fontSize: 10 } },
        { value: 150, label: 'Dec', frontColor: '#6B7280', labelTextStyle: { color: '#9CA3AF', fontSize: 10 } },
    ];

    const barChartDataMonth = [
        { value: 45, label: 'Week 1', frontColor: '#FF3F5F', labelTextStyle: { color: '#9CA3AF', fontSize: 10 } },
        { value: 60, label: 'Week 2', frontColor: '#FF3F5F', labelTextStyle: { color: '#9CA3AF', fontSize: 10 } },
        { value: 55, label: 'Week 3', frontColor: '#FF3F5F', labelTextStyle: { color: '#9CA3AF', fontSize: 10 } },
        { value: 70, label: 'Week 4', frontColor: '#6B7280', labelTextStyle: { color: '#9CA3AF', fontSize: 10 } },
    ];

    const barChartData = activeTab === 'month' ? barChartDataMonth : activeTab === 'year' ? barChartDataYear : barChartDataAll;

    const getPeriod = (): 'month' | 'year' => {
        return activeTab === 'month' ? 'month' : 'year';
    };

    const filteredStarredUsers = (() => {
        if (!searchQuery) return currentData.starredUsers;
        return currentData.starredUsers.filter(user =>
            user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            user.title.toLowerCase().includes(searchQuery.toLowerCase())
        );
    })();

    const groupedReceivedStars = (() => {

        const filteredReceivedStars = searchQuery
            ? currentData.receivedStars.filter(star =>
                star.user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                star.user.title.toLowerCase().includes(searchQuery.toLowerCase())
            )
            : currentData.receivedStars;

        const groups: { [key: string]: ReceivedStar[] } = {};
        filteredReceivedStars.forEach(star => {
            if (!groups[star.date]) {
                groups[star.date] = [];
            }
            groups[star.date].push(star);
        });

        return Object.keys(groups).map(date => ({
            date,
            stars: groups[date].map(star => ({
                id: star.id,
                user: {
                    id: star.id,
                    name: star.user.name,
                    title: star.user.title,
                    imageUrl: star.user.imageUrl,
                    isStarred: star.isStarred,
                },
            })),
        }));
    })();
    const handleDatePickerApply = (startDate: string, endDate: string) => {
        setCustomRange({ startDate, endDate });
        setIsDatePickerVisible(false);
        console.log('Date range selected:', startDate, 'to', endDate);
    };

    const { data } = useStarredUsers();
    console.log('data----------->', data)


    const enrichedStarredUsers = filteredStarredUsers.map(user => ({
        ...user,
        starCount: 0,
    }));

    const renderContent = () => {
        if (starsTab === 'my-stars') {
            return (
                <StarsContent
                    type="my-stars"
                    activeTab={activeTab}
                    stats={currentData.givenStats}
                    barChartData={barChartData}
                    data={enrichedStarredUsers}
                    onPeriodChange={handleTabChange}
                    onUserPress={handleUserPress}
                    getPeriod={() => (customRange ? 'this period' : getPeriod())}
                />
            );
        }

        return (
            <StarsContent
                type="received-stars"
                activeTab={activeTab}
                stats={{
                    total: totalStars,
                    change: '+0%',
                    isPositive: true,
                }}
                barChartData={barChartData}
                data={groupedReceivedStars}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                onPeriodChange={handleTabChange}
                onUserPress={handleUserPress}
                getPeriod={() => (customRange ? 'this period' : getPeriod())}
            />
        );
    };

    return (
        <SafeAreaView className="flex-1 bg-[#131420] px-5 py-[8px]" edges={['top', 'bottom', 'left', 'right']}>
            <InfluencerHeader
                headerText="Stars"
                showCalenderIcon={true}
                onCalenderPress={() => {
                    setIsDatePickerVisible(true);
                }}
            />

            <View className="mt-6 mb-3">
                <TextPrimary className="text-[#9CA3AF] text-lg">{customRange ? `${dayjs(customRange.startDate).format('D MMM YYYY')} - ${dayjs(customRange.endDate).format('D MMM YYYY')}` : (incomingFilter === 'this_year' ? 'This year' : incomingFilter === 'this_month' ? 'This month' : 'All')}</TextPrimary>
            </View>
            <View className="mb-2 mt-3">
                <CustomFilterTabs
                    tabs={[
                        { value: 'my-stars', label: 'My stars' },
                        { value: 'received-stars', label: 'Received stars' },
                    ]}
                    activeTab={starsTab}
                    onTabChange={(tab) => setStarsTab(tab as 'my-stars' | 'received-stars')}
                />
            </View>

            <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
                {renderContent()}
            </ScrollView>
            <DateRangePickerModal
                visible={isDatePickerVisible}
                onClose={() => setIsDatePickerVisible(false)}
                onApply={handleDatePickerApply}
                onReset={() => setCustomRange(null)}
            />
        </SafeAreaView>
    );
};

export default StarsScreen;
