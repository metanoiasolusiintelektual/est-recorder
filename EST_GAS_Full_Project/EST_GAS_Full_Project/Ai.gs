function assessAnswer(token, payload) {
  const user = requireSession_(token);
  if (!payload || !payload.simulationId || !payload.questionId || !payload.transcript) throw new Error('Transkrip jawaban wajib diisi.');
  const sim = rows_('Simulation').find(s=>s.simulationId===payload.simulationId && s.userId===user.userId && s.status==='IN_PROGRESS');
  if (!sim) throw new Error('Sesi simulasi tidak valid.');
  const q = rows_('Questions').find(x=>x.questionId===payload.questionId);
  if (!q) throw new Error('Pertanyaan tidak ditemukan.');
  const apiKey = PropertiesService.getScriptProperties().getProperty('GEMINI_API_KEY');
  if (!apiKey) throw new Error('GEMINI_API_KEY belum diatur pada Script Properties.');
  const model = PropertiesService.getScriptProperties().getProperty('GEMINI_MODEL') || 'gemini-2.0-flash';
  const prompt = buildAssessmentPrompt_(q,payload.transcript);
  const url = 'https://generativelanguage.googleapis.com/v1beta/models/'+model+':generateContent?key='+encodeURIComponent(apiKey);
  const response = UrlFetchApp.fetch(url,{
    method:'post',contentType:'application/json',muteHttpExceptions:true,
    payload:JSON.stringify({contents:[{parts:[{text:prompt}]}],generationConfig:{responseMimeType:'application/json',temperature:0.2}})
  });
  const status = response.getResponseCode();
  if (status < 200 || status >= 300) throw new Error('Gemini API error ('+status+'): '+response.getContentText().slice(0,500));
  const raw = JSON.parse(response.getContentText());
  const textOut = raw.candidates && raw.candidates[0] && raw.candidates[0].content.parts[0].text;
  if (!textOut) throw new Error('AI tidak mengembalikan hasil penilaian.');
  const parsed = JSON.parse(textOut);
  const lang = clampScore_(parsed.languageScore,50);
  const logic = clampScore_(parsed.logicScore,50);
  const total = lang+logic;
  const passed = total>=90 && lang>=45 && logic>=45 && parsed.relevant===true;
  const assessmentId = Utilities.getUuid();
  appendRow_('Assessment',{
    assessmentId,simulationId:payload.simulationId,userId:user.userId,questionId:payload.questionId,
    languageScore:lang,logicScore:logic,semanticAccuracy:Number(parsed.semanticAccuracy)||0,
    feedback:String(parsed.feedback||''),strengths:String(parsed.strengths||''),improvements:String(parsed.improvements||''),createdAt:new Date()
  });
  return {
    assessmentId,languageScore:lang,logicScore:logic,totalScore:total,
    semanticAccuracy:Number(parsed.semanticAccuracy)||0,relevant:parsed.relevant===true,
    feedback:parsed.feedback||'',strengths:parsed.strengths||'',improvements:parsed.improvements||'',
    note:'Penilaian bahasa berbasis transkrip tidak mengukur pronunciation, intonation, atau kualitas audio secara objektif.',
    provisionalResult:passed?'MEETS_THRESHOLD':'BELOW_THRESHOLD'
  };
}

function buildAssessmentPrompt_(q, transcript) {
  return [
    'You are a rigorous but fair English interview assessor for junior-high-school applicants.',
    'Assess the response against the question and reference answer. Do NOT require identical wording. Reward valid alternative reasoning.',
    'Score LANGUAGE from 0 to 50: grammar, vocabulary/expression, textual coherence, sentence structure, language control. Because only a transcript is provided, do not claim to assess pronunciation or actual spoken fluency.',
    'Score LOGICAL SUBSTANCE from 0 to 50: relevance, reasoning depth, argument quality, concrete examples, originality/maturity.',
    'A generic, irrelevant, copied-sounding or unsupported answer should not receive an outstanding score. Do not infer facts not present.',
    'Return ONLY valid JSON with keys: languageScore (0-50), logicScore (0-50), semanticAccuracy (0-100), relevant (boolean), feedback (string), strengths (string), improvements (string).',
    'Question: '+q.question,
    'Reference answer: '+q.modelAnswer,
    'Reference analysis: '+q.answerAnalysis,
    'Key ideas: '+q.keyIdeas,
    'Student transcript: '+transcript
  ].join('\n\n');
}

function clampScore_(value,max) {
  const n = Number(value);
  if (!isFinite(n)) return 0;
  return Math.max(0,Math.min(max,Math.round(n)));
}
