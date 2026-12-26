/** Light list for the Chinese article block on the landing pages; the texts are in src/content/*ArticlesZh.json. */
export const ZH_TEASER: Record<string, { heading: string; count: number; list: { slug: string; title: string; description: string }[] }> = {
  "/learn-english": {
    "heading": "学英语的中文文章",
    "count": 115,
    "list": [
      {
        "slug": "english-from-zero-first-month",
        "title": "零基础学英语：第一个月怎么安排才现实",
        "description": "零基础学英语第一个月能学到什么？四周安排、每天的练习时间、中文母语者最先会犯的错，以及不必着急的事。"
      },
      {
        "slug": "english-pronunciation-chinese-speakers",
        "title": "中国人学英语最常见的发音问题，以及怎么改",
        "description": "th、v、长短元音、词尾辅音和重音：中文母语者最容易出错的英语发音，每一项都附对比词和可以马上做的练习。"
      },
      {
        "slug": "common-english-mistakes-chinese-speakers",
        "title": "中式英语怎么改？中文母语者最常犯的 10 个错误",
        "description": "从 I very like 到 although 加 but，逐个说明中式英语的来源、正确说法和记忆方法，看完马上能检查自己的句子。"
      }
    ]
  },
  "/learn-arabic": {
    "heading": "学阿拉伯语的中文文章",
    "count": 115,
    "list": [
      {
        "slug": "starting-arabic-from-zero",
        "title": "零基础学阿拉伯语：第一个月怎么安排",
        "description": "阿拉伯语看起来像天书？给中文母语者的四周计划：先学 28 个字母，再学读音、自我介绍和第一批句子，每天二十五分钟。"
      },
      {
        "slug": "arabic-pronunciation-chinese-speakers",
        "title": "中国人学阿拉伯语发音：最难的八个音怎么练",
        "description": "ع‎、ح‎、خ‎、ق‎、ر 和四个强势辅音怎么发？用汉语拼音对比来讲，指出哪些音其实我们已经会了，附最小对比词练习。"
      },
      {
        "slug": "best-way-to-learn-arabic-alphabet",
        "title": "怎样最快学会阿拉伯语字母？按形状分组两周记住",
        "description": "28 个阿拉伯字母不要按顺序硬背。用会写汉字的人熟悉的方法，按形状分组，认清词首、词中、词尾四种写法，附两周日程。"
      }
    ]
  },
  "/learn-hungarian": {
    "heading": "学匈牙利语的中文文章",
    "count": 115,
    "list": [
      {
        "slug": "hungarian-from-zero-first-month",
        "title": "零基础学匈牙利语：第一个月怎么安排",
        "description": "四周计划，每天二十五分钟：先练发音和问候，再学数字、买东西和第一批动词。写给准备去匈牙利留学、工作或生活的中文母语者。"
      },
      {
        "slug": "why-hungarian-is-called-hard",
        "title": "匈牙利语真的很难吗？中文母语者的客观分析",
        "description": "“欧洲最难的语言”是谁说的？把词尾、词汇、动词两套变位逐项拆开，也说说没有性别、拼写规则、数词用法这些轻松的地方。"
      },
      {
        "slug": "hungarian-alphabet-pronunciation",
        "title": "匈牙利语发音：44 个字母，用拼音来对照",
        "description": "s、sz、cs、zs、gy、ny、ty 怎么读？哪些音中国人已经会，哪些要专门练。附十组对比词和常见误读。"
      }
    ]
  }
};
