import React from 'react';
import Svg, { Path, Rect, Circle, Line } from 'react-native-svg';

export const CalendarIcon = ({ size = 20, color = '#6366F1' }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Rect x="3" y="4" width="18" height="18" rx="3" stroke={color} strokeWidth="2" />
        <Line x1="16" y1="2" x2="16" y2="6" stroke={color} strokeWidth="2" strokeLinecap="round" />
        <Line x1="8" y1="2" x2="8" y2="6" stroke={color} strokeWidth="2" strokeLinecap="round" />
        <Line x1="3" y1="10" x2="21" y2="10" stroke={color} strokeWidth="2" />
    </Svg>
);

export const MapIcon = ({ size = 20, color = '#6366F1' }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path d="M9 18l-6 3V6l6-3 6 3 6-3v15l-6 3-6-3z" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <Line x1="9" y1="3" x2="9" y2="18" stroke={color} strokeWidth="2" />
        <Line x1="15" y1="6" x2="15" y2="21" stroke={color} strokeWidth="2" />
    </Svg>
);

export const CameraIcon = ({ size = 20, color = '#6366F1' }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <Circle cx="12" cy="13" r="4" stroke={color} strokeWidth="2" />
    </Svg>
);

export const MapPinIcon = ({ size = 20, color = '#6366F1' }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <Circle cx="12" cy="10" r="3" stroke={color} strokeWidth="2" />
    </Svg>
);

export const TrashIcon = ({ size = 18, color = '#FFFFFF' }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
);

export const CheckCircleIcon = ({ size = 16, color = '#10B981' }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Circle cx="12" cy="12" r="10" stroke={color} strokeWidth="2" />
        <Path d="M8 12l2.5 2.5L16 9" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
);

export const ClockIcon = ({ size = 16, color = '#F59E0B' }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Circle cx="12" cy="12" r="10" stroke={color} strokeWidth="2" />
        <Path d="M12 6v6l4 2" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
);

export const ArrowLeftIcon = ({ size = 20, color = '#1E293B' }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path d="M19 12H5M12 19l-7-7 7-7" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
);

export const ListIcon = ({ size = 20, color = '#6366F1' }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Line x1="9" y1="6" x2="20" y2="6" stroke={color} strokeWidth="2" strokeLinecap="round" />
        <Line x1="9" y1="12" x2="20" y2="12" stroke={color} strokeWidth="2" strokeLinecap="round" />
        <Line x1="9" y1="18" x2="20" y2="18" stroke={color} strokeWidth="2" strokeLinecap="round" />
        <Circle cx="4" cy="6" r="1.5" fill={color} />
        <Circle cx="4" cy="12" r="1.5" fill={color} />
        <Circle cx="4" cy="18" r="1.5" fill={color} />
    </Svg>
);

export const KeyIcon = ({ size = 20, color = '#6366F1' }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Circle cx="7.5" cy="15.5" r="4.5" stroke={color} strokeWidth="2" />
        <Path d="M10.5 12.5L20 3M16 3l4 4M14 5l3 3" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
);

export const UserPlusIcon = ({ size = 20, color = '#6366F1' }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <Circle cx="8.5" cy="7" r="4" stroke={color} strokeWidth="2" />
        <Line x1="20" y1="8" x2="20" y2="14" stroke={color} strokeWidth="2" strokeLinecap="round" />
        <Line x1="23" y1="11" x2="17" y2="11" stroke={color} strokeWidth="2" strokeLinecap="round" />
    </Svg>
);

export const LogOutIcon = ({ size = 20, color = '#EF4444' }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
);

export const PhotoPlaceholderIcon = ({ size = 36, color = '#94A3B8' }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Rect x="3" y="3" width="18" height="18" rx="3" stroke={color} strokeWidth="1.8" />
        <Circle cx="8.5" cy="8.5" r="2" stroke={color} strokeWidth="1.8" />
        <Path d="M21 15l-5-5L5 21" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
);
