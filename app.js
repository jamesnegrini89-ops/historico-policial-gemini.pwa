const $ = s => document.querySelector(s);
const screen = $('#screen');
const subtitle = $('#subtitle');
const backBtn = $('#backBtn');
const state = { stack: [], data:{}, occurrence:null };

const LAW = {
  furto:'CP art. 155', roubo:'CP art. 157', trafico:'Lei 11.343/06 art. 33', posse_drogas:'Lei 11.343/06 art. 28', arma_fogo:'Lei 10.826/03 arts. 12, 14 ou 16', violencia_domestica:'Lei 11.340/06; CP conforme fato; art. 24-A se descumprimento de MPU', ameaca:'CP art. 147', injuria:'CP art. 140', difamacao:'CP art. 139', calunia:'CP art. 138', lesao:'CP art. 129', homicidio:'CP art. 121', feminicidio:'CP art. 121, §2º, VI; Lei 11.340/06 quando cabível', dano:'CP art. 163', desacato:'CP art. 331', desobediencia:'CP art. 330', resistencia:'CP art. 329', perturbacao:'LCP art. 42', vias_fato:'LCP art. 21', rixa:'CP art. 137', embriaguez:'CTB art. 306', sem_cnh:'CTB art. 309 quando gerar perigo; infração administrativa conforme caso', acidente_lesao:'CTB art. 303', acidente_morte:'CTB art. 302', acidente_dano:'Registro administrativo/BA; CTB conforme infrações', mandado:'CPP e mandado judicial vigente', foragido:'Cumprimento de mandado/recaptura conforme consulta', crianca:'ECA; acionamento do Conselho Tutelar quando cabível', maus_tratos_animal:'Lei 9.605/98 art. 32', stalking:'CP art. 147-A', violacao_domicilio:'CP art. 150', receptacao:'CP art. 180', estelionato:'CP art. 171', adulteracao_veiculo:'CP art. 311', jogo_azar:'LCP arts. 50 e correlatos', autoral:'CP art. 184', exercicio_ilegal:'LCP art. 47', flanelinha:'Legislação municipal/contravenção conforme conduta', encontro_cadaver:'Preservação de local; acionamento PC/IGP', suicida:'Apoio emergencial; preservação da vida', pessoa_perdida:'BA/averiguação; rede de apoio', objeto_apreendido:'Termo de apreensão/cadeia de custódia', barreira:'POP barreira policial; CTB quando houver infração', abordagem:'CPP arts. 240 §2º e 244 quando houver busca pessoal', patrulhamento:'BA de policiamento ostensivo', alarme:'Verificação de disparo de alarme', samu:'Apoio a equipe de saúde', agressor_ativo:'Procedimento crítico; prioridade preservação da vida', evento_religioso:'Policiamento em local de evento religioso', maria_penha_visita:'Visita Patrulha Maria da Penha', escolar:'Patrulha escolar/ECA', animal_via:'Animal em via pública; comunicação órgão competente', estrangeiro:'Ocorrência envolvendo estrangeiro; documentos e órgão competente', banco:'Roubo/furto em estabelecimento financeiro; preservação e acionamentos', sequestro:'Sequestro/roubo com restrição de liberdade; acionamento imediato', bomba:'Ocorrência com artefato suspeito; isolamento e equipe especializada', refem:'Ocorrência com refém; isolamento e equipe especializada', manifestacao:'Manifestação em via pública; preservação da ordem e direitos', violencia_idoso:'Estatuto da Pessoa Idosa; CP conforme conduta', porte_branca:'Contravenção/legislação local conforme circunstância e ameaça', desc_mpu:'Lei 11.340/06 art. 24-A ou Lei Henry Borel conforme vítima', henry_borel:'Lei 14.344/22; fiscalização MPU criança/adolescente', saude_mental:'Emergência em saúde mental; apoio SAMU e preservação da vida'
};

