const ALLOWED_TAGS = new Set(["p","h1","h2","h3","h4","ul","ol","li","blockquote","strong","b","em","i","u","s","code","pre","a","br","hr"]);
const VOID_TAGS = new Set(["br","hr"]);
const DROP_CONTENT_TAGS = ["script","style","iframe","object","embed","svg","math","template","noscript","form","textarea","select","option","video","audio","canvas"];
function safeHref(value) {
  const href=String(value||"").trim();
  if(!href||/[\u0000-\u0020\\]/.test(href)||href.includes("&")) return "";
  if(/^(https?:|mailto:)/i.test(href)){try{const p=new URL(href).protocol;if(["http:","https:","mailto:"].includes(p))return href;}catch{return "";}}
  if(href.startsWith("/")&&!href.startsWith("//"))return href;
  if(href.startsWith("#")||href.startsWith("./")||href.startsWith("../"))return href;
  return "";
}
function escapeAttribute(v){return v.replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;").replace(/>/g,"&gt;");}
export function sanitizeRichHtml(value){
  if(typeof value!=="string"||!value)return "";
  let html=value.slice(0,30000).replace(/<!--[\s\S]*?-->/g,"");
  for(const tag of DROP_CONTENT_TAGS){
    html=html.replace(new RegExp(`<${tag}\\b[^>]*>[\\s\\S]*?<\\/${tag}\\s*>`,"gi"),"").replace(new RegExp(`<\\/?${tag}\\b[^>]*>`,"gi"),"");
  }
  return html.replace(/<\/?([a-z][a-z0-9-]*)\b([^>]*)>/gi,(match,rawTag,attrs)=>{
    const tag=rawTag.toLowerCase();if(!ALLOWED_TAGS.has(tag))return "";
    if(/^<\s*\//.test(match))return VOID_TAGS.has(tag)?"":`</${tag}>`;
    if(tag==="a"){const m=attrs.match(/\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);const href=safeHref(m?.[1]??m?.[2]??m?.[3]??"");return href?`<a href="${escapeAttribute(href)}" rel="nofollow noopener noreferrer">`:"<a>";}
    return `<${tag}>`;
  });
}