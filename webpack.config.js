const defaultConfig = require("@wordpress/scripts/config/webpack.config");
const ESLintPlugin = require("eslint-webpack-plugin");
const TerserPlugin = require("terser-webpack-plugin");
const path = require("path");
const prefixClass = require("./scripts/prefix-class");

const plugins = defaultConfig.plugins.filter((p) => {
  if (
    Object.values(p).length === 2 &&
    Object.values(p)?.[1]["filename"] &&
    Object.values(p)?.[1]["filename"] === "[name]-rtl.css"
  ) {
    return false;
  }
  return true;
});

// bpl-tools' admin stylesheet @imports Roboto and Lato from Google Fonts. The
// plugin ships both fonts (assets/admin-fonts.css), so the import is dropped.
const dropGoogleFontImports = {
  postcssPlugin: "drop-google-font-imports",
  AtRule: {
    import: (atRule) => {
      if (atRule.params.includes("fonts.googleapis.com")) {
        atRule.remove();
      }
    },
  },
};

// Pro badge and upgrade button styles from bpl-tools have no markup in
// the free plugin, so they are left out of the CSS.
const PRO_ONLY = /\.planBadge\.isPro|\.bPlButton\.upgrade/;
const dropProOnlyStyles = {
  postcssPlugin: "drop-pro-only-styles",
  Rule(rule) {
    const kept = rule.selectors.filter((selector) => !PRO_ONLY.test(selector));
    if (!kept.length) {
      rule.remove();
    } else if (kept.length !== rule.selectors.length) {
      rule.selectors = kept;
    }
  },
};

// bpl-tools styles for components this plugin does not use (date, radio, token and notice fields, media picker, custom popover,
// url input, rate box, tutorial button, block icon colours, demos gallery, unused spacing, tab and
// button variants, billing cycle tabs). Their markup is never rendered here. The cycle tabs show
// only if the first price in src/admin/utils/product.js gets more than a lifetime price.
const UNUSED_BPL =
  /\.(bPlInspectorInfo|bPlAutoTab|rateUs|bPlCustomPopover\w*|bPlColorPopover|bPlMediaPlaceholder|bPlUrlInput|bPlMediaArea|mediaAreaContainer|mediaPlusBtn\w+|mediaButton|mediaDelete|mediaImage|bplMediaAreaErrorMessage|flex[1-6]|bPlBlockIcon|bPlDashboardDemosGallery|help(?:Item)?|helpTooltip|pricingLicense\w*|pricingFeatureCheck|pricingMultiPlanFeatures|pricingCycle(?:Wrap)?|pricingSave|fcCycle(?:Wrap)?|fcSave|videoBtn|bPlButton\.(?:variant-(?:secondary|danger)|size-(?:small|medium)|variant-primary\.(?:outline|white))|bPlDashboardButtons|bPlDashboardContainer|fcPlanPro|CalendarDay\w*|DayPickerNavigation\w*|bPlGap\d+|bPlM[LR]\d+|bPlMT(?:0|3|30|35)|bPlMB(?:0|3|10|20|30|35)|bPlNowEditing|bPlTabPanel\.(?:mini|small)|toolbar \.actions|fixing|improve|components-(?:datetime|radio-control|form-token-field|notice)\w*|css-\w+-(?:Wrapper|BeforeIconWrapper|ThumbWrapper)|bPlDashboard(?:Pricing|FeatureCompare)Loading|pricingLoadingSpinner|fcSpinner)(?![\w-])/;
const dropUnusedBplStyles = {
  postcssPlugin: "drop-unused-bpl-styles",
  AtRule: {
    // bpl-tools folds the dashboard menu into a hamburger below a 1350px header, even on
    // a 1440px screen. This header has no upgrade button, so the menu fits down to 920px.
    container: (atRule) => {
      if (atRule.params === "(max-width: 1350px)") {
        atRule.params = "(max-width: 920px)";
      }
    },
  },
  Rule(rule) {
    const kept = rule.selectors.filter((selector) => !UNUSED_BPL.test(selector));
    if (!kept.length) {
      rule.remove();
    } else if (kept.length !== rule.selectors.length) {
      rule.selectors = kept;
    }
  },
};

// The build leaves out the first icon of the upgrade link (scripts/wording-loader.js), so
// the outlined arrow comes first and must not get that icon's filled look.
const keepUpgradeArrowOutlined = {
  postcssPlugin: "keep-upgrade-arrow-outlined",
  Rule(rule) {
    if (rule.selector.endsWith(".ghostBtn svg:first-child")) {
      rule.walkDecls(/^(fill|stroke)$/, (decl) => decl.remove());
    }
  },
};

