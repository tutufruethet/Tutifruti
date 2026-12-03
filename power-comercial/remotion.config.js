import { Config } from '@remotion/cli/config';

Config.setEntryPoint('./src/index.jsx');
// Sem GPU no container: WebGL via SwiftShader (ANGLE).
Config.setChromiumOpenGlRenderer('swangle');
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(95);
Config.setCodec('h264');
Config.setCrf(14);
Config.setPixelFormat('yuv420p');
