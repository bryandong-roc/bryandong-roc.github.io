/* 下載 PDF：彈窗、選填聯絡資料、PDF 下載 */
(()=>{
  // 【設定一】要提供下載的 PDF 檔路徑（相對於網站根目錄）。檔案完成後放到此位置即可。
  const PDF_URL='assets/pdf/JianYi-Dong-Profile.pdf';
  // 【設定二】接收聯絡資料的表單服務網址（例如 Formspree 提供的 https://formspree.io/f/xxxx）。
  // 留空時，彈窗只顯示致謝與下載，不顯示聯絡欄位，也不會蒐集或傳送任何資料。
  const CONTACT_ENDPOINT='';

  const $=(s,r=document)=>r.querySelector(s);
  const dlg=$('#pdfdlg'),form=$('#pdf-form'),msg=$('#pdf-msg'),go=$('#pdf-go');
  if(!dlg||!form)return;
  const nav=$('#nav'),mb=$('#mbtn');
  let lastBtn=null;
  const say=(t,err)=>{msg.textContent=t||'';msg.classList.toggle('err',!!err)};
  const fields=['#pdf-name','#pdf-org','#pdf-contact-info'].map(s=>$(s));
  const hasContact=!!CONTACT_ENDPOINT;
  $('#pdf-contact').hidden=!hasContact;$('#pdf-ask').hidden=!hasContact;

  document.addEventListener('click',e=>{
    const b=e.target.closest('[data-pdf]');if(!b)return;
    lastBtn=b;
    if(nav&&nav.classList.contains('open')){nav.classList.remove('open');mb&&mb.setAttribute('aria-expanded','false')}
    say('');go.disabled=false;dlg.showModal();
  });
  const close=()=>dlg.close();
  $('#pdf-x').onclick=close;$('#pdf-close').onclick=close;
  dlg.addEventListener('click',e=>{if(e.target===dlg)close()});
  dlg.addEventListener('close',()=>{
    const t=lastBtn&&lastBtn.closest('nav')?mb:lastBtn;t&&t.focus&&t.focus();
  });

  form.addEventListener('submit',async e=>{
    e.preventDefault();
    const data={name:fields[0].value.trim(),organization:fields[1].value.trim(),contact:fields[2].value.trim()};
    const filled=hasContact&&(data.name||data.organization||data.contact);
    if(filled&&!$('#pdf-consent').checked){say('如要留下聯絡資料，請先勾選同意聲明；或清空欄位後直接生成 PDF 檔。',true);return}
    go.disabled=true;say('處理中…');
    let note='';
    if(filled&&!$('#pdf-hp').value){
      try{
        const r=await fetch(CONTACT_ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({...data,page:location.href,time:new Date().toISOString()})});
        if(!r.ok)throw new Error(r.status);
      }catch(_){note='（聯絡資料未能送出，但不影響 PDF 下載。）'}
    }
    try{
      const head=await fetch(PDF_URL,{method:'HEAD',cache:'no-store'});
      if(!head.ok)throw new Error(head.status);
      const a=document.createElement('a');a.href=PDF_URL;a.download=PDF_URL.split('/').pop();document.body.appendChild(a);a.click();a.remove();
      say('已開始下載 PDF 檔，感謝您的關注。'+note);
    }catch(_){
      say('PDF 檔目前尚未準備好，請稍後再試，或透過「聯絡我」與我聯繫。'+note,true);
    }
    go.disabled=false;
  });
})();
