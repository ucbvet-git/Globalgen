(function(root){
  'use strict';
  function normalize(raw){
    const value=String(raw??'').replace(/[.\/\- \t\r\n]/g,'').replace(/[a-z]/g,c=>c.toUpperCase());
    return /^[A-Z0-9]{0,14}$/.test(value)?value:'';
  }
  function valid(raw){
    const d=normalize(raw);
    if(d.length===11){
      if(!/^\d{11}$/.test(d)||/^(.)\1+$/.test(d))return false;
      const calc=n=>{let sum=0;for(let i=0;i<n;i++)sum+=(d.charCodeAt(i)-48)*(n+1-i);return sum*10%11%10;};
      return +d[9]===calc(9)&&+d[10]===calc(10);
    }
    if(d.length!==14||!/^.{12}\d{2}$/.test(d)||/^(.)\1+$/.test(d))return false;
    const calc=n=>{let sum=0,weight=2;for(let i=n-1;i>=0;i--){sum+=(d.charCodeAt(i)-48)*weight;if(++weight>9)weight=2;}const r=sum%11;return r<2?0:11-r;};
    return +d[12]===calc(12)&&+d[13]===calc(13);
  }
  function format(raw){const d=normalize(raw);return d.length===11?d.replace(/(.{3})(.{3})(.{3})(.{2})/,'$1.$2.$3-$4'):d.length===14?d.replace(/(.{2})(.{3})(.{3})(.{4})(.{2})/,'$1.$2.$3/$4-$5'):d;}
  const api=Object.freeze({normalize,valid,format});
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else root.GBGCustomerDocument=api;
})(globalThis);
