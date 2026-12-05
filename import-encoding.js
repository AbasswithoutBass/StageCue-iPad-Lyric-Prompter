// 歌词文件只在本机读取；先严格校验 UTF-8，再尝试兼容 GBK 的 GB18030。
(() => {
  const input = document.querySelector('#lrcFile');
  function decode(bytes) {
    const view = new Uint8Array(bytes);
    if (view[0] === 0xff && view[1] === 0xfe) return {text:new TextDecoder('utf-16le',{fatal:true}).decode(bytes), encoding:'UTF-16 LE'};
    if (view[0] === 0xfe && view[1] === 0xff) return {text:new TextDecoder('utf-16be',{fatal:true}).decode(bytes), encoding:'UTF-16 BE'};
    try { return {text:new TextDecoder('utf-8',{fatal:true}).decode(bytes), encoding:'UTF-8'}; }
    catch (_) { return {text:new TextDecoder('gb18030',{fatal:true}).decode(bytes), encoding:'GB18030/GBK'}; }
  }
  input.onchange = async event => {
    const files = Array.from(event.target.files || []);
    event.target.value = '';
    if (!files.length) return;
    const accepted=[], failed=[];
    for (const file of files) {
      try {
        const decoded=decode(await file.arrayBuffer());
        const parsed=parseLrc(decoded.text);
        if (!parsed.length) { failed.push(file.name+'（未找到时间戳）'); continue; }
        accepted.push({id:uid(),name:file.name.replace(/\.(lrc|srt|vtt|txt)$/i,''),lines:parsed});
      } catch (_) { failed.push(file.name+'（无法读取或识别编码）'); }
    }
    if (accepted.length) { songs.push(...accepted); choose(accepted[0].id); }
    if (failed.length) alert(`成功导入 ${accepted.length} 首。以下文件未导入：\n${failed.join('\n')}`);
    else toast(`已导入 ${accepted.length} 首歌词`);
  };
})();
