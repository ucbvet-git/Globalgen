(function(root){
  'use strict';
  function start(config){
    const doc=root.document;
    let records=[],busy=false,seen='',activeUid='',returnFocus=null;
    const style=doc.createElement('style');
    style.textContent='.gbg-customer-button{position:fixed;right:16px;bottom:18px;z-index:9000;background:#9c3a10;color:white;border:0;border-radius:8px;padding:12px;max-width:calc(100vw - 32px);font:600 14px system-ui}.gbg-customer-dialog{border:0;border-radius:12px;max-width:650px;width:calc(100% - 36px);max-height:85vh;padding:20px;font:15px system-ui;color:#172b36;box-sizing:border-box}.gbg-customer-dialog::backdrop{background:#142b3dbb}.gbg-customer-item{border-top:1px solid #ddd;padding:14px 0}.gbg-customer-item p{margin:8px 0}.gbg-customer-actions{display:flex;flex-wrap:wrap;gap:8px}.gbg-customer-actions button{padding:10px;min-height:42px;border:1px solid #b6c1c8;background:white;border-radius:6px;font:inherit}.gbg-customer-actions button[data-cancel]{background:#a12727;color:white}.gbg-customer-status{color:#a12727;white-space:pre-wrap}@media print{.gbg-customer-button,.gbg-customer-dialog{display:none!important}}';
    doc.head.append(style);
    const trigger=doc.createElement('button');trigger.className='gbg-customer-button';trigger.hidden=true;
    const dialog=doc.createElement('dialog');dialog.className='gbg-customer-dialog';dialog.setAttribute('aria-label','Orçamentos com pendência de cliente');
    const title=doc.createElement('h2');title.textContent='Pendências de clientes';
    const help=doc.createElement('p');help.textContent='Estes orçamentos precisam ser cancelados. Você pode adiar sua decisão por 24 horas, quantas vezes precisar. Edição e envio permanecem bloqueados. A consulta e o PDF continuam disponíveis.';
    const list=doc.createElement('div'),message=doc.createElement('p'),close=doc.createElement('button');
    message.className='gbg-customer-status';message.setAttribute('role','status');close.textContent='Fechar';
    close.onclick=()=>dialog.close();dialog.addEventListener('close',()=>returnFocus?.focus());
    dialog.append(title,help,list,message,close);doc.body.append(trigger,dialog);
    function open(){returnFocus=doc.activeElement;if(!dialog.open)dialog.showModal();}
    trigger.onclick=open;
    function render(){
      list.replaceChildren();
      for(const item of records){
        const section=doc.createElement('section');section.className='gbg-customer-item';
        const heading=doc.createElement('strong');heading.textContent='Orçamento '+item.number;
        const customer=doc.createElement('p');customer.textContent=[item.customer,[item.city,item.state].filter(Boolean).join('/')].filter(Boolean).join(' · ');
        const reason=doc.createElement('p');reason.textContent='Motivo obrigatório: '+item.reason;
        const actions=doc.createElement('div');actions.className='gbg-customer-actions';
        const view=doc.createElement('button');view.textContent='Visualizar orçamento / PDF';view.onclick=async()=>{
          try{await config.open(item);dialog.close();}catch(e){message.textContent=e.message;}
        };
        const defer=doc.createElement('button');defer.textContent='Adiar minha decisão por 24 horas';defer.onclick=()=>decide(item,'adiarCliente');
        const cancel=doc.createElement('button');cancel.textContent='Cancelar orçamento';cancel.dataset.cancel='';cancel.onclick=()=>{
          if(root.confirm('Cancelar o orçamento '+item.number+'?\nMotivo: '+item.reason+'\nO orçamento e seu histórico serão mantidos.'))void decide(item,'cancelarCliente');
        };
        actions.append(view,defer,cancel);section.append(heading,customer,reason,actions);list.append(section);
      }
      trigger.hidden=records.length===0;trigger.textContent=records.length+' orçamento(s) com pendência de cliente';
      if(records.length===0&&dialog.open)dialog.close();
    }
    async function decide(item,action){
      if(busy)return;busy=true;message.textContent='Registrando decisão…';
      dialog.querySelectorAll('button').forEach(button=>button.disabled=true);
      try{
        await config.api('/budgets/'+encodeURIComponent(item.id)+'/action',{method:'POST',body:{action}});
        records=records.filter(row=>row.id!==item.id);render();message.textContent='Decisão registrada.';
        root.dispatchEvent(new CustomEvent('gbg-customer-decision',{detail:{id:item.id,action}}));
      }catch(e){message.textContent=e.message||'Não foi possível registrar. Atualize e tente novamente.';}
      finally{busy=false;dialog.querySelectorAll('button').forEach(button=>button.disabled=false);}
    }
    async function check(){
      if(busy||doc.hidden||!config.auth().currentUser)return;
      busy=true;const uid=config.auth().currentUser.uid;
      try{
        const response=await config.api('/budgets/customer-pending');
        const received=await response.json();
        if(config.auth().currentUser?.uid!==uid)return;
        if(!Array.isArray(received))throw Error('Resposta de pendências inválida.');
        records=received;render();message.textContent='';
        const signature=uid+':'+records.map(row=>row.id+':'+row.reason).sort().join('|');
        if(records.length&&signature!==seen){seen=signature;open();}
      }catch(e){
        if(config.auth().currentUser?.uid===uid){trigger.hidden=false;trigger.textContent='Não foi possível conferir as pendências. Contate o Departamento de TI da Globalgen.';message.textContent=e.message;}
      }finally{busy=false;}
    }
    config.auth().onAuthStateChanged(user=>{
      if(user?.uid!==activeUid){activeUid=user?.uid||'';seen='';records=[];render();}
      if(user)root.setTimeout(check,3000);
    });
    root.setInterval(check,60000);doc.addEventListener('visibilitychange',()=>{if(!doc.hidden)void check();});
    root.addEventListener('online',()=>void check());
    return Object.freeze({check});
  }
  root.GBGCustomerPending=Object.freeze({start});
})(globalThis);
