export interface FaqItem { q: string; a: string }
export function mayDescribeAdverseEvent(text: string): boolean;
export function matchFaq(text: string, faq: FaqItem[]): FaqItem | null;
export interface PvChatElement extends HTMLElement {
  faq: FaqItem[];
  responder: ((text: string) => Promise<string> | string) | null;
  send(text: string): Promise<void>;
}
declare global { interface HTMLElementTagNameMap { 'pv-chat': PvChatElement } }
