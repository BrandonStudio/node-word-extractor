// SPRM枚举，用于字符格式
enum CharacterSprm {
  // 修订标记
  RevisionDelete = 0x0800,  // sprmCFRMarkDel
  RevisionInsert = 0x0801,  // sprmCFRMarkIns
  
  // 字段和数据
  FieldCodeHidden = 0x0802, // sprmCFFldVanish
  IsData = 0x0804,         // sprmCFData
  
  // 基本字符格式
  Bold = 0x0806,           // sprmCFBold
  Italic = 0x0807,         // sprmCFItalic
  Strike = 0x0808,         // sprmCFStrike
  Outline = 0x0809,        // sprmCFOutline
  Shadow = 0x080A,         // sprmCFShadow
  SmallCaps = 0x080B,      // sprmCFSmallCaps
  Caps = 0x080C,           // sprmCFCaps
  Hidden = 0x080D,         // sprmCFVanish
  
  // 上下标
  Subscript = 0x0811,      // sprmCFSub
  Superscript = 0x0812,    // sprmCFSuper
  
  // 复杂文字系统
  BoldBi = 0x0835,         // sprmCFBoldBi
  ItalicBi = 0x0836,       // sprmCFItalicBi
}

// 格式属性到HTML标签的映射
type FormatMapping = {
  tag: string;
  attrs?: Record<string, string>;
  className?: string;
};

const CHARACTER_FORMAT_MAP: Record<CharacterSprm, FormatMapping> = {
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

class FormatProcessor {
  private currentFormat: Set<CharacterSprm> = new Set();
  
  handleCharacterProperty(buffer: Buffer, offset: number, sprm: CharacterSprm): void {
    const isEnabled = (buffer[offset] & 1) === 1;
    
    if (isEnabled) {
      this.currentFormat.add(sprm);
    } else {
      this.currentFormat.delete(sprm);
    }
  }
  
  wrapTextWithFormats(text: string): string {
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
    }, text);
  }
}
