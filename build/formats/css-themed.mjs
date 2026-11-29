// ダークテーマ専用の CSS カスタムプロパティを出力するフォーマット `css/ds-dark`。
//
// このフォーマットは「base + semantic/color.dark」でビルドした StyleDictionary インスタンス
// 専用に使うことを想定している(色トークンのみを file.filter で絞り込んだ上で渡される)。
// 出力は以下の2ブロックを同一ファイルに書き出す:
//   1. @media screen { [data-theme="dark"] { ... } }
//      … JS等で明示的にテーマを切り替えるためのセレクタ
//   2. @media screen and (prefers-color-scheme: dark) { :root:not([data-theme="light"]) { ... } }
//      … OSのダークモード設定に連動させるためのセレクタ(明示的に light 指定されていない場合のみ)
// どちらも screen に限る。印刷では背景が出ないため、ダークの淡い文字のままだと白い紙に薄く出る。
// 印刷では常にライトの値(tokens.css)を使い、ダーク表示のまま印刷しても読めるようにする。
//
// なお、primitive色(color.primitive.*)は light/dark で値が変わらないため、
// このファイルには含めない(semantic色のみを対象とする)。build/build.mjs 側の
// file.filter で isSemanticColorToken を指定することで実現している。

import { fileHeader, createPropertyFormatter } from "style-dictionary/utils";

function indentLines(text, indentation) {
  return text
    .split("\n")
    .map((line) => `${indentation}${line}`)
    .join("\n");
}

export default {
  name: "css/ds-dark",
  format: async ({ dictionary, options, file }) => {
    const header = await fileHeader({ file, options });

    const formatProperty = createPropertyFormatter({
      dictionary,
      format: "css",
      // ダーク側は解決済みの値をそのまま書き出す(light側の tokens.css のように
      // outputReferences で var() 参照にはしない。ダークは light を上書きする
      // 単独の差分ファイルとして完結させるため)
      outputReferences: false,
      usesDtcg: options.usesDtcg,
    });

    const propertyLines = dictionary.allTokens.map(formatProperty).join("\n");
    const nestedPropertyLines = indentLines(propertyLines, "  ");

    return (
      header +
      `@media screen {\n  [data-theme="dark"] {\n${nestedPropertyLines}\n  }\n}\n\n` +
      `@media screen and (prefers-color-scheme: dark) {\n` +
      `  :root:not([data-theme="light"]) {\n` +
      `${nestedPropertyLines}\n` +
      `  }\n` +
      `}\n`
    );
  },
};
