(() => {
  "use strict";
  const $=id=>document.getElementById(id);
  const form=$("support-message-form"),input=$("support-message"),list=$("support-messages-list"),status=$("support-message-status"),login=$("support-message-login"),submit=$("support-message-submit"),count=$("support-message-count");
  if(!form||!input||!list)return;
  let csrf="",authenticated=false;
  const escapeDate=value=>new Intl.DateTimeFormat("es-CO",{dateStyle:"medium",timeStyle:"short"}).format(new Date(Number(value)||Date.now()));
  async function request(url,options={}) {
    const headers={...(options.headers||{})};
    if(options.body)headers["Content-Type"]="application/json";
    if(csrf)headers["x-csrf-token"]=csrf;
    const response=await fetch(url,{...options,headers,credentials:"same-origin",cache:"no-store"});
    const data=await response.json().catch(()=>({}));
    if(!response.ok){const error=new Error(data.error||"No se pudo completar la operación.");error.status=response.status;throw error;}
    return data;
  }
  function render(messages) {
    list.replaceChildren();
    if(!messages.length){const empty=document.createElement("div");empty.className="support-message-empty";empty.textContent="Todavía no hay mensajes. Puedes dejar el primero cuando conectes tu cuenta.";list.append(empty);return;}
    for(const item of messages){
      const card=document.createElement("article");card.className="support-message-card";
      const message=document.createElement("p");message.textContent=String(item.message||"").slice(0,180);
      const footer=document.createElement("footer");
      const author=document.createElement("strong");author.textContent=String(item.username||"Comunidad").slice(0,80);
      const date=document.createElement("time");date.dateTime=new Date(Number(item.createdAt)||Date.now()).toISOString();date.textContent=escapeDate(item.createdAt);
      footer.append(author,date);card.append(message,footer);list.append(card);
    }
  }
  async function refresh() {
    try{const data=await request("/api/donate/messages");render(Array.isArray(data.messages)?data.messages:[]);}
    catch{list.textContent="No se pudieron cargar los mensajes ahora mismo.";}
  }
  async function init() {
    try{
      const me=await request("/api/auth/me");
      authenticated=Boolean(me.authenticated);csrf=me.csrfToken||"";
      input.disabled=!authenticated;submit.disabled=!authenticated||!input.value.trim();
      login.hidden=authenticated;
      status.textContent=authenticated?"Puedes publicar un mensaje público de hasta 180 caracteres.":"Conecta Discord para publicar un mensaje.";
    }catch{input.disabled=true;submit.disabled=true;login.hidden=false;status.textContent="Inicia sesión con Discord para publicar.";}
    await refresh();
  }
  input.addEventListener("input",()=>{count.textContent=input.value.length+" / 180";submit.disabled=!authenticated||!input.value.trim();});
  form.addEventListener("submit",async event=>{
    event.preventDefault();const message=input.value.trim();if(!authenticated||!message)return;
    submit.disabled=true;status.textContent="Guardando tu mensaje…";
    try{await request("/api/donate/messages",{method:"POST",body:JSON.stringify({message})});input.value="";count.textContent="0 / 180";status.textContent="Tu mensaje quedó guardado.";await refresh();}
    catch(error){status.textContent=error.message||"No se pudo guardar el mensaje.";}
    finally{submit.disabled=!authenticated||!input.value.trim();}
  });
  init();
})();