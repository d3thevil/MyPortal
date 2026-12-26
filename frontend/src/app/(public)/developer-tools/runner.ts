// Only trusted, constant markup enters srcdoc. User source travels over a private port.
const frameHtml = `<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; worker-src blob:; connect-src 'none'; base-uri 'none'"><script>
addEventListener('message', event=>{
 if(event.source!==parent || !event.ports.length)return;
 const port=event.ports[0];
 let worker,remaining=50000,lines=250;
 function finish(status){worker?.terminate();port.postMessage({status});port.close()}
 try {
 const url=URL.createObjectURL(new Blob([event.data],{type:'text/javascript'}));
 worker=new Worker(url);
 URL.revokeObjectURL(url);
 worker.onerror=e=>{e.preventDefault();port.postMessage({kind:'error',text:(e.message+' (line '+Math.max(1,e.lineno-1)+')').slice(0,2000)});finish('Error')};
 worker.onmessage=({data})=>{
 if(data==='done'||data==='failed')return finish(data==='done'?'Finished':'Error');
 if(!data||!['log','info','warn','error','table'].includes(data.kind)||typeof data.text!=='string')return;
 if(--lines<0||(remaining-=data.text.length)<0)return finish('Output limit reached');
 port.postMessage({kind:data.kind,text:data.text});
 };
 port.onmessage=()=>worker.terminate();
 }catch{finish('Unable to start sandbox')}
},{once:true});
</script>`;

// Keep the wrapper on one line for syntax error locations. No eval or page globals.
const bootstrap = String.raw`
((main)=>{
 const send=self.postMessage.bind(self);
 const report=e=>{send({kind:'error',text:String(e).slice(0,2000)});send('failed')};
 self.onunhandledrejection=e=>{e.preventDefault();report(e.reason)};
 function display(value){
 if(value===null||typeof value!=='object'||value instanceof Error)return String(value).slice(0,4000);
 const seen=new WeakSet();let count=0;
 try{return JSON.stringify(value,(_,v)=>{
 if(++count>500)throw Error();
 if(v&&typeof v==='object'){if(seen.has(v))return '[Circular]';seen.add(v)}
 if(typeof v==='bigint')return String(v)+'n';
 return typeof v==='string'?v.slice(0,1000):v;
 },2)?.slice(0,4000)??String(value)}catch{return '[Large or unsupported object]'}
 }
 function table(rows){
 if(!Array.isArray(rows)||!rows.length)return display(rows);
 const data=rows.slice(0,50).map(v=>v&&typeof v==='object'?v:{value:v});
 const keys=[...new Set(data.flatMap(v=>Object.keys(v).slice(0,10)))].slice(0,10);
 const cells=[['#',...keys],...data.map((v,i)=>[String(i),...keys.map(k=>display(v[k]).slice(0,40))])];
 const widths=cells[0].map((_,i)=>Math.max(...cells.map(row=>row[i].length)));
 return cells.map(row=>row.map((v,i)=>v.padEnd(widths[i])).join(' | ')).join('\n');
 }
 for(const kind of ['log','info','warn','error','table'])console[kind]=(...args)=>send({kind,text:(kind==='table'?table(args[0]):args.slice(0,50).map(display).join(' ')).slice(0,4000)});
 const later=setTimeout.bind(self);
 main().then(()=>later(()=>send('done'),0),report);
})(async()=>{`.replaceAll("\n", " ");

export type Line = { kind: string; text: string };
export function execute(
  source: string,
  log: (line: Line) => void,
  complete: (status: string) => void,
) {
  const frame = document.createElement("iframe");
  frame.hidden = true;
  frame.sandbox.add("allow-scripts");
  const { port1, port2 } = new MessageChannel();
  const start = performance.now();
  let ended = false;
  function finish(status: string) {
    if (ended) return;
    ended = true;
    clearTimeout(timeout);
    port1.postMessage("stop");
    port1.close();
    port2.close();
    frame.remove();
    complete(`${status} · ${Math.round(performance.now() - start)} ms`);
  }
  const timeout = window.setTimeout(
    () => finish("Time limit reached (5 s)"),
    5000,
  );
  port1.onmessage = ({ data }) => {
    if (!ended) {
      if (data.status) finish(data.status);
      else log(data);
    }
  };
  frame.onload = () => {
    if (!ended)
      frame.contentWindow?.postMessage(
        bootstrap + "\n" + source + "\n});",
        "*",
        [port2],
      );
  };
  frame.srcdoc = frameHtml;
  document.body.append(frame);
  return () => finish("Stopped");
}
