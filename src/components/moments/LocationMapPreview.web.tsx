import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { useTheme } from '@/hooks/useTheme';

/**
 * Web version of LocationMapPreview. react-native-maps and MapLibre are native only (on web they
 * crash with "codegenNativeComponent is not a function"), so web shows an OpenStreetMap embed.
 * Same exports and props as the native file.
 */

export interface MapMarker {
  latitude: number;
  longitude: number;
  /** Tooltip text on the map pin. */
  label?: string;
  /** Profile name used for avatar initials when there is no photo. */
  name?: string | null;
  color?: string;
  avatarUrl?: string | null;
}

interface LocationMapPreviewProps {
  markers: MapMarker[];
  height?: number;
  interactive?: boolean;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  focusedIndex?: number | null;
  onMarkerPress?: (index: number) => void;
  recenterKey?: number;
  onMapPress?: () => void;
}

/** Smallest box we show around the pins (degrees), so one pin isn't zoomed in to a single roof. */
const MIN_SPAN = 0.01;

function embedUrl(markers: MapMarker[], focusedIndex: number | null) {
  const focus = focusedIndex != null ? markers[focusedIndex] : undefined;
  const shown = focus ? [focus] : markers;
  const lats = shown.map((m) => m.latitude);
  const lngs = shown.map((m) => m.longitude);
  let [west, south, east, north] = [Math.min(...lngs), Math.min(...lats), Math.max(...lngs), Math.max(...lats)];
  const padLng = Math.max((east - west) * 0.2, MIN_SPAN / 2);
  const padLat = Math.max((north - south) * 0.2, MIN_SPAN / 2);
  west -= padLng;
  east += padLng;
  south -= padLat;
  north += padLat;
  const pin = focus ?? markers[0];
  const bbox = [west, south, east, north].map((n) => n.toFixed(5)).join('%2C');
  return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${pin.latitude.toFixed(5)}%2C${pin.longitude.toFixed(5)}`;
}

export function LocationMapPreview({
  markers,
  height = 180,
  interactive = false,
  onPress,
  style,
  focusedIndex = null,
  onMapPress,
}: LocationMapPreviewProps) {
  const { colors } = useTheme();

  if (markers.length === 0) return null;

  const sizeStyle = StyleSheet.flatten(style)?.flex != null ? { flex: 1, minHeight: 120 } : { height };

  const map = (
    <View style={[styles.wrapper, sizeStyle, { borderColor: colors.border, backgroundColor: colors.gradient[0] }, style]}>
      <iframe
        title="Map"
        src={embedUrl(markers, focusedIndex)}
        loading="lazy"
        style={{ border: 0, width: '100%', height: '100%', pointerEvents: interactive ? 'auto' : 'none' }}
      />
      {onMapPress && !interactive && <Pressable style={StyleSheet.absoluteFill} onPress={onMapPress} />}
      {onPress && (
        <View style={styles.openHint} pointerEvents="none">
          <Icon name="expand" size={14} color="#fff" />
        </View>
      )}
    </View>
  );

  if (onPress) {
    return (
      <Pressable onPress={onPress} style={({ pressed }) => [pressed && styles.pressed]}>
        {map}
      </Pressable>
    );
  }

  return map;
}

const styles = StyleSheet.create({
  wrapper: {
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
  },
  openHint: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.92 },
});
