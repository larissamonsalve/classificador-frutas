import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  Modal,
  Animated,
  TouchableOpacity,
  Pressable,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { componentStyles } from '../styles/components.styles';
import { PALETTE } from '../constants/theme';

export function LowConfidenceModal({
  visible,
  tentativa,
  onClose,
  onRetryCamera,
  onRetryGallery,
  onForceView,
}) {
  const scaleAnim = useRef(new Animated.Value(0.92)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) return;
    scaleAnim.setValue(0.92);
    opacityAnim.setValue(0);

    Animated.parallel([
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 220,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        speed: 18,
        bounciness: 7,
        useNativeDriver: true,
      }),
    ]).start();
  }, [visible, scaleAnim, opacityAnim]);

  const pct = ((tentativa?.vencedora?.confianca || 0) * 100).toFixed(1);

  const dicas = [
    'Envie a foto de uma das 9 frutas cadastradas no app.',
    'Aproxime a câmera e mantenha a fruta centralizada.',
    'Use boa iluminação e evite fundos com muitos objetos.',
  ];

  return (
    <Modal
      visible={Boolean(visible)}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={componentStyles.modalBackdrop}>
        <Animated.View
          style={[
            componentStyles.warnCard,
            {
              opacity: opacityAnim,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          <View style={componentStyles.warnTopBanner} />

          <View style={componentStyles.warnInner}>
            <View style={componentStyles.modalTopBar}>
              <Text style={componentStyles.warnOverline}>Aviso de leitura</Text>
              <Pressable onPress={onClose} style={componentStyles.closeChip}>
                <Feather
                  name="x"
                  size={13}
                  color={PALETTE.ink}
                  style={componentStyles.closeChipIcon}
                />
                <Text style={componentStyles.closeChipText}>Fechar</Text>
              </Pressable>
            </View>

            <View style={componentStyles.warnIconCircle}>
              <Feather name="alert-circle" size={32} color={PALETTE.ink} />
            </View>

            <Text style={componentStyles.warnTitle}>
              Não foi possível identificar a fruta
            </Text>

            <Text style={componentStyles.warnMessage}>
              A imagem enviada não atingiu confiança suficiente ({pct}%). Ela
              pode não ser uma fruta reconhecida ou estar com baixa nitidez.
            </Text>

            <View style={componentStyles.warnTipsCard}>
              <Text style={componentStyles.warnTipsTitle}>
                Como melhorar o resultado:
              </Text>
              {dicas.map((dica, idx) => (
                <View key={String(idx)} style={componentStyles.warnTipRow}>
                  <Feather
                    name="check"
                    size={14}
                    color={PALETTE.teal}
                    style={componentStyles.warnTipIcon}
                  />
                  <Text style={componentStyles.warnTipText}>{dica}</Text>
                </View>
              ))}
            </View>

            <View style={componentStyles.warnActionsRow}>
              <TouchableOpacity
                style={componentStyles.warnPrimaryBtn}
                onPress={onRetryCamera}
                activeOpacity={0.85}
              >
                <Feather
                  name="camera"
                  size={15}
                  color={PALETTE.white}
                  style={componentStyles.warnBtnIcon}
                />
                <Text style={componentStyles.warnPrimaryBtnText}>
                  Nova foto
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={componentStyles.warnSecondaryBtn}
                onPress={onRetryGallery}
                activeOpacity={0.85}
              >
                <Feather
                  name="image"
                  size={15}
                  color={PALETTE.ink}
                  style={componentStyles.warnBtnIcon}
                />
                <Text style={componentStyles.warnSecondaryBtnText}>
                  Galeria
                </Text>
              </TouchableOpacity>
            </View>

            {tentativa && (
              <TouchableOpacity
                style={componentStyles.warnSubtleLink}
                onPress={onForceView}
                activeOpacity={0.7}
              >
                <Text style={componentStyles.warnSubtleLinkText}>
                  Ver palpite aproximado mesmo assim
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}