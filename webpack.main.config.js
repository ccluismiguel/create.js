const rules = require('./webpack.rules');

module.exports = {
  entry: './src/main/main.ts',
  module: {
    rules: [
        ...rules,
        {
            test: /\.ts$/,
            exclude: /(node_modules|\.webpack)/,
            use: {
              loader: 'ts-loader',
              options: {
                configFile: 'tsconfig.main.json', // Explicitly use the main config
              },
            },
          },
    ],
  },
  resolve: {
    extensions: ['.js', '.ts', '.json'],
  },
};
