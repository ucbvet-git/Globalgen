(function(root){
  'use strict';
  const text=value=>String(value??'').trim();
  const escape=value=>text(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function render(choices,selected){
    const rows=choices.map(choice=>{
      const address=[text(choice.endereco)||'Endereço não informado',text(choice.complemento)].filter(Boolean).join(' / ');
      const city=[text(choice.cidade)||'Município não informado',text(choice.uf)||'UF não informada'].join('/');
      const registration=text(choice.inscricaoEstadual)||'Não informada';
      return '<label class="client-choice"><input type="radio" name="cliente-cadastro" value="'+escape(choice.cadastroId)+'" '+
        (String(selected)===String(choice.cadastroId)?'checked ':'')+'onchange="selecionarCadastroCliente(this.value)">'+
        '<span class="client-choice-lines"><strong>'+escape(address)+'</strong><span>'+escape(city)+'</span>'+
        '<span class="client-choice-ie">IE: '+escape(registration)+'</span>'+
        (choice.disponivel?'':'<span class="client-choice-blocked">INDISPONÍVEL</span>')+'</span></label>';
    });
    return '<fieldset class="client-choices"><legend class="doc-label">Cadastro do cliente — selecione uma opção</legend>'+rows.join('')+'</fieldset>';
  }
  const api=Object.freeze({render});
  root.GBGCustomerChoice=api;
  if(typeof module==='object'&&module.exports)module.exports=api;
})(globalThis);
