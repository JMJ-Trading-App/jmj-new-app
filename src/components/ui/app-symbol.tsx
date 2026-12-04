import Svg, { Circle, Path, Rect } from 'react-native-svg';

export type AppSymbolName =
  | 'chevron.left'
  | 'chevron.down'
  | 'questionmark.circle'
  | 'camera.fill'
  | 'square.and.arrow.up'
  | 'checkmark'
  | 'calendar';

type AppSymbolProps = {
  name: AppSymbolName | (string & {});
  size?: number;
  tintColor?: string;
  /** Accepted for SymbolView drop-in compatibility; unused. */
  weight?: string;
};

/**
 * Cross-platform icon for iOS/Android/web.
 * Replaces expo-symbols SymbolView, which only maps Android/web when `name` is an
 * object — string SF Symbol names render blank without a fallback.
 */
export function AppSymbol({
  name,
  size = 22,
  tintColor = '#1C1917',
}: AppSymbolProps) {
  const color = tintColor;
  const s = size;

  switch (name) {
    case 'chevron.left':
      return (
        <Svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <Path
            d="M15 5.5L8.5 12L15 18.5"
            stroke={color}
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );
    case 'chevron.down':
      return (
        <Svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <Path
            d="M5.5 9L12 15.5L18.5 9"
            stroke={color}
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );
    case 'questionmark.circle':
      return (
        <Svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <Circle cx={12} cy={12} r={9} stroke={color} strokeWidth={1.8} />
          <Path
            d="M9.8 9.4C10.2 8.3 11 7.7 12.1 7.7C13.5 7.7 14.4 8.6 14.4 9.8C14.4 11.2 13.2 11.8 12.4 12.3C12 12.5 11.8 12.8 11.8 13.3V14"
            stroke={color}
            strokeWidth={1.8}
            strokeLinecap="round"
          />
          <Circle cx={12} cy={16.8} r={1} fill={color} />
        </Svg>
      );
    case 'camera.fill':
      return (
        <Svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <Path
            d="M9 6.5H10.2L11.2 5H12.8L13.8 6.5H15C16.1 6.5 17 7.4 17 8.5V16C17 17.1 16.1 18 15 18H9C7.9 18 7 17.1 7 16V8.5C7 7.4 7.9 6.5 9 6.5Z"
            fill={color}
          />
          <Circle cx={12} cy={12} r={2.6} fill="#FFFFFF" />
        </Svg>
      );
    case 'square.and.arrow.up':
      return (
        <Svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <Path
            d="M12 3.5V14"
            stroke={color}
            strokeWidth={1.8}
            strokeLinecap="round"
          />
          <Path
            d="M8.5 7L12 3.5L15.5 7"
            stroke={color}
            strokeWidth={1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M6 12.5V17C6 18.1 6.9 19 8 19H16C17.1 19 18 18.1 18 17V12.5"
            stroke={color}
            strokeWidth={1.8}
            strokeLinecap="round"
          />
        </Svg>
      );
    case 'checkmark':
      return (
        <Svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <Path
            d="M5.5 12.5L10 17L18.5 7.5"
            stroke={color}
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );
    case 'calendar':
      return (
        <Svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <Rect
            x={4}
            y={6}
            width={16}
            height={14}
            rx={2}
            stroke={color}
            strokeWidth={1.8}
          />
          <Path
            d="M8 4V8M16 4V8M4 10.5H20"
            stroke={color}
            strokeWidth={1.8}
            strokeLinecap="round"
          />
        </Svg>
      );
    default:
      return (
        <Svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <Circle cx={12} cy={12} r={8} stroke={color} strokeWidth={1.8} />
        </Svg>
      );
  }
}
