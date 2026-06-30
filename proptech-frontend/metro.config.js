const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const config = getDefaultConfig(__dirname);

const reanimatedMock = path.resolve(__dirname, 'src/mocks/reanimated-web.js');
const workletsMock   = path.resolve(__dirname, 'src/mocks/worklets-web.js');

// Na plataforma web, substituir reanimated e worklets por mocks vazios
// (ambos exigem runtime JSI nativo, inexistente no browser)
const originalResolveRequest = config.resolver.resolveRequest;
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (platform === 'web') {
    if (
      moduleName === 'react-native-reanimated' ||
      moduleName.startsWith('react-native-reanimated/')
    ) {
      return { filePath: reanimatedMock, type: 'sourceFile' };
    }
    if (
      moduleName === 'react-native-worklets' ||
      moduleName.startsWith('react-native-worklets/')
    ) {
      return { filePath: workletsMock, type: 'sourceFile' };
    }
  }
  if (originalResolveRequest) {
    return originalResolveRequest(context, moduleName, platform);
  }
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