const COMMON_STEPS = [
 {key:'fato', title:'Fato / situação principal', input:'textarea', placeholder:'Ex.: averiguação de furto, ameaça, abordagem, barreira, violência doméstica...'},
 {key:'situacao', title:'Situação do boletim', options:['TRANSMITIDO','EM ANDAMENTO','CONCLUÍDO NO LOCAL','SEM INFORMAÇÃO PARA REGISTRO']},
 {key:'datahora', title:'Data e hora', input:'text', placeholder:'Ex.: 06/07/2026, por volta das 19h30'},
 {key:'local', title:'Local do fato', input:'text', placeholder:'Rua, nº, bairro, município'},
 {key:'guarnicao', title:'Guarnição / viatura', input:'textarea', placeholder:'Ex.: guarnição composta por SD PM ..., viatura ...'},
 {key:'acionamento', title:'Como a guarnição tomou conhecimento?', options:['Via sala de operações/rede rádio','Por solicitação direta da vítima','Por solicitação de popular','Durante patrulhamento ostensivo/preventivo','Em apoio a outro órgão','Por denúncia anônima']},
 {key:'partes', title:'Partes envolvidas', input:'textarea', placeholder:'Vítima, autor/suspeito, testemunhas. Use iniciais se desejar.'},
 {key:'providencias', title:'Providências adotadas', multi:['Identificação das partes','Consulta aos sistemas','Busca pessoal quando cabível','Busca veicular quando cabível','Uso de algemas justificado','Preservação do local','Acionamento da Polícia Civil','Acionamento do IGP/perícia','Acionamento do SAMU/Bombeiros','Apreensão de objeto/material','Orientação da parte/vítima','Condução à DPPA/órgão competente','Registro fotográfico/anexos','Sem alterações constatadas']},
 {key:'resultado', title:'Resultado / encerramento', input:'textarea', placeholder:'Ex.: partes orientadas, autor conduzido, objeto apreendido, nada constatado...'}
];

const OCCURRENCES = [
 ['furto','Furto','BO • CP art. 155','red'], ['furto_veiculo','Furto de veículo','BO • CP art. 155','red'], ['roubo','Roubo','BO • CP art. 157','red'], ['roubo_veiculo','Roubo de veículo','BO • CP art. 157','red'], ['trafico','Tráfico de drogas','BO • Lei 11.343/06 art. 33','red'], ['posse_drogas','Posse de drogas','BO-TC • Lei 11.343/06 art. 28','soft'], ['arma_fogo','Porte/posse de arma de fogo','BO • Estatuto do Desarmamento','red'], ['violencia_domestica','Violência doméstica','BO • Lei Maria da Penha','red'], ['desc_mpu','Descumprimento de medida protetiva','BO • art. 24-A','red'], ['ameaca','Ameaça','BO-TC/BO • CP art. 147','soft'], ['injuria','Injúria','BO-TC • CP art. 140','soft'], ['difamacao','Difamação','BO-TC • CP art. 139','soft'], ['calunia','Calúnia','BO-TC • CP art. 138','soft'], ['stalking','Perseguição/Stalking','BO • CP art. 147-A','red'], ['lesao','Lesão corporal','BO • CP art. 129','red'], ['homicidio','Homicídio','BO • CP art. 121','red'], ['feminicidio','Feminicídio','BO • CP art. 121','red'], ['dano','Dano','BO-TC/BO • CP art. 163','soft'], ['desacato','Desacato','BO • CP art. 331','red'], ['desobediencia','Desobediência','BO • CP art. 330','soft'], ['resistencia','Resistência','BO • CP art. 329','red'], ['perturbacao','Perturbação do sossego','BO-TC • LCP art. 42','soft'], ['vias_fato','Vias de fato','BO-TC • LCP art. 21','soft'], ['rixa','Rixa','BO • CP art. 137','red'], ['embriaguez','Embriaguez ao volante','BO • CTB art. 306','red'], ['sem_cnh','Direção sem CNH','BO/BA • CTB','soft'], ['acidente_dano','Acidente com dano material','BA/BAT','green'], ['acidente_lesao','Acidente com lesão','BO • CTB art. 303','red'], ['acidente_morte','Acidente com morte','BO • CTB art. 302','red'], ['mandado','Cumprimento de mandado','BO/BA','red'], ['foragido','Captura de foragido','BO/BA','red'], ['crianca','Ocorrência com criança/adolescente','BO/BA • ECA','red'], ['henry_borel','Fiscalização MPU - Henry Borel','BA/BO','red'], ['maus_tratos_animal','Maus-tratos a animal','BO • Lei 9.605/98','red'], ['violacao_domicilio','Violação de domicílio','BO • CP art. 150','red'], ['receptacao','Receptação','BO • CP art. 180','red'], ['estelionato','Estelionato','BO • CP art. 171','soft'], ['adulteracao_veiculo','Adulteração de sinal veicular','BO • CP art. 311','red'], ['jogo_azar','Jogos de azar','BO-TC • LCP','soft'], ['autoral','Violação de direito autoral','BO • CP art. 184','soft'], ['exercicio_ilegal','Exercício ilegal de profissão','BO-TC • LCP art. 47','soft'], ['flanelinha','Guardador autônomo/flanelinha','BO/BA','soft'], ['encontro_cadaver','Encontro de cadáver','BO/BA','red'], ['suicida','Tentativa de suicídio/suicida','BA/BO','red'], ['pessoa_perdida','Pessoa perdida/desorientada','BA','green'], ['objeto_apreendido','Objeto/material encontrado ou recuperado','BA/BO','green'], ['barreira','Barreira policial','BA','green'], ['abordagem','Abordagem/verificação de suspeito','BA','green'], ['patrulhamento','Patrulhamento ostensivo/preventivo','BA','green'], ['alarme','Disparo de alarme bancário/comercial','BA','green'], ['samu','Apoio ao SAMU','BA','green'], ['agressor_ativo','Agressor ativo','BO/BA crítico','red'], ['evento_religioso','Ocorrência em evento religioso','BA/BO','green'], ['maria_penha_visita','Visita Patrulha Maria da Penha','BA','green'], ['escolar','Ocorrência escolar','BA/BO','green'], ['animal_via','Animal em via pública','BA','green'], ['estrangeiro','Ocorrência com estrangeiro/veículo estrangeiro','BO/BA','soft'], ['banco','Roubo/furto a estabelecimento financeiro','BO crítico','red'], ['sequestro','Sequestro relâmpago/restrição de liberdade','BO crítico','red'], ['bomba','Artefato suspeito/bomba','BA crítico','red'], ['refem','Refém localizado','BA crítico','red'], ['manifestacao','Manifestação em via pública','BA','green'], ['violencia_idoso','Violência contra idoso','BO','red'], ['porte_branca','Porte de arma branca/faca','BO/BA','soft'], ['saude_mental','Emergência em saúde mental','BA','green']
];

