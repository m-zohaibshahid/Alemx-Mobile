import DollarIcon from 'assets/svgs/dollar-circle.svg';
import ViewIcon from 'assets/svgs/view-icon.svg';
import MessageIcon from 'assets/svgs/message-icon.svg';
import ChatsIcon from 'assets/svgs/chats.svg';
import MicIcon from 'assets/svgs/mic.svg';
import CameraIcon from 'assets/svgs/camera-fill.svg';

// DATA FOR PAID ATTENTION (Donut Chart)
export const PAID_ATTENTION_STATS_DATA = {
    all: {
        totalValue: 10540,
        segments: [
            { value: 1700, color: '#4ADE80', text: 'Messages' },
            { value: 4980, color: '#6366F1', text: 'Replies' },
            { value: 860, color: '#FBBF24', text: 'Audio calls' },
            { value: 3000, color: '#F43F5E', text: 'Video calls' }
        ],
        cards: [
            { id: 'messages', title: 'Messages', amount: 1700, icon: MessageIcon, color: '#4ADE80' },
            { id: 'replies', title: 'Replies', amount: 4980, icon: ChatsIcon, color: '#6366F1' },
            { id: 'audio', title: 'Audio calls', amount: 860, icon: MicIcon, color: '#FBBF24' },
            { id: 'video', title: 'Video calls', amount: 3000, icon: CameraIcon, color: '#F43F5E' }
        ]
    },
    thisYear: {
        totalValue: 8420,
        segments: [
            { value: 1200, color: '#4ADE80', text: 'Messages' },
            { value: 4000, color: '#6366F1', text: 'Replies' },
            { value: 620, color: '#FBBF24', text: 'Audio calls' },
            { value: 2600, color: '#F43F5E', text: 'Video calls' }
        ],
        cards: [
            { id: 'messages', title: 'Messages', amount: 1200, icon: MessageIcon, color: '#4ADE80' },
            { id: 'replies', title: 'Replies', amount: 4000, icon: ChatsIcon, color: '#6366F1' },
            { id: 'audio', title: 'Audio calls', amount: 620, icon: MicIcon, color: '#FBBF24' },
            { id: 'video', title: 'Video calls', amount: 2600, icon: CameraIcon, color: '#F43F5E' }
        ]
    },
    thisMonth: {
        totalValue: 1250,
        segments: [
            { value: 200, color: '#4ADE80', text: 'Messages' },
            { value: 600, color: '#6366F1', text: 'Replies' },
            { value: 150, color: '#FBBF24', text: 'Audio calls' },
            { value: 300, color: '#F43F5E', text: 'Video calls' }
        ],
        cards: [
            { id: 'messages', title: 'Messages', amount: 200, icon: MessageIcon, color: '#4ADE80' },
            { id: 'replies', title: 'Replies', amount: 600, icon: ChatsIcon, color: '#6366F1' },
            { id: 'audio', title: 'Audio calls', amount: 150, icon: MicIcon, color: '#FBBF24' },
            { id: 'video', title: 'Video calls', amount: 300, icon: CameraIcon, color: '#F43F5E' }
        ]
    }
};

// DATA FOR WATCH & EARN (Bar Chart)
export const WATCH_EARN_STATS_DATA = {
    all: {
        totalEarned: 2565.21,
        profitPerAd: 1.11,
        views: 2311,
        chartData: [
            { label: '2024', value: 1500, active: true },
            { label: '2025', value: 800, active: false }
        ],
        yAxisLabels: ['$1,500', '$1k', '$500', '$0']
    },
    thisYear: {
        totalEarned: 1081.74,
        profitPerAd: 1.21,
        views: 897,
        chartData: [
            { label: 'Jan', value: 60, active: false },
            { label: 'Feb', value: 100, active: true },
            { label: 'Mar', value: 70, active: false },
            { label: 'Apr', value: 85, active: false },
            { label: 'May', value: 45, active: false },
            { label: 'Jun', value: 65, active: false },
            { label: 'Jul', value: 40, active: false },
            { label: 'Aug', value: 80, active: false },
            { label: 'Sep', value: 55, active: false },
            { label: 'Oct', value: 95, active: false },
            { label: 'Nov', value: 75, active: false },
            { label: 'Dec', value: 60, active: false }
        ],
        yAxisLabels: ['$150', '$80', '$0']
    },
    thisMonth: {
        totalEarned: 158.62,
        profitPerAd: 1.04,
        views: 147,
        chartData: Array.from({ length: 30 }, (_, i) => ({
            label: (i + 1).toString(),
            value: Math.random() * 50 + 20,
            active: i === 12
        })),
        yAxisLabels: ['$10', '$5', '$0']
    }
};

export const CARD_ICONS = {
    PROFIT: DollarIcon,
    VIEWS: ViewIcon
};
