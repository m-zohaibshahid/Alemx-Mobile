import React from 'react';
import Svg, { Path, G } from 'react-native-svg';

interface SafetyWarningIconProps {
  width?: number;
  height?: number;
  triangleColor?: string;
  triangleOpacity?: number;
  exclamationColor?: string;
  className?: string;
}

/**
 * SafetyWarningIcon - A combined warning icon with triangle background and exclamation mark
 * 
 * @param width - Width of the icon (default: 45)
 * @param height - Height of the icon (default: 41)
 * @param triangleColor - Color of the triangle background (default: '#FFFFFF')
 * @param triangleOpacity - Opacity of the triangle (default: 0.4)
 * @param exclamationColor - Color of the exclamation mark (default: '#FFFFFF')
 */
const SafetyWarningIcon: React.FC<SafetyWarningIconProps> = ({
  width = 45,
  height = 41,
  triangleColor = '#FFFFFF',
  triangleOpacity = 0.4,
  exclamationColor = '#FFFFFF',
  className,
}) => {
  // Calculate aspect ratio to maintain proportions
  const aspectRatio = 45 / 41;
  const calculatedHeight = height || width / aspectRatio;
  const calculatedWidth = width || height * aspectRatio;

  return (
    <Svg
      width={calculatedWidth}
      height={calculatedHeight}
      viewBox="0 0 45 41"
      fill="none"
      className={className}>
      {/* Triangle Background */}
      <Path
        opacity={triangleOpacity}
        d="M22.5 0C17.3008 0 14.0177 5.82112 7.45135 17.4634L6.63312 18.9141C1.17655 28.5887 -1.55173 33.426 0.914079 36.963C3.37989 40.5 9.48051 40.5 21.6818 40.5H23.3182C35.5195 40.5 41.6201 40.5 44.0859 36.963C46.5517 33.426 43.8234 28.5887 38.3669 18.9141L37.5486 17.4633C30.9823 5.82111 27.6992 0 22.5 0Z"
        fill={triangleColor}
      />
      
      {/* Exclamation Mark Group */}
      <G>
        {/* Exclamation Vertical Bar */}
        <Path
          d="M22.5 10C23.3284 10 24 10.6716 24 11.5V23.5C24 24.3284 23.3284 25 22.5 25C21.6716 25 21 24.3284 21 23.5V11.5C21 10.6716 21.6716 10 22.5 10Z"
          fill={exclamationColor}
        />
        
        {/* Exclamation Dot */}
        <Path
          d="M22.5 27C21.1193 27 20 28.1193 20 29.5C20 30.8807 21.1193 32 22.5 32C23.8807 32 25 30.8807 25 29.5C25 28.1193 23.8807 27 22.5 27Z"
          fill={exclamationColor}
        />
      </G>
    </Svg>
  );
};

export default SafetyWarningIcon;