function stepsFor(id){
 let extra=[];
 if(['furto','furto_veiculo','roubo','roubo_veiculo','receptacao','adulteracao_veiculo'].includes(id)) extra=[{key:'bens',title:'Bens/veículo envolvidos',input:'textarea',placeholder:'Placa, marca, modelo, objetos, valores, danos, recuperação.'}];
 if(['violencia_domestica','desc_mpu','feminicidio','maria_penha_visita'].includes(id)) extra=[{key:'mpu',title:'Medida protetiva / vínculo / risco',input:'textarea',placeholder:'Vínculo entre as partes, MPU vigente, agressões, ameaças, crianças no local, risco atual.'}];
 if(['embriaguez','sem_cnh','acidente_dano','acidente_lesao','acidente_morte'].includes(id)) extra=[{key:'transito',title:'Dados de trânsito',input:'textarea',placeholder:'Veículo, placa, condutor, CNH, sinais de alteração, teste etilômetro, auto de constatação, vítimas.'}];
 if(['arma_fogo','trafico','posse_drogas','porte_branca'].includes(id)) extra=[{key:'material',title:'Material ilícito/apreendido',input:'textarea',placeholder:'Tipo, quantidade, local onde foi localizado, acondicionamento, cadeia de custódia.'}];
 if(['barreira','abordagem','patrulhamento'].includes(id)) extra=[{key:'estatistica',title:'Dados operacionais',input:'textarea',placeholder:'Quantidade de veículos/pessoas abordadas, consultas, autuações, resultado.'}];
 return [...COMMON_STEPS.slice(0,7), ...extra, ...COMMON_STEPS.slice(7)];
}
function generator(id,d){
 const occ = OCCURRENCES.find(o=>o[0]===id); const law=LAW[id]||'Legislação conforme fato concreto';
 return `FATO: ${occ[1].toUpperCase()}\nSITUAÇÃO: ${d.situacao||'não informado'}\nENQUADRAMENTO DE APOIO: ${law}\n\nHISTÓRICO:\nDurante o turno de serviço, na data/hora ${d.datahora||'não informada'}, a guarnição ${d.guarnicao||'não informada'} tomou conhecimento da ocorrência ${d.acionamento||'por meio não informado'} e deslocou ao endereço ${d.local||'não informado'}.\n\nNo local, foi verificada situação relacionada a ${d.fato||occ[1].toLowerCase()}. Partes envolvidas: ${d.partes||'não informado'}. ${d.bens?`Bens/veículos: ${d.bens}. `:''}${d.mpu?`Informações de violência doméstica/MPU/risco: ${d.mpu}. `:''}${d.transito?`Dados de trânsito: ${d.transito}. `:''}${d.material?`Material envolvido/apreendido: ${d.material}. `:''}${d.estatistica?`Dados operacionais: ${d.estatistica}. `:''}\n\nPROVIDÊNCIAS ADOTADAS:\n${arr(d.providencias)}.\n\nRESULTADO/ENCAMINHAMENTO:\n${d.resultado||'As partes foram orientadas quanto aos procedimentos legais cabíveis, sendo confeccionada a documentação operacional pertinente.'}\n\nOBSERVAÇÃO: texto gerado como apoio de redação. Confirmar enquadramento, competência, documentação e providências conforme POP, legislação vigente, orientação da autoridade policial e normas internas.`;
}
function arr(v){return Array.isArray(v)&&v.length?v.join('; '):(v||'não informado')}
function setTitle(t){subtitle.textContent=t} function render(html){screen.innerHTML=html; screen.className='screen'}
function push(fn){state.stack.push(fn); fn(); updateBack()} function updateBack(){backBtn.classList.toggle('hidden',state.stack.length<=1)}
function choice(text,cb,cls=''){const b=document.createElement('button'); b.className='choice '+cls; b.textContent=text; b.onclick=cb; screen.appendChild(b)}
function home(){state.stack=[home]; setTitle('Tela inicial'); render(`<div class="notice"><span>Assistente de histórico policial baseado em POP, modelos práticos e legislação</span><b>PWA OFFLINE</b></div><p class="sectionTitle">Módulos</p>`); choice('📋 Gerar histórico de ocorrência',()=>push(list),'red'); choice('🤖 Assistente IA ChatGPT',()=>push(aiAssistant),'navy'); choice('⚖️ Biblioteca legal rápida',()=>push(laws),'navy'); choice('✅ Checklist operacional POP',()=>push(checklist),'green'); choice('🔖 Históricos salvos',()=>push(saved),'soft'); updateBack()}
function list(){setTitle('Ocorrências'); render(`<input class="input search" placeholder="Pesquisar entre ${OCCURRENCES.length} tipos de ocorrência"><p class="sectionTitle">Selecione a ocorrência</p>`); OCCURRENCES.forEach(o=>choice(`${o[1]} — ${o[2]}`,()=>start(o[0]),o[3])); $('.search').oninput=e=>{[...screen.querySelectorAll('.choice')].forEach(b=>b.style.display=b.textContent.toLowerCase().includes(e.target.value.toLowerCase())?'block':'none')}}
function start(id){state.occurrence=id; state.data={}; step(0)}
function step(i){const occ=OCCURRENCES.find(o=>o[0]===state.occurrence); const steps=stepsFor(state.occurrence); const s=steps[i]; setTitle(occ[1]); render(`<span class="badge ${occ[3]}">${occ[2]}</span><p class="sectionTitle">${i+1}/${steps.length} — ${s.title}</p>`); if(s.options){s.options.forEach(o=>choice(o,()=>{state.data[s.key]=o; next(i)}))} else if(s.multi){s.multi.forEach(o=>screen.insertAdjacentHTML('beforeend',`<label class="card"><input type="checkbox" value="${o}"> ${o}</label>`)); screen.insertAdjacentHTML('beforeend',`<button class="choice" id="cont">Continuar</button>`); $('#cont').onclick=()=>{state.data[s.key]=[...screen.querySelectorAll('input:checked')].map(x=>x.value); next(i)}} else {screen.insertAdjacentHTML('beforeend',`<div class="formGroup"><${s.input==='textarea'?'textarea':'input'} class="input" id="field" placeholder="${s.placeholder||''}"></${s.input==='textarea'?'textarea':'input'}></div><div class="actions"><button class="choice" id="cont">Continuar</button><button class="choice navy" id="skip">Pular</button></div>`); $('#cont').onclick=()=>{state.data[s.key]=$('#field').value.trim(); next(i)}; $('#skip').onclick=()=>next(i)} updateBack()}
function next(i){const steps=stepsFor(state.occurrence); if(i+1<steps.length) step(i+1); else result()}
function result(){const occ=OCCURRENCES.find(o=>o[0]===state.occurrence); const txt=generator(state.occurrence,state.data); setTitle('Histórico gerado'); render(`<span class="badge ${occ[3]}">${occ[2]}</span><div class="card result" id="resultText">${escapeHtml(txt)}</div><div class="actions"><button class="choice" id="copy">📋 Copiar texto</button><button class="choice green" id="save">🔖 Salvar histórico</button><button class="choice navy" id="again">Nova ocorrência</button></div>`); $('#copy').onclick=()=>navigator.clipboard.writeText(txt).then(()=>alert('Texto copiado.')); $('#save').onclick=()=>saveHistory(occ[1],txt); $('#again').onclick=list}
function laws(){setTitle('Biblioteca legal'); render(`<input class="input search" placeholder="Pesquisar artigo/tema"><p class="sectionTitle">Consulta rápida offline</p>`); Object.entries(LAW).forEach(([k,v])=>{const occ=OCCURRENCES.find(o=>o[0]===k); if(occ) screen.insertAdjacentHTML('beforeend',`<div class="card law"><b>${occ[1]}</b><p>${v}</p></div>`)}); $('.search').oninput=e=>{[...screen.querySelectorAll('.law')].forEach(c=>c.style.display=c.textContent.toLowerCase().includes(e.target.value.toLowerCase())?'block':'none')}}
function checklist(){setTitle('Checklist POP'); render(`<p class="sectionTitle">Antes de transmitir/concluir</p>${['A ocorrência foi classificada corretamente?','Local seguro e preservado quando necessário?','Partes identificadas e consultadas?','Fundada suspeita descrita em caso de busca pessoal?','Uso de algemas justificado, se ocorreu?','Direitos constitucionais informados em flagrante?','Objetos apreendidos descritos e preservados?','Testemunhas, câmeras e anexos verificados?','Vítima orientada sobre procedimentos e representação quando cabível?','Encaminhamento à DPPA/órgão competente registrado?'].map(x=>`<label class="card"><input type="checkbox"> ${x}</label>`).join('')}`)}
function saveHistory(title,text){const items=JSON.parse(localStorage.getItem('histories')||'[]'); items.unshift({title,text,date:new Date().toLocaleString('pt-BR')}); localStorage.setItem('histories',JSON.stringify(items)); alert('Histórico salvo no aparelho.')}
function saved(){setTitle('Salvos'); const items=JSON.parse(localStorage.getItem('histories')||'[]'); render(`<p class="sectionTitle">Históricos salvos</p>${items.length?'':'<div class="card muted">Nenhum histórico salvo.</div>'}`); items.forEach((it,i)=>screen.insertAdjacentHTML('beforeend',`<div class="card savedItem"><b>${escapeHtml(it.title)}</b><p class="muted">${it.date}</p><p class="result">${escapeHtml(it.text)}</p><button class="smallBtn primary" onclick='navigator.clipboard.writeText(${JSON.stringify(it.text)})'>Copiar</button><button class="smallBtn danger" onclick="delSaved(${i})">Excluir</button></div>`)); updateBack()}
function delSaved(i){const items=JSON.parse(localStorage.getItem('histories')||'[]'); items.splice(i,1); localStorage.setItem('histories',JSON.stringify(items)); saved()}

