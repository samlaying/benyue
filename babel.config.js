export default {
  presets: [
    ['@babel/preset-env', { targets: { chrome: 120, safari: 17, node: 'current' } }],
    ['@babel/preset-react', { runtime: 'automatic' }],
  ],
};
