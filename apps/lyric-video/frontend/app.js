'use strict';
const find = selector => document.querySelector(selector);
const canvas = find('canvas'), pen = canvas.getContext('2d'), audio = find('audio');
const file = find('#file'), lyrics = find('#lyrics'), save = find('#save'), statusLine = find('#status');
const exportButton = find('#export');
const cancelExport = find('#cancel-export');
const settings = find('#editor-settings');
let cues = [], sourceUrl, downloadUrl, frame, context, input, recording = false;
const mime = typeof canvas.captureStream === 'function' && window.AudioContext &&
  ['video/mp4;codecs=avc1.42001E,mp4a.40.2','video/mp4'].find(type => window.MediaRecorder?.isTypeSupported(type));
const timestamp = /^\[(\d+):([0-5]\d(?:\.\d{1,3})?)\]/;
const playable = () => Boolean(sourceUrl && !audio.error && Number.isFinite(audio.duration) && audio.duration > 0);

function clearDownload() {
  if (downloadUrl) URL.revokeObjectURL(downloadUrl);
  downloadUrl = null;
  save.removeAttribute('href');
  save.hidden = true;
}
function update() {
  const lines = lyrics.value.trim().split(/\n/).map(line => line.trim()).filter(Boolean);
  let previous = -1;
  const timed = lines.some(line => /^\[\d+:/.test(line));
  try {
    cues = lines.map((line, index) => {
      if (!timed) return {time:index * audio.duration / lines.length, text:line};
      const match = timestamp.exec(line), text = match && line.slice(match[0].length).trim();
      if (!text) throw Error('Use [mm:ss.xx] followed by lyrics on every timed line.');
      const time = Number(match[1])*60 + Number(match[2]);
      if (!Number.isFinite(time) || time <= previous || (playable() && time >= audio.duration)) throw Error('Use increasing timestamps within the recording.');
      previous = time;
      return {time,text};
    });
    statusLine.textContent = audio.error ? 'This recording could not be decoded.' : mime ? '' : 'This browser lacks MP4 recording support. Try Chrome.';
  } catch (error) { cues = []; statusLine.textContent = error.message; }
  exportButton.disabled = recording || !mime || !playable() || !cues.length;
  generate.disabled = !localSpeech || !playable();
  draw();
}
function draw() {
  cancelAnimationFrame(frame);
  const gradient = pen.createLinearGradient(0,0,1280,720);
  gradient.addColorStop(0,'#182640'); gradient.addColorStop(1,'#66375c');
  pen.fillStyle = gradient; pen.fillRect(0,0,1280,720);
  pen.fillStyle = '#fff7ed'; pen.textAlign = 'center'; pen.font = '56px Georgia, serif';
  const caption = cues.findLast(cue => cue.time <= audio.currentTime)?.text ?? (sourceUrl ? '' : 'Your lyric preview');
  const rows = [''];
  for (const word of caption.split(/\s+/)) {
    const last = rows.length-1, next = (rows[last]+' '+word).trim();
    if (rows[last] && pen.measureText(next).width > 1120) rows.push(word);
    else rows[last] = next;
  }
  const spacing = Math.min(70,580/rows.length);
  pen.font = Math.min(56,spacing*.8)+'px Georgia, serif';
  rows.forEach((row,index)=>pen.fillText(row,640,380+(index-(rows.length-1)/2)*spacing,1120));
  if (!audio.paused) frame = requestAnimationFrame(draw);
}
file.onchange = () => {
  clearDownload();
  audio.pause(); audio.removeAttribute('src'); audio.load();
  if (sourceUrl) URL.revokeObjectURL(sourceUrl);
  sourceUrl = null;
  const selected = file.files[0];
  if (selected && /\.wav$/i.test(selected.name)) audio.src = sourceUrl = URL.createObjectURL(selected);
  update();
  if (selected && !sourceUrl) statusLine.textContent = 'Choose a WAV file.';
};
lyrics.oninput = () => { clearDownload(); update(); };
audio.onloadedmetadata = update;
audio.onerror = () => { if (!recording) update(); };
audio.onplay = audio.onseeked = audio.onpause = draw;
exportButton.onclick = async () => {
  if (exportButton.disabled) return;
  let stream, destination, recorder, timeout;
  const playbackRate = audio.playbackRate;
  const exportListeners = new AbortController();
  recording = settings.disabled = exportButton.disabled = true;
  audio.controls = false;
  cancelExport.hidden = false;
  statusLine.textContent = 'Starting MP4 export…';
  const interrupted = new Promise((_, reject) => {
    cancelExport.onclick = () => reject(Error('Export cancelled.'));
    audio.addEventListener('error', () => reject(Error('Audio playback failed during export.')), {signal:exportListeners.signal});
    timeout = setTimeout(() => reject(Error('Export timed out. Try again with this tab visible.')), (audio.duration+30)*1000);
  });
  try {
    audio.pause(); audio.currentTime = 0; audio.playbackRate = 1;
    context ??= new AudioContext(); await Promise.race([context.resume(), interrupted]);
    if (!input) { input = context.createMediaElementSource(audio); input.connect(context.destination); }
    destination = context.createMediaStreamDestination(); input.connect(destination);
    stream = canvas.captureStream(30); stream.addTrack(destination.stream.getAudioTracks()[0]);
    recorder = new MediaRecorder(stream,{mimeType:mime});
    const parts = [];
    recorder.ondataavailable = event => { if (event.data.size) parts.push(event.data); };
    const finished = new Promise((resolve,reject) => {
      recorder.onstop = resolve;
      recorder.onerror = () => reject(Error('MP4 encoding failed.'));
    });
    audio.onended = () => { if (recorder.state !== 'inactive') recorder.stop(); };
    draw(); recorder.start(250);
    statusLine.textContent = 'Exporting in real time. Keep this tab visible.';
    await Promise.race([Promise.all([finished,audio.play()]),interrupted]);
    if (!parts.length) throw Error('The encoder returned an empty file.');
    if (downloadUrl) URL.revokeObjectURL(downloadUrl);
    save.href = downloadUrl = URL.createObjectURL(new Blob(parts,{type:'video/mp4'}));
    save.hidden = false; statusLine.textContent = 'Your MP4 is ready.';
  } catch (error) { statusLine.textContent = error.message; }
  finally {
    clearTimeout(timeout); exportListeners.abort(); cancelExport.hidden = true; cancelExport.onclick = null;
    audio.onended = null; audio.pause(); audio.playbackRate = playbackRate;
    if (recorder && recorder.state !== 'inactive') recorder.stop();
    stream?.getTracks().forEach(track => track.stop());
    if (destination) {
      input.disconnect(destination);
      destination.stream.getTracks().forEach(track => track.stop());
    }
    const message = statusLine.textContent;
    recording = settings.disabled = false; audio.controls = true;
    update(); statusLine.textContent = message;
  }
};
const recognizerType = window.SpeechRecognition || window.webkitSpeechRecognition;
const generate = find('#generate-lyrics');
const cancelLyrics = find('#cancel-lyrics');
const localSpeech = Boolean(recognizerType?.available && 'processLocally' in recognizerType.prototype);
if (!localSpeech) {
  generate.disabled = true;
  find('#speech-help').textContent = 'Local transcription requires a browser with on-device speech recognition.';
}
generate.onclick = async () => {
  if (generate.disabled || !playable()) return;
  if (lyrics.value.trim() && !confirm('Replace the current lyrics when recognition succeeds?')) return;
  const language = find('#vocal-language').value;
  const options = {langs:[language],processLocally:true};
  const recognition = new recognizerType();
  const cancelled = new Promise((resolve,reject) => {
    cancelLyrics.onclick = () => reject(Error('Transcription cancelled.'));
  });
  cancelLyrics.hidden = false;
  let streamNode, timeout, packTimeout;
  const playbackRate = audio.playbackRate;
  const lines = [];
  let onset = 0, ended = false;
  recording = settings.disabled = exportButton.disabled = true; audio.controls = false;
  statusLine.textContent = 'Checking the local speech pack…';
  try {
    const packDeadline = new Promise((_, reject) => {
      packTimeout = setTimeout(() => reject(Error('Speech pack setup timed out. Try again or enter lyrics manually.')), 60000);
    });
    const availability = await Promise.race([recognizerType.available(options),cancelled,packDeadline]);
    if (availability !== 'available') {
      if (availability === 'unavailable') throw Error('This browser has no local speech pack for that language.');
      statusLine.textContent = 'Allow the browser to download the local speech pack when prompted.';
      if (!recognizerType.install || !await Promise.race([recognizerType.install(options),cancelled,packDeadline])) throw Error('The speech pack could not be installed.');
    }
    clearTimeout(packTimeout);
    audio.pause(); audio.currentTime = 0; audio.playbackRate = 1;
    context ??= new AudioContext(); await Promise.race([context.resume(),cancelled]);
    if (!input) { input = context.createMediaElementSource(audio); input.connect(context.destination); }
    streamNode = context.createMediaStreamDestination(); input.connect(streamNode);
    recognition.processLocally = true;
    recognition.lang = language;
    recognition.continuous = true;
    statusLine.textContent = 'Listening to the WAV on this device…';
    await Promise.race([cancelled,new Promise((resolve,reject) => {
      recognition.onstart = () => audio.play().catch(reject);
      recognition.onspeechstart = () => { onset = audio.currentTime; };
      recognition.onresult = event => {
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const result = event.results[i], text = result[0].transcript.trim();
          if (!result.isFinal || !text) continue;
          const tick = Math.max(Math.floor(onset*100), (lines.at(-1)?.tick ?? -1)+1);
          if (tick < audio.duration*100) lines.push({tick,text});
          onset = audio.currentTime;
        }
      };
      recognition.onerror = event => reject(Error('Local recognition failed: '+event.error));
      recognition.onend = resolve;
      audio.onended = () => { ended = true; recognition.stop(); };
      timeout = setTimeout(() => reject(Error('Local recognition timed out.')), (audio.duration+30)*1000);
      recognition.start(streamNode.stream.getAudioTracks()[0]);
    })]);
    if (!lines.length) throw Error('No words were recognized. Try a clearer vocal track or another language.');
    clearDownload();
    lyrics.value = lines.map(({tick,text}) => '['+String(Math.floor(tick/6000)).padStart(2,'0')+':'+(tick%6000/100).toFixed(2).padStart(5,'0')+'] '+text).join('\n');
    statusLine.textContent = ended ? 'Lyrics generated. Review the words and timing.' : 'Recognition ended early. Review the partial lyrics.';
  } catch (error) { statusLine.textContent = error.message; }
  finally {
    const message = statusLine.textContent;
    cancelLyrics.hidden = true; cancelLyrics.onclick = null;
    clearTimeout(timeout); clearTimeout(packTimeout);
    recognition.onstart = recognition.onend = recognition.onerror = recognition.onresult = recognition.onspeechstart = null;
    try { recognition.abort(); } catch {}
    audio.onended = null; audio.pause(); audio.currentTime = 0; audio.playbackRate = playbackRate;
    if (streamNode) { input.disconnect(streamNode); streamNode.stream.getTracks().forEach(track => track.stop()); }
    recording = settings.disabled = false; audio.controls = true; update(); statusLine.textContent = message;
  }
};
update();
