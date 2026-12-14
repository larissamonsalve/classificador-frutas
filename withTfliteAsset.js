const { withDangerousMod } = require('expo/config-plugins');
const fs = require('fs');
const path = require('path');

module.exports = function withTfliteAsset(config) {
  return withDangerousMod(config, [
    'android',
    async (config) => {
      const origem = path.join(
        config.modRequest.projectRoot,
        'assets',
        'modelo_frutas.tflite'
      );
      const destinoDir = path.join(
        config.modRequest.platformProjectRoot,
        'app',
        'src',
        'main',
        'assets'
      );

      fs.mkdirSync(destinoDir, { recursive: true });
      fs.copyFileSync(
        origem,
        path.join(destinoDir, 'modelo_frutas.tflite')
      );

      return config;
    },
  ]);
};