function aiAssistant(){
 setTitle('Assistente IA');
 const key=localStorage.getItem('openai_api_key')||'';
 const model=localStorage.getItem('openai_model')||'gpt-4.1-mini';
 render(`<div class="notice"><span>Modo online com ChatGPT</span><b>API</b></div>
 <div class="card"><b>Como usar</b><p>Descreva a ocorrência em linguagem simples. A IA vai sugerir natureza, perguntas faltantes, providências, artigos de apoio e um modelo de histórico.</p><p class="muted">Evite inserir nomes completos, CPF, telefone, endereço exato ou dados sensíveis em testes.</p></div>
 <div class="formGroup"><label>Chave API da OpenAI</label><input class="input" id="apiKey" type="password" placeholder="Cole sua API key aqui" value="${escapeAttr(key)}"></div>
 <div class="formGroup"><label>Modelo</label><input class="input" id="apiModel" value="${escapeAttr(model)}" placeholder="Ex.: gpt-4.1-mini"></div>
 <button class="smallBtn primary" id="saveApi">Salvar chave neste aparelho</button>
 <button class="smallBtn" id="showApi">Mostrar/ocultar</button>
 <div class="formGroup"><label>Descreva a ocorrência</label><textarea class="input" id="aiText" placeholder="Ex.: Atendi um homem embriagado que bateu em outro durante um baile..."></textarea></div>
 <button class="choice navy" id="askAi">Analisar com ChatGPT</button>
 <div class="card result" id="aiResult">A resposta aparecerá aqui.</div>`);
 $('#saveApi').onclick=()=>{localStorage.setItem('openai_api_key',$('#apiKey').value.trim()); localStorage.setItem('openai_model',$('#apiModel').value.trim()||'gpt-4.1-mini'); alert('Configuração salva somente neste aparelho/navegador.');};
 $('#showApi').onclick=()=>{$('#apiKey').type=$('#apiKey').type==='password'?'text':'password'};
 $('#askAi').onclick=askOpenAI;
 updateBack();
}

