module.exports = function (api) {
  api.cache(true);
  return {
    presets: [
      ["babel-preset-expo", { jsxImportSource: "nativewind" }],
      "nativewind/babel",
    ],
    overrides: [{
      test: filename => /[\\/]react-native-css-interop[\\/]dist[\\/]runtime[\\/]components\.js$/.test(filename),
      plugins: [skipDeprecatedImageBackground],
    }],
  };
};

// Quitar cuando NativeWind deje de registrar ImageBackground al iniciar (css-interop 0.2.7).
function skipDeprecatedImageBackground({ types: t }) {
  return {
    visitor: {
      ExpressionStatement(path) {
        const call = path.node.expression;
        if (!t.isCallExpression(call)) return;
        const component = call.arguments[0];
        if (t.isMemberExpression(component) && t.isIdentifier(component.property, { name: "ImageBackground" })) {
          path.remove();
        }
      },
    },
  };
}
