// @ts-nocheck
// Local copy of createTikTokStyleCaptions from @remotion/captions (same Remotion version),
// so farm runners don't need the extra npm package.
export type Caption = { text: string; startMs: number; endMs: number; timestampMs: number | null; confidence: number | null; pageBreakAfter?: boolean };
export type TikTokToken = { text: string; fromMs: number; toMs: number; pageBreakAfter?: boolean };
export type TikTokPage = { text: string; startMs: number; tokens: TikTokToken[]; durationMs: number };
const impl = ({
  captions,
  combineTokensWithinMilliseconds,
  breakOnSilenceAfterMilliseconds
}) => {
  const tikTokStyleCaptions = [];
  let currentText = "";
  let currentTokens = [];
  let currentFrom = 0;
  let currentTo = 0;
  const add = () => {
    const text = currentText.endsWith(`
`) ? currentText.slice(0, -1) : currentText;
    tikTokStyleCaptions.push({
      text: text.trimStart(),
      startMs: currentFrom,
      tokens: currentTokens,
      durationMs: Infinity
    });
    if (tikTokStyleCaptions.length > 1) {
      tikTokStyleCaptions[tikTokStyleCaptions.length - 2].durationMs = currentFrom - tikTokStyleCaptions[tikTokStyleCaptions.length - 2].startMs;
    }
  };
  captions.forEach((item, index) => {
    const { text } = item;
    const exceedsDuration = currentTo - currentFrom > combineTokensWithinMilliseconds;
    const shouldBreakOnSilence = breakOnSilenceAfterMilliseconds !== undefined && currentText !== "" && item.startMs - currentTo >= breakOnSilenceAfterMilliseconds;
    if (text.startsWith(" ") && (exceedsDuration || shouldBreakOnSilence)) {
      if (currentText !== "") {
        add();
      }
      currentText = text.trimStart();
      currentTokens = [
        {
          text: text.trimStart(),
          fromMs: item.startMs,
          toMs: item.endMs,
          ...item.pageBreakAfter ? { pageBreakAfter: true } : {}
        }
      ].filter((t) => t.text !== "");
      currentFrom = item.startMs;
      currentTo = item.endMs;
    } else {
      if (currentText === "") {
        currentFrom = item.startMs;
      }
      const textToAppend = text;
      currentText += textToAppend;
      currentText = currentText.trimStart();
      if (text.trim() !== "") {
        currentTokens.push({
          text: currentTokens.length === 0 ? currentText.trimStart() : textToAppend,
          fromMs: item.startMs,
          toMs: item.endMs,
          ...item.pageBreakAfter ? { pageBreakAfter: true } : {}
        });
      }
      currentTo = item.endMs;
    }
    if (item.pageBreakAfter && currentText !== "") {
      add();
      currentText = "";
      currentTokens = [];
    }
    if (index === captions.length - 1 && currentText !== "") {
      add();
      tikTokStyleCaptions[tikTokStyleCaptions.length - 1].durationMs = currentTo - tikTokStyleCaptions[tikTokStyleCaptions.length - 1].startMs;
    }
  });
  const lastPage = tikTokStyleCaptions[tikTokStyleCaptions.length - 1];
  if (lastPage && lastPage.durationMs === Infinity) {
    lastPage.durationMs = currentTo - lastPage.startMs;
  }
  return { pages: tikTokStyleCaptions };
};
export const createTikTokStyleCaptions: (o: { captions: Caption[]; combineTokensWithinMilliseconds: number; breakOnSilenceAfterMilliseconds?: number }) => { pages: TikTokPage[] } = impl;