async function askOpenAI(){
 const key=$('#apiKey').value.trim();
 const model=$('#apiModel').value.trim()||'gpt-4.1-mini';
 const text=$('#aiText').value.trim();
 if(!key) return alert('Cole sua chave API primeiro.');
 if(!text) return alert('Descreva a ocorrência primeiro.');
 localStorage.setItem('openai_api_key',key); localStorage.setItem('openai_model',model);
 $('#aiResult').textContent='Analisando com ChatGPT...';
 const prompt=`Você é um assistente de apoio à redação de histórico policial para policial militar do Rio Grande do Sul, Brasil. Não invente fatos. Não substitua autoridade policial, normas internas, POP ou análise jurídica. Responda em português do Brasil. Com base no relato abaixo, entregue:\n1) Naturezas prováveis da ocorrência;\n2) Artigos/leis de apoio possíveis, separando certeza de hipótese;\n3) Perguntas complementares que o policial deve responder;\n4) Checklist operacional cauteloso baseado em POP/boas práticas;\n5) Modelo de histórico policial objetivo em formato FATO / SITUAÇÃO / HISTÓRICO / PROVIDÊNCIAS / RESULTADO.\nRelato: ${text}`;
 try{
  const res=await fetch('https://api.openai.com/v1/responses',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+key},body:JSON.stringify({model,input:prompt,temperature:0.2})});
  const data=await res.json();
  if(!res.ok){throw new Error(data.error?.message||'Erro na API. Verifique chave, créditos, modelo e internet.');}
  const out=data.output_text || (data.output||[]).flatMap(o=>o.content||[]).map(c=>c.text||'').join('\n') || JSON.stringify(data,null,2);
  $('#aiResult').textContent=out;
 }catch(err){
  $('#aiResult').textContent='Não foi possível consultar a IA. Motivo: '+err.message+'\n\nVocê ainda pode usar o gerador offline do aplicativo.';
 }
}

