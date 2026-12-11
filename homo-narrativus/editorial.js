const rootURL = new URL('.', import.meta.url);
const source = 'https://headless-ojootaiznvt-domingoferrandis1-1411.wix-site-host.com/';
const volumeNames = ['i', 'ii', 'iii'];
const languages = {es: 'Español', en: 'English', fr: 'Français', it: 'Italiano', de: 'Deutsch', zh: '简体中文', 'pt-BR': 'Português (Brasil)'};
const languageCache = new Map();
const shared = new URL(location.href).searchParams;
const isShared = shared.get('leer') === 'homo-narrativus';
let editorial;

async function contentFile(path) {
  const url = new URL(path, rootURL);
  let retryAfter = 0;
  let failure;
  for (const delay of [0, 900, 2600]) {
    const wait = Math.max(delay, retryAfter);
    if (wait) await new Promise(resolve => setTimeout(resolve, wait));
    let response;
    try {
      response = await fetch(url);
    } catch (error) {
      failure = error;
      continue;
    }
    if (response.ok) return response;
    failure = new Error('Article asset unavailable: ' + path + ' (' + response.status + ')');
    if (response.status !== 429 && response.status < 500) throw failure;
    const hint = response.headers.get('Retry-After');
    retryAfter = hint && /^\d+$/.test(hint)
      ? Number(hint) * 1000
      : Math.max(0, Date.parse(hint) - Date.now()) || 0;
    if (retryAfter > 10000) throw failure;
  }
  throw failure;
}

function loadLinks() {
  if (!editorial) {
    editorial = contentFile('contenido/enlaces.json').then(response => response.json());
    editorial.catch(() => { editorial = null; });
  }
  return editorial;
}

function loadLanguage(language) {
  if (!languageCache.has(language)) {
    const result = contentFile('contenido/' + language + '.txt').then(async response => {
      return (await response.text()).trim().split(/\r?\n\s*\r?\n/);
    });
    languageCache.set(language, result);
    result.catch(() => languageCache.delete(language));
  }
  return languageCache.get(language);
}

function element(tag, value, attrs = {}) {
  const node = document.createElement(tag);
  if (value) node.textContent = value;
  for (const [name, attr] of Object.entries(attrs)) node.setAttribute(name, attr);
  return node;
}

function figure(url, alt, label, cls) {
  const node = element('figure', '', {class: cls});
  node.append(element('img', '', {src: url, alt, loading: 'lazy'}), element('figcaption', label));
  return node;
}

function paragraph(text, refs) {
  const node = element('p');
  const methodReference = text.includes('](metodo)');
  for (const part of text.split(/(\[[^\]\n]+\]\([a-z-]+\)|\*[^*\n]+\*)/)) {
    const linked = part.match(/^\[([^\]]+)\]\(([a-z-]+)\)$/);
    if (linked) node.append(refs[linked[2]] ? element('a', linked[1], {href: refs[linked[2]]}) : linked[1]);
    else if (part.startsWith('*') && part.endsWith('*') && part.length > 2) node.append(element('em', part.slice(1, -1)));
    else node.append(part);
  }
  if (methodReference && refs.epale) {
    node.append(' (', element('a', 'EPALE', {href:refs.epale}), ')');
  }
  return node;
}

function postscript(copy, refs) {
  const [intro, demeterTitle, demeterBody, demeterApp, demeterLink,
    sednaTitle, sednaBody, sednaLink, homoTitle, homoBody, homoInvitation, homoLink] = copy;
  const aside = element('aside', '', {class:'postscript'});
  aside.append(element('p', intro, {class:'postscript-intro'}));
  const bands = [
    {key:'demeter', name:'DEMÉTER', title:demeterTitle, paragraphs:[demeterBody, demeterApp], label:demeterLink, href:refs.demeter},
    {key:'sedna', name:'SEDNA', title:sednaTitle, paragraphs:[sednaBody], label:sednaLink, href:refs.sedna},
    {key:'homo', name:'HOMO NARRATIVUS', title:homoTitle, paragraphs:[homoBody, homoInvitation], label:homoLink, href:source}
  ];
  for (const band of bands) {
    const id = 'hn-postscript-' + band.key;
    const section = element('section', '', {class:'postscript-band', 'data-band':band.key, 'aria-labelledby':id});
    section.append(element('span', band.name, {class:'postscript-project'}),
      element('h3', band.title, {id}),
      ...band.paragraphs.map(text => element('p', text)),
      element('a', band.label, {href:band.href}));
    aside.append(section);
  }
  return aside;
}

