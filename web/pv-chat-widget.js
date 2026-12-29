const AE = /\b(side effects?|adverse|reactions?|allergic|rash|hives|swelling|vomit\w*|nause\w*|dizz\w*|faint\w*|seizures?|bleed\w*|chest pain|short(ness)? of breath|hospitali[sz]ed|overdose|died|death|malfunction\w*)\b/i;

/** Keyword check: may this message describe an adverse event? Tuned to over-flag. */
export const mayDescribeAdverseEvent = (text) => AE.test(text);

const words = (s) => new Set(s.toLowerCase().match(/[a-z0-9]{3,}/g) ?? []);
/** Best FAQ entry by shared words, or null if fewer than half the words of its question match. */
export function matchFaq(text, faq) {
  const asked = words(text); let best = null, top = 0;
  for (const item of faq) {
    const q = words(item.q); if (!q.size) continue;
    const score = [...q].filter((w) => asked.has(w)).length / q.size;
    if (score > top) { top = score; best = item; }
  }
  return top >= 0.5 ? best : null;
}

const HTML = `<style>
:host{position:fixed;right:20px;bottom:20px;z-index:9999;font:15px/1.45 system-ui,sans-serif;--c:var(--pv-chat-color,#0b5cad)}
button{font:inherit;cursor:pointer;border:0;border-radius:8px;background:var(--c);color:#fff;padding:10px 16px}
section{width:min(340px,calc(100vw - 40px));height:min(440px,calc(100vh - 40px));display:flex;flex-direction:column;background:#fff;color:#1b1f24;border:1px solid #cfd6dd;border-radius:12px;overflow:hidden}
[hidden]{display:none!important}
header{display:flex;justify-content:space-between;align-items:center;padding:6px 6px 6px 14px;background:var(--c);color:#fff;font-weight:600}
#log{flex:1;overflow:auto;padding:12px;display:flex;flex-direction:column;gap:8px}
#log p{margin:0;padding:8px 11px;border-radius:10px;max-width:85%;background:#eef1f4;white-space:pre-wrap;overflow-wrap:anywhere}
#log .user{align-self:flex-end;background:var(--c);color:#fff}#log .notice{background:#fff3d6;max-width:100%}
form{display:flex;gap:6px;padding:8px;border-top:1px solid #cfd6dd}
input{flex:1;min-width:0;font:inherit;padding:8px;border:1px solid #8b96a1;border-radius:8px}
</style><button id="open">Chat</button>
<section hidden role="dialog" aria-label="Chat"><header><span id="title"></span><button id="close" aria-label="Close chat">✕</button></header>
<div id="log" role="log" aria-live="polite"></div>
<form><input aria-label="Message" autocomplete="off" maxlength="2000"><button>Send</button></form></section>`;

if (typeof customElements !== 'undefined' && !customElements.get('pv-chat')) {
  customElements.define('pv-chat', class extends HTMLElement {
    /** [{ q, a }] used when there is no responder. */ faq = [];
    /** async (text) => string. Connect your own chatbot or LLM backend here. */ responder = null;
    connectedCallback() {
      if (this.shadowRoot) return;
      const root = this.attachShadow({ mode: 'open' }); root.innerHTML = HTML;
      const $ = (s) => root.querySelector(s);
      $('#title').textContent = this.getAttribute('heading') ?? 'Ask us';
      const toggle = (on) => { $('section').hidden = !on; $('#open').hidden = on; (on ? $('input') : $('#open')).focus(); };
      $('#open').onclick = () => toggle(true); $('#close').onclick = () => toggle(false);
      this.say('bot', this.getAttribute('greeting') ?? 'Hello, how can I help?');
      $('form').onsubmit = (e) => {
        e.preventDefault(); const text = $('input').value.trim();
        if (text) { $('input').value = ''; this.send(text); }
      };
    }
    say(role, text) {
      const p = document.createElement('p'); p.className = role; p.textContent = text; // textContent: no HTML injection
      const log = this.shadowRoot.querySelector('#log'); log.append(p); log.scrollTop = log.scrollHeight;
    }
    async send(text) {
      this.say('user', text);
      if (mayDescribeAdverseEvent(text)) {
        this.say('notice', this.getAttribute('ae-notice') ?? 'If this is an emergency, call your local emergency number. This chat does not file safety reports. Please contact your healthcare professional and the product manufacturer.');
        this.dispatchEvent(new CustomEvent('possible-adverse-event', { detail: { text }, bubbles: true, composed: true }));
      }
      let reply;
      try { reply = this.responder ? await this.responder(text) : matchFaq(text, this.faq)?.a; }
      catch (err) { console.error(err); reply = 'Something went wrong. Please try again.'; }
      this.say('bot', reply || 'I do not have an answer to that. Please contact our team.');
    }
  });
}
