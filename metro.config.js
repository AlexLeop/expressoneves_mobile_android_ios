const { getDefaultConfig } = require('metro-config');

module.exports = (async () => {
  const config = await getDefaultConfig();

  config.watcher = {
    // Usa um watcher baseado em polling para máxima compatibilidade no Windows
    useFsEvents: false,
    polling: true,
  };

  return config;
})();
