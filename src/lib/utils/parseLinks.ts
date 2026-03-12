/**
 * Regular expression to match URLs
 * Matches http://, https://, and www. URLs
 */
const URL_REGEX = /(https?:\/\/[^\s]+|www\.[^\s]+)/gi;

/**
 * Regular expression to match email addresses.
 * Conservative pattern so we don't match fragments inside URLs.
 */
const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;

export interface TextPart {
  text: string;
  isLink: boolean;
  url?: string;
}

/**
 * Splits plain text by email regex and returns text parts (emails as link parts with mailto:).
 */
function parseEmailsInText(plainText: string): TextPart[] {
  if (!plainText) return [];
  const parts: TextPart[] = [];
  let lastIndex = 0;
  let match;
  EMAIL_REGEX.lastIndex = 0;
  while ((match = EMAIL_REGEX.exec(plainText)) !== null) {
    if (match.index > lastIndex) {
      parts.push({ text: plainText.substring(lastIndex, match.index), isLink: false });
    }
    parts.push({
      text: match[0],
      isLink: true,
      url: 'mailto:' + match[0]
    });
    lastIndex = EMAIL_REGEX.lastIndex;
  }
  if (lastIndex < plainText.length) {
    parts.push({ text: plainText.substring(lastIndex), isLink: false });
  }
  if (parts.length === 0) {
    parts.push({ text: plainText, isLink: false });
  }
  return parts;
}

/**
 * Parses text and extracts URLs and emails, returning an array of text parts.
 * URLs and emails are both link parts (emails use url: 'mailto:...').
 */
export function parseLinks(text: string): TextPart[] {
  if (!text) return [];

  const urlParts: TextPart[] = [];
  let lastIndex = 0;
  let match;

  URL_REGEX.lastIndex = 0;

  while ((match = URL_REGEX.exec(text)) !== null) {
    if (match.index > lastIndex) {
      urlParts.push({
        text: text.substring(lastIndex, match.index),
        isLink: false
      });
    }
    let url = match[0];
    if (url.startsWith('www.')) {
      url = 'https://' + url;
    }
    urlParts.push({ text: match[0], isLink: true, url });
    lastIndex = URL_REGEX.lastIndex;
  }

  if (lastIndex < text.length) {
    urlParts.push({ text: text.substring(lastIndex), isLink: false });
  }

  if (urlParts.length === 0) {
    urlParts.push({ text: text, isLink: false });
  }

  const result: TextPart[] = [];
  for (const part of urlParts) {
    if (part.isLink) {
      result.push(part);
    } else {
      result.push(...parseEmailsInText(part.text));
    }
  }
  return result;
}