// Shared bpl-tools names get this plugin's prefix, or the rules would also style other
// plugins that use the library. scripts/wording-loader.js renames them in the scripts.
const prefixSharedNames = {
  postcssPlugin: "prefix-shared-names",
  OnceExit(root) {
    const keyframes = new Set();
    root.walkRules((rule) => {
      if (rule.parent.type === "atrule" && /keyframes$/.test(rule.parent.name)) return;
      rule.selector = rule.selector.replace(/\.([A-Za-z][\w-]*)/g, (all, name) => `.${prefixClass(name)}`);
    });
    root.walkAtRules("keyframes", (atRule) => {
      keyframes.add(atRule.params);
    });
    root.walkDecls((decl) => {
      decl.prop = decl.prop.replace(/^--(?:bpl-|(?=accent$))/, "--bigb-");
      decl.value = decl.value.replace(/--(?:bpl-|(?=accent\b))/g, "--bigb-");
      if (/^animation(-name)?$/.test(decl.prop)) {
        decl.value = decl.value.replace(/(?<![\w-])[\w-]+/g, (name) =>
          /^bpl/i.test(name) && keyframes.has(name) ? `bigb-${name}` : name,
        );
      }
    });
    root.walkAtRules("keyframes", (atRule) => {
      atRule.params = atRule.params.replace(/^(?=bpl)/i, "bigb-");
      // Left over when the rules that used it were dropped above.
      let used = false;
      root.walkDecls(/^animation(-name)?$/, (decl) => {
        used = used || decl.value.includes(atRule.params);
      });
      if (!used) atRule.remove();
    });
  },
};

const withFontImportsDropped = (loader) => {
  if (typeof loader !== "object" || !loader.loader?.includes("postcss-loader")) {
    return loader;
  }
  const postcssOptions = loader.options?.postcssOptions || {};
  return {
    ...loader,
    options: {
      ...loader.options,
      postcssOptions: {
        ...postcssOptions,
        plugins: [...(postcssOptions.plugins || []), dropGoogleFontImports, dropProOnlyStyles, dropUnusedBplStyles, keepUpgradeArrowOutlined, prefixSharedNames],
      },
    },
  };
};

// The demo photos get saved into gallery content, so their file names must not change
// with every build (no content hash).
const keepImageNames = (rule) =>
  rule.type === "asset/resource" && /jpe\?g/.test(String(rule.test))
    ? { ...rule, generator: { ...rule.generator, filename: "images/[name][ext]" } }
    : rule;

const rules = [
  ...defaultConfig.module.rules.map((rule) =>
    Array.isArray(rule.use)
      ? { ...rule, use: rule.use.map(withFontImportsDropped) }
      : keepImageNames(rule),
  ),
  {
    test: /bpl-tools[\\/].*\.jsx?$/,
    exclude: /node_modules/,
    enforce: "pre",
    use: path.resolve(__dirname, "scripts/wording-loader.js"),
  },
];
// wp.org wants every PHP file to stop direct access, the generated *.asset.php
// files too, so each one gets the ABSPATH check in front of its return.
class AssetPhpGuard {
  apply(compiler) {
    const { Compilation, sources } = compiler.webpack;
    compiler.hooks.thisCompilation.tap("AssetPhpGuard", (compilation) => {
      compilation.hooks.processAssets.tap(
        { name: "AssetPhpGuard", stage: Compilation.PROCESS_ASSETS_STAGE_REPORT },
        (assets) => {
          Object.keys(assets)
            .filter((name) => name.endsWith(".asset.php"))
            .forEach((name) => {
              const source = assets[name].source().toString();
              if (source.startsWith("<?php return")) {
                compilation.updateAsset(
                  name,
                  new sources.RawSource(source.replace("<?php ", "<?php if ( ! defined( 'ABSPATH' ) ) { exit; } ")),
                );
              }
            });
        },
      );
    });
  }
}

module.exports = {
  ...defaultConfig,
  module: { ...defaultConfig.module, rules },
  // bpl-tools has its own copies of immer and dnd-kit; the plugin's are bundled, so the
  // versions are fixed by its lock file.
  resolve: {
    ...defaultConfig.resolve,
    alias: {
      ...defaultConfig.resolve?.alias,
      immer: path.resolve(__dirname, "node_modules/immer"),
      "@dnd-kit": path.resolve(__dirname, "node_modules/@dnd-kit"),
    },
  },
  entry: {
    ...defaultConfig.entry(),
    "admin/dashboard": "./src/admin/dashboard.js",
    "admin/post": "./src/admin/post.js",
    "view": "./src/view.js",
  },
  plugins: [...plugins, new ESLintPlugin(), new AssetPhpGuard()],
  optimization: {
    // License comments stay in the scripts, so the build makes no *.LICENSE.txt files.
    minimizer: [
      new TerserPlugin({
        extractComments: false,
        terserOptions: { compress: { passes: 2 } },
      }),
    ],
  },
};
