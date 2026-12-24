const { getDefaultConfig } = require('expo/metro-config')
const path = require('node:path')

// Reuse the existing FORM seed data and photography on both platforms.
const config = getDefaultConfig(__dirname)
// Native asset modules outside mobile/ need the same React Native registry.
config.resolver.nodeModulesPaths = [path.resolve(__dirname, 'node_modules')]
config.watchFolders = ['src', 'public/collection', 'public/images'].map((dir) =>
  path.resolve(__dirname, '..', dir),
)
module.exports = config
