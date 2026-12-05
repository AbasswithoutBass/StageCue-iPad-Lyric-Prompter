// 使用 OpenCC 的词组转换；转换仅作用于当前歌曲，时间戳原样保留。
(() => {
  const button = document.querySelector('#simplifyBtn');
  const undo = document.querySelector('#undoSimplifyBtn');
  let backup = null;
  let loading;
  function loadOpenCC() {
    if (window.OpenCC) return Promise.resolve(window.OpenCC);
    if (loading) return loading;
    loading = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/opencc-js@1.4.2/dist/umd/full.js';
      script.onload = () => window.OpenCC ? resolve(window.OpenCC) : reject(new Error('转换组件不可用'));
      script.onerror = () => reject(new Error('转换组件加载失败'));
      document.head.append(script);
    }).catch(error => { loading = null; throw error; });
    return loading;
  }
  button.addEventListener('click', async () => {
    if (!lines.length) { toast('当前歌曲没有歌词'); return; }
    const targetId = songId;
    button.disabled = true;
    button.textContent = '正在准备…';
    try {
      const opencc = await loadOpenCC();
      if (songId !== targetId) { toast('歌曲已切换，请重新点击转换'); return; }
      const convert = opencc.Converter({from: 't', to: 'cn'});
      const original = lines.map(line => line.text);
      const converted = original.map(text => convert(text));
      const changed = converted.filter((text, i) => text !== original[i]).length;
      if (!changed) { toast('当前歌词无需转换'); return; }
      if (!confirm(`将当前歌曲的 ${changed} 句歌词转换为简体？时间戳不会改变。`)) return;
      backup = {songId, original, converted};
      lines.forEach((line, i) => { line.text = converted[i]; });
      renderEdit(); renderStage(); save();
      undo.hidden = false;
      toast(`已转换 ${changed} 句歌词`);
    } catch (error) { toast('转换组件加载失败，请联网后重试'); }
    finally { button.disabled = false; button.textContent = '繁体转简体'; }
  });
  undo.addEventListener('click', () => {
    if (!backup || songId !== backup.songId || lines.length !== backup.converted.length || lines.some((line, i) => line.text !== backup.converted[i])) {
      toast('歌词已修改或歌曲已切换，无法安全撤销'); return;
    }
    lines.forEach((line, i) => { line.text = backup.original[i]; });
    renderEdit(); renderStage(); save(); backup = null; undo.hidden = true; toast('已撤销转换');
  });
})();
