# Detector de Frutas — Visão Computacional Mobile

Aplicativo mobile desenvolvido em **React Native (Expo)** que identifica 9 tipos de frutas diretamente no celular (100% offline), utilizando uma rede neural convolucional treinada em **Python (Keras / TensorFlow)** e convertida para **TensorFlow Lite (`.tflite`)**.

## Fluxo do Projeto (Pipeline)

```text
Treinamento em Python (Google Colab / MobileNetV2)
        │
        ▼
  Modelo Keras (.keras)
        │
        ▼
Conversão TFLite com assinatura estática (1×224×224×3)
        │
        ▼
Arquivo modelo_frutas.tflite embutido no APK
        │
        ▼
Aplicativo React Native (Expo + react-native-fast-tflite)
        │
        ▼
Foto (Câmera ou Galeria) → Pré-processamento RGB → Previsão Offline
```

## Capturas de Tela

|  Scanner |  Resultado |  Histórico |  Frutas |
| :---: | :---: | :---: | :---: |
| ![Tela Scanner](docs/screenshots/scanner.jpg) | ![Tela Resultado](docs/screenshots/resultado.jpg) | ![Tela Histórico](docs/screenshots/historico.jpg) | ![Tela Frutas](docs/screenshots/frutas.jpg) |

## Funcionalidades

* **Reconhecimento por Câmera ou Galeria:** Tire uma foto na hora ou envie uma imagem da galeria do celular.
* **Execução 100% Offline:** A inferência roda localmente no dispositivo via motor nativo C++ (`react-native-fast-tflite`), sem depender de internet ou servidor externo.
* **Resultado em Janela Modal:** Exibe a fruta identificada, nível de confiança, tempo de inferência em milissegundos (`ms`), barras animadas de probabilidade (Top 3 ou todas as 9 classes) e ficha nutricional com curiosidades.
* **Animações e Temas Dinâmicos:** Scanner com animação de leitura a laser, botões com resposta tátil e seletor de cores com modo **Auto** (que adapta as cores do app conforme a fruta identificada).
* **Histórico Persistente:** Salva as análises recentes no armazenamento local do dispositivo com estatísticas de uso (total de análises, média de confiança e fruta mais vista).
* **Guia de Frutas:** Catálogo interativo com as 9 frutas reconhecidas pelo modelo, seus nomes científicos, calorias, nutrientes e dicas.

## Frutas Reconhecidas pelo Modelo

| Índice | Classe (Dataset) | Fruta | Nome Científico |
| :---: | :--- | :--- | :--- |
| `0` | `apple fruit` | 🍎 Maçã | *Malus domestica* |
| `1` | `banana fruit` | 🍌 Banana | *Musa spp.* |
| `2` | `cherry fruit` | 🍒 Cereja | *Prunus avium* |
| `3` | `chickoo fruit` | 🌰 Sapoti | *Manilkara zapota* |
| `4` | `grapes fruit` | 🍇 Uva | *Vitis vinifera* |
| `5` | `kiwi fruit` | 🥝 Kiwi | *Actinidia deliciosa* |
| `6` | `mango fruit` | 🥭 Manga | *Mangifera indica* |
| `7` | `orange fruit` | 🍊 Laranja | *Citrus sinensis* |
| `8` | `strawberry fruit` | 🍓 Morango | *Fragaria × ananassa* |

## Detalhes do Modelo de IA

* **Arquitetura:** Transfer Learning com **MobileNetV2** (pesos pré-treinados na ImageNet) + *Fine-Tuning* nas camadas superiores.
* **Entrada do Tensor:** `[1, 224, 224, 3]` (`float32`), com normalização (`Rescaling`) embutida dentro do próprio arquivo `.tflite`.
* **Saída do Tensor:** `[1, 9]` (`float32`) com ativação `softmax`.
* **Conversão:** Exportado via `keras.export.ExportArchive` + `TFLiteConverter` utilizando apenas operadores nativos (`TFLITE_BUILTINS`).

## Tecnologias Utilizadas

* **Inteligência Artificial:** Python, TensorFlow / Keras, TensorFlow Lite, Google Colab.
* **Mobile:** React Native, Expo, EAS Build.
* **Inferência & Imagem:** `react-native-fast-tflite`, `react-native-nitro-modules`, `expo-image-picker`, `expo-image-manipulator`, `expo-file-system`, `jpeg-js`, `base64-js`.

## Estrutura do Projeto

```text
FrutasIA/
├── assets/
│   ├── icon.png                 # Ícone do aplicativo
│   └── modelo_frutas.tflite     # Modelo treinado pronto para mobile
├── docs/
│   └── screenshots/             # Prints das telas exibidos neste README
│       ├── scanner.jpg
│       ├── resultado.jpg
│       ├── historico.jpg
│       └── frutas.jpg
├── src/
│   ├── components/              # Componentes visuais e animações
│   │   ├── AnimatedButton.js
│   │   ├── CatalogTab.js
│   │   ├── HistoryTab.js
│   │   ├── ResultCard.js
│   │   └── ScannerPreview.js
│   ├── constants/               # Paleta de cores e catálogo das frutas
│   │   ├── fruitsData.js
│   │   └── theme.js
│   ├── services/                # Motor TFLite e persistência do histórico
│   │   ├── historyService.js
│   │   └── tfliteService.js
│   └── styles/                  # Folhas de estilo separadas
│       ├── app.styles.js
│       └── components.styles.js
├── App.js                       # Tela principal e navegação em abas
├── app.json                     # Configurações do Expo e permissões Android
├── eas.json                     # Perfil de build para geração do APK
├── metro.config.js              # Suporte à extensão .tflite no bundler
└── withTfliteAsset.js           # Plugin local que copia o .tflite para o APK
```

## Como Gerar o APK

### Pré-requisitos

* [Node.js](https://nodejs.org/) instalado
* Conta gratuita na [Expo (EAS)](https://expo.dev/)

### Passo a passo

1. **Clone o repositório:**

   ```bash
   git clone https://github.com/larissamonsalve/classificador-frutas.git
   cd classificador-frutas
   ```

2. **Instale as dependências:**

   ```bash
   npm install
   ```

3. **Instale a CLI do EAS e faça login:**

   ```bash
   npm install -g eas-cli
   eas login
   ```

4. **Gere o arquivo `.apk` na nuvem:**

   ```bash
   eas build -p android --profile preview
   ```

Ao finalizar o build, o terminal exibirá um **QR Code** e um **link direto** para baixar e instalar o `.apk` em dispositivos Android.

## Licença

Este projeto foi desenvolvido para fins acadêmicos na disciplina de Inteligência Artificial e está distribuído sob a licença presente no arquivo `LICENSE`.