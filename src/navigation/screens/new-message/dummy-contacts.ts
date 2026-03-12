export interface Contact {
  id: string;
  name: string;
  avatar: string;
  status: 'online' | 'offline';
  lastSeen?: string;
  messages?: string;
  username?:string;
}

export const dummyContacts: Contact[] = [
  // A
  {
    id: 'a1',
    name: 'Aiden Reed',
    avatar: 'https://i.pravatar.cc/150?img=10',
    status: 'offline',
    lastSeen: 'Last seen 3 hours ago',
    messages: '24',
  },
  {
    id: 'a2',
    name: 'Amelia Lin',
    avatar: 'https://i.pravatar.cc/150?img=11',
    status: 'offline',
    lastSeen: 'Last seen 28 minutes ago',
    messages: '12',
  },
  {
    id: 'a3',
    name: 'Ava Thompson',
    avatar: 'https://i.pravatar.cc/150?img=12',
    status: 'online',
    messages: '',
  },
  {
    id: 'a4',
    name: 'Asher Rivera',
    avatar: 'https://i.pravatar.cc/150?img=13',
    status: 'offline',
    lastSeen: 'Last seen 9 hours ago',
    messages: '1',
  },
  {
    id: 'a5',
    name: 'Adrian Martinez',
    avatar: 'https://i.pravatar.cc/150?img=14',
    status: 'offline',
    lastSeen: 'Last seen recently',
    messages: '2',
  },
  {
    id: 'a6',
    name: 'Aurora Zhao',
    avatar: 'https://i.pravatar.cc/150?img=15',
    status: 'offline',
    lastSeen: 'Last seen 3 minutes ago',
    messages: '1',
  },
  {
    id: 'a7',
    name: 'Alina Patel',
    avatar: 'https://i.pravatar.cc/150?img=16',
    status: 'offline',
    lastSeen: 'Last seen 6 hours ago',
    messages: '',
  },
  // B
  {
    id: 'b1',
    name: 'Ben Hughes',
    avatar: 'https://i.pravatar.cc/150?img=17',
    status: 'offline',
    lastSeen: 'Last seen just now',
    messages: '3',
  },
  {
    id: 'b2',
    name: 'Bella Rivers',
    avatar: 'https://i.pravatar.cc/150?img=18',
    status: 'offline',
    lastSeen: 'Last seen recently',
    messages: '',
  },
  {
    id: 'b3',
    name: 'Blake Chen',
    avatar: 'https://i.pravatar.cc/150?img=19',
    status: 'online',
    messages: '',
  },
  // C
  {
    id: 'c1',
    name: 'Cameron Lee',
    avatar: 'https://i.pravatar.cc/150?img=20',
    status: 'offline',
    lastSeen: 'Last seen 1 hour ago',
    messages: '',
  },
  {
    id: 'c2',
    name: 'Chloe Kim',
    avatar: 'https://i.pravatar.cc/150?img=21',
    status: 'online',
    messages: '',
  },
  // D
  {
    id: 'd1',
    name: 'Daniel Park',
    avatar: 'https://i.pravatar.cc/150?img=22',
    status: 'offline',
    lastSeen: 'Last seen 2 hours ago',
    messages: '',
  },
  // E
  {
    id: 'e1',
    name: 'Emma Wilson',
    avatar: 'https://i.pravatar.cc/150?img=23',
    status: 'online',
    messages: '',
  },
  // F
  {
    id: 'f1',
    name: 'Finn O\'Connor',
    avatar: 'https://i.pravatar.cc/150?img=24',
    status: 'offline',
    lastSeen: 'Last seen 5 hours ago',
    messages: '',
  },
  // G
  {
    id: 'g1',
    name: 'Grace Taylor',
    avatar: 'https://i.pravatar.cc/150?img=25',
    status: 'online',
    messages: '',
  },
  // H
  {
    id: 'h1',
    name: 'Henry Brown',
    avatar: 'https://i.pravatar.cc/150?img=26',
    status: 'offline',
    lastSeen: 'Last seen recently',
    messages: '',
  },
  // I
  {
    id: 'i1',
    name: 'Isabella Garcia',
    avatar: 'https://i.pravatar.cc/150?img=27',
    status: 'online',
    messages: '',
  },
  // J
  {
    id: 'j1',
    name: 'James Anderson',
    avatar: 'https://i.pravatar.cc/150?img=28',
    status: 'offline',
    lastSeen: 'Last seen 4 hours ago',
    messages: '',
  },
  {
    id: 'j2',
    name: 'Julia Martinez',
    avatar: 'https://i.pravatar.cc/150?img=29',
    status: 'online',
    messages: '',
  },
  // K
  {
    id: 'k1',
    name: 'Kai Johnson',
    avatar: 'https://i.pravatar.cc/150?img=30',
    status: 'offline',
    lastSeen: 'Last seen 1 hour ago',
    messages: '',
  },
  // L
  {
    id: 'l1',
    name: 'Luna Davis',
    avatar: 'https://i.pravatar.cc/150?img=31',
    status: 'online',
    messages: '',
  },
  // M
  {
    id: 'm1',
    name: 'Mason White',
    avatar: 'https://i.pravatar.cc/150?img=32',
    status: 'offline',
    lastSeen: 'Last seen 2 hours ago',
    messages: '',
  },
  // N
  {
    id: 'n1',
    name: 'Noah Thompson',
    avatar: 'https://i.pravatar.cc/150?img=33',
    status: 'online',
    messages: '',
  },
  // O
  {
    id: 'o1',
    name: 'Olivia Harris',
    avatar: 'https://i.pravatar.cc/150?img=34',
    status: 'offline',
    lastSeen: 'Last seen recently',
    messages: '',
  },
  // P
  {
    id: 'p1',
    name: 'Penelope Clark',
    avatar: 'https://i.pravatar.cc/150?img=35',
    status: 'online',
    messages: '',
  },
  // Q
  {
    id: 'q1',
    name: 'Quinn Lewis',
    avatar: 'https://i.pravatar.cc/150?img=36',
    status: 'offline',
    lastSeen: 'Last seen 3 hours ago',
    messages: '',
  },
  // R
  {
    id: 'r1',
    name: 'Riley Walker',
    avatar: 'https://i.pravatar.cc/150?img=37',
    status: 'online',
    messages: '',
  },
  // S
  {
    id: 's1',
    name: 'Sophia Hall',
    avatar: 'https://i.pravatar.cc/150?img=38',
    status: 'offline',
    lastSeen: 'Last seen 1 hour ago',
    messages: '',
  },
  // T
  {
    id: 't1',
    name: 'Tyler Young',
    avatar: 'https://i.pravatar.cc/150?img=39',
    status: 'online',
    messages: '',
  },
  // U
  {
    id: 'u1',
    name: 'Uma Allen',
    avatar: 'https://i.pravatar.cc/150?img=40',
    status: 'offline',
    lastSeen: 'Last seen 2 hours ago',
    messages: '',
  },
  // V
  {
    id: 'v1',
    name: 'Victoria King',
    avatar: 'https://i.pravatar.cc/150?img=41',
    status: 'online',
    messages: '',
  },
  // W
  {
    id: 'w1',
    name: 'William Wright',
    avatar: 'https://i.pravatar.cc/150?img=42',
    status: 'offline',
    lastSeen: 'Last seen recently',
    messages: '',
  },
  // X
  {
    id: 'x1',
    name: 'Xavier Green',
    avatar: 'https://i.pravatar.cc/150?img=43',
    status: 'online',
    messages: '',
  },
  // Y
  {
    id: 'y1',
    name: 'Yara Scott',
    avatar: 'https://i.pravatar.cc/150?img=44',
    status: 'offline',
    lastSeen: 'Last seen 1 hour ago',
    messages: '',
  },
  // Z
  {
    id: 'z1',
    name: 'Zoe Adams',
    avatar: 'https://i.pravatar.cc/150?img=45',
    status: 'online',
    messages: '',
  }
];

