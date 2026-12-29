import test from 'node:test'; import assert from 'node:assert/strict'; import { JSDOM } from 'jsdom';
const { window } = new JSDOM('<pv-chat></pv-chat>');
for (const k of ['customElements', 'HTMLElement', 'document', 'CustomEvent']) globalThis[k] = window[k];
const { mayDescribeAdverseEvent, matchFaq } = await import('./index.js');
const el = window.document.querySelector('pv-chat'); const log = () => el.shadowRoot.querySelector('#log');
test('AE flag', () => { assert.ok(mayDescribeAdverseEvent('I got a rash')); assert.ok(!mayDescribeAdverseEvent('What are your opening hours?')); });
test('faq', () => { const faq = [{ q: 'opening hours', a: '9-5' }]; assert.equal(matchFaq('your opening hours?', faq).a, '9-5'); assert.equal(matchFaq('pricing', faq), null); });
test('conversation, event and escaping', async () => {
  let n = 0; el.addEventListener('possible-adverse-event', () => n++);
  el.responder = async () => '<img src=x>'; await el.send('nausea after dose');
  assert.equal(n, 1); assert.equal(log().querySelector('img'), null); assert.ok(log().textContent.includes('<img src=x>'));
  el.responder = async () => { throw new Error('expected in test'); }; await el.send('hello'); assert.match(log().lastChild.textContent, /went wrong/);
});
