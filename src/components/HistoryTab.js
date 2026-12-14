import React, { useState } from 'react';
import { View, Text, Image, TouchableOpacity } from 'react-native';
import { componentStyles } from '../styles/components.styles';
import { PALETTE } from '../constants/theme';

function HistoryThumbnail({ uri, emoji, cor }) {
  const [falhou, setFalhou] = useState(false);

  return (
    <View style={[componentStyles.historyThumb, { backgroundColor: cor }]}>
      {uri && !falhou ? (
        <Image
          source={{ uri }}
          style={componentStyles.historyThumbImg}
          onError={() => setFalhou(true)}
        />
      ) : (
        <Text style={{ fontSize: 26 }}>{emoji}</Text>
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
          <Text style={{ fontSize: 38, marginBottom: 8 }}>📋</Text>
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
    (historico.reduce((acc, cur) => acc + cur.vencedora.confianca, 0) / total) *
    100;

  const contagem = {};
  let frutaTop = historico[0].vencedora.nome;
  let maxCount = 0;
  historico.forEach((item) => {
    const nome = item.vencedora.nome;
    contagem[nome] = (contagem[nome] || 0) + 1;
    if (contagem[nome] > maxCount) {
      maxCount = contagem[nome];
      frutaTop = `${item.vencedora.emoji} ${nome}`;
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
            style={[componentStyles.statValue, { fontSize: 15 }]}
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
          <Text style={componentStyles.clearBtnText}>Limpar</Text>
        </TouchableOpacity>
      </View>

      {historico.map((item) => (
        <TouchableOpacity
          key={item.id}
          style={componentStyles.historyItemCard}
          onPress={() => onSelectRegistro(item)}
          activeOpacity={0.8}
        >
          <HistoryThumbnail
            uri={item.imageUri}
            emoji={item.vencedora.emoji}
            cor={item.vencedora.cor}
          />

          <View style={componentStyles.historyInfo}>
            <Text style={componentStyles.historyFruitName}>
              {item.vencedora.emoji} {item.vencedora.nome}
            </Text>
            <Text style={componentStyles.historyMeta}>
              {item.dataCurta} às {item.criadoEm} • ⚡ {item.tempoInferenciaMs}{' '}
              ms
            </Text>
          </View>

          <View
            style={[
              componentStyles.historyBadge,
              { backgroundColor: item.vencedora.cor },
            ]}
          >
            <Text style={componentStyles.historyBadgeText}>
              {(item.vencedora.confianca * 100).toFixed(0)}%
            </Text>
          </View>
        </TouchableOpacity>
      ))}
    </View>
  );
}