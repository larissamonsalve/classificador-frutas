import React, { useState, useEffect } from 'react';
import {
  Text,
  View,
  ScrollView,
  StatusBar,
  Alert,
  TouchableOpacity,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Feather } from '@expo/vector-icons';

import { PALETTE, THEMES, THEME_ORDER } from './src/constants/theme';
import {
  carregarModeloOffline,
  executarPrevisaoFruta,
} from './src/services/tfliteService';
import {
  carregarHistorico,
  adicionarAoHistorico,
  limparHistorico,
} from './src/services/historyService';
import { AnimatedButton } from './src/components/AnimatedButton';
import { ScannerPreview } from './src/components/ScannerPreview';
import { ResultCard } from './src/components/ResultCard';
import { LowConfidenceModal } from './src/components/LowConfidenceModal';
import { HistoryTab } from './src/components/HistoryTab';
import { CatalogTab } from './src/components/CatalogTab';
import { appStyles } from './src/styles/app.styles';

// Abaixo de 50% (0.50), exibe a janela de aviso em vez de confirmar a fruta
const CONFIANCA_MINIMA = 0.50;

export default function App() {
  const [modelo, setModelo] = useState(null);
  const [statusModelo, setStatusModelo] = useState('loading');
  const [erroDetalhe, setErroDetalhe] = useState('');

  const [abaAtiva, setAbaAtiva] = useState('scanner');
  const [modoTema, setModoTema] = useState('auto');
  const [temaKey, setTemaKey] = useState('coral');

  const [imageUri, setImageUri] = useState(null);
  const [processando, setProcessando] = useState(false);
  const [resultado, setResultado] = useState(null);
  const [modalVisivel, setModalVisivel] = useState(false);

  const [tentativaBaixa, setTentativaBaixa] = useState(null);
  const [avisoVisivel, setAvisoVisivel] = useState(false);

  const [historico, setHistorico] = useState([]);

  const theme = THEMES[temaKey] || THEMES.coral;
  const modeloPronto = statusModelo === 'loaded' && modelo !== null;

  useEffect(() => {
    async function inicializarApp() {
      const histSalvo = await carregarHistorico();
      setHistorico(histSalvo);

      try {
        setStatusModelo('loading');
        setErroDetalhe('');
        const instancia = await carregarModeloOffline();
        setModelo(instancia);
        setStatusModelo('loaded');
      } catch (err) {
        setErroDetalhe(String(err?.message || err));
        setStatusModelo('error');
      }
    }

    inicializarApp();
  }, []);

  async function analisarFoto(uri) {
    if (!modeloPronto) {
      Alert.alert(
        'Aguarde',
        'O aplicativo ainda está terminando de carregar.'
      );
      return;
    }

    try {
      setImageUri(uri);
      setProcessando(true);
      setResultado(null);
      setTentativaBaixa(null);
      setModalVisivel(false);
      setAvisoVisivel(false);

      const previsao = await executarPrevisaoFruta(modelo, uri);
      const confianca = previsao.vencedora?.confianca || 0;

      // Se a confiança for muito baixa, abre o aviso e não salva no histórico
      if (confianca < CONFIANCA_MINIMA) {
        setTentativaBaixa(previsao);
        setAvisoVisivel(true);
        return;
      }

      setResultado(previsao);
      setModalVisivel(true);

      if (modoTema === 'auto' && previsao.vencedora?.themeKey) {
        setTemaKey(previsao.vencedora.themeKey);
      }

      const novoHist = await adicionarAoHistorico(historico, previsao);
      setHistorico(novoHist);
    } catch (erro) {
      Alert.alert('Erro na previsão', String(erro?.message || erro));
    } finally {
      setProcessando(false);
    }
  }

  async function abrirCamera() {
    setAvisoVisivel(false);
    const permissao = await ImagePicker.requestCameraPermissionsAsync();
    if (!permissao.granted) {
      Alert.alert(
        'Permissão necessária',
        'Libere o uso da câmera nas configurações do celular.'
      );
      return;
    }

    const res = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.9,
    });

    if (!res.canceled && res.assets?.length > 0) {
      await analisarFoto(res.assets[0].uri);
    }
  }

  async function abrirGaleria() {
    setAvisoVisivel(false);
    const permissao = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissao.granted) {
      Alert.alert(
        'Permissão necessária',
        'Libere o acesso às fotos nas configurações do celular.'
      );
      return;
    }

    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.9,
    });

    if (!res.canceled && res.assets?.length > 0) {
      await analisarFoto(res.assets[0].uri);
    }
  }

  function verPalpiteMesmoAssim() {
    if (!tentativaBaixa) return;
    setAvisoVisivel(false);
    setResultado(tentativaBaixa);
    if (modoTema === 'auto' && tentativaBaixa.vencedora?.themeKey) {
      setTemaKey(tentativaBaixa.vencedora.themeKey);
    }
    setModalVisivel(true);
  }

  function selecionarCorManual(novaKey) {
    setModoTema('manual');
    setTemaKey(novaKey);
  }

  function ativarTemaAuto() {
    setModoTema('auto');
    if (resultado?.vencedora?.themeKey) {
      setTemaKey(resultado.vencedora.themeKey);
    } else {
      setTemaKey('coral');
    }
  }

  function abrirItemDoHistorico(registro) {
    setImageUri(registro.imageUri);
    setResultado(registro);
    setTentativaBaixa(null);
    if (modoTema === 'auto' && registro.vencedora?.themeKey) {
      setTemaKey(registro.vencedora.themeKey);
    }
    setAbaAtiva('scanner');
    setModalVisivel(true);
  }

  async function confirmarLimpezaHistorico() {
    const vazio = await limparHistorico();
    setHistorico(vazio);
  }

  function limparAnaliseAtual() {
    setImageUri(null);
    setResultado(null);
    setTentativaBaixa(null);
    setModalVisivel(false);
    setAvisoVisivel(false);
  }

  const corDotStatus =
    statusModelo === 'loaded'
      ? PALETTE.teal
      : statusModelo === 'error'
      ? '#D92D20'
      : PALETTE.coral;

  const abas = [
    { id: 'scanner', rotulo: 'Scanner', icon: 'camera' },
    {
      id: 'historico',
      rotulo: `Histórico (${historico.length})`,
      icon: 'clock',
    },
    { id: 'catalogo', rotulo: 'Frutas', icon: 'grid' },
  ];

  return (
    <View style={[appStyles.screen, { backgroundColor: theme.pageBg }]}>
      <StatusBar
        barStyle={
          theme.headerText === PALETTE.white ? 'light-content' : 'dark-content'
        }
        backgroundColor={theme.headerBg}
      />

      <ScrollView
        contentContainerStyle={appStyles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={[appStyles.headerHero, { backgroundColor: theme.headerBg }]}
        >
          <View
            style={[
              appStyles.decorCircleOne,
              { backgroundColor: PALETTE.yellow },
            ]}
          />
          <View
            style={[
              appStyles.decorCircleTwo,
              { backgroundColor: PALETTE.pink },
            ]}
          />

          <View style={appStyles.headerTopRow}>
            <Text style={[appStyles.heroTitle, { color: theme.headerText }]}>
              Detector de Frutas
            </Text>

            <View style={appStyles.statusPill}>
              <View
                style={[
                  appStyles.statusDot,
                  { backgroundColor: corDotStatus },
                ]}
              />
              <Text style={appStyles.statusText}>
                {statusModelo === 'loading' && 'Carregando...'}
                {statusModelo === 'loaded' && 'Pronto'}
                {statusModelo === 'error' && 'Erro'}
              </Text>
            </View>
          </View>

          <Text
            style={[appStyles.heroSubtitle, { color: theme.headerSubtext }]}
          >
            Aponte a câmera ou envie uma foto para identificar
          </Text>

          <View style={appStyles.paletteBar}>
            <Text style={appStyles.paletteLabel}>Tema:</Text>
            <View style={appStyles.swatchesRow}>
              <TouchableOpacity
                style={[
                  appStyles.autoChip,
                  modoTema === 'auto' && appStyles.autoChipActive,
                ]}
                onPress={ativarTemaAuto}
              >
                <Text
                  style={[
                    appStyles.autoChipText,
                    modoTema === 'auto' && appStyles.autoChipTextActive,
                  ]}
                >
                  Auto
                </Text>
              </TouchableOpacity>

              {THEME_ORDER.map((key) => {
                const itemTema = THEMES[key];
                const selecionado =
                  modoTema === 'manual' && temaKey === key;
                return (
                  <TouchableOpacity
                    key={key}
                    onPress={() => selecionarCorManual(key)}
                    style={[
                      appStyles.swatchCircle,
                      { backgroundColor: itemTema.swatch },
                      selecionado && appStyles.swatchSelected,
                    ]}
                  />
                );
              })}
            </View>
          </View>
        </View>

        <View style={appStyles.tabsWrapper}>
          {abas.map((aba) => {
            const ativa = abaAtiva === aba.id;
            const usarCorClara = ativa && theme.accentFill === PALETTE.teal;
            const corIcone = usarCorClara
              ? PALETTE.white
              : ativa
              ? PALETTE.ink
              : PALETTE.inkSoft;

            return (
              <TouchableOpacity
                key={aba.id}
                onPress={() => setAbaAtiva(aba.id)}
                style={[
                  appStyles.tabButton,
                  ativa && { backgroundColor: theme.accentFill },
                ]}
              >
                <Feather
                  name={aba.icon}
                  size={14}
                  color={corIcone}
                  style={appStyles.tabIcon}
                />
                <Text
                  style={[
                    appStyles.tabText,
                    ativa && appStyles.tabTextActive,
                    usarCorClara && appStyles.tabTextLight,
                  ]}
                  numberOfLines={1}
                >
                  {aba.rotulo}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={appStyles.bodyContainer}>
          {erroDetalhe !== '' && (
            <View style={appStyles.errorBox}>
              <Text style={appStyles.errorText}>Detalhe: {erroDetalhe}</Text>
            </View>
          )}

          {abaAtiva === 'scanner' && (
            <>
              <ScannerPreview
                imageUri={imageUri}
                processando={processando}
                theme={theme}
              />

              <View style={appStyles.actionsRow}>
                <AnimatedButton
                  wrapperStyle={appStyles.actionBtnWrapper}
                  onPress={abrirCamera}
                  disabled={!modeloPronto || processando}
                  style={[
                    appStyles.actionBtn,
                    { backgroundColor: theme.primaryBtn },
                    (!modeloPronto || processando) &&
                      appStyles.actionBtnDisabled,
                  ]}
                >
                  <Feather
                    name="camera"
                    size={18}
                    color={theme.primaryBtnText}
                    style={appStyles.actionBtnIcon}
                  />
                  <Text
                    style={[
                      appStyles.actionBtnText,
                      { color: theme.primaryBtnText },
                    ]}
                  >
                    Câmera
                  </Text>
                </AnimatedButton>

                <AnimatedButton
                  wrapperStyle={appStyles.actionBtnWrapper}
                  onPress={abrirGaleria}
                  disabled={!modeloPronto || processando}
                  style={[
                    appStyles.actionBtn,
                    { backgroundColor: theme.secondaryBtn },
                    (!modeloPronto || processando) &&
                      appStyles.actionBtnDisabled,
                  ]}
                >
                  <Feather
                    name="image"
                    size={18}
                    color={theme.secondaryBtnText}
                    style={appStyles.actionBtnIcon}
                  />
                  <Text
                    style={[
                      appStyles.actionBtnText,
                      { color: theme.secondaryBtnText },
                    ]}
                  >
                    Galeria
                  </Text>
                </AnimatedButton>
              </View>

              {!processando && (imageUri || resultado) && (
                <View style={appStyles.quickActionsRow}>
                  {resultado && (
                    <TouchableOpacity
                      style={[
                        appStyles.reopenBtn,
                        { backgroundColor: theme.accentSoft },
                      ]}
                      onPress={() => setModalVisivel(true)}
                    >
                      <Feather
                        name="eye"
                        size={13}
                        color={PALETTE.ink}
                        style={appStyles.reopenBtnIcon}
                      />
                      <Text style={appStyles.reopenBtnText}>
                        Ver resultado ({resultado.vencedora?.nome})
                      </Text>
                    </TouchableOpacity>
                  )}

                  {imageUri && (
                    <TouchableOpacity
                      style={appStyles.resetBtn}
                      onPress={limparAnaliseAtual}
                    >
                      <Feather
                        name="x"
                        size={13}
                        color={PALETTE.inkSoft}
                        style={appStyles.resetBtnIcon}
                      />
                      <Text style={appStyles.resetBtnText}>Limpar foto</Text>
                    </TouchableOpacity>
                  )}
                </View>
              )}
            </>
          )}

          {abaAtiva === 'historico' && (
            <HistoryTab
              historico={historico}
              onSelectRegistro={abrirItemDoHistorico}
              onClear={confirmarLimpezaHistorico}
            />
          )}

          {abaAtiva === 'catalogo' && <CatalogTab />}
        </View>
      </ScrollView>

      <ResultCard
        resultado={resultado}
        visible={modalVisivel}
        onClose={() => setModalVisivel(false)}
      />

      <LowConfidenceModal
        visible={avisoVisivel}
        tentativa={tentativaBaixa}
        onClose={() => setAvisoVisivel(false)}
        onRetryCamera={abrirCamera}
        onRetryGallery={abrirGaleria}
        onForceView={verPalpiteMesmoAssim}
      />
    </View>
  );
}