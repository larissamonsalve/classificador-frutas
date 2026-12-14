import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  Image,
  Animated,
  TouchableOpacity,
  Modal,
  ScrollView,
  Pressable,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { obterFrutaCatalogo } from '../constants/fruitsData';
import { componentStyles } from '../styles/components.styles';
import { PALETTE } from '../constants/theme';

function ProbabilityBar({ item, destacar }) {
  const widthAnim = useRef(new Animated.Value(0)).current;
  const pct = Math.max(0, Math.min(100, (item?.confianca || 0) * 100));
  const frutaRef = obterFrutaCatalogo(item);

  useEffect(() => {
    widthAnim.setValue(0);
    Animated.timing(widthAnim, {
      toValue: pct,
      duration: 600,
      useNativeDriver: false,
    }).start();
  }, [pct, widthAnim]);

  const larguraInterpolada = widthAnim.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={componentStyles.probRow}>
      <View style={componentStyles.probLabelRow}>
        <View style={componentStyles.probNameWrap}>
          {frutaRef?.imagem ? (
            <Image
              source={frutaRef.imagem}
              style={componentStyles.probMiniThumb}
            />
          ) : (
            <View
              style={[
                componentStyles.probColorDot,
                { backgroundColor: item?.cor || PALETTE.teal },
              ]}
            />
          )}
          <Text style={componentStyles.probFruitLabel}>{item?.nome}</Text>
        </View>
        <Text style={componentStyles.probPctLabel}>{pct.toFixed(1)}%</Text>
      </View>
      <View style={componentStyles.probTrack}>
        <Animated.View
          style={[
            componentStyles.probFill,
            {
              width: larguraInterpolada,
              backgroundColor: destacar
                ? item?.cor || PALETTE.teal
                : PALETTE.teal,
            },
          ]}
        />
      </View>
    </View>
  );
}

