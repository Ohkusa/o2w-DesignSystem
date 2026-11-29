// WPF (System.Windows / .NET) 向け ResourceDictionary (.xaml) を出力するフォーマット `xaml/ds-wpf`。
//
// - color: Color と SolidColorBrush のペアを出力する(Brush 側は po:Freeze="True" でパフォーマンス最適化)
// - dimension: attribute/ds-xaml-type transform が付与した `xamlTypes` 属性に従い、
//   sys:Double / Thickness / CornerRadius として出力する。
//   基本キー(サフィックス無し)は xamlTypes の先頭の型、2番目以降の型は
//   キー名に型名をサフィックスして衝突を避ける。
// - fontFamily / fontWeight / number(line-height) はタイポグラフィ用の型として出力する
// - shadow ($type: shadow) は WPF では扱わないため出力対象から除外する
// - 参照(エイリアス)を持つトークンは、解決済みの値の直前の行に元の参照パスを
//   XML コメントとして残す(例: <!-- {color.primitive.blue.900} -->)
//
// *.xaml は .gitattributes / .editorconfig で改行コード CRLF が指定されているため、
// 最終的な出力は組み立て後に一括で \r\n へ変換する。

import { usesReferences } from "style-dictionary/utils";
import { XAML_HEADER } from "../config.mjs";

const WPF_XMLNS = [
  'xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"',
  'xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"',
  'xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006"',
  'xmlns:po="http://schemas.microsoft.com/winfx/2006/xaml/presentation/options"',
  'xmlns:sys="clr-namespace:System;assembly=mscorlib"',
  'mc:Ignorable="po"',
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

function fontFamilyToDisplayString(value) {
  if (Array.isArray(value)) return value.join(", ");
  return String(value);
}

function renderTypedDimension(type, key, value) {
  switch (type) {
    case "CornerRadius":
      return `  <CornerRadius x:Key="${key}">${value}</CornerRadius>\n`;
    case "Thickness":
      return `  <Thickness x:Key="${key}">${value}</Thickness>\n`;
    case "Double":
    default:
      return `  <sys:Double x:Key="${key}">${value}</sys:Double>\n`;
  }
}

function renderColorToken(token, options) {
  const key = token.name;
  const value = options.usesDtcg ? token.$value : token.value;
  let out = referenceComment(token, options);
  out += `  <Color x:Key="${key}">${value}</Color>\n`;
  out += `  <SolidColorBrush x:Key="${key}Brush" Color="{StaticResource ${key}}" po:Freeze="True"/>\n`;
  return out;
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
      return `${comment}  <FontFamily x:Key="${key}">${escapeXml(
        fontFamilyToDisplayString(value)
      )}</FontFamily>\n`;
    case "fontWeight":
      return `${comment}  <FontWeight x:Key="${key}">${value}</FontWeight>\n`;
    case "number":
      return `${comment}  <sys:Double x:Key="${key}">${value}</sys:Double>\n`;
    case "dimension":
      // フォントサイズ等(dimension/ds-double により数値文字列化済み)
      return `${comment}  <sys:Double x:Key="${key}">${value}</sys:Double>\n`;
    default:
      return `${comment}  <!-- unsupported typography token type: ${escapeXml(
        type
      )} (${key}) -->\n`;
  }
}

export default {
  name: "xaml/ds-wpf",
  format: async ({ dictionary, options }) => {
    let body = "";
    for (const token of dictionary.allTokens) {
      const type = options.usesDtcg ? token.$type : token.type;
      if (type === "shadow") continue; // WPF出力からは除外

      if (type === "color") {
        body += renderColorToken(token, options);
      } else if (type === "dimension" && token.path[0] === "dimension") {
        body += renderDimensionToken(token, options);
      } else {
        // font.* / typography.* (fontFamily, fontWeight, number, フォントサイズのdimension等)
        body += renderTypographyToken(token, options);
      }
    }

    const xml =
      `${XAML_HEADER}\n` +
      `<ResourceDictionary\n    ${WPF_XMLNS}>\n` +
      body +
      `</ResourceDictionary>\n`;

    return xml.replace(/\n/g, "\r\n");
  },
};
