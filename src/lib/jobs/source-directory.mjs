/** Pure offline source-directory projection; canonical records remain unchanged. */
/** @typedef {import("./source-registry").JobSourceCatalog} JobSourceCatalog */
/** @typedef {typeof import("./local-employer-sources").localEmployerWebsiteCatalog} EmployerCatalog */
/** @typedef {import("./verified-ats-boards").VerifiedAtsBoard} VerifiedAtsBoard */
/** @typedef {JobSourceCatalog["sources"][number] | JobSourceCatalog["candidateSources"][number] | EmployerCatalog["employers"][number] | VerifiedAtsBoard} SourceEntry */
/** @typedef {{key:string, kind:string, category:string, id:string, name:string, url:string, tags:string[], country:string|null, status:string, access:string, purpose:string, entry?:SourceEntry}} DirectoryRow */
/** @typedef {{tags?:string[], kind?:string, category?:string, country?:string, id?:string, limit?:number, offset?:number}} DirectoryQuery */
/** @param {string} value */
function slug(value){return value.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase().trim().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")}

/** @param {JobSourceCatalog} catalog @param {EmployerCatalog} employers @param {readonly VerifiedAtsBoard[]} boards @returns {DirectoryRow[]} */
function buildDirectory(catalog,employers,boards){
 /** @param {string} kind @param {string} category @param {SourceEntry} entry @param {Omit<DirectoryRow,"key"|"kind"|"category"|"id"|"name"|"entry"> & {name?:string}} fields @returns {DirectoryRow} */
 const make=(kind,category,entry,fields)=>({key:kind+":"+entry.id,kind,category,id:entry.id,name:fields.name??("name" in entry?entry.name:entry.companyName),...fields,entry});
 const sources=catalog.sources.map(e=>make("source",e.kind,e,{url:e.searchUrl,tags:e.tags,country:e.directoryEvidence?.country??null,status:e.status,access:e.access,purpose:e.purpose}));
 const candidates=catalog.candidateSources.map(e=>make("candidate",e.sourceType??"company-homepage",e,{url:e.searchUrl,tags:e.tags,country:e.country??null,status:e.status,access:"manual-review-only",purpose:e.purpose}));
 const locals=employers.employers.map(e=>make("employer","local-employers",e,{url:e.officialUrl,tags:[...new Set(["local-employer",e.runtime.category,...e.localities.flatMap(v=>v.split(",").map(slug)),"argentina"])],country:"Argentina",status:e.discoveryStatus,access:"official-site-review",purpose:e.activity}));
 const ats=boards.map(e=>make("ats","verified-ats",e,{name:e.companyName,url:e.careersUrl,tags:["ats","company-careers",e.provider],country:null,status:e.active?"verified-company-ats":"verified-but-bounded",access:"historical-board-reference",purpose:"Public company board reference; verify current access and eligibility."}));
 return [...sources,...candidates,...locals,...ats].sort((a,b)=>["source","ats","employer","candidate"].indexOf(a.kind)-["source","ats","employer","candidate"].indexOf(b.kind)||a.category.localeCompare(b.category,"en")||(a.country??"").localeCompare(b.country??"","en")||a.name.localeCompare(b.name,"en")||a.key.localeCompare(b.key,"en"));
}

/** @param {DirectoryRow[]} rows @param {DirectoryQuery} options */
function queryDirectory(rows,options){
 const tags=options.tags??[];
 const matches=rows.filter(r=>(!options.kind||r.kind===options.kind)&&(!options.category||r.category===options.category)&&(!options.country||slug(r.country??"")===slug(options.country)||r.tags.includes(slug(options.country)))&&tags.every(t=>r.tags.includes(t))&&(!options.id||r.key===options.id));
 const offset=options.offset??0,limit=options.limit??25;
 const items=matches.slice(offset,offset+limit).map(r=>{const summary={...r};if(!options.id)delete summary.entry;return summary});
 return {version:1,operation:"sources",total:matches.length,count:items.length,offset,limit,nextOffset:offset+items.length<matches.length?offset+items.length:null,items};
}

/** @param {DirectoryRow[]} rows @returns {{tag:string,count:number}[]} */
function directoryTags(rows){
 /** @type {Map<string,number>} */
 const counts=new Map();for(const row of rows)for(const tag of new Set(row.tags))counts.set(tag,(counts.get(tag)??0)+1);
 return [...counts].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],"en")).map(([tag,count])=>({tag,count}));
}

/** @param {DirectoryRow[]} rows @returns {Record<string,string>} */
function renderDirectory(rows){
 /** @param {string|null|undefined} s */
 const esc=s=>String(s??"Unknown").replace(/\\/g,"\\\\").replace(/\|/g,"\\|").replace(/[\r\n]+/g," ").replace(/</g,"&lt;").replace(/>/g,"&gt;");
 /** @type {Map<string,DirectoryRow[]>} */
 const groups=new Map();for(const r of rows){const key=r.kind+"/"+r.category;if(!/^[a-z-]+\/[a-z0-9_-]+$/.test(key))throw Error("INVALID_SOURCE_CATEGORY");const list=groups.get(key)??[];list.push(r);groups.set(key,list)}
 /** @type {Record<string,string>} */
 const files={};const lines=["# Source directory index","","Generated navigation views. Source records are references, not verified vacancies or permission to automate a website. Do not read every page. Choose a relevant category and page, or query the offline CLI by tags/country. Original registry JSON and legacy ATS records remain canonical. Never edit generated pages directly.","","`npm run --silent radar -- sources --tag argentina --tag job-board`","","`npm run --silent radar -- sources tags`","","`npm run --silent radar -- sources --id KIND:ID`","","Default 25 results; use --limit (max 100) and --offset. Country is directory coverage metadata, not hiring eligibility. Candidate records require verification.","","| Group | Records | Pages |","| --- | ---: | --- |"];
 for(const [group,list] of groups){
   const pages=[];
   for(let start=0;start<list.length;start+=25){
     const page=list.slice(start,start+25),name=group+"-"+String(start/25+1).padStart(2,"0")+".md";
     pages.push("["+esc(page[0].country??"Unknown")+" / "+esc(page[0].name)+" to "+esc(page.at(-1).country??"Unknown")+" / "+esc(page.at(-1).name)+"]("+name+")");
     files[name]=["# "+group+" — "+(start+1)+"–"+(start+page.length)+" of "+list.length,"","Generated from the public source registry. Check current access, original posting and eligibility before import. Use `radar sources --id KIND:ID` for the full record, including URLs and restrictions.","","| Key | Name | URL | Country | Tags | Status |","| --- | --- | --- | --- | --- | --- |",...page.map(r=>`| ${esc(r.key)} | ${esc(r.name)} | <${esc(r.url)}> | ${esc(r.country)} | ${esc(r.tags.join(", "))} | ${esc(r.status)} |`),""].join("\n");
   }
   lines.push("| "+group+" | "+list.length+" | "+pages.join(" · ")+" |");
 }
 lines.push("","Total records: "+rows.length+". Counts include overlapping references across registries. No eligibility or availability is inferred.","","Canonical data: [job sources](../job-source-catalog.json), [local employers](../local-employer-catalog.json), [historical ATS records](../../../src/lib/jobs/verified-ats-boards.ts). Regenerate via `npm run sources:index`; verify via `npm run sources:index -- --check`.","");
 files["INDEX.md"]=lines.join("\n");return files;
}

export { buildDirectory, queryDirectory, directoryTags, renderDirectory };
