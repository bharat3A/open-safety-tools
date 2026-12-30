![3Analytics: a chatbot that flags possible events](https://raw.githubusercontent.com/bharat3A/open-safety-tools/main/assets/pv-chat-widget.png)

# @3analytics/pv-chat-widget

A small chatbot web component for life-science websites. It works in any framework, has no dependencies, and raises an event when a message may describe an adverse event.

```sh
npm install @3analytics/pv-chat-widget
```

```html
<pv-chat heading="Ask us" greeting="Hello, how can I help?"></pv-chat>
<script type="module">
  import '@3analytics/pv-chat-widget'; // needs a bundler or import map
  const chat = document.querySelector('pv-chat');

  // Simple: fixed answers
  chat.faq = [{ q: 'opening hours', a: 'Weekdays, 9 to 5.' }];

  // Or connect any chatbot or LLM through your own server
  // chat.responder = async (text) => (await fetch('/api/chat', { method: 'POST', body: text })).text();

  chat.addEventListener('possible-adverse-event', (e) => { /* route e.detail.text to your safety team */ });
</script>
```

Set the color with the CSS variable `--pv-chat-color` and the safety message with the `ae-notice` attribute.

The adverse event check is an English keyword match. It misses some events and over-flags others, so it **does not replace your safety intake process**. The widget stores and sends nothing by itself; never put an API key in browser code.

MIT, by [3Analytics](https://3analytics.com).

## More from 3Analytics

- [Safety Toolkit live demo](https://bharat3a.github.io/open-safety-tools/web/)
- [All open-source tools](https://github.com/bharat3A/open-safety-tools)
- Products: [Signal Management](https://3analytics.com/signals/), [BioMed Literature](https://3analytics.com/bio-med-literature/), [IMDRF Coding](https://3analytics.com/imdrf/) and [RegIntel](https://3analytics.com/regintel/)
- [Contact us](https://3analytics.com/contact/)

The 3Analytics name and logo belong to 3Analytics and are not covered by the MIT license.
