// 两个公开歌词库独立搜索；单一来源失败不会影响其他结果。
(() => {
  const form=document.querySelector('#searchForm'),input=document.querySelector('#searchInput'),status=document.querySelector('#searchStatus'),results=document.querySelector('#searchResults');
  const sources=[{name:'LRCLIB',url:'https://lrclib.net/api/search?q='},{name:'AMLL',url:'https://api.amll.dev/v1/lrclib/search?q='}];
  let controller,searchNumber=0;
  function button(label,handler,primary=false){const b=document.createElement('button');b.type='button';b.textContent=label;if(primary)b.className='primary';b.onclick=handler;return b}
  function showTrack(track,source){
    const card=document.createElement('article');card.className='result-card';const main=document.createElement('div');main.className='result-main';
    const title=document.createElement('div');title.className='result-title';title.textContent=track.trackName||'未知歌名';
    const meta=document.createElement('div');meta.className='result-meta';const d=Number.isFinite(track.duration)?`${Math.floor(track.duration/60)}:${String(Math.floor(track.duration%60)).padStart(2,'0')}`:'';meta.textContent=[track.artistName||'未知歌手',track.albumName,d,source==='AMLL'?'末句时间 '+d:d].filter((v,i)=>v&&!(source==='AMLL'&&i===2)).join(' · ');
    const badge=document.createElement('div');badge.className='result-meta result-badge'+(track.syncedLyrics?'':' no');badge.textContent=`${source} · ${track.syncedLyrics?'● 有同步时间轴':'○ 暂无同步歌词'}`;main.append(title,meta,badge);card.append(main);
    if(track.syncedLyrics){const actions=document.createElement('div');actions.className='result-actions';
      actions.append(button('下载 LRC',()=>{const url=URL.createObjectURL(new Blob([track.syncedLyrics],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=(track.trackName||'lyrics').replace(/[\\/:*?"<>|]/g,'_')+'.lrc';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}));
      actions.append(button('＋ 加入歌单',()=>{const parsed=parseLrc(track.syncedLyrics);if(!parsed.length){status.textContent='此结果无法解析，请选择其他版本';return}const s={id:uid(),name:[track.trackName,track.artistName].filter(Boolean).join(' - '),lines:parsed};songs.push(s);choose(s.id);toast('已加入歌单：'+s.name)},true));card.append(actions)}
    results.append(card);
  }
  form.addEventListener('submit',async event=>{
    event.preventDefault();const q=input.value.trim();if(!q)return;if(controller)controller.abort();controller=new AbortController();const signal=controller.signal,id=++searchNumber;results.replaceChildren();status.textContent='正在搜索 LRCLIB 和 AMLL…';
    let pending=sources.length,total=0,failed=[];
    await Promise.all(sources.map(async source=>{
      try{const response=await fetch(source.url+encodeURIComponent(q),{signal});if(!response.ok)throw new Error('HTTP '+response.status);const tracks=await response.json();if(!Array.isArray(tracks))throw new Error('无效结果');if(id!==searchNumber)return;tracks.forEach(track=>showTrack(track,source.name));total+=tracks.length}
      catch(error){if(id!==searchNumber||error.name==='AbortError')return;failed.push(source.name)}
      finally{if(id===searchNumber){pending--;status.textContent=`已找到 ${total} 条结果${pending?'，仍在搜索…':'。'}${failed.length?' '+failed.join('、')+' 暂时不可用。':''}${!pending&&!total?' 可尝试只输入歌名，或从 9iLRC 下载导入。':''}`}}
    }));
  });
})();
