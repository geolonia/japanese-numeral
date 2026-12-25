import { kanji2number, number2kanji, findKanjiNumbers } from '../src'
import { describe, it } from 'node:test'
import assert from 'node:assert/strict'

describe('Tests for japaneseNumeral.', () => {
  it('Japanese numeric should be parsed as numbers.', () => {
    assert.deepEqual(kanji2number('〇'), 0)
    assert.deepEqual(kanji2number('零'), 0)
    assert.deepEqual(kanji2number('一千百十一兆一千百十一億一千百十一万一千百十一'), 1111111111111111)
    assert.deepEqual(kanji2number('一千百十一兆一千百十一億一千百十一万'), 1111111111110000)
    assert.deepEqual(kanji2number('一千百十一兆一千百十一億一千百十一'), 1111111100001111)
    assert.deepEqual(kanji2number('百十一'), 111)
    assert.deepEqual(kanji2number('三億八'), 300000008)
    assert.deepEqual(kanji2number('三百八'), 308)
    assert.deepEqual(kanji2number('三五〇'), 350)
    assert.deepEqual(kanji2number('三〇八'), 308)
    assert.deepEqual(kanji2number('二〇二〇'), 2020)
    assert.deepEqual(kanji2number('十'), 10)
    assert.deepEqual(kanji2number('二千'), 2000)
    assert.deepEqual(kanji2number('壱万'), 10000)
    assert.deepEqual(kanji2number('弍万'), 20000)
    assert.deepEqual(kanji2number('一二三四'), 1234)
    assert.deepEqual(kanji2number('千二三四'), 1234)
    assert.deepEqual(kanji2number('千二百三四'), 1234)
    assert.deepEqual(kanji2number('千二百三十四'), 1234)
    assert.deepEqual(kanji2number('壱阡陌拾壱兆壱阡陌拾壱億壱阡陌拾壱萬壱阡陌拾壱'), 1111111111111111)
    assert.deepEqual(kanji2number('壱仟佰拾壱兆壱仟佰拾壱億壱仟佰拾壱萬壱仟佰拾壱'), 1111111111111111)
  });

  it('〇 should be parsed together with units.', () => {
    assert.deepEqual(kanji2number('二〇二〇億'), 202000000000)
    assert.deepEqual(kanji2number('一〇〇万'), 1000000)
    assert.deepEqual(kanji2number('一億二〇〇〇万'), 120000000)
    assert.deepEqual(kanji2number('一京二〇〇〇兆'), 12000000000000000)
    assert.deepEqual(kanji2number('一万〇一'), 10001)
    assert.deepEqual(kanji2number('壱百零五'), 105)
    assert.deepEqual(kanji2number('千二〇〇'), 1200)
    assert.deepEqual(kanji2number('二千〇二十'), 2020)
    assert.deepEqual(kanji2number('二千零二十'), 2020)
    assert.deepEqual(kanji2number('一万〇〇二十'), 10020)
  });

  it('Numbers with 〇 found in a text should be parsed.', () => {
    assert.deepEqual(findKanjiNumbers('わたしは二〇二〇億円もっています。').map(kanji2number), [202000000000])
    assert.deepEqual(findKanjiNumbers('二千〇二十番地').map(kanji2number), [2020])
  });

  it('Number should be converted to Japanese kanji', () => {
    assert.deepEqual(number2kanji(0), '〇')
    assert.deepEqual(number2kanji(1110), '千百十')
    assert.deepEqual(number2kanji(1111111111111111), '千百十一兆千百十一億千百十一万千百十一')
    assert.deepEqual(number2kanji(1111113111111111), '千百十一兆千百三十一億千百十一万千百十一')
    assert.deepEqual(number2kanji(1000000000000000), '千兆')
    assert.deepEqual(number2kanji(1200000), '百二十万')
    assert.deepEqual(number2kanji(18), '十八')
    assert.deepEqual(number2kanji(100100000), '一億十万')
  });

  it('Numbers of 10^16 and above should use 京 and 垓', () => {
    assert.deepEqual(number2kanji(10000000000000000), '一京')
    assert.deepEqual(number2kanji(20000000000000000), '二京')
    assert.deepEqual(number2kanji(12000000000000000), '一京二千兆')
    assert.deepEqual(number2kanji(100000000000000000000), '一垓')
    assert.deepEqual(kanji2number('一京'), 10000000000000000)
    assert.deepEqual(kanji2number('二京'), 20000000000000000)
    assert.deepEqual(kanji2number('一京二千兆'), 12000000000000000)
    assert.deepEqual(kanji2number('一垓'), 100000000000000000000)
  });

  it('should returns the instance of TypeError', () => {
    // @ts-ignore
    assert.throws(() => number2kanji('hello'), TypeError)

    assert.throws(() => kanji2number('三あ八'), TypeError)
    assert.throws(() => kanji2number('あ'), TypeError)
    assert.throws(() => kanji2number('三五十'), TypeError)
    assert.throws(() => kanji2number('あ京'), TypeError)
    assert.throws(() => kanji2number('あ万'), TypeError)
    assert.throws(() => kanji2number('三〇十'), TypeError)
    assert.throws(() => kanji2number('〇あ万'), TypeError)
    // 2010 or 2000: ambiguous, so it should not be guessed
    assert.throws(() => kanji2number('二千〇十'), TypeError)
  });

  it('should find Japanese Kanji numbers.', () => {
    assert.deepEqual([ '二千二十', '十一', '二十' ], findKanjiNumbers('今日は二千二十年十一月二十日です。'))
    assert.deepEqual([ '二〇二〇', '十一', '二十' ], findKanjiNumbers('今日は二〇二〇年十一月二十日です。'))
    assert.deepEqual([ '二千二十億' ], findKanjiNumbers('わたしは二千二十億円もっています。'))
    assert.deepEqual([ '二〇二〇億' ], findKanjiNumbers('わたしは二〇二〇億円もっています。'))
    assert.deepEqual([ '八百六十三' ], findKanjiNumbers('今日のランチは八百六十三円でした。'))
    assert.deepEqual([ '八六三' ], findKanjiNumbers('今日のランチは八六三円でした。'))
    assert.deepEqual([ '三千' ], findKanjiNumbers('今月のお小遣いは三千円です。'))
    assert.deepEqual([ '五', '千' ], findKanjiNumbers('青森県五所川原市金木町喜良市千苅６２−８'))
    assert.deepEqual([ '1億2000万' ], findKanjiNumbers('わたしは1億2000万円もっています。'))
    assert.deepEqual([ '六' ], findKanjiNumbers('香川県仲多度郡まんのう町勝浦字家六２０９４番地１'))
  })

  it('should not find Japanese Kanji numbers.', () => {
    assert.deepEqual(findKanjiNumbers('栗沢町万字寿町').length, 0)
    assert.deepEqual(findKanjiNumbers('私は億ションに住んでいます').length, 0)
  })

  it('should find mixed Japanese Kanji numbers.', () => {
    assert.deepEqual([ '２千20', '十一', '二十' ], findKanjiNumbers('今日は２千20年十一月二十日です。'))
  })

  it('should find old Japanese Kanji numbers.', () => {
    assert.deepEqual([ '零' ], findKanjiNumbers('口座の残高は零円です。'))
    assert.deepEqual([ '壱', '弐' ], findKanjiNumbers('私が住んでいるのは壱番館の弐号室です。'))
    assert.deepEqual([ '弍' ], findKanjiNumbers('私は、ハイツ弍号棟に住んでいます。'))
    assert.deepEqual([ '壱阡陌拾壱兆壱億壱萬', ], findKanjiNumbers('私は、壱阡陌拾壱兆壱億壱萬円持っています。'))
    assert.deepEqual([ '壱仟佰拾壱兆壱億壱萬', ], findKanjiNumbers('私は、壱仟佰拾壱兆壱億壱萬円持っています。'))
  })

  it('should convert mixed Japanese Kanji numbers to numbers.', () => {
    assert.deepEqual(kanji2number('100万'), 1000000)
    assert.deepEqual(kanji2number('5百'), 500)
    assert.deepEqual(kanji2number('7十'), 70)
    assert.deepEqual(kanji2number('4千８百'), 4800)
    assert.deepEqual(kanji2number('4千８百万'), 48000000)
    assert.deepEqual(kanji2number('3億4千８百万'), 348000000)
    assert.deepEqual(kanji2number('3億4千８百万6'), 348000006)
    assert.deepEqual(kanji2number('2百億'), 20000000000)
  })

  it('`4千8百21` should be converted to `4821`', () => {
    assert.deepEqual(kanji2number('4千8百21'), 4821)
  })

  it('`1千2百億8百21` should be converted to `120000000821`', () => {
    assert.deepEqual(kanji2number('1千2百35億8百21'), 123500000821)
  })

  it('`2億3千430万` should be converted to `234300000`', () => {
    assert.deepEqual(kanji2number('2億3千430万'), 234300000)
  })

  it('`２億３千４５６万７８９０` should be converted to `234567890`', () => {
    assert.deepEqual(kanji2number('２億３千４５６万７８９０'), 234567890)
  })

  it('`１２３` should be converted to `123`', () => {
    assert.deepEqual(kanji2number('１２３'), 123)
  })

  it('should keep throwing TypeError for a lone unit or line terminators', () => {
    assert.throws(() => kanji2number('万'), TypeError)
    assert.throws(() => kanji2number('一\n万'), TypeError)
    assert.throws(() => kanji2number('一万\r'), TypeError)
    assert.throws(() => kanji2number('一\u2028二'), TypeError)
  })

  it('should run in linear time on long input without large units (ReDoS)', () => {
    // The former regex-based parser took about 20 seconds on this input
    for (const input of ['十'.repeat(50000), '一'.repeat(25000) + 'あ'.repeat(25000), '0'.repeat(10000) + '一']) {
      const start = performance.now()
      assert.throws(() => kanji2number(input), TypeError)
      assert.ok(performance.now() - start < 500)
    }
  })
});

// https://github.com/geolonia/normalize-japanese-addresses/issues/94
it('should find Japanese Kanji number `六` in `香川県仲多度郡まんのう町勝浦字家六２０９４番地１`.', () => {
  assert.deepEqual([ '六' ], findKanjiNumbers('香川県仲多度郡まんのう町勝浦字家六２０９４番地１'))
})

it('should find Japanese Kanji number in `今日は２千20年十一月二十日です。`.', () => {
  assert.deepEqual([ '２千20', '十一', '二十' ], findKanjiNumbers('今日は２千20年十一月二十日です。'))
})
