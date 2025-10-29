const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);

// Allow bundling of TensorFlow Lite models
config.resolver.assetExts.push("tflite");

module.exports = config;
