// Mock de react-native-worklets para web
const noop = () => {};
const identity = (x) => x;

module.exports = {
  runOnUI: (fn) => fn,
  runOnJS: (fn) => fn,
  makeShareable: identity,
  makeMutable: (val) => ({ value: val }),
  makeShareableCloneRecursive: identity,
  isShareableRef: () => false,
  createWorkletRuntime: noop,
  runOnRuntime: (_, fn) => fn,
  default: {},
};
