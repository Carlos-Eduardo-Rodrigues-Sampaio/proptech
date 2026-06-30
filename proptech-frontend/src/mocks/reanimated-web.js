// Mock de react-native-reanimated para web (não usado no app, só transitivo)
const noop = () => {};
const identity = (x) => x;
const hookReturningRef = (val) => ({ value: val });

module.exports = {
  useSharedValue: hookReturningRef,
  useAnimatedStyle: () => ({}),
  useAnimatedScrollHandler: () => ({}),
  useAnimatedGestureHandler: () => ({}),
  useAnimatedRef: () => ({ current: null }),
  useAnimatedReaction: noop,
  useDerivedValue: (fn) => ({ value: fn() }),
  useAnimatedProps: () => ({}),
  withTiming: identity,
  withSpring: identity,
  withDelay: (_, animation) => animation,
  withRepeat: identity,
  withSequence: (...args) => args[args.length - 1],
  withDecay: identity,
  cancelAnimation: noop,
  runOnJS: (fn) => fn,
  runOnUI: (fn) => fn,
  makeMutable: hookReturningRef,
  makeShareable: identity,
  Easing: {
    linear: identity, ease: identity, quad: identity, cubic: identity,
    bezier: () => identity, in: identity, out: identity, inOut: identity,
  },
  FadeIn: { duration: () => ({}) },
  FadeOut: { duration: () => ({}) },
  SlideInRight: { duration: () => ({}) },
  SlideOutLeft: { duration: () => ({}) },
  Animated: {
    View: require('react-native').View,
    Text: require('react-native').Text,
    Image: require('react-native').Image,
    ScrollView: require('react-native').ScrollView,
    FlatList: require('react-native').FlatList,
    createAnimatedComponent: identity,
  },
  createAnimatedComponent: identity,
  default: {},
};
