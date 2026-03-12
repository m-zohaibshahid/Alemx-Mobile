// Polyfill for TextDecoder (UTF-8 only)
if (typeof global.TextDecoder === 'undefined') {
  class TextDecoder {
    decode(buffer) {
      if (typeof buffer === 'string') return buffer;
      if (buffer instanceof Uint8Array) {
        let str = '';
        for (let i = 0; i < buffer.length; i++) {
          str += String.fromCharCode(buffer[i]);
        }
        // Decode as UTF-8
        try {
          return decodeURIComponent(escape(str));
        } catch (e) {
          return str;
        }
      }
      return '';
    }
  }
  global.TextDecoder = TextDecoder;
}
