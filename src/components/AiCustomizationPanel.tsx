import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';
type Provider = 'openai' | 'gemini' | 'anthropic';
interface Props { scheme: M3ColorScheme; seedHex: string; isDark: boolean; onApplyTheme: (hex: string, dark: boolean) => void; onMessage: (message: string) => void; }
const MODELS: Record<Provider, string[]> = { openai: ['gpt-4.1-mini','gpt-4.1','gpt-4o-mini'], gemini: ['gemini-2.5-flash','gemini-2.5-pro','gemini-2.0-flash'], anthropic: ['claude-3-5-haiku-latest','claude-3-7-sonnet-latest'] };
export function AiCustomizationPanel({ scheme, seedHex, isDark, onApplyTheme, onMessage }: Props) {
 const [provider,setProvider]=useState<Provider>('openai'); const [model,setModel]=useState(MODELS.openai[0]); const [apiKey,setApiKey]=useState(''); const [prompt,setPrompt]=useState('Create a cohesive AMOLED Galaxy theme with teal accents, coordinated widgets, icon concepts, and wallpaper.'); const [busy,setBusy]=useState(false); const [result,setResult]=useState(''); const [showKey,setShowKey]=useState(false);
 const generate=async()=>{ if(!apiKey.trim()||!prompt.trim()){onMessage('Enter an API key and design prompt first.');return;} setBusy(true);setResult('');
 const fullPrompt=['Design a Samsung Galaxy and Material 3 customization concept.','User request: '+prompt,'Current seed color: '+seedHex+'; dark mode: '+isDark,'Return only JSON: {"name":"name","seedHex":"#RRGGBB","isDark":true,"wallpaper":{"name":"name","start":"#RRGGBB","end":"#RRGGBB"},"widgets":[{"name":"name","kind":"Clock|Weather|Music|Calendar|Custom","size":"small|medium|large","color":"#RRGGBB"}],"icons":["Home","Settings","Music","Camera","Calendar","Mail","Phone","Maps","Photos","Browser","Clock","Weather"],"rationale":"short explanation"}','Include 2-4 widgets and 8-12 icons. Use valid six-digit hex colors.'].join('\n');
 try { const response=await fetch('/api/ai/customize',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({provider,model,apiKey:apiKey.trim(),prompt:fullPrompt})}); const payload=await response.json() as {text?:string;error?:string}; if(!response.ok)throw new Error(payload.error||'AI generation failed.'); const data=JSON.parse(payload.text||'{}') as {name?:string;seedHex?:string;isDark?:boolean;rationale?:string}; const color=typeof data.seedHex==='string'&&/^#[0-9a-fA-F]{6}$/.test(data.seedHex)?data.seedHex:seedHex; const dark=typeof data.isDark==='boolean'?data.isDark:isDark; onApplyTheme(color,dark);setResult((data.name||'AI theme')+': '+(data.rationale||'Generated and applied.'));onMessage('AI theme generated and applied.'); }
 catch(error){setResult(error instanceof Error?error.message:'Unable to generate design.');} finally{setBusy(false);}
 };
 const field='w-full rounded-xl border border-neutral-300 dark:border-neutral-700 bg-transparent p-2.5 text-sm';
 return <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-3">
 <div><h2 className="text-lg font-bold">AI Design Engine</h2><p className="text-sm text-neutral-500">Your key stays in this screen's memory and is sent only with the generation request. It is not saved to the project.</p></div>
 <div className="grid sm:grid-cols-3 gap-2">
 <label className="text-xs font-semibold">Provider<select className={field} value={provider} onChange={e=>{const p=e.target.value as Provider;setProvider(p);setModel(MODELS[p][0]);}}><option value="openai">OpenAI</option><option value="gemini">Google Gemini</option><option value="anthropic">Anthropic Claude</option></select></label>
 <label className="text-xs font-semibold">Model<select className={field} value={model} onChange={e=>setModel(e.target.value)}>{MODELS[provider].map(m=><option key={m}>{m}</option>)}</select></label>
 <label className="text-xs font-semibold">API key<span className="flex"><input className={field+' rounded-r-none'} type={showKey?'text':'password'} autoComplete="off" value={apiKey} onChange={e=>setApiKey(e.target.value)} placeholder="Paste provider key"/><button type="button" className="rounded-r-xl border border-l-0 border-neutral-300 dark:border-neutral-700 px-3" onClick={()=>setShowKey(v=>!v)}>{showKey?'Hide':'Show'}</button></span></label>
 </div>
 <textarea className={field} rows={3} maxLength={2000} value={prompt} onChange={e=>setPrompt(e.target.value)}/>
 <div className="flex flex-wrap gap-2 items-center"><button type="button" disabled={busy} onClick={generate} className="rounded-xl px-4 py-2 text-sm font-semibold text-white disabled:opacity-50" style={{background:scheme.primary}}><Sparkles className="inline w-4 h-4 mr-2"/>{busy?'Generating...':'Generate theme'}</button><button type="button" onClick={()=>{setApiKey('');setResult('API key cleared from this screen.');}} className="rounded-xl border px-3 py-2 text-sm">Clear key</button><span className="text-xs text-neutral-500">Provider usage may be billed separately.</span></div>
 {result&&<p role="status" className="rounded-xl p-3 text-sm" style={{background:scheme.surfaceVariant,color:scheme.onSurface}}>{result}</p>}
 </section>;
}