function config(){setTitle('Configurações'); render(`<div class="card"><b>Privacidade</b><p>Os dados ficam no aparelho via localStorage. Use preferencialmente iniciais e evite dados sensíveis em testes.</p></div><div class="card"><b>Integração ChatGPT</b><p>A chave API, se salva, fica somente neste navegador/aparelho. Para uso profissional ou compartilhado, o ideal é usar servidor intermediário para esconder a chave.</p></div><button class="choice navy" id="openAiConfig">Configurar Assistente IA</button><button class="choice red" id="clear">Limpar salvos</button><button class="choice red" id="clearApi">Apagar chave API</button>`); $('#openAiConfig').onclick=()=>push(aiAssistant); $('#clear').onclick=()=>{localStorage.removeItem('histories'); alert('Históricos apagados.')}; $('#clearApi').onclick=()=>{localStorage.removeItem('openai_api_key'); alert('Chave API apagada deste aparelho.')}}
function escapeAttr(s){return String(s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]))}

function escapeHtml(s){return String(s).replace(/[&<>]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[m]))}
backBtn.onclick=()=>{if(state.stack.length>1){state.stack.pop(); const fn=state.stack.pop(); push(fn)}};
$('#savedBtn').onclick=()=>push(saved);
document.querySelectorAll('.bottomnav button').forEach(b=>b.onclick=()=>{document.querySelectorAll('.bottomnav button').forEach(x=>x.classList.remove('active')); b.classList.add('active'); const n=b.dataset.nav; if(n==='home')home(); if(n==='saved')saved(); if(n==='config')config(); if(n==='ai')aiAssistant()});
if('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js');
home();

