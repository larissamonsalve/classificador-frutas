import React, { useState } from 'react';
import { View, Text, Image, TouchableOpacity } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { obterFrutaCatalogo } from '../constants/fruitsData';
import { componentStyles } from '../styles/components.styles';
import { PALETTE } from '../constants/theme';

function HistoryThumbnail({ uri, imagemReserva, sigla, cor }) {
  const [falhou, setFalhou] = useState(false);
  const textoClaro = cor === PALETTE.teal;

  return (
    <View style={[componentStyles.historyThumb, { backgroundColor: cor }]}>
      {uri && !falhou ? (
        <Image
          source={{ uri }}
          style={componentStyles.historyThumbImg}
          onError={() => setFalhou(true)}
        />
      ) : imagemReserva ? (
        <Image
          source={imagemReserva}
          style={componentStyles.historyThumbImg}
        />
      ) : (
        <Text
          style={[
            componentStyles.historyThumbSigla,
            textoClaro && componentStyles.fruitMonogramLight,
          ]}
        >
          {sigla}
        </Text>
      )}
    </View>
  );
}

export function HistoryTab({ historico, onSelectRegistro, onClear }) {
  if (!historico || historico.length === 0) {
    return (
      <View
        style={[
          componentStyles.scannerCard,
          { height: 220, borderColor: PALETTE.border },
        ]}
      >
        <View style={componentStyles.emptyStateBox}>
          <View
            style={[
              componentStyles.emptyIconCircle,
              { backgroundColor: '#F1F7F7' },
            ]}
          >
            <Feather name="clock" size={28} color={PALETTE.teal} />
          </View>
          <Text style={componentStyles.emptyTitle}>
            Nenhuma análise salva ainda
          </Text>
          <Text style={componentStyles.emptySubtitle}>
            Suas previsões feitas na câmera ou galeria aparecerão aqui com
            estatísticas de desempenho.
          </Text>
        </View>
      </View>
    );
  }

  const total = historico.length;
  const mediaConfianca =
    (historico.reduce(
      (acc, cur) => acc + (cur.vencedora?.confianca || 0),
      0
    ) /
      total) *
    100;

  const contagem = {};
  let frutaTop = historico[0].vencedora?.nome || '-';
  let maxCount = 0;
  historico.forEach((item) => {
    const nome = item.vencedora?.nome || '-';
    contagem[nome] = (contagem[nome] || 0) + 1;
    if (contagem[nome] > maxCount) {
      maxCount = contagem[nome];
      frutaTop = nome;
    }
  });

  return (
    <View>
      <View style={componentStyles.statsRow}>
        <View
          style={[
            componentStyles.statCard,
            { backgroundColor: PALETTE.coral },
          ]}
        >
          <Text style={componentStyles.statValue}>{total}</Text>
          <Text style={componentStyles.statLabel}>Análises</Text>
        </View>

        <View
          style={[
            componentStyles.statCard,
            { backgroundColor: PALETTE.yellow },
          ]}
        >
          <Text style={componentStyles.statValue}>
            {mediaConfianca.toFixed(0)}%
          </Text>
          <Text style={componentStyles.statLabel}>Média Conf.</Text>
        </View>

        <View
          style={[
            componentStyles.statCard,
            { backgroundColor: PALETTE.pink },
          ]}
        >
          <Text
            style={[componentStyles.statValue, { fontSize: 16 }]}
            numberOfLines={1}
          >
            {frutaTop}
          </Text>
          <Text style={componentStyles.statLabel}>Mais Vista</Text>
        </View>
      </View>

      <View style={componentStyles.historyHeaderRow}>
        <Text style={componentStyles.sectionTitle}>
          Últimas capturas (toque para rever)
        </Text>
        <TouchableOpacity style={componentStyles.clearBtn} onPress={onClear}>
          <Feather
            name="trash-2"
            size={12}
            color={PALETTE.ink}
            style={componentStyles.clearBtnIcon}
          />
          <Text style={componentStyles.clearBtnText}>Limpar</Text>
        </TouchableOpacity>
      </View>

      {historico.map((item) => {
        const nome = item.vencedora?.nome || 'Fruta';
        const cor = item.vencedora?.cor || PALETTE.coral;
        const sigla =
          item.vencedora?.sigla || nome.slice(0, 2).toUpperCase();
        const frutaRef = obterFrutaCatalogo(item.vencedora);
        const pct = ((item.vencedora?.confianca || 0) * 100).toFixed(0);
        const badgeTextoClaro = cor === PALETTE.teal;

        return (
          <TouchableOpacity
            key={item.id}
            style={componentStyles.historyItemCard}
            onPress={() => onSelectRegistro(item)}
            activeOpacity={0.8}
          >
            <HistoryThumbnail
              uri={item.imageUri}
              imagemReserva={frutaRef?.imagem}
              sigla={sigla}
              cor={cor}
            />

            <View style={componentStyles.historyInfo}>
              <Text style={componentStyles.historyFruitName}>{nome}</Text>
              <Text style={componentStyles.historyMeta}>
                {item.dataCurta} às {item.criadoEm} · {item.tempoInferenciaMs}{' '}
                ms
              </Text>
            </View>

            <View
              style={[
                componentStyles.historyBadge,
                { backgroundColor: cor },
              ]}
            >
              <Text
                style={[
                  componentStyles.historyBadgeText,
                  badgeTextoClaro && componentStyles.fruitMonogramLight,
                ]}
              >
                {pct}%
              </Text>
            </View>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}