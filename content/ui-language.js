(() => {
 const messages={
 landingTitle:"Learn AI from the ground up.",landingDescription:"Learn AI from foundational concepts to production systems, with clear diagrams, practical examples, trusted sources and multiple languages.",start:"Let's start",home:"Home",language:"Language",topics:"Topics",chapters:"Chapters",contents:"Contents",search:"Search",searchLanguages:"Search languages",close:"Close",guideTitle:"Find lesson topics here.",guideText:"Tap the menu to jump to a topic or choose another course.",gotIt:"Got it",showTopics:"Show topics",fallback:"This lesson is not ready in your selected language. Showing {language}.",coverage:"{ready}/{total} courses available",noMatches:"No matching topics.",openMenu:"Open menu",closeMenu:"Close menu",loading:"Loading lesson…",checking:"Checking available languages…",opening:"Opening saved translation…",unavailable:"This translation is not available yet.",refreshFailed:"Could not refresh languages. Showing last known availability.",courseUnavailable:"Course unavailable. Try again.",labs:"Hands-on labs",videos:"YouTube learning",read:"Read",browseTopics:"Browse all topics",
 harness:"Harness","fine-tuning":"Fine-tuning","ai-agents":"AI Agents","ai-foundations":"AI Foundations","machine-learning":"Machine Learning","deep-learning":"Deep Learning","llm-architecture":"LLM Architecture","data-engineering":"Data Engineering","rag-systems":"RAG & Retrieval","ai-production":"AI Systems & MLOps","ai-libraries":"AI Libraries","cloud-computing":"Cloud Computing","programming-languages":"Programming Languages"};
 const locales=window.knowledgeUILocales||{};
 const keys=Object.keys(messages);
 const verified=new Set(["en",...Object.keys(locales).filter(code=>keys.every(k=>typeof locales[code][k]==="string"&&locales[code][k].trim()))]);
 window.knowledgeUI={
  supports:code=>verified.has(code),
  text:(code,key,values={})=>{
   const template=(verified.has(code)&&code!=="en"?locales[code][key]:messages[key])||messages[key]||key;
   return template.replace(/\{(\w+)\}/g,(match,k)=>Object.prototype.hasOwnProperty.call(values,k)?String(values[k]):match);
  },
  keys:()=>keys.slice()
 };
})();
