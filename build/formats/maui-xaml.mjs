// .NET MAUI 向け ResourceDictionary (.xaml) を出力するフォーマット `xaml/ds-maui`。
//
// WPF 版 (xaml/ds-wpf) との違い:
// - xmlns は MAUI 標準(http://schemas.microsoft.com/dotnet/2021/maui)のみを使う
// - 型は Color / x:Double / Thickness / CornerRadius / x:String のみを用いる
//   (MAUI には WPF の sys:Double / FontWeight に相当する専用リソース型が無いため、
//    fontWeight・number(line-height)・dimensionはいずれも x:Double として出力する)
// - fontFamily は MauiProgram 側で登録する論理フォント名(エイリアス)を x:String で出力する。
//   例: "Noto Sans JP", "sans-serif" の先頭要素から空白を除いた "NotoSansJP" を出力する。
// - セマンティック色は light/dark 両テーマの解決済みトークンを1ファイルに同居させる。
//   本フォーマット自体は渡された allTokens をそのまま順番に出力するだけで、
//   "Light"/"Dark" キー接尾辞の付与や light/dark トークンの合成は
//   build/build.mjs 側で行う(1つの合成フォーマット呼び出しとして本フォーマットを使う)。
//
// *.xaml は .gitattributes / .editorconfig で改行コード CRLF が指定されているため、
// 最終的な出力は組み立て後に一括で \r\n へ変換する。

import { usesReferences } from "style-dictionary/utils";
import { XAML_HEADER } from "../config.mjs";

const MAUI_XMLNS = [
  'xmlns="http://schemas.microsoft.com/dotnet/2021/maui"',
  'xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"',
].join("\n    ");

function escapeXml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** トークンが参照(エイリアス)由来であれば、元の参照パスをXMLコメント行として返す */
function referenceComment(token, options) {
  const original = options.usesDtcg ? token.original.$value : token.original.value;
  if (usesReferences(original)) {
    return `  <!-- ${escapeXml(original)} -->\n`;
  }
  return "";
}

/** "Noto Sans JP" のようなフォントスタック値から、MAUI側の論理フォント名(別名)を作る */
function toMauiFontAlias(value) {
  const first = Array.isArray(value) ? value[0] : value;
  return String(first)
    .split(/\s+/)
    .filter(Boolean)
    .join("");
}

function renderTypedDimension(type, key, value) {
  switch (type) {
    case "CornerRadius":
      return `  <CornerRadius x:Key="${key}">${value}</CornerRadius>\n`;
    case "Thickness":
      return `  <Thickness x:Key="${key}">${value}</Thickness>\n`;
    case "Double":
    default:
      return `  <x:Double x:Key="${key}">${value}</x:Double>\n`;
  }
}

function renderColorToken(token, options) {
  const key = token.name;
  const value = options.usesDtcg ? token.$value : token.value;
  return `${referenceComment(token, options)}  <Color x:Key="${key}">${value}</Color>\n`;
}

function renderDimensionToken(token, options) {
  const key = token.name;
  const value = options.usesDtcg ? token.$value : token.value;
  const xamlTypes = token.attributes?.xamlTypes ?? ["Double"];
  const [primaryType, ...extraTypes] = xamlTypes;

  let out = referenceComment(token, options);
  out += renderTypedDimension(primaryType, key, value);
  for (const extraType of extraTypes) {
    out += renderTypedDimension(extraType, `${key}${extraType}`, value);
  }
  return out;
}

function renderTypographyToken(token, options) {
  const key = token.name;
  const type = options.usesDtcg ? token.$type : token.type;
  const value = options.usesDtcg ? token.$value : token.value;
  const comment = referenceComment(token, options);

  switch (type) {
    case "fontFamily":
      return `${comment}  <x:String x:Key="${key}">${escapeXml(
        toMauiFontAlias(value)
      )}</x:String>\n`;
    case "fontWeight":
    case "number":
      return `${comment}  <x:Double x:Key="${key}">${value}</x:Double>\n`;
    case "dimension":
      return `${comment}  <x:Double x:Key="${key}">${value}</x:Double>\n`;
    default:
      return `${comment}  <!-- unsupported typography token type: ${escapeXml(
        type
      )} (${key}) -->\n`;
  }
}

export default {
  name: "xaml/ds-maui",
  format: async ({ dictionary, options }) => {
    let body = "";
    for (const token of dictionary.allTokens) {
      const type = options.usesDtcg ? token.$type : token.type;
      if (type === "shadow") continue; // MAUI出力からは除外

      if (type === "color") {
        body += renderColorToken(token, options);
      } else if (type === "dimension" && token.path[0] === "dimension") {
        body += renderDimensionToken(token, options);
      } else {
        body += renderTypographyToken(token, options);
      }
    }

    const xml =
      `${XAML_HEADER}\n` +
      `<ResourceDictionary\n    ${MAUI_XMLNS}>\n` +
      body +
      `</ResourceDictionary>\n`;

    return xml.replace(/\n/g, "\r\n");
  },
};
