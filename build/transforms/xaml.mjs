// カスタム transform 群。
//
// WPF / .NET MAUI 向けの XAML 出力に必要な name/value/attribute transform に加え、
// CSS 側の rem 化に使う dimension/ds-rem もここにまとめている。
//
// [重要] Style Dictionary v5 の value 系 transform の `transitive` オプションについて:
//   実機検証の結果、参照(エイリアス)を持つトークンは、Style Dictionary の解決ループの中で
//   「参照先トークンの変換済みの値」をそのまま継承することを確認した
//   (transformMap → resolveMap を繰り返すループの中で、参照先が先に変換され、
//    その変換後の値がエイリアス側に代入されるため)。
//   そのため、本ファイルの value transform はいずれも `transitive: true` を指定しない
//   (デフォルトの false のまま)。もし `transitive: true` にすると、
//   エイリアス側で変換関数がもう一度実行されてしまい、
//   例えば色が `#FF0017C1` → `#C1FF0017` のように二重変換されて壊れる。
//   保険として、各 transform には「すでに変換済みの形」を検知したら
//   そのまま返す冪等化ガードを入れている。

/**
 * ハイフン区切りの1単語をパスカルケースにする(数字はそのまま先頭も維持される)。
 * @param {string} word
 * @returns {string}
 */
function toPascalWord(word) {
  if (!word) return "";
  return word.charAt(0).toUpperCase() + word.slice(1);
}

/**
 * トークンパスを "Ds" プレフィックス付き PascalCase 名に変換する。
 * 例: color.action.on-primary -> DsColorActionOnPrimary
 *     dimension.space.4       -> DsDimensionSpace4
 * @param {import('style-dictionary/types').TransformedToken} token
 * @returns {string}
 */
function toDsPascalName(token) {
  const pascal = token.path
    .map((segment) =>
      String(segment)
        .split("-")
        .filter(Boolean)
        .map(toPascalWord)
        .join("")
    )
    .join("");
  return `Ds${pascal}`;
}

export const nameDsPascal = {
  name: "name/ds-pascal",
  type: "name",
  transform: (token) => toDsPascalName(token),
};

const HEX6_RE = /^#([0-9a-fA-F]{6})$/;
const HEX8_ARGB_DONE_RE = /^#[0-9A-F]{8}$/; // 変換済み(大文字8桁ARGB)判定用の冪等化ガード
const HEX8_ANY_RE = /^#([0-9a-fA-F]{8})$/;

/**
 * `#rrggbb` / `#rrggbbaa` を WPF/MAUI が要求する `#AARRGGBB` 形式(大文字)に変換する。
 * ソースの色トークンは import-dads-colors.mjs により常に小文字で保存されるため、
 * 「大文字8桁」であることを「すでに変換済み」の判定に使う(冪等化)。
 * @param {string} hex
 * @returns {string}
 */
function toXamlArgb(hex) {
  if (HEX8_ARGB_DONE_RE.test(hex)) return hex; // すでに変換済み

  const m6 = HEX6_RE.exec(hex);
  if (m6) return `#FF${m6[1].toUpperCase()}`;

  const m8 = HEX8_ANY_RE.exec(hex);
  if (m8) {
    const rrggbb = m8[1].slice(0, 6);
    const aa = m8[1].slice(6, 8);
    return `#${aa.toUpperCase()}${rrggbb.toUpperCase()}`;
  }

  // 想定外の形式(named color 等)はそのまま返す
  return hex;
}

export const colorDsXamlArgb = {
  name: "color/ds-xaml-argb",
  type: "value",
  filter: (token, options) => (options.usesDtcg ? token.$type : token.type) === "color",
  transform: (token, _config, options) => {
    const val = String(options.usesDtcg ? token.$value : token.value);
    // 数字だけの 8 桁(例: #00000080)は「変換済み」の大文字判定と区別できないため、
    // ソースに書かれた値そのもの(=未変換)であれば必ず #RRGGBBAA として変換する。
    const original = options.usesDtcg ? token.original?.$value : token.original?.value;
    const m8 = HEX8_ANY_RE.exec(val);
    if (m8 && typeof original === "string" && original.toLowerCase() === val.toLowerCase()) {
      return `#${m8[1].slice(6, 8).toUpperCase()}${m8[1].slice(0, 6).toUpperCase()}`;
    }
    return toXamlArgb(val);
  },
};

/**
 * DTCG dimension値 `{value, unit}` から数値部分を取り出す。
 * @param {unknown} val
 * @returns {number | string}
 */
function extractDimensionNumber(val) {
  if (val && typeof val === "object" && "value" in val) return val.value;
  return val;
}

export const dimensionDsDouble = {
  name: "dimension/ds-double",
  type: "value",
  filter: (token, options) => (options.usesDtcg ? token.$type : token.type) === "dimension",
  transform: (token, _config, options) => {
    const val = options.usesDtcg ? token.$value : token.value;
    if (typeof val === "string") return val; // すでに文字列化済み(冪等化ガード)
    return `${extractDimensionNumber(val)}`;
  },
};

export const dimensionDsRem = {
  name: "dimension/ds-rem",
  type: "value",
  filter: (token, options) => (options.usesDtcg ? token.$type : token.type) === "dimension",
  transform: (token, _config, options) => {
    const val = options.usesDtcg ? token.$value : token.value;
    if (typeof val === "string") return val; // すでに変換済み(冪等化ガード)
    const n = Number(extractDimensionNumber(val));
    if (n === 0) return "0";
    return `${n / 16}rem`;
  },
};

/**
 * トークンパス(ドット区切り)から WPF/MAUI 側で使う型を推測する。
 * `$extensions["jp.o2w.ds"].xamlTypes` が明示されていればそれを優先する。
 * @param {import('style-dictionary/types').TransformedToken} token
 * @returns {string[]}
 */
function inferXamlTypes(token) {
  const explicit = token.$extensions?.["jp.o2w.ds"]?.xamlTypes;
  if (Array.isArray(explicit) && explicit.length > 0) return explicit;

  const path = token.path.join(".");
  if (path.includes("radius")) return ["CornerRadius", "Double"];
  if (path.includes("space")) return ["Double", "Thickness"];
  if (path.includes("border-width")) return ["Double", "Thickness"];
  return ["Double"];
}

export const attributeDsXamlType = {
  name: "attribute/ds-xaml-type",
  type: "attribute",
  filter: (token, options) => (options.usesDtcg ? token.$type : token.type) === "dimension",
  transform: (token) => ({ xamlTypes: inferXamlTypes(token) }),
};

/**
 * 上記のカスタム transform 群を StyleDictionary クラスにまとめて登録する。
 * クラスレベル(static)で登録することで、以降に生成する全インスタンス(light/dark)
 * から名前だけで参照できるようになる。
 * @param {typeof import('style-dictionary').default} SD
 */
export function registerXamlTransforms(SD) {
  SD.registerTransform(nameDsPascal);
  SD.registerTransform(colorDsXamlArgb);
  SD.registerTransform(dimensionDsDouble);
  SD.registerTransform(dimensionDsRem);
  SD.registerTransform(attributeDsXamlType);
}
