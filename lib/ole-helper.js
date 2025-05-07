/**
 * SPRM常量，用于字符格式
 * @enum {number}
 */
const CharacterSprm = {
  // 修订标记
  RevisionDelete: 0x0800,  // sprmCFRMarkDel
  RevisionInsert: 0x0801,  // sprmCFRMarkIns

  // 字段和数据
  FieldCodeHidden: 0x0802, // sprmCFFldVanish
  IsData: 0x0804,          // sprmCFData

  // 基本字符格式
  Bold: 0x0806,            // sprmCFBold
  Italic: 0x0807,          // sprmCFItalic
  Strike: 0x0808,          // sprmCFStrike
  Outline: 0x0809,         // sprmCFOutline
  Shadow: 0x080A,          // sprmCFShadow
  SmallCaps: 0x080B,       // sprmCFSmallCaps
  Caps: 0x080C,            // sprmCFCaps
  Hidden: 0x080D,          // sprmCFVanish

  // 上下标
  Subscript: 0x0811,       // sprmCFSub
  Superscript: 0x0812,     // sprmCFSuper

  // 复杂文字系统
  BoldBi: 0x0835,          // sprmCFBoldBi
  ItalicBi: 0x0836,        // sprmCFItalicBi
};

/**
 * 格式属性到HTML标签的映射
 * @type {Object.<number, {tag: string, className?: string, attrs?: Object.<string, string>}>}
 */
const CHARACTER_FORMAT_MAP = {
  [CharacterSprm.RevisionDelete]: {
    tag: 'del',
    className: 'revision'
  },
  [CharacterSprm.RevisionInsert]: {
    tag: 'ins',
    className: 'revision'
  },
  [CharacterSprm.Bold]: {
    tag: 'strong'
  },
  [CharacterSprm.Italic]: {
    tag: 'em'
  },
  [CharacterSprm.Strike]: {
    tag: 'del'
  },
  [CharacterSprm.Outline]: {
    tag: 'span',
    className: 'outline'
  },
  [CharacterSprm.Shadow]: {
    tag: 'span',
    className: 'shadow'
  },
  [CharacterSprm.SmallCaps]: {
    tag: 'span',
    attrs: { 'style': 'font-variant: small-caps' }
  },
  [CharacterSprm.Caps]: {
    tag: 'span',
    attrs: { 'style': 'text-transform: uppercase' }
  },
  [CharacterSprm.Hidden]: {
    tag: 'span',
    className: 'hidden'
  },
  [CharacterSprm.Subscript]: {
    tag: 'sub'
  },
  [CharacterSprm.Superscript]: {
    tag: 'sup'
  },
  [CharacterSprm.BoldBi]: {
    tag: 'strong'
  },
  [CharacterSprm.ItalicBi]: {
    tag: 'em'
  },
  // 其他一些sprm可能不需要HTML表示，但为了完整性也列在枚举中
  [CharacterSprm.FieldCodeHidden]: {
    tag: 'span',
    className: 'field-code-hidden'
  },
  [CharacterSprm.IsData]: {
    tag: 'span',
    className: 'data'
  }
};

/**
 * 格式处理器类，用于处理文档中的字符格式
 */
class FormatPiece {
  /**
   * 创建一个格式处理器实例
   * @param {string} text - 要处理的文本
   */
  constructor(text) {
    /**
     * 当前应用的格式集合
     * @type {Set<number>}
     * @private
     */
    this.currentFormat = new Set();
    this.text = text;
  }

  /**
   * 获取当前格式的集合
   * @returns {Array<number>} 当前格式的数组
   */
  getFormats() {
    return Array.from(this.currentFormat);
  }

  /**
   * 处理字符属性
   * @param {Uint8Array|Buffer} buffer - 包含属性数据的缓冲区
   * @param {number} offset - 缓冲区中的偏移量
   * @param {number} sprm - 字符属性标识符
   */
  handleCharacterProperty(buffer, offset, sprm) {
    const isEnabled = (buffer[offset] & 1) === 1;

    if (isEnabled) {
      this.currentFormat.add(sprm);
    } else {
      this.currentFormat.delete(sprm);
    }
  }

  /**
   * 使用当前格式包装文本
   * @returns {string} 带有HTML格式标记的文本
   */
  wrapTextWithFormats() {
    return Array.from(this.currentFormat).reduce((formattedText, sprm) => {
      const format = CHARACTER_FORMAT_MAP[sprm];
      if (!format) return formattedText;

      const attrs = format.attrs ?
        ' ' + Object.entries(format.attrs)
          .map(([key, value]) => `${key}="${value}"`)
          .join(' ')
        : '';

      const className = format.className ?
        ` class="${format.className}"`
        : '';

      return `<${format.tag}${className}${attrs}>${formattedText}</${format.tag}>`;
    }, this.text);
  }
}

module.exports = {
  CharacterSprm,
  CHARACTER_FORMAT_MAP,
  FormatPiece,
};
