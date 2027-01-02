# dsh-dida

> सेशन हेडर से सीधे TickTick कार्य प्रबंधित करें—फ़िल्टर करें, त्वरित जोड़ें, पूरा करें, पुनर्निर्धारित करें, ड्रैग-रीऑर्डर करें और 11 एजेंट टूल्स को कार्य सौंपें।

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

[![npm](https://img.shields.io/npm/v/dsh-dida?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-dida) [![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-dida/ci.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-dida/actions/workflows/ci.yml) [![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE) [![npm downloads](https://img.shields.io/npm/dm/dsh-dida?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-dida) [![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-dida?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-dida?ref=badge)

```sh
dsh plugin --profile web add dsh-dida
```

> कम्युनिटी प्लगइन, DeepSeek से संबद्ध नहीं। आधिकारिक रिपॉजिटरी: [PerryLink/dsh-dida](https://github.com/PerryLink/dsh-dida) ([Gitee मिरर](https://gitee.com/perrylink/dsh-dida))। पुराना पैकेज `@perrylink/dsh-ticktick` अप्रचलित है।

![Real DSH Web UI screenshot: dsh-dida TickTick task panel open in a live session header](docs/assets/dsh-dida-hero-real.png)

*वास्तविक DSH Web UI कैप्चर (2026-12-13, DSH `dsh-v0.3.0-rc.1`): सेशन हेडर में खुला TickTick कार्य पैनल।*

<!-- automd:npm-downloads -->
> npm कुल डाउनलोड: **3,554** (2026-11-02 से 2026-12-21, [आधिकारिक API](https://api.npmjs.org/downloads/point/2026-11-02:2026-12-21/dsh-dida); npm आधिकारिक गणना, CI/मिरर/बॉट सहित)
<!-- /automd:npm-downloads -->

## परिचय

`dsh-dida` DeepSeek Harness के लिए एक TickTick (Dida365) कार्य ब्रिज है। यह वेब सेशन हेडर में एक इंटरैक्टिव कार्य पैनल, Plugins पृष्ठ पर लाइव-एडिटेबल कॉन्फ़िगरेशन कार्ड, 11 `ticktick_*` एजेंट टूल्स और आधिकारिक TickTick MCP एंडपॉइंट (`https://mcp.dida365.com`) पर एक टाइप्ड `TicktickService` जोड़ता है। सभी रीड और राइट बिना किसी स्थानीय डेटाबेस के सीधे आपके TickTick क्लाउड खाते पर जाते हैं।

## त्वरित शुरुआत

1. प्लगइन को अपने Web प्रोफ़ाइल में इंस्टॉल करें और `dsh web` को पुनः प्रारंभ करें:

```sh
dsh plugin --profile web add dsh-dida
```

2. TickTick Web (Avatar → Settings → Account & Security → API Token) से `dp_` API टोकन प्राप्त करें और इन तीन स्रोतों में से किसी एक से प्रदान करें (उच्चतम प्राथमिकता पहले):
   - **Plugins → TickTick → Configure** पर गुप्त `token` फ़ील्ड (लाइव-एडिटेबल)
   - `DIDA365_TOKEN` एनवायरनमेंट वेरिएबल
   - टोकन फ़ाइल (डिफ़ॉल्ट `$DSH_HOME/.ticktick-token`)
3. कनेक्टिविटी सत्यापित करने के लिए सेशन हेडर में `ticktick` बटन पर क्लिक करें या चैट में `ticktick_lists` कॉल करें।

## मुख्य क्षमताएँ

- **सेशन-हेडर कार्य पैनल**: सूची फ़िल्टरिंग, खुले/पूर्ण स्विचिंग, फ़ुल-टेक्स्ट खोज, वैकल्पिक देय तिथि के साथ त्वरित जोड़, पूर्णता टॉगल, पुष्टि के साथ हटाना, ओवरड्यू/आज/कल चिप्स, ड्रैग-एंड-ड्रॉप रीऑर्डरिंग, और कॉन्फ़िगर न होने पर एक-चरणीय टोकन पेस्ट।
- **11 `ticktick_*` एजेंट टूल्स**: स्थिति, सूचियाँ, खुले/पूर्ण कार्य, बनाना, बैच जोड़ना, पूरा करना, हटाना, देय तिथि अपडेट, रीऑर्डरिंग और खोज को कवर करते हैं—Code Mode में स्वतः उपलब्ध।
- **हॉट टोकन रीलोड और सुरक्षित कार्य गार्ड**: हर अनुरोध पर Bearer टोकन पुनः पढ़ता है और HTTP 401 पर क्लाइंट रीसेट करता है ताकि टोकन बदलने पर रीस्टार्ट न करना पड़े; `protectedTaskIds` किसी भी नेटवर्क कॉल से पहले परिवर्तनकारी कॉल को ब्लॉक करता है।
- **अपस्ट्रीम वर्कअराउंड**: TickTick MCP `update_task` प्रोजेक्ट त्रुटियों को स्वतः संभालता है (Inbox में ले जाएँ → अपडेट करें → वापस ले जाएँ) और डेटा छोड़े बिना प्रति-सूची सत्यापन चेतावनियाँ दिखाता है।

## कार्यप्रणाली

![dsh-dida architecture: session-header panel, 11 agent tools, and config card funnel through TicktickService guardrails and a streamable-HTTP MCP client to the official TickTick endpoint](docs/assets/dsh-dida-flow-v5-light.svg)

ब्राउज़र पैनल (`ctx.remote.ticktick.*`), कॉन्फ़िगरेशन कार्ड (`ctx.configForms`) और एजेंट टूल्स (`ctx.tools`) सभी एक ही `TicktickService` को डेलिगेट करते हैं जो `https://mcp.dida365.com` से बात करने वाले स्ट्रीमेबल-HTTP MCP क्लाइंट पर आधारित है।

## कमांड, टूल्स और UI

| सतह | प्रकार | उद्देश्य |
|---|---|---|
| `ticktick` पैनल | सेशन-हेडर UI | सूचियाँ फ़िल्टर करें, त्वरित जोड़ें, पूरा करें, हटाएँ, पुनर्निर्धारित करें, ड्रैग-रीऑर्डर करें और स्थिति जाँचें |
| Configure कार्ड | Plugins पृष्ठ फ़ॉर्म | गुप्त टोकन, टोकन फ़ाइल, एंडपॉइंट और सुरक्षित ID लाइव संपादित करें; क्रेडेंशियल जाँचें या साफ़ करें |
| `ticktick_status` / `ticktick_lists` / `ticktick_tasks` | केवल-पठन टूल्स | कनेक्शन स्थिति, सभी सूचियाँ और प्रति-सूची चेतावनियों के साथ खुले कार्य देखें |
| `ticktick_completed` / `ticktick_search` | केवल-पठन टूल्स | हाल ही में पूर्ण किए गए कार्य (30 दिन डिफ़ॉल्ट) और फ़ुल-टेक्स्ट खोज चलाएँ |
| `ticktick_add` / `ticktick_batch_add` / `ticktick_complete` | परिवर्तनकारी टूल्स | एकल या बैच कार्य बनाएँ और कार्यों को पूर्ण चिह्नित करें |
| `ticktick_delete` / `ticktick_due` / `ticktick_reorder` | परिवर्तनकारी टूल्स | कार्य हटाएँ, देय तिथियाँ सेट या साफ़ करें और पूर्णांक `sortOrder` निर्दिष्ट करें |

## कॉन्फ़िगरेशन

सबसे सामान्य 6 कॉन्फ़िगरेशन कुंजियाँ नीचे दी गई हैं। सभी 16 कुंजियों (11 MCP टोकन पिन सहित) के लिए [docs/configuration.md](docs/configuration.md) देखें।

| कुंजी | डिफ़ॉल्ट | विवरण |
|---|---|---|
| `token` | `''` | कॉन्फ़िग कार्ड पर गुप्त Bearer टोकन (उच्चतम प्राथमिकता, लाइव-एडिटेबल) |
| `tokenFile` | `''` | एक-पंक्ति टोकन फ़ाइल का पथ (खाली होने पर `$DSH_HOME/.ticktick-token`) |
| `mcpUrl` | `'https://mcp.dida365.com'` | आधिकारिक TickTick MCP एंडपॉइंट URL |
| `toolCallTimeoutMs` | `30000` | प्रति-कॉल `tools/call` टाइमआउट मिलीसेकंड में (1000–300000) |
| `protectedTaskIds` | `[]` | नेटवर्क तक पहुँचने से पहले सभी परिवर्तनकारी कॉल द्वारा अस्वीकृत कार्य IDs |
| `tools.projects` | `''` | सूचियों के लिए कच्चे MCP टूल नाम का पिन (ऑटो-डिस्कवरी के लिए `tools.*` खाली छोड़ें) |

## सुरक्षा सीमाएँ, अनुमतियाँ और ज्ञात सीमाएँ

- **घोषित अनुमतियाँ**: `browser:local-storage`, `settings:read`, `settings:write`, `network:https://mcp.dida365.com`; `dsh.capabilities` `network:egress` और `tools:register` घोषित करता है।
- **क्रेडेंशियल स्वच्छता**: टोकन होस्ट सेटिंग्स या आपकी टोकन फ़ाइल में स्थानीय रहते हैं और केवल `mcp.dida365.com` को Bearer हेडर के रूप में भेजे जाते हैं; कॉन्फ़िग फ़ॉर्म `token` को `role('secret')` से चिह्नित करता है।
- **एंडपॉइंट दायरा**: अंतर्राष्ट्रीय TickTick MCP एंडपॉइंट का परीक्षण नहीं किया गया है; रिलीज़ से पहले `probes/probe-queries.mjs` से `list_completed_tasks_by_date`, `search` और `batch_add_tasks` सत्यापित करें।

## संगतता

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `>=24.9.0 <25 || >=26.13.1` · Client `web` · Protocol `harness-profile` · License `Apache-2.0`
<!-- automd:compat -->

## विस्तार और उन्नत उपयोग

- **महत्वपूर्ण मील के पत्थर सुरक्षित रखें**: उच्च-मूल्य कार्य IDs को `protectedTaskIds` में जोड़ें ताकि न तो मॉडल और न ही आकस्मिक UI क्लिक उन्हें बदल या हटा सकें।
- **Plugins कॉन्फ़िग कार्ड**: एक क्लिक में कनेक्टिविटी जाँचने या सहेजे गए क्रेडेंशियल साफ़ करने के लिए **Plugins → Dida → Configure** खोलें (`docs/assets/dsh-dida-config-real.png` में कैप्चर)।

## सामान्य प्रश्न

**प्र: क्या मुझे TickTick API टोकन बदलने के बाद DSH को पुनः प्रारंभ करना होगा?**
नहीं। हर अनुरोध पर टोकन पुनः पढ़े जाते हैं और HTTP 401 प्रतिक्रियाएँ स्वतः MCP क्लाइंट को रीसेट करती हैं।

**प्र: क्या अनइंस्टॉल करने पर स्थानीय कार्य डेटा बचा रहता है?**
नहीं। सभी कार्य आपके TickTick क्लाउड खाते में रहते हैं; प्लगइन हटाने से पहले सहेजे गए टोकन को मिटाने के लिए Configure कार्ड पर **Clear Credentials** पर क्लिक करें।

## इकोसिस्टम और इंटरऑपरेबिलिटी

`dsh-dida` PerryLink DSH प्लगइन परिवार का हिस्सा है और मेमोरी, शेड्यूलिंग और वर्कफ़्लो प्लगइन्स के साथ सहजता से काम करता है। संपूर्ण 99-प्लगइन कैटलॉग के लिए [docs/family.md](docs/family.md) देखें।

## विकास और लाइसेंस

```sh
pnpm install
pnpm run check
```

[Apache-2.0](LICENSE) के तहत लाइसेंस प्राप्त।

<!-- automd:footer -->
