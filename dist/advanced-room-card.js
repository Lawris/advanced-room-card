function t(t,e,i,o){var s,n=arguments.length,a=n<3?e:null===o?o=Object.getOwnPropertyDescriptor(e,i):o;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)a=Reflect.decorate(t,e,i,o);else for(var r=t.length-1;r>=0;r--)(s=t[r])&&(a=(n<3?s(a):n>3?s(e,i,a):s(e,i))||a);return n>3&&a&&Object.defineProperty(e,i,a),a}"function"==typeof SuppressedError&&SuppressedError;const e=globalThis,i=e.ShadowRoot&&(void 0===e.ShadyCSS||e.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,o=Symbol(),s=new WeakMap;let n=class{constructor(t,e,i){if(this._$cssResult$=!0,i!==o)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=e}get styleSheet(){let t=this.o;const e=this.t;if(i&&void 0===t){const i=void 0!==e&&1===e.length;i&&(t=s.get(e)),void 0===t&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),i&&s.set(e,t))}return t}toString(){return this.cssText}};const a=(t,...e)=>{const i=1===t.length?t[0]:e.reduce((e,i,o)=>e+(t=>{if(!0===t._$cssResult$)return t.cssText;if("number"==typeof t)return t;throw Error("Value passed to 'css' function must be a 'css' function result: "+t+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(i)+t[o+1],t[0]);return new n(i,t,o)},r=i?t=>t:t=>t instanceof CSSStyleSheet?(t=>{let e="";for(const i of t.cssRules)e+=i.cssText;return(t=>new n("string"==typeof t?t:t+"",void 0,o))(e)})(t):t,{is:l,defineProperty:c,getOwnPropertyDescriptor:d,getOwnPropertyNames:h,getOwnPropertySymbols:p,getPrototypeOf:u}=Object,m=globalThis,g=m.trustedTypes,f=g?g.emptyScript:"",_=m.reactiveElementPolyfillSupport,v=(t,e)=>t,$={toAttribute(t,e){switch(e){case Boolean:t=t?f:null;break;case Object:case Array:t=null==t?t:JSON.stringify(t)}return t},fromAttribute(t,e){let i=t;switch(e){case Boolean:i=null!==t;break;case Number:i=null===t?null:Number(t);break;case Object:case Array:try{i=JSON.parse(t)}catch(t){i=null}}return i}},b=(t,e)=>!l(t,e),y={attribute:!0,type:String,converter:$,reflect:!1,useDefault:!1,hasChanged:b};Symbol.metadata??=Symbol("metadata"),m.litPropertyMetadata??=new WeakMap;let x=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,e=y){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(t,e),!e.noAccessor){const i=Symbol(),o=this.getPropertyDescriptor(t,i,e);void 0!==o&&c(this.prototype,t,o)}}static getPropertyDescriptor(t,e,i){const{get:o,set:s}=d(this.prototype,t)??{get(){return this[e]},set(t){this[e]=t}};return{get:o,set(e){const n=o?.call(this);s?.call(this,e),this.requestUpdate(t,n,i)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??y}static _$Ei(){if(this.hasOwnProperty(v("elementProperties")))return;const t=u(this);t.finalize(),void 0!==t.l&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(v("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(v("properties"))){const t=this.properties,e=[...h(t),...p(t)];for(const i of e)this.createProperty(i,t[i])}const t=this[Symbol.metadata];if(null!==t){const e=litPropertyMetadata.get(t);if(void 0!==e)for(const[t,i]of e)this.elementProperties.set(t,i)}this._$Eh=new Map;for(const[t,e]of this.elementProperties){const i=this._$Eu(t,e);void 0!==i&&this._$Eh.set(i,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){const e=[];if(Array.isArray(t)){const i=new Set(t.flat(1/0).reverse());for(const t of i)e.unshift(r(t))}else void 0!==t&&e.push(r(t));return e}static _$Eu(t,e){const i=e.attribute;return!1===i?void 0:"string"==typeof i?i:"string"==typeof t?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),void 0!==this.renderRoot&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){const t=new Map,e=this.constructor.elementProperties;for(const i of e.keys())this.hasOwnProperty(i)&&(t.set(i,this[i]),delete this[i]);t.size>0&&(this._$Ep=t)}createRenderRoot(){const t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return((t,o)=>{if(i)t.adoptedStyleSheets=o.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(const i of o){const o=document.createElement("style"),s=e.litNonce;void 0!==s&&o.setAttribute("nonce",s),o.textContent=i.cssText,t.appendChild(o)}})(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,e,i){this._$AK(t,i)}_$ET(t,e){const i=this.constructor.elementProperties.get(t),o=this.constructor._$Eu(t,i);if(void 0!==o&&!0===i.reflect){const s=(void 0!==i.converter?.toAttribute?i.converter:$).toAttribute(e,i.type);this._$Em=t,null==s?this.removeAttribute(o):this.setAttribute(o,s),this._$Em=null}}_$AK(t,e){const i=this.constructor,o=i._$Eh.get(t);if(void 0!==o&&this._$Em!==o){const t=i.getPropertyOptions(o),s="function"==typeof t.converter?{fromAttribute:t.converter}:void 0!==t.converter?.fromAttribute?t.converter:$;this._$Em=o;const n=s.fromAttribute(e,t.type);this[o]=n??this._$Ej?.get(o)??n,this._$Em=null}}requestUpdate(t,e,i,o=!1,s){if(void 0!==t){const n=this.constructor;if(!1===o&&(s=this[t]),i??=n.getPropertyOptions(t),!((i.hasChanged??b)(s,e)||i.useDefault&&i.reflect&&s===this._$Ej?.get(t)&&!this.hasAttribute(n._$Eu(t,i))))return;this.C(t,e,i)}!1===this.isUpdatePending&&(this._$ES=this._$EP())}C(t,e,{useDefault:i,reflect:o,wrapped:s},n){i&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,n??e??this[t]),!0!==s||void 0!==n)||(this._$AL.has(t)||(this.hasUpdated||i||(e=void 0),this._$AL.set(t,e)),!0===o&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(t){Promise.reject(t)}const t=this.scheduleUpdate();return null!=t&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(const[t,e]of this._$Ep)this[t]=e;this._$Ep=void 0}const t=this.constructor.elementProperties;if(t.size>0)for(const[e,i]of t){const{wrapped:t}=i,o=this[e];!0!==t||this._$AL.has(e)||void 0===o||this.C(e,void 0,i,o)}}let t=!1;const e=this._$AL;try{t=this.shouldUpdate(e),t?(this.willUpdate(e),this._$EO?.forEach(t=>t.hostUpdate?.()),this.update(e)):this._$EM()}catch(e){throw t=!1,this._$EM(),e}t&&this._$AE(e)}willUpdate(t){}_$AE(t){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM()}updated(t){}firstUpdated(t){}};x.elementStyles=[],x.shadowRootOptions={mode:"open"},x[v("elementProperties")]=new Map,x[v("finalized")]=new Map,_?.({ReactiveElement:x}),(m.reactiveElementVersions??=[]).push("2.1.2");const w=globalThis,A=t=>t,k=w.trustedTypes,S=k?k.createPolicy("lit-html",{createHTML:t=>t}):void 0,E="$lit$",C=`lit$${Math.random().toFixed(9).slice(2)}$`,R="?"+C,L=`<${R}>`,M=document,P=()=>M.createComment(""),H=t=>null===t||"object"!=typeof t&&"function"!=typeof t,O=Array.isArray,F="[ \t\n\f\r]",z=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,D=/-->/g,U=/>/g,N=RegExp(`>|${F}(?:([^\\s"'>=/]+)(${F}*=${F}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`,"g"),T=/'/g,j=/"/g,I=/^(?:script|style|textarea|title)$/i,V=(t=>(e,...i)=>({_$litType$:t,strings:e,values:i}))(1),B=Symbol.for("lit-noChange"),W=Symbol.for("lit-nothing"),Y=new WeakMap,q=M.createTreeWalker(M,129);function Z(t,e){if(!O(t)||!t.hasOwnProperty("raw"))throw Error("invalid template strings array");return void 0!==S?S.createHTML(e):e}const K=(t,e)=>{const i=t.length-1,o=[];let s,n=2===e?"<svg>":3===e?"<math>":"",a=z;for(let e=0;e<i;e++){const i=t[e];let r,l,c=-1,d=0;for(;d<i.length&&(a.lastIndex=d,l=a.exec(i),null!==l);)d=a.lastIndex,a===z?"!--"===l[1]?a=D:void 0!==l[1]?a=U:void 0!==l[2]?(I.test(l[2])&&(s=RegExp("</"+l[2],"g")),a=N):void 0!==l[3]&&(a=N):a===N?">"===l[0]?(a=s??z,c=-1):void 0===l[1]?c=-2:(c=a.lastIndex-l[2].length,r=l[1],a=void 0===l[3]?N:'"'===l[3]?j:T):a===j||a===T?a=N:a===D||a===U?a=z:(a=N,s=void 0);const h=a===N&&t[e+1].startsWith("/>")?" ":"";n+=a===z?i+L:c>=0?(o.push(r),i.slice(0,c)+E+i.slice(c)+C+h):i+C+(-2===c?e:h)}return[Z(t,n+(t[i]||"<?>")+(2===e?"</svg>":3===e?"</math>":"")),o]};class J{constructor({strings:t,_$litType$:e},i){let o;this.parts=[];let s=0,n=0;const a=t.length-1,r=this.parts,[l,c]=K(t,e);if(this.el=J.createElement(l,i),q.currentNode=this.el.content,2===e||3===e){const t=this.el.content.firstChild;t.replaceWith(...t.childNodes)}for(;null!==(o=q.nextNode())&&r.length<a;){if(1===o.nodeType){if(o.hasAttributes())for(const t of o.getAttributeNames())if(t.endsWith(E)){const e=c[n++],i=o.getAttribute(t).split(C),a=/([.?@])?(.*)/.exec(e);r.push({type:1,index:s,name:a[2],strings:i,ctor:"."===a[1]?et:"?"===a[1]?it:"@"===a[1]?ot:tt}),o.removeAttribute(t)}else t.startsWith(C)&&(r.push({type:6,index:s}),o.removeAttribute(t));if(I.test(o.tagName)){const t=o.textContent.split(C),e=t.length-1;if(e>0){o.textContent=k?k.emptyScript:"";for(let i=0;i<e;i++)o.append(t[i],P()),q.nextNode(),r.push({type:2,index:++s});o.append(t[e],P())}}}else if(8===o.nodeType)if(o.data===R)r.push({type:2,index:s});else{let t=-1;for(;-1!==(t=o.data.indexOf(C,t+1));)r.push({type:7,index:s}),t+=C.length-1}s++}}static createElement(t,e){const i=M.createElement("template");return i.innerHTML=t,i}}function G(t,e,i=t,o){if(e===B)return e;let s=void 0!==o?i._$Co?.[o]:i._$Cl;const n=H(e)?void 0:e._$litDirective$;return s?.constructor!==n&&(s?._$AO?.(!1),void 0===n?s=void 0:(s=new n(t),s._$AT(t,i,o)),void 0!==o?(i._$Co??=[])[o]=s:i._$Cl=s),void 0!==s&&(e=G(t,s._$AS(t,e.values),s,o)),e}class Q{constructor(t,e){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){const{el:{content:e},parts:i}=this._$AD,o=(t?.creationScope??M).importNode(e,!0);q.currentNode=o;let s=q.nextNode(),n=0,a=0,r=i[0];for(;void 0!==r;){if(n===r.index){let e;2===r.type?e=new X(s,s.nextSibling,this,t):1===r.type?e=new r.ctor(s,r.name,r.strings,this,t):6===r.type&&(e=new st(s,this,t)),this._$AV.push(e),r=i[++a]}n!==r?.index&&(s=q.nextNode(),n++)}return q.currentNode=M,o}p(t){let e=0;for(const i of this._$AV)void 0!==i&&(void 0!==i.strings?(i._$AI(t,i,e),e+=i.strings.length-2):i._$AI(t[e])),e++}}class X{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,e,i,o){this.type=2,this._$AH=W,this._$AN=void 0,this._$AA=t,this._$AB=e,this._$AM=i,this.options=o,this._$Cv=o?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode;const e=this._$AM;return void 0!==e&&11===t?.nodeType&&(t=e.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,e=this){t=G(this,t,e),H(t)?t===W||null==t||""===t?(this._$AH!==W&&this._$AR(),this._$AH=W):t!==this._$AH&&t!==B&&this._(t):void 0!==t._$litType$?this.$(t):void 0!==t.nodeType?this.T(t):(t=>O(t)||"function"==typeof t?.[Symbol.iterator])(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==W&&H(this._$AH)?this._$AA.nextSibling.data=t:this.T(M.createTextNode(t)),this._$AH=t}$(t){const{values:e,_$litType$:i}=t,o="number"==typeof i?this._$AC(t):(void 0===i.el&&(i.el=J.createElement(Z(i.h,i.h[0]),this.options)),i);if(this._$AH?._$AD===o)this._$AH.p(e);else{const t=new Q(o,this),i=t.u(this.options);t.p(e),this.T(i),this._$AH=t}}_$AC(t){let e=Y.get(t.strings);return void 0===e&&Y.set(t.strings,e=new J(t)),e}k(t){O(this._$AH)||(this._$AH=[],this._$AR());const e=this._$AH;let i,o=0;for(const s of t)o===e.length?e.push(i=new X(this.O(P()),this.O(P()),this,this.options)):i=e[o],i._$AI(s),o++;o<e.length&&(this._$AR(i&&i._$AB.nextSibling,o),e.length=o)}_$AR(t=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);t!==this._$AB;){const e=A(t).nextSibling;A(t).remove(),t=e}}setConnected(t){void 0===this._$AM&&(this._$Cv=t,this._$AP?.(t))}}class tt{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,e,i,o,s){this.type=1,this._$AH=W,this._$AN=void 0,this.element=t,this.name=e,this._$AM=o,this.options=s,i.length>2||""!==i[0]||""!==i[1]?(this._$AH=Array(i.length-1).fill(new String),this.strings=i):this._$AH=W}_$AI(t,e=this,i,o){const s=this.strings;let n=!1;if(void 0===s)t=G(this,t,e,0),n=!H(t)||t!==this._$AH&&t!==B,n&&(this._$AH=t);else{const o=t;let a,r;for(t=s[0],a=0;a<s.length-1;a++)r=G(this,o[i+a],e,a),r===B&&(r=this._$AH[a]),n||=!H(r)||r!==this._$AH[a],r===W?t=W:t!==W&&(t+=(r??"")+s[a+1]),this._$AH[a]=r}n&&!o&&this.j(t)}j(t){t===W?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}}class et extends tt{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===W?void 0:t}}class it extends tt{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==W)}}class ot extends tt{constructor(t,e,i,o,s){super(t,e,i,o,s),this.type=5}_$AI(t,e=this){if((t=G(this,t,e,0)??W)===B)return;const i=this._$AH,o=t===W&&i!==W||t.capture!==i.capture||t.once!==i.once||t.passive!==i.passive,s=t!==W&&(i===W||o);o&&this.element.removeEventListener(this.name,this,i),s&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){"function"==typeof this._$AH?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}}class st{constructor(t,e,i){this.element=t,this.type=6,this._$AN=void 0,this._$AM=e,this.options=i}get _$AU(){return this._$AM._$AU}_$AI(t){G(this,t)}}const nt=w.litHtmlPolyfillSupport;nt?.(J,X),(w.litHtmlVersions??=[]).push("3.3.2");const at=globalThis;class rt extends x{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){const t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){const e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=((t,e,i)=>{const o=i?.renderBefore??e;let s=o._$litPart$;if(void 0===s){const t=i?.renderBefore??null;o._$litPart$=s=new X(e.insertBefore(P(),t),t,void 0,i??{})}return s._$AI(t),s})(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return B}}rt._$litElement$=!0,rt.finalized=!0,at.litElementHydrateSupport?.({LitElement:rt});const lt=at.litElementPolyfillSupport;lt?.({LitElement:rt}),(at.litElementVersions??=[]).push("4.2.2");const ct=t=>(e,i)=>{void 0!==i?i.addInitializer(()=>{customElements.define(t,e)}):customElements.define(t,e)},dt={attribute:!0,type:String,converter:$,reflect:!1,hasChanged:b},ht=(t=dt,e,i)=>{const{kind:o,metadata:s}=i;let n=globalThis.litPropertyMetadata.get(s);if(void 0===n&&globalThis.litPropertyMetadata.set(s,n=new Map),"setter"===o&&((t=Object.create(t)).wrapped=!0),n.set(i.name,t),"accessor"===o){const{name:o}=i;return{set(i){const s=e.get.call(this);e.set.call(this,i),this.requestUpdate(o,s,t,!0,i)},init(e){return void 0!==e&&this.C(o,void 0,t,e),e}}}if("setter"===o){const{name:o}=i;return function(i){const s=this[o];e.call(this,i),this.requestUpdate(o,s,t,!0,i)}}throw Error("Unsupported decorator location: "+o)};function pt(t){return(e,i)=>"object"==typeof i?ht(t,e,i):((t,e,i)=>{const o=e.hasOwnProperty(i);return e.constructor.createProperty(i,t),o?Object.getOwnPropertyDescriptor(e,i):void 0})(t,e,i)}function ut(t){return pt({...t,state:!0,attribute:!1})}const mt="advanced-room-card",gt=`${mt}`,ft=`${mt}-editor`,_t=`custom:${gt}`,vt="M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z",$t="M13,20H11V8L5.5,13.5L4.08,12.08L12,4.16L19.92,12.08L18.5,13.5L13,8V20Z",bt="M11,4H13V16L18.5,10.5L19.92,11.92L12,19.84L4.08,11.92L5.5,10.5L11,16V4Z",yt="__unassigned";let xt=class extends rt{setConfig(t){this._config={title:"",...t,type:t.type||_t,floors:(t.floors||[]).map(t=>({...t,rooms:t.rooms||[]}))}}_emit(){this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:this._config},bubbles:!0,composed:!0}))}_patch(t){this._config={...this._config,...t},this._emit()}_patchFloors(t){this._patch({floors:t})}_enabledFloorIds(){return new Set(this._config.floors.map(t=>t.floor_id))}_availableFloors(){const t=Object.values(this.hass.floors||{}),e=this._enabledFloorIds(),i=t.filter(t=>!e.has(t.floor_id)).sort((t,e)=>(t.level??0)-(e.level??0)||t.name.localeCompare(e.name));if(!e.has(yt)){const t=Object.values(this.hass.areas||{}).some(t=>!t.floor_id);t&&i.push({floor_id:yt,name:"Unassigned areas",icon:"mdi:floor-plan",level:null})}return i}_floorDisplay(t){const e=this.hass.floors?.[t];return t===yt?{name:"Unassigned areas",icon:"mdi:floor-plan"}:{name:e?.name||t,icon:e?.icon||void 0}}_addFloor(t){t&&(this._enabledFloorIds().has(t)||this._patchFloors([...this._config.floors,{floor_id:t,rooms:[]}]))}_removeFloor(t){this._patchFloors(this._config.floors.filter((e,i)=>i!==t))}_moveFloor(t,e){const i=t+e;if(i<0||i>=this._config.floors.length)return;const o=[...this._config.floors];[o[t],o[i]]=[o[i],o[t]],this._patchFloors(o)}_updateFloor(t,e){const i=this._config.floors.map((i,o)=>o===t?{...i,...e}:i);this._patchFloors(i)}_areasForFloor(t){return Object.values(this.hass.areas||{}).filter(e=>t===yt?!e.floor_id:e.floor_id===t).sort((t,e)=>t.name.localeCompare(e.name)).map(t=>t.area_id)}_updateRoom(t,e,i){const o=this._config.floors[t].rooms.map((t,o)=>o===e?{...t,...i}:t);this._updateFloor(t,{rooms:o})}_areaEntities(t,e={}){if(!t)return[];const i=this.hass,o=[];for(const[s,n]of Object.entries(i.entities||{})){if(e.domain&&!s.startsWith(`${e.domain}.`))continue;if(n.disabled_by||n.hidden_by)continue;if(n.area_id===t||!n.area_id&&!!n.device_id&&i.devices?.[n.device_id]?.area_id===t){if(e.deviceClasses){const t=i.states[s]?.attributes?.device_class;if(!t||!e.deviceClasses.includes(t))continue}o.push(s)}}return o.sort()}_presenceCandidates(t){return this._areaEntities(t,{domain:"binary_sensor",deviceClasses:["occupancy","presence","motion"]})}_tempCandidates(t){return this._areaEntities(t,{domain:"sensor",deviceClasses:["temperature"]})}_humidityCandidates(t){return this._areaEntities(t,{domain:"sensor",deviceClasses:["humidity"]})}_switchCandidates(t){return this._areaEntities(t,{domain:"switch"})}_addRoom(t,e){const i=e?this.hass.areas?.[e]:void 0,o=this._presenceCandidates(e)[0],s=this._tempCandidates(e)[0],n=this._humidityCandidates(e)[0],a={id:(r="room",`${r}_${Math.random().toString(36).slice(2,8)}`),name:i?.name||"New room",icon:i?.icon||void 0,area_id:e,presence_entity:o,temperature_entity:s,humidity_entity:n,light_entities:[],extra_sensors:[]};var r;const l=this._config.floors[t];this._updateFloor(t,{rooms:[...l.rooms,a]})}_removeRoom(t,e){const i=this._config.floors[t];this._updateFloor(t,{rooms:i.rooms.filter((t,i)=>i!==e)})}_moveRoom(t,e,i){const o=this._config.floors[t],s=e+i;if(s<0||s>=o.rooms.length)return;const n=[...o.rooms];[n[e],n[s]]=[n[s],n[e]],this._updateFloor(t,{rooms:n})}render(){if(!this._config)return V``;const t=this._availableFloors();return V`
      <div class="editor">
        <div class="section-head sub"><span>Card</span></div>
        <label class="text-row">
          <span class="text-label">Title</span>
          <input
            type="text"
            class="text-input"
            placeholder="Home"
            .value=${this._config.title||""}
            @input=${t=>this._patch({title:t.target.value})}
          />
        </label>
        <label class="number-row">
          <span class="number-label">Max rooms shown (collapsed)</span>
          <input
            type="number"
            class="number-input"
            min="1"
            max="50"
            .value=${String(this._config.max_rooms??5)}
            @input=${t=>{const e=t.target.value.trim();if(!e)return void this._patch({max_rooms:void 0});const i=parseInt(e,10);Number.isFinite(i)&&i>0&&this._patch({max_rooms:i})}}
          />
        </label>
        <label class="toggle-row">
          <ha-switch
            .checked=${this._config.remember_expanded??!0}
            @change=${t=>{const e=t.target.checked;this._patch({remember_expanded:!!e&&void 0})}}
          ></ha-switch>
          <span>Remember expanded state</span>
        </label>
        <div class="section-divider"></div>

        <div class="section-head">
          <span>Floors</span>
        </div>

        ${0===this._config.floors.length?V`<p class="hint">No floors enabled yet. Pick one below.</p>`:this._config.floors.map((t,e)=>this._renderFloor(t,e))}

        ${t.length>0?V`
              <div class="add-floor">
                <span class="add-floor-label">Add floor from HA:</span>
                <div class="floor-chips">
                  ${t.map(t=>V`
                      <button
                        class="chip-btn"
                        @click=${()=>this._addFloor(t.floor_id)}
                      >
                        ${t.icon?V`<ha-icon .icon=${t.icon}></ha-icon>`:W}
                        ${t.name}
                      </button>
                    `)}
                </div>
              </div>
            `:V`<p class="hint">All HA floors are enabled.</p>`}
      </div>
    `}_renderFloor(t,e){const i=this._floorDisplay(t.floor_id),o=t.name||i.name,s=new Set(t.rooms.map(t=>t.area_id).filter(Boolean)),n=this._areasForFloor(t.floor_id).filter(t=>!s.has(t));return V`
      <ha-expansion-panel
        outlined
        .header=${o}
        secondary=${`${t.rooms.length} room${1===t.rooms.length?"":"s"} · floor_id: ${t.floor_id}`}
      >
        <div class="panel-content">
          <div class="row">
            <ha-textfield
              label=${`Name override (HA: ${i.name})`}
              .value=${t.name||""}
              @input=${t=>this._updateFloor(e,{name:t.target.value||void 0})}
            ></ha-textfield>
            <ha-icon-picker
              .hass=${this.hass}
              .value=${t.icon||""}
              label="Icon override"
              @value-changed=${t=>this._updateFloor(e,{icon:t.detail.value||void 0})}
            ></ha-icon-picker>
          </div>

          <div class="floor-actions">
            <ha-icon-button
              .path=${$t}
              label="Move floor up"
              .disabled=${0===e}
              @click=${()=>this._moveFloor(e,-1)}
            ></ha-icon-button>
            <ha-icon-button
              .path=${bt}
              label="Move floor down"
              .disabled=${e===this._config.floors.length-1}
              @click=${()=>this._moveFloor(e,1)}
            ></ha-icon-button>
            <span class="spacer"></span>
            <ha-icon-button
              .path=${vt}
              label="Remove floor"
              @click=${()=>this._removeFloor(e)}
            ></ha-icon-button>
          </div>

          <div class="section-head sub"><span>Rooms</span></div>

          ${n.length>0?V`
                <div class="floor-chips small">
                  ${n.map(t=>{const i=this.hass.areas[t];return V`<button
                      class="chip-btn"
                      title="Add room from area"
                      @click=${()=>this._addRoom(e,t)}
                    >
                      ${i?.icon?V`<ha-icon .icon=${i.icon}></ha-icon>`:V`<ha-svg-icon .path=${"M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z"}></ha-svg-icon>`}
                      ${i?.name||t}
                    </button>`})}
                </div>
              `:W}

          <button class="add-blank" @click=${()=>this._addRoom(e)}>
            + Add empty room
          </button>

          ${t.rooms.map((t,i)=>this._renderRoom(e,i,t))}
        </div>
      </ha-expansion-panel>
    `}_renderRoom(t,e,i){return V`
      <ha-expansion-panel
        outlined
        class="room-panel"
        .header=${i.name||"(unnamed)"}
        secondary=${i.area_id?`Area: ${i.area_id}`:""}
      >
        <div class="panel-content">
          <div class="row">
            <ha-textfield
              label="Name"
              .value=${i.name||""}
              @input=${i=>this._updateRoom(t,e,{name:i.target.value})}
            ></ha-textfield>
            <ha-icon-picker
              .hass=${this.hass}
              .value=${i.icon||""}
              label="Icon"
              @value-changed=${i=>this._updateRoom(t,e,{icon:i.detail.value||void 0})}
            ></ha-icon-picker>
          </div>

          <ha-area-picker
            .hass=${this.hass}
            label="Area (optional)"
            .value=${i.area_id||""}
            @value-changed=${i=>this._updateRoom(t,e,{area_id:i.detail.value||void 0})}
          ></ha-area-picker>

          <ha-entity-picker
            .hass=${this.hass}
            label="Presence / motion sensor"
            .value=${i.presence_entity||""}
            .includeDomains=${["binary_sensor","input_boolean","person","device_tracker"]}
            allow-custom-entity
            @value-changed=${i=>this._updateRoom(t,e,{presence_entity:i.detail.value||void 0})}
          ></ha-entity-picker>
          ${this._renderSuggestions(this._presenceCandidates(i.area_id),i.presence_entity,i=>this._updateRoom(t,e,{presence_entity:i}))}

          <div class="row">
            <ha-entity-picker
              .hass=${this.hass}
              label="Temperature"
              .value=${i.temperature_entity||""}
              .includeDomains=${["sensor"]}
              .includeDeviceClasses=${["temperature"]}
              allow-custom-entity
              @value-changed=${i=>this._updateRoom(t,e,{temperature_entity:i.detail.value||void 0})}
            ></ha-entity-picker>
            <ha-entity-picker
              .hass=${this.hass}
              label="Humidity"
              .value=${i.humidity_entity||""}
              .includeDomains=${["sensor"]}
              .includeDeviceClasses=${["humidity"]}
              allow-custom-entity
              @value-changed=${i=>this._updateRoom(t,e,{humidity_entity:i.detail.value||void 0})}
            ></ha-entity-picker>
          </div>
          ${this._renderSuggestions(this._tempCandidates(i.area_id),i.temperature_entity,i=>this._updateRoom(t,e,{temperature_entity:i}),"Temperature suggestions")}
          ${this._renderSuggestions(this._humidityCandidates(i.area_id),i.humidity_entity,i=>this._updateRoom(t,e,{humidity_entity:i}),"Humidity suggestions")}

          ${this._renderLights(t,e,i)}
          ${this._renderPowerSwitches(t,e,i)}
          ${this._renderExtraSensors(t,e,i)}

          <ha-expansion-panel
            class="action-panel"
            outlined
            .header=${"Actions (tap / hold / double-tap)"}
          >
            <div class="panel-content">
              <p class="hint">
                YAML format, e.g.
                <code>{ action: more-info, entity: light.kitchen }</code>
              </p>
              ${["tap_action","hold_action","double_tap_action"].map(o=>V`
                  <label class="yaml-label">${o}</label>
                  <ha-yaml-editor
                    .defaultValue=${i[o]??{}}
                    @value-changed=${i=>{if(!1===i.detail.isValid)return;const s=i.detail.value,n=!s||"object"==typeof s&&0===Object.keys(s).length;this._updateRoom(t,e,{[o]:n?void 0:s})}}
                  ></ha-yaml-editor>
                `)}
            </div>
          </ha-expansion-panel>

          <div class="floor-actions">
            <ha-icon-button
              .path=${$t}
              label="Move room up"
              .disabled=${0===e}
              @click=${()=>this._moveRoom(t,e,-1)}
            ></ha-icon-button>
            <ha-icon-button
              .path=${bt}
              label="Move room down"
              .disabled=${e===this._config.floors[t].rooms.length-1}
              @click=${()=>this._moveRoom(t,e,1)}
            ></ha-icon-button>
            <span class="spacer"></span>
            <ha-icon-button
              .path=${vt}
              label="Remove room"
              @click=${()=>this._removeRoom(t,e)}
            ></ha-icon-button>
          </div>
        </div>
      </ha-expansion-panel>
    `}_areaLights(t){return this._areaEntities(t,{domain:"light"})}_effectiveLights(t){if(t.light_entities?.length)return t.light_entities;const e=new Set(t.excluded_lights||[]),i=new Set(this._areaLights(t.area_id).filter(t=>!e.has(t)));for(const e of t.additional_lights||[])i.add(e);return[...i]}_renderSuggestions(t,e,i,o="From area"){return t.length?1===t.length&&t[0]===e?W:V`
      <div class="suggestion-row">
        <span class="suggestion-label">${o}:</span>
        <div class="floor-chips small">
          ${t.map(t=>{const o=this.hass.states[t]?.attributes?.friendly_name||t;return V`<button
              class="chip-btn ${t===e?"selected":""}"
              title=${t}
              @click=${()=>i(t)}
            >
              ${o}
            </button>`})}
        </div>
      </div>
    `:W}_renderLights(t,e,i){const o=i.light_entities||[],s=o.length>0,n=this._areaLights(i.area_id),a=new Set(i.excluded_lights||[]),r=i.additional_lights||[];return V`
      <div class="subsection">
        <div class="section-head sub">
          <span>Lights (for background tint)</span>
        </div>

        <label class="toggle-row">
          <ha-switch
            .checked=${s}
            @change=${i=>{if(i.target.checked){const i=n.filter(t=>!a.has(t)),o=Array.from(new Set([...i,...r]));this._updateRoom(t,e,{light_entities:o.length?o:[]})}else this._updateRoom(t,e,{light_entities:void 0})}}
          ></ha-switch>
          <span>Manual list (override area auto-detection)</span>
        </label>

        ${s?this._renderExplicitLights(t,e,o):this._renderAutoLights(t,e,i,n,a,r)}
      </div>
    `}_renderAutoLights(t,e,i,o,s,n){return i.area_id?V`
      ${0===o.length?V`<p class="hint">No lights found in this area.</p>`:V`
            <p class="hint">
              ${o.length} light${1===o.length?"":"s"}
              auto-detected from area. Uncheck to exclude.
            </p>
            <div class="light-list">
              ${o.map(o=>{const n=this.hass.states[o]?.attributes?.friendly_name||o,a=!s.has(o);return V`
                  <label class="toggle-row">
                    <ha-switch
                      .checked=${a}
                      @change=${s=>{const n=s.target.checked,a=new Set(i.excluded_lights||[]);n?a.delete(o):a.add(o),this._updateRoom(t,e,{excluded_lights:a.size?[...a]:void 0})}}
                    ></ha-switch>
                    <span class="light-label">
                      <span class="light-name">${n}</span>
                      <span class="light-eid">${o}</span>
                    </span>
                  </label>
                `})}
            </div>
          `}

      <div class="section-head sub">
        <span>Extra lights (outside the area)</span>
      </div>
      ${n.map((i,o)=>V`
          <div class="row">
            <ha-entity-picker
              .hass=${this.hass}
              .value=${i}
              .includeDomains=${["light"]}
              allow-custom-entity
              @value-changed=${i=>{const s=[...n];i.detail.value?s[o]=i.detail.value:s.splice(o,1),this._updateRoom(t,e,{additional_lights:s.length?s:void 0})}}
            ></ha-entity-picker>
            <ha-icon-button
              .path=${vt}
              label="Remove"
              @click=${()=>{const i=n.filter((t,e)=>e!==o);this._updateRoom(t,e,{additional_lights:i.length?i:void 0})}}
            ></ha-icon-button>
          </div>
        `)}
      <ha-entity-picker
        .hass=${this.hass}
        label="Add light"
        .value=${""}
        .includeDomains=${["light"]}
        allow-custom-entity
        @value-changed=${i=>{i.detail.value&&this._updateRoom(t,e,{additional_lights:[...n,i.detail.value]})}}
      ></ha-entity-picker>
    `:V`<p class="hint">
        Set an Area above to auto-detect lights, or enable the manual list.
      </p>`}_renderExplicitLights(t,e,i){return V`
      <p class="hint">
        Manual mode: only these lights are tracked. Disable the toggle above to
        return to auto-detection.
      </p>
      ${i.map((o,s)=>V`
          <div class="row">
            <ha-entity-picker
              .hass=${this.hass}
              .value=${o}
              .includeDomains=${["light"]}
              allow-custom-entity
              @value-changed=${o=>{const n=[...i];o.detail.value?n[s]=o.detail.value:n.splice(s,1),this._updateRoom(t,e,{light_entities:n.length?n:void 0})}}
            ></ha-entity-picker>
            <ha-icon-button
              .path=${vt}
              label="Remove"
              @click=${()=>{const o=i.filter((t,e)=>e!==s);this._updateRoom(t,e,{light_entities:o.length?o:void 0})}}
            ></ha-icon-button>
          </div>
        `)}
      <ha-entity-picker
        .hass=${this.hass}
        label="Add light"
        .value=${""}
        .includeDomains=${["light"]}
        allow-custom-entity
        @value-changed=${o=>{o.detail.value&&this._updateRoom(t,e,{light_entities:[...i,o.detail.value]})}}
      ></ha-entity-picker>
    `}_renderPowerSwitches(t,e,i){const o=i.power_switches||[],s=this._effectiveLights(i),n=i=>this._updateRoom(t,e,{power_switches:i.length?i:void 0}),a=new Set(o.map(t=>t.entity)),r=this._switchCandidates(i.area_id).filter(t=>!a.has(t));return V`
      <div class="subsection">
        <div class="section-head sub"><span>Wall switches</span></div>
        <p class="hint">
          Lights behind an <code>off</code> switch keep reporting their last
          state. List the switch here and the card treats them as off.
        </p>

        ${o.map((t,e)=>{const i=void 0===t.lights,a=new Set(t.lights||[]),r=t=>n(o.map((i,o)=>o===e?{...i,...t}:i));return V`
            <div class="switch-entry">
              <div class="row">
                <ha-entity-picker
                  .hass=${this.hass}
                  label="Switch"
                  .value=${t.entity}
                  .includeDomains=${["switch","light","binary_sensor","input_boolean"]}
                  allow-custom-entity
                  @value-changed=${t=>{t.detail.value?r({entity:t.detail.value}):n(o.filter((t,i)=>i!==e))}}
                ></ha-entity-picker>
                <ha-icon-button
                  .path=${vt}
                  label="Remove switch"
                  @click=${()=>n(o.filter((t,i)=>i!==e))}
                ></ha-icon-button>
              </div>

              <label class="toggle-row">
                <ha-switch
                  .checked=${i}
                  @change=${t=>{const e=t.target.checked;r({lights:e?void 0:[...s]})}}
                ></ha-switch>
                <span>Cuts power to every light in this room</span>
              </label>

              ${i?W:0===s.length?V`<p class="hint">
                      No lights resolved for this room yet.
                    </p>`:V`
                      <div class="light-list">
                        ${s.map(t=>{const e=this.hass.states[t]?.attributes?.friendly_name||t;return V`
                            <label class="toggle-row">
                              <ha-switch
                                .checked=${a.has(t)}
                                @change=${e=>{const i=e.target.checked,o=new Set(a);i?o.add(t):o.delete(t),r({lights:s.filter(t=>o.has(t))})}}
                              ></ha-switch>
                              <span class="light-label">
                                <span class="light-name">${e}</span>
                                <span class="light-eid">${t}</span>
                              </span>
                            </label>
                          `})}
                      </div>
                    `}
            </div>
          `})}

        <button
          class="add-blank"
          @click=${()=>n([...o,{entity:""}])}
        >
          + Add switch
        </button>

        ${r.length?V`
              <div class="suggestion-row">
                <span class="suggestion-label">From area:</span>
                <div class="floor-chips small">
                  ${r.map(t=>{const e=this.hass.states[t]?.attributes?.friendly_name||t;return V`<button
                      class="chip-btn"
                      title=${t}
                      @click=${()=>n([...o,{entity:t}])}
                    >
                      ${e}
                    </button>`})}
                </div>
              </div>
            `:W}
      </div>
    `}_renderExtraSensors(t,e,i){const o=i.extra_sensors||[],s=i=>this._updateRoom(t,e,{extra_sensors:i});return V`
      <div class="subsection">
        <div class="section-head sub"><span>Extra sensors</span></div>
        ${0===o.length?V`<p class="hint">Show extra readings as chips on the card.</p>`:W}
        ${o.map((t,e)=>V`
            <div class="row">
              <ha-entity-picker
                .hass=${this.hass}
                label="Entity"
                .value=${t.entity}
                allow-custom-entity
                @value-changed=${t=>{const i=[...o];t.detail.value?i[e]={...i[e],entity:t.detail.value}:i.splice(e,1),s(i)}}
              ></ha-entity-picker>
              <ha-icon-picker
                .hass=${this.hass}
                .value=${t.icon||""}
                label="Icon"
                @value-changed=${t=>{const i=[...o];i[e]={...i[e],icon:t.detail.value||void 0},s(i)}}
              ></ha-icon-picker>
              <ha-icon-button
                .path=${vt}
                label="Remove"
                @click=${()=>s(o.filter((t,i)=>i!==e))}
              ></ha-icon-button>
            </div>
          `)}
        <button
          class="add-blank"
          @click=${()=>s([...o,{entity:""}])}
        >
          + Add sensor
        </button>
      </div>
    `}};xt.styles=a`
    .editor {
      padding: 12px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    ha-textfield,
    ha-icon-picker,
    ha-area-picker,
    ha-entity-picker {
      width: 100%;
    }
    .row {
      display: flex;
      gap: 8px;
      align-items: center;
    }
    .row > * {
      flex: 1;
    }
    .row > ha-icon-button {
      flex: 0 0 auto;
    }
    .section-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-weight: 600;
      font-size: 14px;
      margin-top: 4px;
    }
    .section-head.sub {
      font-size: 13px;
      font-weight: 500;
      color: var(--secondary-text-color);
    }
    .panel-content {
      display: flex;
      flex-direction: column;
      gap: 10px;
      padding: 10px;
    }
    .floor-actions {
      display: flex;
      align-items: center;
      gap: 4px;
    }
    .spacer {
      flex: 1;
    }
    .subsection {
      display: flex;
      flex-direction: column;
      gap: 6px;
      border-left: 2px solid var(--divider-color);
      padding-left: 8px;
    }
    .room-panel {
      margin-top: 6px;
    }
    .action-panel {
      margin-top: 4px;
    }
    .yaml-label {
      font-size: 12px;
      font-weight: 600;
      color: var(--secondary-text-color);
      margin-top: 4px;
    }
    .hint {
      margin: 0;
      font-size: 12px;
      color: var(--secondary-text-color);
    }
    .add-blank {
      align-self: flex-start;
      background: none;
      border: 1px dashed var(--divider-color);
      border-radius: 8px;
      padding: 6px 12px;
      color: var(--primary-text-color);
      cursor: pointer;
      font-size: 13px;
    }
    .add-blank:hover {
      background: var(--secondary-background-color);
    }
    .add-floor {
      display: flex;
      flex-direction: column;
      gap: 6px;
      padding-top: 4px;
      border-top: 1px dashed var(--divider-color);
    }
    .add-floor-label {
      font-size: 12px;
      color: var(--secondary-text-color);
    }
    .floor-chips {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    .chip-btn {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 6px 10px;
      border: 1px solid var(--divider-color);
      background: var(--secondary-background-color);
      border-radius: 16px;
      color: var(--primary-text-color);
      font-size: 13px;
      cursor: pointer;
    }
    .chip-btn:hover {
      background: var(--card-background-color);
    }
    .floor-chips.small .chip-btn {
      font-size: 12px;
      padding: 4px 8px;
    }
    .chip-btn ha-icon,
    .chip-btn ha-svg-icon {
      --mdc-icon-size: 16px;
    }
    code {
      background: var(--secondary-background-color);
      padding: 1px 4px;
      border-radius: 3px;
      font-size: 11px;
    }
    .toggle-row {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 13px;
      cursor: pointer;
      padding: 2px 0;
    }
    .light-list {
      display: flex;
      flex-direction: column;
      gap: 4px;
      padding: 4px 0;
    }
    .switch-entry {
      display: flex;
      flex-direction: column;
      gap: 4px;
      padding: 6px 0;
      border-bottom: 1px dashed var(--divider-color);
    }
    .switch-entry:last-of-type {
      border-bottom: none;
    }
    .light-label {
      display: flex;
      flex-direction: column;
      min-width: 0;
    }
    .light-name {
      font-weight: 500;
      color: var(--primary-text-color);
    }
    .light-eid {
      font-size: 11px;
      color: var(--secondary-text-color);
      font-family: var(--code-font-family, monospace);
    }
    .suggestion-row {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
      margin: -4px 0 4px;
    }
    .suggestion-label {
      font-size: 11px;
      color: var(--secondary-text-color);
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    .section-divider {
      height: 1px;
      background: var(--divider-color);
      margin: 4px 0;
    }
    .text-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      font-size: 13px;
    }
    .text-label {
      color: var(--primary-text-color);
    }
    .text-input {
      flex: 1;
      max-width: 240px;
      padding: 6px 8px;
      border-radius: 6px;
      border: 1px solid var(--divider-color);
      background: var(--card-background-color);
      color: var(--primary-text-color);
      font-size: 14px;
    }
    .text-input:focus {
      outline: none;
      border-color: var(--primary-color);
    }
    .number-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      font-size: 13px;
    }
    .number-label {
      color: var(--primary-text-color);
    }
    .number-input {
      width: 80px;
      padding: 6px 8px;
      border-radius: 6px;
      border: 1px solid var(--divider-color);
      background: var(--card-background-color);
      color: var(--primary-text-color);
      font-size: 14px;
      text-align: right;
    }
    .number-input:focus {
      outline: none;
      border-color: var(--primary-color);
    }
    .chip-btn.selected {
      background: var(--primary-color);
      color: var(--text-primary-color, #fff);
      border-color: var(--primary-color);
    }
  `,t([pt({attribute:!1})],xt.prototype,"hass",void 0),t([ut()],xt.prototype,"_config",void 0),xt=t([ct(ft)],xt);const wt=new Set(["on","home","detected"]);function At(t){return!!t&&"off"===t.state}function kt(t){const e=t.filter(t=>Number.isFinite(t)).sort((t,e)=>t-e);if(!e.length)return null;const i=Math.floor(e.length/2);return e.length%2?e[i]:(e[i-1]+e[i])/2}function St(t){return Math.max(0,Math.min(255,Math.round(t)))}function Et(t){const e=t/100;let i,o,s;return e<=66?(i=255,o=99.4708025861*Math.log(e)-161.1195681661):(i=329.698727446*Math.pow(e-60,-.1332047592),o=288.1221695283*Math.pow(e-60,-.0755148492)),s=e>=66?255:e<=19?0:138.5177312231*Math.log(e-10)-305.0447927307,[St(i),St(o),St(s)]}function Ct(t){const e=t.attributes||{};return Array.isArray(e.rgb_color)&&e.rgb_color.length>=3?[St(e.rgb_color[0]),St(e.rgb_color[1]),St(e.rgb_color[2])]:"number"==typeof e.color_temp_kelvin?Et(e.color_temp_kelvin):"number"==typeof e.color_temp&&e.color_temp>0?Et(1e6/e.color_temp):[255,180,100]}function Rt(t,e,i){t.dispatchEvent(new CustomEvent(e,{detail:i,bubbles:!0,composed:!0}))}function Lt(t,e,i,o){if(!i||"none"===i.action)return;const s=i.confirmation;if(s){const t="object"==typeof s&&s.text?s.text:"Are you sure?";if(!window.confirm(t))return}switch(i.action){case"more-info":{const e=i.entity||o;e&&Rt(t,"hass-more-info",{entityId:e});break}case"toggle":{const t=i.entity||o;if(!t)return;const s=t.split(".")[0],n="lock"===s?"locked"===e.states[t]?.state?"unlock":"lock":"cover"===s?"open"===e.states[t]?.state?"close_cover":"open_cover":"toggle",a="group"===s?"homeassistant":s;e.callService(a,n,void 0,{entity_id:t});break}case"navigate":if(!i.navigation_path)return;history.pushState(null,"",i.navigation_path),Rt(window,"location-changed",{replace:!1});break;case"url":i.url_path&&window.open(i.url_path);break;case"call-service":case"perform-action":{const t=i.perform_action||i.service;if(!t)return;const[o,s]=t.split("."),n={...i.service_data||i.data||{}};e.callService(o,s,n,i.target);break}}}window.customCards=window.customCards||[],window.customCards.push({type:gt,name:"Advanced Room Card",description:"Collapsable room list sorted by presence, with per-floor breakdown on expand."});let Mt=class extends rt{constructor(){super(...arguments),this._tick=0,this._expanded=!1}setConfig(t){if(!t)throw new Error("Invalid configuration");if(this._config={...t,floors:t.floors||[]},(t.remember_expanded??1)&&"undefined"!=typeof localStorage)try{const t=localStorage.getItem(this._storageKey());this._expanded="1"===t}catch{}}getCardSize(){if(this._expanded){const t=this._config?.floors?.length||1,e=this._config?.floors?.reduce((t,e)=>t+(e.rooms?.length||0),0)||0;return Math.max(2,t+Math.ceil(e/2))}const t=this._config?.max_rooms??5;return Math.max(1,Math.ceil(t/2))}getGridOptions(){return{columns:12,rows:"auto",min_columns:6}}static getConfigElement(){return document.createElement(ft)}static getStubConfig(){return{type:_t,title:"Home",floors:[],max_rooms:5}}_storageKey(){const t=this._config?.title||"default";return`${gt}:expanded:${t}`}_toggleExpanded(){if(this._expanded=!this._expanded,(this._config.remember_expanded??1)&&"undefined"!=typeof localStorage)try{localStorage.setItem(this._storageKey(),this._expanded?"1":"0")}catch{}}_topRooms(){const t=this._deriveAll(!1).flatMap(t=>t.rooms);t.sort((t,e)=>t.occupied!==e.occupied?t.occupied?-1:1:e.lastPresence-t.lastPresence);const e=this._config.max_rooms??5;return t.slice(0,e)}connectedCallback(){super.connectedCallback(),this._timer=window.setInterval(()=>{this._tick++},6e4)}disconnectedCallback(){super.disconnectedCallback(),this._timer&&window.clearInterval(this._timer)}_areaLights(t){if(!t)return[];const e=this.hass,i=[];for(const[o,s]of Object.entries(e.entities||{}))if(o.startsWith("light.")&&!s.disabled_by&&!s.hidden_by)if(s.area_id!==t){if(!s.area_id&&s.device_id){const n=e.devices?.[s.device_id];n?.area_id===t&&i.push(o)}}else i.push(o);return i}_effectiveLights(t){if(t.light_entities?.length)return t.light_entities;const e=this._areaLights(t.area_id),i=new Set(t.excluded_lights||[]),o=new Set(e.filter(t=>!i.has(t)));for(const e of t.additional_lights||[])o.add(e);return[...o]}_unpoweredLights(t,e){const i=new Set;for(const o of t.power_switches||[])if(o.entity&&At(this.hass.states[o.entity]))for(const t of o.lights??e)i.add(t);return i}_deriveRoom(t){const e=this.hass,i=t.presence_entity?e.states[t.presence_entity]:void 0,o=function(t){return!!t&&wt.has(t.state)}(i),s=function(t){if(!t)return 0;const e=new Date(t.last_changed).getTime();return Number.isFinite(e)?e:0}(i),n=t.temperature_entity?e.states[t.temperature_entity]:void 0,a=n?parseFloat(n.state):NaN,r=Number.isFinite(a)?a:null,l=t.humidity_entity?e.states[t.humidity_entity]:void 0,c=l?parseFloat(l.state):NaN,d=Number.isFinite(c)?c:null,h=this._effectiveLights(t),p=this._unpoweredLights(t,h),u=[];for(const t of h){if(p.has(t))continue;const i=e.states[t];if(!i||"on"!==i.state)continue;const o=Ct(i);o&&u.push(o)}const m=function(t){if(!t.length)return null;let e=0,i=0,o=0;for(const s of t)e+=s[0],i+=s[1],o+=s[2];return[Math.round(e/t.length),Math.round(i/t.length),Math.round(o/t.length)]}(u);return{config:t,occupied:o,lastPresence:s,temp:r,humidity:d,tint:m}}_deriveFloor(t,e=!0){const i=(t.rooms||[]).map(t=>this._deriveRoom(t));e&&i.sort((t,e)=>t.occupied!==e.occupied?t.occupied?-1:1:e.lastPresence-t.lastPresence);const o=kt(i.map(t=>t.temp).filter(t=>null!==t)),s=kt(i.map(t=>t.humidity).filter(t=>null!==t)),n=i.some(t=>t.occupied),a=i.reduce((t,e)=>e.lastPresence>t?e.lastPresence:t,0);return{config:t,rooms:i,medianTemp:o,medianHumidity:s,anyOccupied:n,lastPresence:a}}_deriveAll(t=!0){const e=(this._config.floors||[]).map(e=>this._deriveFloor(e,t));return t&&e.sort((t,e)=>t.anyOccupied!==e.anyOccupied?t.anyOccupied?-1:1:e.lastPresence-t.lastPresence),e}render(){if(!this.hass||!this._config)return V``;if(this._tick,this._expanded){const t=this._deriveAll(!1);return V`
        <ha-card>
          ${this._renderHeader(!0)}
          ${t.length?V`<div class="floors">
                ${t.map(t=>this._renderFloor(t))}
              </div>`:V`<div class="empty">
                Add floors and rooms in the editor.
              </div>`}
        </ha-card>
      `}const t=this._topRooms();return V`
      <ha-card>
        ${this._renderHeader(!1)}
        ${t.length?V`<div class="rooms">
              ${t.map(t=>this._renderRoom(t))}
            </div>`:V`<div class="empty">No rooms configured.</div>`}
      </ha-card>
    `}_renderHeader(t){return V`
      <div class="card-header ${this._config.title?"":"no-title"}">
        ${this._config.title?V`<div class="card-title">${this._config.title}</div>`:W}
        <ha-icon-button
          class="expand-btn"
          .path=${t?"M16.59,5.41L15.17,4L12,7.17L8.83,4L7.41,5.41L12,10M7.41,18.59L8.83,20L12,16.83L15.17,20L16.58,18.59L12,14L7.41,18.59Z":"M12,18.17L8.83,15L7.42,16.41L12,21L16.59,16.41L15.17,15M12,5.83L15.17,9L16.58,7.59L12,3L7.41,7.59L8.83,9L12,5.83Z"}
          .label=${t?"Collapse":"Expand"}
          @click=${this._toggleExpanded}
        ></ha-icon-button>
      </div>
    `}_renderFloor(t){const e=this.hass.floors?.[t.config.floor_id],i=t.config.name||e?.name||("__unassigned"===t.config.floor_id?"Unassigned":t.config.floor_id),o=t.config.icon||e?.icon||void 0;return V`
      <section class="floor">
        <header class="floor-header">
          <div class="floor-title">
            ${o?V`<ha-icon .icon=${o}></ha-icon>`:W}
            <span>${i}</span>
          </div>
          <div class="floor-stats">
            ${null!==t.medianTemp?V`<span class="stat">
                  <ha-icon icon="mdi:thermometer"></ha-icon>
                  ${t.medianTemp.toFixed(1)}°
                </span>`:W}
            ${null!==t.medianHumidity?V`<span class="stat">
                  <ha-icon icon="mdi:water-percent"></ha-icon>
                  ${Math.round(t.medianHumidity)}%
                </span>`:W}
          </div>
        </header>
        <div class="rooms">
          ${t.rooms.map(t=>this._renderRoom(t))}
        </div>
      </section>
    `}_renderRoom(t){const e=t.config,i=t.tint,o=i?`background: linear-gradient(90deg, rgba(${i[0]},${i[1]},${i[2]},0.85) 0%, rgba(${i[0]},${i[1]},${i[2]},0.55) 35%, rgba(${i[0]},${i[1]},${i[2]},0) 85%);`:"";return V`
      <div
        class="room ${!!i?"lit":""} ${e.tap_action||e.hold_action||e.double_tap_action?"clickable":""}"
        style=${o}
        @click=${t=>this._onRoomClick(t,e)}
        @contextmenu=${t=>this._onRoomHold(t,e)}
        @dblclick=${t=>this._onRoomDoubleClick(t,e)}
      >
        <div class="room-main">
          <ha-icon
            class="room-icon"
            .icon=${e.icon||"mdi:home-outline"}
          ></ha-icon>
          <div class="room-text">
            <div class="room-name">${e.name}</div>
            ${this._renderRoomSubtext(t)}
          </div>
        </div>
        <div class="badges">
          ${this._renderExtraSensors(e)}
          ${this._renderPresenceBadge(t)}
        </div>
      </div>
    `}_renderRoomSubtext(t){const e=[];return null!==t.temp&&e.push(`${t.temp.toFixed(1)}°`),null!==t.humidity&&e.push(`${Math.round(t.humidity)}%`),e.length?V`<div class="room-sub">${e.join(" · ")}</div>`:W}_renderExtraSensors(t){return t.extra_sensors?.length?V`${t.extra_sensors.map(t=>{const e=this.hass.states[t.entity];if(!e)return W;const i=e.attributes?.unit_of_measurement||"",o=t.icon||e.attributes?.icon;return V`<span class="chip" title=${t.name||t.entity}>
        ${o?V`<ha-icon .icon=${o}></ha-icon>`:W}
        ${e.state}${i}
      </span>`})}`:W}_renderPresenceBadge(t){return t.config.presence_entity?t.occupied?V`<span class="presence-badge occupied" title="Occupied">
        <ha-icon icon="mdi:walk"></ha-icon>
      </span>`:V`<span class="presence-badge empty" title="Last seen">
      ${function(t,e){if(!t)return"—";const i=new Date,o=new Date(t),s=i.getTime()-o.getTime(),n=Math.floor(s/1e3);if(n<60)return"just now";if(n<3600)return`${Math.floor(n/60)}m ago`;if(i.getFullYear()===o.getFullYear()&&i.getMonth()===o.getMonth()&&i.getDate()===o.getDate())return`${Math.floor(n/3600)}h ago`;const a=new Date(i);return a.setDate(i.getDate()-1),a.getFullYear()===o.getFullYear()&&a.getMonth()===o.getMonth()&&a.getDate()===o.getDate()?"Yesterday":Math.floor((new Date(i.getFullYear(),i.getMonth(),i.getDate()).getTime()-new Date(o.getFullYear(),o.getMonth(),o.getDate()).getTime())/864e5)<7?o.toLocaleDateString(e,{weekday:"long"}):o.toLocaleDateString(e,{month:"short",day:"numeric"})}(t.lastPresence,this.hass.locale?.language)}
    </span>`:V`<span class="presence-badge none"></span>`}_onRoomClick(t,e){t.stopPropagation(),Lt(this,this.hass,e.tap_action,e.presence_entity)}_onRoomHold(t,e){e.hold_action&&(t.preventDefault(),t.stopPropagation(),Lt(this,this.hass,e.hold_action,e.presence_entity))}_onRoomDoubleClick(t,e){e.double_tap_action&&(t.stopPropagation(),Lt(this,this.hass,e.double_tap_action,e.presence_entity))}};Mt.styles=a`
    :host {
      display: block;
      width: 100%;
    }
    ha-card {
      width: 100%;
      box-sizing: border-box;
      padding: 12px 12px 16px;
    }
    .card-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 0 8px;
    }
    .card-header.no-title {
      justify-content: flex-end;
    }
    .card-title {
      font-size: 18px;
      font-weight: 600;
      padding: 4px 4px;
    }
    .expand-btn {
      --mdc-icon-button-size: 32px;
      --mdc-icon-size: 18px;
      color: var(--secondary-text-color);
    }
    .empty {
      padding: 24px;
      text-align: center;
      color: var(--secondary-text-color);
      font-size: 14px;
    }
    .floors {
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
    .floor-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 2px 4px 8px;
      border-bottom: 1px solid var(--divider-color);
      margin-bottom: 8px;
    }
    .floor-title {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 14px;
      font-weight: 600;
      color: var(--primary-text-color);
      letter-spacing: 0.02em;
      text-transform: uppercase;
    }
    .floor-title ha-icon {
      --mdc-icon-size: 18px;
      color: var(--secondary-text-color);
    }
    .floor-stats {
      display: inline-flex;
      gap: 10px;
      font-size: 13px;
      color: var(--secondary-text-color);
    }
    .floor-stats .stat {
      display: inline-flex;
      align-items: center;
      gap: 2px;
    }
    .floor-stats ha-icon {
      --mdc-icon-size: 16px;
    }
    .rooms {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .room {
      position: relative;
      display: flex;
      align-items: center;
      gap: 12px;
      min-height: 56px;
      padding: 10px 14px;
      border-radius: 14px;
      background: var(--secondary-background-color);
      transition:
        background 0.4s ease,
        transform 0.15s ease;
      overflow: hidden;
    }
    .room.clickable {
      cursor: pointer;
    }
    .room.clickable:hover {
      transform: translateY(-1px);
    }
    .room.lit .room-icon,
    .room.lit .room-name,
    .room.lit .room-sub {
      color: #fff;
      text-shadow: 0 1px 2px rgba(0, 0, 0, 0.4);
    }
    .room-main {
      display: flex;
      align-items: center;
      gap: 12px;
      flex: 1;
      min-width: 0;
    }
    .room-icon {
      --mdc-icon-size: 24px;
      color: var(--primary-text-color);
      flex-shrink: 0;
    }
    .room-text {
      min-width: 0;
      flex: 1;
    }
    .room-name {
      font-weight: 600;
      font-size: 15px;
      color: var(--primary-text-color);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .room-sub {
      margin-top: 2px;
      font-size: 12px;
      color: var(--secondary-text-color);
    }
    .badges {
      display: inline-flex;
      gap: 6px;
      align-items: center;
      flex-shrink: 0;
      flex-wrap: nowrap;
      justify-content: flex-end;
    }
    .chip {
      display: inline-flex;
      align-items: center;
      gap: 2px;
      padding: 1px 6px;
      border-radius: 10px;
      font-size: 11px;
      background: rgba(0, 0, 0, 0.25);
      color: #fff;
    }
    .chip ha-icon {
      --mdc-icon-size: 12px;
    }
    .room:not(.lit) .chip {
      background: var(--divider-color);
      color: var(--primary-text-color);
    }
    .presence-badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 22px;
      height: 22px;
      padding: 0 6px;
      border-radius: 11px;
      font-size: 11px;
      line-height: 1;
      font-weight: 500;
    }
    .presence-badge ha-icon {
      --mdc-icon-size: 14px;
    }
    .presence-badge.occupied {
      background: var(--success-color, #4caf50);
      color: #fff;
      box-shadow: 0 0 0 4px rgba(76, 175, 80, 0.25);
    }
    .presence-badge.empty {
      background: rgba(0, 0, 0, 0.35);
      color: rgba(255, 255, 255, 0.85);
    }
    .room:not(.lit) .presence-badge.empty {
      background: var(--divider-color);
      color: var(--secondary-text-color);
    }
    .presence-badge.none {
      display: none;
    }
  `,t([pt({attribute:!1})],Mt.prototype,"hass",void 0),t([ut()],Mt.prototype,"_config",void 0),t([ut()],Mt.prototype,"_tick",void 0),t([ut()],Mt.prototype,"_expanded",void 0),Mt=t([ct(gt)],Mt);export{Mt as AdvancedRoomCard};
