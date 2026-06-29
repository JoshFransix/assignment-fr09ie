const fs = require('fs');
const path = require('path');
const webpack = require('webpack');
const evalSourceMapMiddleware = require('react-dev-utils/evalSourceMapMiddleware');
const noopServiceWorkerMiddleware = require('react-dev-utils/noopServiceWorkerMiddleware');
const redirectServedPath = require('react-dev-utils/redirectServedPathMiddleware');
const paths = require('react-scripts/config/paths');

/** Pin tailwind config for postcss-loader. */
function fixPostcssTailwindConfig(rules) {
  if (!Array.isArray(rules)) return;
  const tailwindConfig = path.join(process.cwd(), 'tailwind.config.js').replace(/\\/g, '/');

  rules.forEach((rule) => {
    if (rule.oneOf) fixPostcssTailwindConfig(rule.oneOf);

    const uses = rule.use || (rule.loader ? [rule] : null);
    if (!uses) return;

    uses.forEach((useEntry) => {
      if (!useEntry || typeof useEntry !== 'object' || !useEntry.loader) return;
      if (!String(useEntry.loader).includes('postcss-loader')) return;

      const plugins = useEntry.options?.postcssOptions?.plugins;
      if (!Array.isArray(plugins)) return;

      useEntry.options.postcssOptions.plugins = plugins.map((plugin) => {
        if (plugin === 'tailwindcss') {
          return ['tailwindcss', { config: tailwindConfig }];
        }
        return plugin;
      });
    });
  });
}

function patchCssLoaderUrlResolution(rules) {
  if (!Array.isArray(rules)) return;

  rules.forEach((rule) => {
    if (rule.oneOf) patchCssLoaderUrlResolution(rule.oneOf);

    const uses = rule.use;
    if (!Array.isArray(uses)) return;

    uses.forEach((useEntry) => {
      if (!useEntry || typeof useEntry !== 'object' || !useEntry.loader) return;
      const loaderPath = String(useEntry.loader).replace(/\\/g, '/');
      if (!/\/css-loader\//.test(loaderPath)) {
        return;
      }

      useEntry.options = {
        ...(useEntry.options || {}),
        url: false,
        import: false,
      };
    });
  });
}

function migrateDevServerMiddleware(config) {
  if (!config.onBeforeSetupMiddleware && !config.onAfterSetupMiddleware) {
    return config;
  }

  const onBeforeSetupMiddleware = config.onBeforeSetupMiddleware;
  const onAfterSetupMiddleware = config.onAfterSetupMiddleware;

  delete config.onBeforeSetupMiddleware;
  delete config.onAfterSetupMiddleware;

  config.setupMiddlewares = (middlewares, devServer) => {
    if (onBeforeSetupMiddleware) {
      onBeforeSetupMiddleware(devServer);
    } else {
      devServer.app.use(evalSourceMapMiddleware(devServer));

      if (fs.existsSync(paths.proxySetup)) {
        require(paths.proxySetup)(devServer.app);
      }
    }

    if (onAfterSetupMiddleware) {
      onAfterSetupMiddleware(devServer);
    } else {
      devServer.app.use(redirectServedPath(paths.publicUrlOrPath));
      devServer.app.use(noopServiceWorkerMiddleware(paths.publicUrlOrPath));
    }

    return middlewares;
  };

  return config;
}

module.exports = {
  webpack(config) {
    config.plugins = (config.plugins || []).concat([
      new webpack.ProvidePlugin({
        process: 'process/browser',
        Buffer: ['buffer', 'Buffer'],
      }),
    ]);

    config.module.rules.push({
      test: /\.m?js/,
      resolve: {
        fullySpecified: false,
      },
    });

    config.ignoreWarnings = [
      ...(config.ignoreWarnings || []),
      /Failed to parse source map/,
      /Critical dependency: require function is used in a way/,
    ];

    fixPostcssTailwindConfig(config.module.rules);
    patchCssLoaderUrlResolution(config.module.rules);

    const cwd = process.cwd();
    if (cwd) {
      config.context = cwd;
    }

    return config;
  },

  devServer(configFunction) {
    return (proxy, allowedHost) => {
      const config = migrateDevServerMiddleware(configFunction(proxy, allowedHost));

      config.client = {
        ...(config.client || {}),
        overlay: {
          ...(typeof config.client?.overlay === 'object' ? config.client.overlay : {}),
          // Must be self-contained — webpack serializes this to the browser (no outer closures).
          runtimeErrors: (error) => {
            const msg = error?.message || String(error || '');
            return !/failed to connect to metamask/i.test(msg);
          },
          warnings: false,
        },
      };

      return config;
    };
  },
};