export function ResultCard({ resultado, visible, onClose }) {
  const [mostrarTodas, setMostrarTodas] = useState(false);
  const scaleAnim = useRef(new Animated.Value(0.92)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible || !resultado) return;
    setMostrarTodas(false);
    scaleAnim.setValue(0.92);
    opacityAnim.setValue(0);

    Animated.parallel([
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 240,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        speed: 18,
        bounciness: 7,
        useNativeDriver: true,
      }),
    ]).start();
  }, [visible, resultado?.id, scaleAnim, opacityAnim]);

  if (!resultado) return null;

  const vencedora = resultado.vencedora || {};
  const frutaCatalogo = obterFrutaCatalogo(vencedora);
  const imagemFruta = frutaCatalogo?.imagem || null;
  const sigla =
    vencedora.sigla || (vencedora.nome || 'FR').slice(0, 2).toUpperCase();
  const corVencedora = vencedora.cor || PALETTE.coral;
  const textoClaroNoAvatar = corVencedora === PALETTE.teal;

  const top3 = Array.isArray(resultado.top3) ? resultado.top3 : [];
  const todas = Array.isArray(resultado.todas) ? resultado.todas : top3;
  const listaExibida = mostrarTodas ? todas : top3;
  const confianca =
    typeof vencedora.confianca === 'number' ? vencedora.confianca : 0;

  let configConfianca = {
    texto: 'Alta Confiança',
    corFundo: '#D2F4F4',
  };
  if (confianca < 0.45) {
    configConfianca = {
      texto: 'Confiança Baixa',
      corFundo: PALETTE.pink,
    };
  } else if (confianca < 0.75) {
    configConfianca = {
      texto: 'Confiança Moderada',
      corFundo: PALETTE.yellow,
    };
  }

  return (
    <Modal
      visible={Boolean(visible && resultado)}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={componentStyles.modalBackdrop}>
        <Animated.View
          style={[
            componentStyles.modalCard,
            {
              opacity: opacityAnim,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          <View
            style={[
              componentStyles.resultTopBanner,
              { backgroundColor: corVencedora },
            ]}
          />

          <ScrollView
            contentContainerStyle={componentStyles.resultInner}
            showsVerticalScrollIndicator={false}
          >
            <View style={componentStyles.modalTopBar}>
              <Text style={componentStyles.resultOverline}>
                Fruta Identificada
              </Text>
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

            <View style={componentStyles.resultHeaderRow}>
              <View
                style={[
                  componentStyles.fruitAvatarBox,
                  { backgroundColor: corVencedora, borderColor: corVencedora },
                ]}
              >
                {imagemFruta ? (
                  <Image
                    source={imagemFruta}
                    style={componentStyles.fruitAvatarImage}
                  />
                ) : (
                  <Text
                    style={[
                      componentStyles.fruitMonogramText,
                      textoClaroNoAvatar && componentStyles.fruitMonogramLight,
                    ]}
                  >
                    {sigla}
                  </Text>
                )}
              </View>

              <View style={componentStyles.fruitTitleBox}>
                <Text style={componentStyles.fruitNameText}>
                  {vencedora.nome || 'Fruta'}
                </Text>
                <Text style={componentStyles.scientificText}>
                  {vencedora.cientifico || ''}
                </Text>
              </View>
            </View>

            <View style={componentStyles.metricsRow}>
              <View
                style={[
                  componentStyles.metricChip,
                  { backgroundColor: configConfianca.corFundo },
                ]}
              >
                <Text style={componentStyles.metricChipText}>
                  {(confianca * 100).toFixed(1)}% · {configConfianca.texto}
                </Text>
              </View>

              {typeof resultado.tempoInferenciaMs === 'number' && (
                <View
                  style={[
                    componentStyles.metricChip,
                    componentStyles.metricChipTime,
                  ]}
                >
                  <Feather
                    name="clock"
                    size={12}
                    color={PALETTE.ink}
                    style={componentStyles.metricChipIcon}
                  />
                  <Text style={componentStyles.metricChipText}>
                    {resultado.tempoInferenciaMs} ms
                  </Text>
                </View>
              )}
            </View>

            {confianca < 0.45 && (
              <View style={componentStyles.lowConfidenceBox}>
                <Text style={componentStyles.lowConfidenceText}>
                  A confiança ficou abaixo de 45%. Tente aproximar a câmera da
                  fruta em um local bem iluminado e com fundo simples.
                </Text>
              </View>
            )}

            <View style={componentStyles.divider} />

            <View style={componentStyles.sectionHeaderRow}>
              <Text style={componentStyles.sectionTitle}>Probabilidades</Text>
              <TouchableOpacity
                style={componentStyles.toggleAllBtn}
                onPress={() => setMostrarTodas(!mostrarTodas)}
              >
                <Text style={componentStyles.toggleAllBtnText}>
                  {mostrarTodas ? 'Mostrar Top 3' : 'Ver todas'}
                </Text>
                <Feather
                  name={mostrarTodas ? 'chevron-up' : 'chevron-down'}
                  size={14}
                  color={PALETTE.teal}
                />
              </TouchableOpacity>
            </View>

            {listaExibida.map((item, idx) => (
              <ProbabilityBar
                key={item.nome || String(idx)}
                item={item}
                destacar={idx === 0}
              />
            ))}

            <View style={componentStyles.divider} />

            <Text style={componentStyles.sectionTitleSpaced}>
              Informações Nutricionais
            </Text>

            <View style={componentStyles.nutritionGrid}>
              <View style={componentStyles.nutritionBox}>
                <Text style={componentStyles.nutritionLabel}>Energia</Text>
                <Text style={componentStyles.nutritionValue}>
                  {vencedora.calorias || '-'}
                </Text>
              </View>
              <View style={componentStyles.nutritionBox}>
                <Text style={componentStyles.nutritionLabel}>Destaques</Text>
                <Text style={componentStyles.nutritionValue}>
                  {vencedora.nutrientes || '-'}
                </Text>
              </View>
            </View>

            {vencedora.dica ? (
              <View style={componentStyles.tipBox}>
                <View style={componentStyles.tipHeaderRow}>
                  <Feather
                    name="info"
                    size={13}
                    color={PALETTE.ink}
                    style={componentStyles.tipHeaderIcon}
                  />
                  <Text style={componentStyles.tipHeaderLabel}>
                    Dica de escolha
                  </Text>
                </View>
                <Text style={componentStyles.tipText}>{vencedora.dica}</Text>
              </View>
            ) : null}

            <TouchableOpacity
              onPress={onClose}
              style={componentStyles.modalDoneBtn}
              activeOpacity={0.85}
            >
              <Text style={componentStyles.modalDoneBtnText}>Concluir</Text>
            </TouchableOpacity>
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
}