// ===== Integração Gemini corrigida na versão v5 =====
function aiAssistant(){
 setTitle('Assistente IA Gemini');
 const key=localStorage.getItem('gemini_api_key')||'';
 const model=localStorage.getItem('gemini_model')||'gemini-2.5-flash';
 render(`<div class="notice"><span>Modo online com Gemini</span><b>API</b></div>
 <div class="card"><b>Como usar</b><p>Descreva a ocorrência em linguagem simples. O Gemini fará perguntas se faltar informação essencial ou gerará um histórico pronto para copiar.</p><p class="muted">Evite inserir nomes completos, CPF, telefone, endereço exato ou dados sensíveis em testes.</p></div>
 <div class="formGroup"><label>Chave API do Gemini</label><input class="input" id="geminiKey" type="password" placeholder="Cole sua chave do Google AI Studio aqui" value="${escapeAttr(key)}"></div>
 <div class="formGroup"><label>Modelo Gemini</label><input class="input" id="geminiModel" value="${escapeAttr(model)}" placeholder="Ex.: gemini-2.5-flash"></div>
 <button class="smallBtn primary" id="saveGemini">Salvar chave neste aparelho</button>
 <button class="smallBtn" id="showGemini">Mostrar/ocultar</button>
 <div class="formGroup"><label>Descreva a ocorrência</label><textarea class="input" id="aiText" placeholder="Ex.: Atendi um homem embriagado que bateu em outro durante um baile..."></textarea></div>
 <button class="choice navy" id="askAi">Gerar histórico com Gemini</button>
 <button class="smallBtn primary" id="copyAi">Copiar histórico</button>
 <div class="card result" id="aiResult">A resposta aparecerá aqui.</div>`);
 $('#saveGemini').onclick=()=>{localStorage.setItem('gemini_api_key',$('#geminiKey').value.trim()); localStorage.setItem('gemini_model',$('#geminiModel').value.trim()||'gemini-2.5-flash'); alert('Configuração salva somente neste aparelho/navegador.');};
 $('#showGemini').onclick=()=>{$('#geminiKey').type=$('#geminiKey').type==='password'?'text':'password'};
 $('#askAi').onclick=askGemini;
 $('#copyAi').onclick=()=>navigator.clipboard.writeText($('#aiResult').innerText||'').then(()=>alert('Texto copiado.'));
 updateBack();
}

function buildGeminiPrompt(relato){
 return `Você é um assistente de apoio à redação de histórico policial para policial militar da Brigada Militar do Rio Grande do Sul, Brasil.

REGRAS OBRIGATÓRIAS:
- Não invente fatos, nomes, horários, locais, lesões, objetos ou providências.
- Não escreva parecer jurídico, aula, checklist, explicação, análise, JSON ou Markdown.
- Não mostre campos técnicos da API, tokens, object, model, type, candidates ou metadados.
- Não substitua autoridade policial, normas internas, POP ou decisão do policial.
- Use linguagem operacional, impessoal, cronológica e objetiva, pronta para copiar e colar no BA/BO.
- Se faltarem informações essenciais para um histórico minimamente seguro, faça no máximo 5 perguntas objetivas em lista curta e pare.
- Se houver dados suficientes, responda SOMENTE com o histórico, sem comentários antes ou depois.

FORMATO DE SAÍDA, quando houver dados suficientes:
FATO:
[descrever a natureza provável de forma simples]

SITUAÇÃO:
[descrever acionamento, local genérico se informado, circunstâncias iniciais e fundada suspeita quando houver]

HISTÓRICO:
[relato cronológico, técnico e impessoal dos fatos narrados]

PROVIDÊNCIAS:
[descrever somente providências informadas ou claramente decorrentes do relato, sem inventar]

RESULTADO:
[descrever encerramento/apresentação/orientação/apreensão/condução, somente se informado]

RELATO DO POLICIAL:
${relato}`;
}

