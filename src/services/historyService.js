import * as FileSystemLegacy from 'expo-file-system/legacy';

const ARQUIVO_HISTORICO = `${
  FileSystemLegacy.documentDirectory || FileSystemLegacy.cacheDirectory || ''
}historico_frutas_v1.json`;

export async function carregarHistorico() {
  try {
    if (!ARQUIVO_HISTORICO) return [];
    const info = await FileSystemLegacy.getInfoAsync(ARQUIVO_HISTORICO);
    if (!info.exists) return [];

    const conteudo = await FileSystemLegacy.readAsStringAsync(ARQUIVO_HISTORICO);
    const dados = JSON.parse(conteudo);
    return Array.isArray(dados) ? dados : [];
  } catch {
    return [];
  }
}

export async function adicionarAoHistorico(listaAtual, novoItem) {
  const resumoItem = {
    id: novoItem.id,
    imageUri: novoItem.imageUri,
    vencedora: novoItem.vencedora,
    top3: novoItem.top3,
    todas: novoItem.todas,
    nivelConfianca: novoItem.nivelConfianca,
    tempoInferenciaMs: novoItem.tempoInferenciaMs,
    tempoTotalMs: novoItem.tempoTotalMs,
    criadoEm: novoItem.criadoEm,
    dataCurta: novoItem.dataCurta,
  };

  const novaLista = [resumoItem, ...listaAtual].slice(0, 20);

  try {
    if (ARQUIVO_HISTORICO) {
      await FileSystemLegacy.writeAsStringAsync(
        ARQUIVO_HISTORICO,
        JSON.stringify(novaLista)
      );
    }
  } catch {
    // Mantém em memória caso o armazenamento esteja indisponível
  }

  return novaLista;
}

export async function limparHistorico() {
  try {
    if (ARQUIVO_HISTORICO) {
      const info = await FileSystemLegacy.getInfoAsync(ARQUIVO_HISTORICO);
      if (info.exists) {
        await FileSystemLegacy.deleteAsync(ARQUIVO_HISTORICO, {
          idempotent: true,
        });
      }
    }
  } catch {
    // Ignora falha de exclusão
  }
  return [];
}