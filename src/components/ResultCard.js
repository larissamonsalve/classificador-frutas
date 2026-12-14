import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Animated, TouchableOpacity } from 'react-native';
import { componentStyles } from '../styles/components.styles';
import { PALETTE } from '../constants/theme';

function ProbabilityBar({ item, destacar }) {
  const widthAnim = useRef(new Animated.Value(0)).current;
  const pct = Math.max(0, Math.min(100, item.confianca * 100));

  useEffect(() => {
    widthAnim.setValue(0);
    Animated.timing(widthAnim, {
      toValue: pct,
      duration: 650,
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
        <Text style={componentStyles.probFruitLabel}>
          {item.emoji} {item.nome}
        </Text>
        <Text style={componentStyles.probPctLabel}>{pct.toFixed(1)}%</Text>
      </View>
      <View style={componentStyles.probTrack}>
        <Animated.View
          style={[
            componentStyles.probFill,
            {
              width: larguraInterpolada,
              backgroundColor: destacar ? item.cor : PALETTE.teal,
            },
          ]}
        />
      </View>
    </View>
  );
}

export function ResultCard({ resultado }) {
  const [mostrarTodas, setMostrarTodas] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(24)).current;

  useEffect(() => {
    setMostrarTodas(false);
    fadeAnim.setValue(0);
    slideAnim.setValue(24);

    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 380,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        speed: 16,
        bounciness: 7,
        useNativeDriver: true,
      }),
    ]).start();
  }, [resultado?.id, fadeAnim, slideAnim]);

  if (!resultado) return null;

  const { vencedora, top3, todas, nivelConfianca, tempoInferenciaMs } =
    resultado;
  const listaExibida = mostrarTodas ? todas : top3;

  const configConfianca = {
    alta: {
      texto: 'Alta Confiança',
      corFundo: '#D2F4F4',
    },
    media: {
      texto: 'Confiança Moderada',
      corFundo: PALETTE.yellow,
    },
    baixa: {
      texto: 'Confiança Baixa',
      corFundo: PALETTE.pink,
    },
  }[nivelConfianca];

  return (
    <Animated.View
      style={[
        componentStyles.resultCard,
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        },
      ]}
    >
      <View
        style={[
          componentStyles.resultTopBanner,
          { backgroundColor: vencedora.cor },
        ]}
      />

      <View style={componentStyles.resultInner}>
        <View style={componentStyles.resultHeaderRow}>
          <View
            style={[
              componentStyles.fruitAvatar,
              { backgroundColor: vencedora.cor },
            ]}
          >
            <Text style={componentStyles.fruitAvatarEmoji}>
              {vencedora.emoji}
            </Text>
          </View>

          <View style={componentStyles.fruitTitleBox}>
            <Text style={componentStyles.resultOverline}>
              Fruta Identificada
            </Text>
            <Text style={componentStyles.fruitNameText}>{vencedora.nome}</Text>
            <Text style={componentStyles.scientificText}>
              {vencedora.cientifico}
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
              {(vencedora.confianca * 100).toFixed(1)}% •{' '}
              {configConfianca.texto}
            </Text>
          </View>

          <View
            style={[
              componentStyles.metricChip,
              { backgroundColor: '#FFF3E8' },
            ]}
          >
            <Text style={componentStyles.metricChipText}>
              ⚡ {tempoInferenciaMs} ms
            </Text>
          </View>
        </View>

        {nivelConfianca === 'baixa' && (
          <View style={componentStyles.lowConfidenceBox}>
            <Text style={componentStyles.lowConfidenceText}>
              A probabilidade ficou abaixo de 45%. Tente aproximar a câmera da
              fruta em um ambiente bem iluminado e sem muitos objetos ao fundo.
            </Text>
          </View>
        )}

        <View style={componentStyles.divider} />

        <View style={componentStyles.sectionHeaderRow}>
          <Text style={componentStyles.sectionTitle}>
            Distribuição de Probabilidades
          </Text>
          <TouchableOpacity onPress={() => setMostrarTodas(!mostrarTodas)}>
            <Text style={componentStyles.toggleAllBtnText}>
              {mostrarTodas ? 'Mostrar Top 3 ▲' : 'Ver as 9 frutas ▼'}
            </Text>
          </TouchableOpacity>
        </View>

        {listaExibida.map((item, idx) => (
          <ProbabilityBar
            key={item.nome}
            item={item}
            destacar={idx === 0}
          />
        ))}

        <View style={componentStyles.divider} />

        <Text style={[componentStyles.sectionTitle, { marginBottom: 10 }]}>
          Ficha Nutricional & Curiosidade
        </Text>

        <View style={componentStyles.nutritionGrid}>
          <View style={componentStyles.nutritionBox}>
            <Text style={componentStyles.nutritionLabel}>Energia</Text>
            <Text style={componentStyles.nutritionValue}>
              {vencedora.calorias}
            </Text>
          </View>
          <View style={componentStyles.nutritionBox}>
            <Text style={componentStyles.nutritionLabel}>Destaques</Text>
            <Text style={componentStyles.nutritionValue}>
              {vencedora.nutrientes}
            </Text>
          </View>
        </View>

        <View
          style={[
            componentStyles.tipBox,
            { backgroundColor: '#FFF9DB' },
          ]}
        >
          <Text style={componentStyles.tipText}>💡 {vencedora.dica}</Text>
        </View>
      </View>
    </Animated.View>
  );
}