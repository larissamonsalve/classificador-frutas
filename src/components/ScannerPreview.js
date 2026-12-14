import React, { useEffect, useRef } from 'react';
import { View, Text, Image, Animated, Easing } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { componentStyles } from '../styles/components.styles';
import { PALETTE } from '../constants/theme';

export function ScannerPreview({ imageUri, processando, theme }) {
  const laserY = useRef(new Animated.Value(12)).current;
  const floatAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loopFloat = Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: -6,
          duration: 1400,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 1400,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );
    loopFloat.start();
    return () => loopFloat.stop();
  }, [floatAnim]);

  useEffect(() => {
    if (!processando) {
      laserY.setValue(12);
      return;
    }

    const loopLaser = Animated.loop(
      Animated.sequence([
        Animated.timing(laserY, {
          toValue: 245,
          duration: 900,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(laserY, {
          toValue: 12,
          duration: 900,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ])
    );
    loopLaser.start();
    return () => loopLaser.stop();
  }, [processando, laserY]);

  return (
    <View
      style={[
        componentStyles.scannerCard,
        { borderColor: theme.accentFill || PALETTE.border },
      ]}
    >
      {imageUri ? (
        <>
          <Image
            source={{ uri: imageUri }}
            style={componentStyles.scannerImage}
          />

          <View
            style={[
              componentStyles.cornerTL,
              { borderColor: PALETTE.yellow },
            ]}
          />
          <View
            style={[
              componentStyles.cornerTR,
              { borderColor: PALETTE.yellow },
            ]}
          />
          <View
            style={[
              componentStyles.cornerBL,
              { borderColor: PALETTE.yellow },
            ]}
          />
          <View
            style={[
              componentStyles.cornerBR,
              { borderColor: PALETTE.yellow },
            ]}
          />

          {processando && (
            <View style={componentStyles.scanOverlay}>
              <Animated.View
                style={[
                  componentStyles.laserLine,
                  {
                    backgroundColor: theme.laserColor,
                    transform: [{ translateY: laserY }],
                  },
                ]}
              />
              <View style={componentStyles.scanStatusPill}>
                <Text style={componentStyles.scanStatusText}>
                  Analisando imagem...
                </Text>
              </View>
            </View>
          )}
        </>
      ) : (
        <View style={componentStyles.emptyStateBox}>
          <Animated.View
            style={[
              componentStyles.emptyIconCircle,
              {
                backgroundColor: theme.accentSoft,
                transform: [{ translateY: floatAnim }],
              },
            ]}
          >
            <Feather
              name="aperture"
              size={34}
              color={theme.accentText || PALETTE.ink}
            />
          </Animated.View>
          <Text style={componentStyles.emptyTitle}>
            Pronto para reconhecer sua fruta
          </Text>
          <Text style={componentStyles.emptySubtitle}>
            Aponte a câmera do celular ou escolha uma foto da galeria para
            identificar a fruta.
          </Text>
        </View>
      )}
    </View>
  );
}