function extractGeminiText(data){
 // Resposta padrão do endpoint generateContent.
 let text = data?.candidates?.[0]?.content?.parts?.map(p=>p.text||'').join('\n').trim();
 if(text) return cleanAiText(text);

 // Compatibilidade com respostas no formato Interactions/API alternativa.
 text = data?.output_text || data?.text || '';
 if(text) return cleanAiText(text);

 if(Array.isArray(data?.output)){
  text = data.output.flatMap(o=>o.content||[]).map(c=>c.text||c.content||'').join('\n').trim();
  if(text) return cleanAiText(text);
 }

 if(Array.isArray(data?.steps)){
  const parts=[];
  for(const step of data.steps){
   if(step.type==='model_output' && Array.isArray(step.content)){
    for(const c of step.content){ if(c.text) parts.push(c.text); }
   }
  }
  text=parts.join('\n').trim();
  if(text) return cleanAiText(text);
 }

 return 'A IA respondeu, mas o aplicativo não conseguiu localizar o texto do histórico na resposta. Tente novamente ou altere o modelo para gemini-2.5-flash.';
}

function cleanAiText(text){
 const t=String(text).trim();
 // Caso a resposta venha como JSON em texto, tenta extrair apenas o conteúdo útil.
 if(t.startsWith('{') || t.startsWith('[')){
  try{return extractGeminiText(JSON.parse(t));}catch(e){}
 }
 return t.replace(/^```(?:json|text|markdown)?/i,'').replace(/```$/,'').trim();
}

async function askGemini(){
 const key=$('#geminiKey').value.trim();
 const model=$('#geminiModel').value.trim()||'gemini-2.5-flash';
 const text=$('#aiText').value.trim();
 if(!key) return alert('Cole sua chave API do Gemini primeiro.');
 if(!text) return alert('Descreva a ocorrência primeiro.');
 localStorage.setItem('gemini_api_key',key); localStorage.setItem('gemini_model',model);
 $('#aiResult').textContent='Analisando com Gemini...';
 const prompt=buildGeminiPrompt(text);
 try{
  const url=`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`;
  const res=await fetch(url,{
    method:'POST',
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify({
      contents:[{role:'user',parts:[{text:prompt}]}],
      generationConfig:{temperature:0.2}
    })
  });
  const data=await res.json();
  if(!res.ok){throw new Error(data.error?.message||'Erro na API. Verifique chave, cota, modelo e internet.');}
  $('#aiResult').textContent=extractGeminiText(data);
 }catch(err){
  $('#aiResult').textContent='Não foi possível consultar o Gemini. Motivo: '+err.message+'\n\nVocê ainda pode usar o gerador offline do aplicativo.';
 }
}

function config(){
 setTitle('Configurações');
 render(`<div class="card"><b>Privacidade</b><p>Os dados ficam no aparelho via localStorage. Use preferencialmente iniciais e evite dados sensíveis em testes.</p></div><div class="card"><b>Integração Gemini</b><p>A chave API, se salva, fica somente neste navegador/aparelho. Para uso profissional ou compartilhado, o ideal é usar servidor intermediário para esconder a chave.</p></div><button class="choice navy" id="openAiConfig">Configurar Assistente Gemini</button><button class="choice red" id="clear">Limpar históricos salvos</button><button class="choice red" id="clearApi">Apagar chave Gemini</button>`);
 $('#openAiConfig').onclick=()=>push(aiAssistant);
 $('#clear').onclick=()=>{localStorage.removeItem('histories'); alert('Históricos apagados.')};
 $('#clearApi').onclick=()=>{localStorage.removeItem('gemini_api_key'); localStorage.removeItem('gemini_model'); alert('Chave Gemini apagada deste aparelho.')};
}
