import React, { useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { FRUITS_DATA } from '../constants/fruitsData';
import { componentStyles } from '../styles/components.styles';
import { PALETTE } from '../constants/theme';

export function CatalogTab() {
  const [abertaId, setAbertaId] = useState(0);

  if (!Array.isArray(FRUITS_DATA) || FRUITS_DATA.length === 0) {
    return null;
  }

  return (
    <View>
      <View style={componentStyles.guideBannerCard}>
        <Text style={componentStyles.guideBannerOverline}>Guia de Frutas</Text>
        <Text style={componentStyles.guideBannerTitle}>
          9 Frutas Disponíveis
        </Text>
        <Text style={componentStyles.guideBannerSubtitle}>
          Toque em qualquer fruta abaixo para ver calorias, nutrientes e dicas
          de escolha.
        </Text>
      </View>

      {FRUITS_DATA.map((fruta, idx) => {
        const chave = fruta.index ?? idx;
        const expandida = abertaId === chave;

        return (
          <TouchableOpacity
            key={String(chave)}
            style={componentStyles.catalogCard}
            activeOpacity={0.85}
            onPress={() => setAbertaId(expandida ? null : chave)}
          >
            <View style={componentStyles.catalogTopRow}>
              <View
                style={[
                  componentStyles.catalogEmojiBox,
                  { backgroundColor: fruta.cor || PALETTE.pink },
                ]}
              >
                <Text style={componentStyles.catalogEmoji}>
                  {fruta.emoji || '🍎'}
                </Text>
              </View>

              <View style={componentStyles.catalogTextCol}>
                <Text style={componentStyles.catalogFruitTitle}>
                  {fruta.nome}
                </Text>
                <Text style={componentStyles.catalogFruitSci}>
                  {fruta.cientifico || ''}
                </Text>
              </View>

              <View style={componentStyles.catalogCalorieTag}>
                <Text style={componentStyles.catalogCalorieText}>
                  {fruta.calorias || ''}
                </Text>
              </View>
            </View>

            {expandida && (
              <View style={componentStyles.catalogExpanded}>
                <Text style={componentStyles.catalogNutrientText}>
                  Nutrientes: {fruta.nutrientes || '-'}
                </Text>
                <Text style={componentStyles.catalogTipText}>
                  {fruta.dica || ''}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        );
      })}
    </View>
  );
}