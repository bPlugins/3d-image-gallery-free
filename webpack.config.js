const defaultConfig = require("@wordpress/scripts/config/webpack.config");
const ESLintPlugin = require("eslint-webpack-plugin");
const path = require("path");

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

// bpl-tools' editor stylesheet has generic rules that would restyle other plugins and the
// core editor: the .mt10 / .gap0 style spacing classes, a full-width block rule, a dashicon
// rule, a rule on the core editor canvas and block icon colours. Here they are limited to this
// plugin's own panels and blocks; the canvas and icon rules are dropped (the block icon is
// this plugin's own svg; bpl-tools is untouched).
const OWN_PANELS = ":is(.bigbInspector, .bPlDropdownPopover)";
const scopeBplToolsStyles = {
  postcssPlugin: "scope-bpl-tools-styles",
  Once(root, { result }) {
    const file = String(root.source?.input?.file || result.opts?.from || "");
    if (!/bpl-tools[\\/]Components[\\/]style\.scss/.test(file)) {
      return;
    }
    root.each((node) => {
      if (node.type !== "rule") {
        return;
      }
      const selectors = node.selectors.map((selector) => {
        if (selector === ".edit-post-visual-editor .editor-styles-wrapper" || selector.includes("svg.bPlBlockIcon")) {
          return null;
        }
        if (/^\.(gap|mt|mb|ml|mr)\d+$/.test(selector)) {
          return OWN_PANELS + " " + selector;
        }
        if (/^(\.block-editor-block-list__block|\.wp-block)\[data-align=.?full.?\]$/.test(selector)) {
          return '.wp-block[data-type^="bigb/"][data-align=full]';
        }
        if (selector === ".components-button.has-icon .dashicon") {
          return OWN_PANELS + " " + selector;
        }
        return selector;
      }).filter(Boolean);
      if (!selectors.length) {
        node.remove();
        return;
      }
      node.selectors = Array.from(new Set(selectors));
    });
  },
};

// Pro badge, upgrade button and sale styles from bpl-tools have no markup in
// the free plugin, so they are left out of the CSS.
const PRO_ONLY = /\.planBadge\.isPro|\.bPlButton\.upgrade|\.onSale/;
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

// bpl-tools styles for components this plugin does not use (media picker, custom popover,
// url input, rate box, video modal and tutorial button, demos gallery, unused spacing, tab and
// button variants, billing cycle tabs). Their markup is never rendered here. The cycle tabs show
// only if the first price in src/admin/utils/product.js gets more than a lifetime price.
const UNUSED_BPL =
  /\.(bPlInspectorInfo|bPlAutoTab|rateUs|bPlCustomPopover\w*|bPlColorPopover|bPlMediaPlaceholder|bPlUrlInput|bPlMediaArea|mediaAreaContainer|mediaPlusBtn\w+|mediaButton|mediaDelete|mediaImage|bplMediaAreaErrorMessage|flex[1-6]|bPlVideoModal\w*|bPlDashboardDemosGallery|help(?:Item)?|helpTooltip|pricingLicense\w*|pricingFeatureCheck|pricingMultiPlanFeatures|pricingCycle(?:Wrap)?|pricingSave|fcCycle(?:Wrap)?|fcSave|videoBtn|bPlButton\.(?:variant-(?:secondary|danger)|size-(?:small|medium)|variant-primary\.(?:outline|white))|bPlDashboardButtons|bPlDashboardContainer|fcPlanPro|CalendarDay\w*|DayPickerNavigation\w*|gap\d+|m[lr]\d+|mt(?:0|3|30|35)|mb(?:0|3|20|30|35)|bPlTabPanel\.(?:mini|small)|toolbar \.actions|fixing|improve)(?![\w-])/;
const dropUnusedBplStyles = {
  postcssPlugin: "drop-unused-bpl-styles",
  AtRule: {
    keyframes: (atRule) => {
      if (/^bPlVideo(FadeIn|Pop|BtnSlideIn(Left|Right))$/.test(atRule.params)) {
        atRule.remove();
      }
    },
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
        plugins: [...(postcssOptions.plugins || []), dropGoogleFontImports, scopeBplToolsStyles, dropProOnlyStyles, dropUnusedBplStyles],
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
    test: /bpl-tools[\\/]Admin[\\/](Pricing|FeatureCompare|DealPage)[\\/]index\.js$/,
    enforce: "pre",
    use: path.resolve(__dirname, "scripts/local-product-loader.js"),
  },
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
  optimization: {},
};
