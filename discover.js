// LRCLIB 官方公开接口返回的 syncedLyrics 为带时间戳的 LRC。
(() => {
  const form=document.querySelector('#searchForm');
  const input=document.querySelector('#searchInput');
  const status=document.querySelector('#searchStatus');
  const results=document.querySelector('#searchResults');
  let controller;
  function makeButton(label,handler,primary=false){const b=document.createElement('button');b.type='button';b.textContent=label;if(primary)b.className='primary';b.onclick=handler;return b}
  form.addEventListener('submit',async event=>{
    event.preventDefault();const q=input.value.trim();if(!q)return;
    if(controller)controller.abort();controller=new AbortController();results.replaceChildren();status.textContent='正在搜索 LRCLIB，请稍候…';
    try{
      const response=await fetch('https://lrclib.net/api/search?q='+encodeURIComponent(q),{signal:controller.signal});
      if(!response.ok)throw new Error('HTTP '+response.status);
      const tracks=await response.json();if(!Array.isArray(tracks))throw new Error('数据格式错误');
      status.textContent=tracks.length?`找到 ${tracks.length} 个结果，选择带时间轴的版本加入歌单`:'没有找到结果，试试只搜歌名或歌手。';
      tracks.forEach(track=>{
        const card=document.createElement('article');card.className='result-card';
        const main=document.createElement('div');main.className='result-main';const title=document.createElement('div');title.className='result-title';title.textContent=track.trackName||'未知歌名';
        const meta=document.createElement('div');meta.className='result-meta';const duration=Number.isFinite(track.duration)?`${Math.floor(track.duration/60)}:${String(Math.floor(track.duration%60)).padStart(2,'0')}`:'';meta.textContent=[track.artistName||'未知歌手',track.albumName,duration].filter(Boolean).join(' · ');
        const badge=document.createElement('div');badge.className='result-meta result-badge'+(track.syncedLyrics?'':' no');badge.textContent=track.syncedLyrics?'● 有同步时间轴':'○ 暂无同步歌词';main.append(title,meta,badge);card.append(main);
        if(track.syncedLyrics){const actions=document.createElement('div');actions.className='result-actions';
          actions.append(makeButton('下载 LRC',()=>{const blob=new Blob([track.syncedLyrics],{type:'text/plain;charset=utf-8'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=(track.trackName||'lyrics').replace(/[\\/:*?"<>|]/g,'_')+'.lrc';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}));
          actions.append(makeButton('＋ 加入歌单',()=>{const parsed=parseLrc(track.syncedLyrics);if(!parsed.length){status.textContent='此结果的歌词无法解析，请选择其他版本。';return}const s={id:uid(),name:[track.trackName,track.artistName].filter(Boolean).join(' - '),lines:parsed};songs.push(s);choose(s.id);toast('已加入歌单：'+s.name);},true));card.append(actions)}
        results.append(card);
      });
    }catch(error){if(error.name==='AbortError')return;status.textContent='搜索暂时不可用，请检查网络，或使用下方网站下载后导入。';}
  });
})();
