function saveRecording(token, payload) {
  const user = requireSession_(token);
  if (!payload || !payload.simulationId || !payload.questionId || !payload.dataBase64) throw new Error('Data rekaman tidak lengkap.');
  const sim = rows_('Simulation').find(s=>s.simulationId===payload.simulationId && s.userId===user.userId && s.status==='IN_PROGRESS');
  if (!sim) throw new Error('Sesi simulasi tidak valid.');
  const bytes = Utilities.base64Decode(payload.dataBase64);
  if (bytes.length > APP.MAX_VIDEO_BYTES) throw new Error('Ukuran video melebihi batas 4 MB. Kurangi durasi atau kualitas rekaman.');
  const mime = String(payload.mimeType || 'video/webm');
  if (!/^video\/(webm|mp4|ogg)$/.test(mime)) throw new Error('Format video tidak didukung.');
  const folder = getRecordingFolder_();
  const blob = Utilities.newBlob(bytes,mime,'EST_'+user.username+'_'+payload.questionId+'_'+Date.now()+'.webm');
  const file = folder.createFile(blob);
  file.setSharing(DriveApp.Access.PRIVATE,DriveApp.Permission.NONE);
  const id = Utilities.getUuid();
  appendRow_('Recordings',{
    recordingId:id,simulationId:payload.simulationId,userId:user.userId,
    questionId:payload.questionId,driveFileId:file.getId(),fileName:file.getName(),
    mimeType:mime,sizeBytes:bytes.length,transcript:String(payload.transcript || ''),createdAt:new Date()
  });
  return {ok:true,recordingId:id,fileName:file.getName(),sizeBytes:bytes.length};
}

function getRecordingFolder_() {
  const props = PropertiesService.getScriptProperties();
  let id = props.getProperty('EST_RECORDING_FOLDER_ID');
  if (id) return DriveApp.getFolderById(id);
  const folder = DriveApp.createFolder('EST Private Recordings');
  props.setProperty('EST_RECORDING_FOLDER_ID',folder.getId());
  return folder;
}

function getMyRecordings(token, simulationId) {
  const user = requireSession_(token);
  return rows_('Recordings')
    .filter(r=>r.userId===user.userId && (!simulationId || r.simulationId===simulationId))
    .map(r=>({recordingId:r.recordingId,questionId:r.questionId,fileName:r.fileName,createdAt:r.createdAt}));
}
