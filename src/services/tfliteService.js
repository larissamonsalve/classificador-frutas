import { File, Paths } from 'expo-file-system';
import * as FileSystemLegacy from 'expo-file-system/legacy';
import {
  ImageManipulator,
  manipulateAsync,
  SaveFormat,
} from 'expo-image-manipulator';
import { loadTensorflowModel } from 'react-native-fast-tflite';
import { NitroModules } from 'react-native-nitro-modules';
import { FRUITS_DATA } from '../constants/fruitsData';

const jpeg = require('jpeg-js');
const { toByteArray } = require('base64-js');

export const IMG_SIZE = 224;

async function obterUriLocalDoModelo() {
  const erros = [];

  try {
    if (FileSystemLegacy?.cacheDirectory && FileSystemLegacy?.copyAsync) {
      const destinoUri = `${FileSystemLegacy.cacheDirectory}modelo_frutas.tflite`;
      const infoAntes = await FileSystemLegacy.getInfoAsync(destinoUri);

      if (!infoAntes.exists || !infoAntes.size) {
        await FileSystemLegacy.copyAsync({
          from: 'asset:///modelo_frutas.tflite',
          to: destinoUri,
        });
      }

      const infoDepois = await FileSystemLegacy.getInfoAsync(destinoUri);
      if (infoDepois.exists && infoDepois.size > 0) {
        return destinoUri;
      }
    }
  } catch (e1) {
    erros.push(`legacy: ${e1?.message || e1}`);
  }

  try {
    const destino = new File(Paths.cache, 'modelo_frutas.tflite');
    if (!destino.exists || destino.size === 0) {
      if (destino.exists) {
        destino.delete();
      }
      const origem = new File(Paths.bundle, 'modelo_frutas.tflite');
      const bytes = await origem.bytes();
      destino.write(bytes);
    }

    if (destino.uri && destino.uri.startsWith('file://')) {
      return destino.uri;
    }
  } catch (e2) {
    erros.push(`File/Paths: ${e2?.message || e2}`);
  }

  throw new Error(`Falha ao extrair modelo (${erros.join(' | ')})`);
}

export async function carregarModeloOffline() {
  const uriLocal = await obterUriLocalDoModelo();
  const uriFormatada = uriLocal.startsWith('file://')
    ? uriLocal
    : `file://${uriLocal}`;

  try {
    return await loadTensorflowModel({ url: uriFormatada }, []);
  } catch {
    const b64 = await FileSystemLegacy.readAsStringAsync(uriFormatada, {
      encoding: FileSystemLegacy.EncodingType?.Base64 || 'base64',
    });
    const bytes = toByteArray(b64);
    const arrayBuffer = bytes.buffer.slice(
      bytes.byteOffset,
      bytes.byteOffset + bytes.byteLength
    );
    const tfliteModule = NitroModules.createHybridObject('TfliteModule');
    return tfliteModule.createModel(arrayBuffer, []);
  }
}

async function redimensionarParaBase64(uri) {
  if (ImageManipulator && typeof ImageManipulator.manipulate === 'function') {
    const contexto = ImageManipulator.manipulate(uri);
    contexto.resize({ width: IMG_SIZE, height: IMG_SIZE });
    const renderizada = await contexto.renderAsync();
    const salvo = await renderizada.saveAsync({
      format: SaveFormat.JPEG,
      compress: 1,
      base64: true,
    });
    return salvo.base64;
  }

  const salvo = await manipulateAsync(
    uri,
    [{ resize: { width: IMG_SIZE, height: IMG_SIZE } }],
    { format: SaveFormat.JPEG, compress: 1, base64: true }
  );
  return salvo.base64;
}

export async function executarPrevisaoFruta(modelo, uri) {
  const inicioTotal = Date.now();

  // 1. Pré-processamento da imagem para 224x224
  const base64Bruto = await redimensionarParaBase64(uri);
  const base64Limpo = base64Bruto.replace(/^data:image\/\w+;base64,/, '');

  const jpegBytes = toByteArray(base64Limpo);
  const { width, height, data } = jpeg.decode(jpegBytes, {
    useTArray: true,
    formatAsRGBA: true,
  });

  // 2. Montagem do tensor Float32 RGB [1, 224, 224, 3]
  const float32Data = new Float32Array(IMG_SIZE * IMG_SIZE * 3);
  if (width === IMG_SIZE && height === IMG_SIZE) {
    let destino = 0;
    for (let origem = 0; origem < data.length; origem += 4) {
      float32Data[destino++] = data[origem];
      float32Data[destino++] = data[origem + 1];
      float32Data[destino++] = data[origem + 2];
    }
  } else {
    let destino = 0;
    for (let y = 0; y < IMG_SIZE; y++) {
      const srcY = Math.min(height - 1, Math.floor((y * height) / IMG_SIZE));
      for (let x = 0; x < IMG_SIZE; x++) {
        const srcX = Math.min(width - 1, Math.floor((x * width) / IMG_SIZE));
        const idx = (srcY * width + srcX) * 4;
        float32Data[destino++] = data[idx];
        float32Data[destino++] = data[idx + 1];
        float32Data[destino++] = data[idx + 2];
      }
    }
  }

  // 3. Execução no interpretador C++ TFLite
  const inicioInferencia = Date.now();
  const saidas = await modelo.run([float32Data.buffer]);
  const tempoInferenciaMs = Math.max(1, Date.now() - inicioInferencia);
  const tempoTotalMs = Math.max(1, Date.now() - inicioTotal);

  const saidaBuffer = saidas[0];
  const tensorSaida =
    saidaBuffer instanceof ArrayBuffer
      ? new Float32Array(saidaBuffer)
      : new Float32Array(
          saidaBuffer.buffer,
          saidaBuffer.byteOffset || 0,
          FRUITS_DATA.length
        );

  const probabilidades = Array.from(tensorSaida);

  const ranking = probabilidades
    .map((prob, index) => ({
      ...FRUITS_DATA[index],
      confianca: prob,
    }))
    .sort((a, b) => b.confianca - a.confianca);

  const vencedora = ranking[0];
  let nivelConfianca = 'alta';
  if (vencedora.confianca < 0.45) {
    nivelConfianca = 'baixa';
  } else if (vencedora.confianca < 0.75) {
    nivelConfianca = 'media';
  }

  return {
    id: String(Date.now()),
    imageUri: uri,
    vencedora,
    top3: ranking.slice(0, 3),
    todas: ranking,
    nivelConfianca,
    tempoInferenciaMs,
    tempoTotalMs,
    criadoEm: new Date().toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
    }),
    dataCurta: new Date().toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
    }),
  };
}