function atlasGuide(copy, language) {
  const [title, ...paragraphs] = copy;
  const aside = element('aside', '', {class:'postscript atlas-guide', 'aria-labelledby':'hn-postscript-guide'});
  aside.append(element('h3', title, {id:'hn-postscript-guide', class:'atlas-guide-heading'}));
  for (const text of paragraphs.slice(0,5)) aside.append(element('p', text));
  const names = {es:['ARTE','LITERATURA','CINE','CEREBRO'],en:['ART','LITERATURE','CINEMA','BRAIN'],it:['ARTE','LETTERATURA','CINEMA','CERVELLO'],fr:['ART','LITTÉRATURE','CINÉMA','CERVEAU'],de:['KUNST','LITERATUR','KINO','GEHIRN'],'pt-BR':['ARTE','LITERATURA','CINEMA','CÉREBRO'],zh:['艺术','文学','电影','大脑']};
  const urls = [
    'https://headless-eudgutocmej-domingoferrandis-1410.wix-site-host.com/',
    'https://headless-onenpshbodh-domingoferrandis-1410.wix-site-host.com/',
    'https://headless-jkobjftogrv-domingoferrandis-1410.wix-site-host.com/',
    'https://headless-newbrtrzjoy-domingoferrandis-1410.wix-site-host.com/',
    'https://headless-ojootaiznvt-domingoferrandis-1410.wix-site-host.com/'
  ];
  const nav = element('nav', '', {class:'atlas-guide-links', 'aria-labelledby':'hn-postscript-guide'});
  [...(names[language] || names.es), 'HOMO NARRATIVUS'].forEach((label,i) => {
    nav.append(element('a', label, {href:urls[i]}));
  });
  aside.append(nav);
  return aside;
}

class HomoNarrativusEditorial extends HTMLElement {
  connectedCallback() {
    this.theme = this.getAttribute('tema');
    this.selector = document.getElementById({arte:'alive-lang', cine:'language-choice'}[this.theme]);
    this.independent = !this.selector;
    this.shadow = this.shadowRoot || this.attachShadow({mode: 'open'});
    if (!this.shadow.firstChild) {
      this.wrapper = element('article', '', {class: 'folio', 'aria-labelledby': 'hn-title'});
      this.wrapper.hidden = true;
      const style = element('link', '', {rel:'stylesheet', href:new URL('editorial.css', rootURL)});
      const show = () => {
        this.wrapper.hidden = false;
        this.openSharedLink();
      };
      style.addEventListener('load', show, {once: true});
      style.addEventListener('error', show, {once: true});
      this.shadow.append(style, this.wrapper);
    }
    this.onLanguage = () => this.update();
    this.selector?.addEventListener('change', this.onLanguage);
    this.observer = new MutationObserver(this.onLanguage);
    if (!this.independent) this.observer.observe(document.documentElement, {attributes:true, attributeFilter:['lang']});
    this.update();
  }

  disconnectedCallback() {
    this.selector?.removeEventListener('change', this.onLanguage);
    this.observer?.disconnect();
    if (this.wrapper.getAttribute('aria-busy') === 'true') this.activeLanguage = null;
  }

  async update(requested) {
    const raw = requested || (this.independent
      ? this.manualLanguage || (isShared && shared.get('hn-idioma')) || 'es'
      : this.selector.value || document.documentElement.lang);
    const language = raw === 'zh-Hans' ? 'zh' : raw;
    const valid = Object.hasOwn(languages, language) ? language : 'es';
    if (this.activeLanguage === valid) return;
    this.activeLanguage = valid;
    this.wrapper.setAttribute('lang', valid === 'zh' ? 'zh-Hans' : valid);
    this.wrapper.setAttribute('aria-busy', 'true');
    const wasOpen = this.wrapper.querySelector('details')?.open || false;
    const returningFocus = this.shadow.activeElement?.tagName === 'SELECT';
    this.wrapper.replaceChildren();
    try {
      const [copy, refs] = await Promise.all([loadLanguage(valid), loadLinks()]);
      if (this.activeLanguage !== valid || !this.isConnected) return;
      this.render(copy, refs, wasOpen || (isShared && !this.sharedOpened));
      if (returningFocus) this.wrapper.querySelector('select')?.focus({preventScroll:true});
      this.openSharedLink();
    } catch (error) {
      if (this.activeLanguage !== valid) return;
      this.activeLanguage = null;
      const fallback = element('a', 'Homo Narrativus ↗', {href:source});
      this.wrapper.append(fallback);
      console.error(error);
    } finally {
      if (this.activeLanguage === valid || this.activeLanguage === null) this.wrapper.removeAttribute('aria-busy');
    }
  }

  openSharedLink() {
    if (!isShared || this.sharedOpened || this.wrapper.hidden || !this.wrapper.querySelector('details')) return;
    this.sharedOpened = true;
    requestAnimationFrame(() => { if (this.isConnected) this.scrollTo(this); });
  }

  scrollTo(target) {
    const sticky = {literatura:'.atlas-navigation-band', arte:'header.header', cine:'header.mast', cerebro:'nav.band'}[this.theme];
    const nav = document.querySelector(sticky);
    const style = nav && getComputedStyle(nav);
    const obstruction = style && ['sticky', 'fixed'].includes(style.position)
      ? nav.offsetHeight + Math.max(0, parseFloat(style.top) || 0)
      : 0;
    const top = target.getBoundingClientRect().top + window.scrollY - obstruction - 14;
    window.scrollTo({top, behavior:'instant'});
  }

  render(copy, refs, open) {
    const [labels, quotation, ...paragraphs] = copy;
    const [subtitle, trilogy, languageLabel, volume, enlarge, visit, readMore, fold, back, share, copied, copyLink, close, personal, discover, motto, leafAlt, leafCaption, scanAlt, scanCaption, logoAlt] = labels.split('\n').map(s => s.trim());
    const intro = paragraphs.splice(0, 3);
    const boundary = paragraphs.indexOf('[POSDATA]');
    const notes = boundary === -1 ? [] : paragraphs.splice(boundary).slice(1);
    const heading = element('h2', 'HOMO NARRATIVUS', {id:'hn-title', tabindex:'-1'});
    const header = element('header', '', {class:'masthead'});
    if (this.independent) {
      const label = element('label', languageLabel, {class:'locale'});
      const picker = element('select');
      for (const [code, name] of Object.entries(languages)) picker.append(element('option', name, {value:code, lang:code === 'zh' ? 'zh-Hans' : code}));
      picker.value = this.activeLanguage;
      picker.addEventListener('change', () => {
        this.manualLanguage = picker.value;
        this.update(picker.value);
      });
      label.append(picker);
      header.append(label);
    }
    header.append(heading, element('p', subtitle, {class:'subtitle'}), element('p', trilogy, {class:'trilogy'}));
    const covers = element('div', '', {class:'covers'});
    const viewer = element('dialog', '', {'aria-label':enlarge});
    const closeButton = element('button', close, {type:'button'});
    const enlarged = element('img');
    closeButton.addEventListener('click', () => viewer.close());
    viewer.addEventListener('click', event => { if (event.target === viewer) viewer.close(); });
    viewer.append(closeButton, enlarged);
    volumeNames.forEach((roman, index) => {
      const label = volume + ' ' + roman.toUpperCase();
      const alt = 'Homo Narrativus · ' + label;
      const url = source + 'assets/homo-narrativus-volumen-' + roman + '-portada-2026.png';
      const card = element('div');
      const zoom = element('button', '', {type:'button', 'aria-label':enlarge + ' · ' + label, class:'cover'});
      zoom.append(element('img', '', {src:url, alt, decoding:'async'}));
      zoom.addEventListener('click', () => {
        enlarged.src = url;
        enlarged.alt = alt;
        viewer.showModal();
        closeButton.focus();
      });
      const link = element('a', label, {href:source + 'volumen-' + (index + 1) + '.html', 'aria-label':visit + ' · ' + label});
      card.append(zoom, link);
      covers.append(card);
    });
    const quote = element('blockquote');
    const credit = element('cite');
    credit.append(element('strong', 'Domingo Ferrandis'), ' — ', element('em', 'Homo Narrativus'));
    quote.append(paragraph(quotation, refs), credit);
    const body = element('div', '', {class:'body'});
    const details = element('details');
    details.open = open;
    const summary = element('summary', readMore);
    details.addEventListener('toggle', () => { summary.textContent = details.open ? fold : readMore; });
    const photo = new URL('imagen/resonancia.webp', rootURL).href;
    for (const p of paragraphs) {
      if (p === '[FOLIAR]') body.append(figure(source + 'assets/cerebro-foliar-sin-texto.png', leafAlt, leafCaption, 'foliar'));
      else if (p === '[RESONANCIA]') body.append(figure(photo, scanAlt, scanCaption, 'resonancia'));
      else if (p.startsWith('## ')) body.append(element('h3', p.slice(3)));
      else body.append(paragraph(p, refs));
    }

    const footer = element('footer', '', {class:'imprint'});
    const identity = element('div', '', {class:'imprint-text'});
    identity.append(element('a','Domingo Ferrandis',{href:refs.personal, class:'signature'}), element('p', motto));
    const contact = element('div', '', {class:'links'});
    contact.append(element('a', personal, {href:refs.personal}));
    if (refs.instagram) contact.append(element('a', 'Instagram', {href:refs.instagram}));
    if (refs.facebook) contact.append(element('a', 'Facebook', {href:refs.facebook}));
    identity.append(contact, element('div','',{id:'hn-project-social', hidden:''}),
      element('a', discover, {href:source, class:'discover'}));
    footer.append(element('img', '', {src:source + 'assets/homo-logo-circular-oficial.png', loading:'lazy', alt:logoAlt}), identity);

    const actions = element('div', '', {class:'actions'});
    const status = element('output', '', {'aria-live':'polite'});
    const shareButton = element('button', share, {type:'button'});
    shareButton.addEventListener('click', async () => {
      const page = new URL(location.pathname, location.origin);
      page.searchParams.set('leer','homo-narrativus');
      if (this.independent) page.searchParams.set('hn-idioma', this.activeLanguage);
      else page.searchParams.set('lang', this.activeLanguage === 'zh' ? (this.theme === 'arte' ? 'zh' : 'zh-Hans') : this.activeLanguage);
      const url = page.href;
      try {
        if (navigator.share) await navigator.share({title:'Homo Narrativus', url});
        else {
          await navigator.clipboard.writeText(url);
          status.textContent = copied;
        }
      } catch (error) {
        if (error.name !== 'AbortError') {
          const field = element('input', '', {value:url, readonly:'', 'aria-label':copyLink});
          status.replaceChildren(field);
          field.focus();
          field.select();
        }
      }
    });
    const backButton = element('button', back, {type:'button'});
    backButton.addEventListener('click', () => {
      heading.focus({preventScroll:true});
      this.scrollTo(this);
    });
    const foldButton = element('button', fold, {type:'button'});
    foldButton.addEventListener('click', () => {
      details.open = false;
      summary.focus({preventScroll:true});
      this.scrollTo(summary);
    });
    actions.append(shareButton, backButton, foldButton, status);
    details.append(summary, body, footer);
    const guideBoundary = notes.indexOf('[GUIA_ATLAS]');
    const originalNotes = guideBoundary === -1 ? notes : notes.slice(0, guideBoundary);
    const guideNotes = guideBoundary === -1 ? [] : notes.slice(guideBoundary + 1);
    if (originalNotes.length === 12) details.append(postscript(originalNotes, refs));
    if (guideNotes.length === 6) details.append(atlasGuide(guideNotes, this.activeLanguage));
    details.append(actions);
    const lead = element('div', '', {class:'lead'});
    lead.append(...intro.map(p => paragraph(p, refs)));
    this.wrapper.replaceChildren(header, covers, quote, lead, details, viewer);
  }
}
customElements.define('homo-narrativus-editorial', HomoNarrativusEditorial);
